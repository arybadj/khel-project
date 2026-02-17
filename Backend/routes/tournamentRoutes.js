// routes/tournamentRoutes.js
import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

import Tournament from "../Models/Tournament.js";
import User from "../Models/User.js";
import Team from "../Models/Team.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = Router();

// ensure uploads dir
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

/** ---------- helpers ---------- */
const normalizePhone = (v) => String(v ?? "").trim();
const isPhoneValid = (phone) => {
  const p = normalizePhone(phone);
  if (p.length < 7 || p.length > 20) return false;
  return /^[0-9+\-\s()]{7,20}$/.test(p);
};

function computeStatus(startDate, tournamentEndDate, registrationEndDate) {
  const now = new Date();

  const s = startDate ? new Date(startDate) : null;
  const endValue = tournamentEndDate || registrationEndDate;
  const e = endValue ? new Date(endValue) : null;

  const sOk = s && !Number.isNaN(s.getTime());
  const eOk = e && !Number.isNaN(e.getTime());

  if (!sOk && !eOk) return "upcoming";
  if (!sOk && eOk) return now <= e ? "ongoing" : "completed";
  if (sOk && !eOk) return now < s ? "upcoming" : "ongoing";

  if (now < s) return "upcoming";
  if (now >= s && now <= e) return "ongoing";
  return "completed";
}

// ✅ Refresh statuses in DB (keeps "cancelled" + manual untouched)
async function refreshStatusesInDb() {
  const now = new Date();

  // completed: tournamentEndDate < now (fallback to endDate when tournamentEndDate missing)
  await Tournament.updateMany(
    {
      status: { $ne: "cancelled" },
      statusManual: { $ne: true },
      $or: [
        { tournamentEndDate: { $type: "date", $lt: now } },
        { tournamentEndDate: { $exists: false }, endDate: { $type: "date", $lt: now } },
      ],
    },
    { $set: { status: "completed" } }
  );

  // upcoming: startDate > now
  await Tournament.updateMany(
    {
      status: { $ne: "cancelled" },
      statusManual: { $ne: true },
      startDate: { $type: "date", $gt: now },
    },
    { $set: { status: "upcoming" } }
  );

  // ongoing: startDate <= now <= tournamentEndDate (fallback to endDate)
  await Tournament.updateMany(
    {
      status: { $ne: "cancelled" },
      statusManual: { $ne: true },
      startDate: { $type: "date", $lte: now },
      $or: [
        { tournamentEndDate: { $type: "date", $gte: now } },
        { tournamentEndDate: { $exists: false }, endDate: { $type: "date", $gte: now } },
      ],
    },
    { $set: { status: "ongoing" } }
  );

  // If only startDate exists and <= now, mark ongoing (still not cancelled/manual)
  await Tournament.updateMany(
    {
      status: { $ne: "cancelled" },
      statusManual: { $ne: true },
      startDate: { $type: "date", $lte: now },
      tournamentEndDate: { $exists: false },
      endDate: { $exists: false },
    },
    { $set: { status: "ongoing" } }
  );

  // If only end date exists and >= now, mark ongoing (prefer tournamentEndDate)
  await Tournament.updateMany(
    {
      status: { $ne: "cancelled" },
      statusManual: { $ne: true },
      startDate: { $exists: false },
      $or: [
        { tournamentEndDate: { $type: "date", $gte: now } },
        { tournamentEndDate: { $exists: false }, endDate: { $type: "date", $gte: now } },
      ],
    },
    { $set: { status: "ongoing" } }
  );
}

/* =========================
 * CREATE tournament (auth)
 * POST /api/v1/post
 * ========================= */
router.post(
  "/post",
  verifyToken,
  upload.fields([{ name: "poster" }, { name: "ruleBook" }]),
  async (req, res) => {
    try {
      const me = await User.findById(req.userId).lean();
      if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

      const {
        name,
        sport,
        totalTeams,
        teamSize,
        entryFee,
        endDate,
        startDate,
        tournamentEndDate,
        location,
        prizeMoney,
        addressLabel,
        locationName,

        organizerPhone,
        ballType,
        ageGroup,
        esportGame,
      } = req.body;

      if (!String(organizerPhone ?? "").trim()) {
        return res.status(400).json({ message: "organizerPhone is required." });
      }

      const sportTrim = String(sport ?? "").trim();

      const t = new Tournament({
        name,
        sport: sportTrim,

        totalTeams: Number(totalTeams || 0),

        teamSize:
          sportTrim === "Esport"
            ? String(teamSize ?? "").trim()
            : Number(teamSize || 0),

        entryFee: Number(entryFee || 0),

        endDate,
        startDate,
        tournamentEndDate,

        poster: req.files?.poster?.[0]?.path || "",
        ruleBook: req.files?.ruleBook?.[0]?.path || "",
        location,
        prizeMoney: Number(prizeMoney || 0),

        locationName: addressLabel || locationName || "",

        organizerPhone: String(organizerPhone).trim(),
        ballType: sportTrim === "Cricket" ? String(ballType ?? "").trim() : "",
        ageGroup: sportTrim !== "Esport" ? String(ageGroup ?? "").trim() : "",
        esportGame: sportTrim === "Esport" ? String(esportGame ?? "").trim() : "",

        createdBy: me._id,
        createdByEmail: me.email.toLowerCase(),
      });

      // status auto-set by model pre-save
      await t.save();
      res.json({ message: "Tournament created successfully!", tournament: t });
    } catch (e) {
      console.error("Create tournament error:", e);
      res.status(500).json({ message: "Failed to create tournament" });
    }
  }
);

/* =========================
 * DELETE tournament (auth, organizer)
 * DELETE /api/v1/tournaments/:id
 * ========================= */
router.delete("/tournaments/:id", verifyToken, async (req, res) => {
  try {
    const tid = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(tid)) {
      return res.status(400).json({ message: "Invalid tournament id" });
    }

    const me = await User.findById(req.userId).lean();
    if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

    const t = await Tournament.findById(tid);
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    // ✅ only creator can delete
    if (String(t.createdBy) !== String(me._id)) {
      return res.status(403).json({ message: "Forbidden: not your tournament" });
    }

    await Team.deleteMany({ tournament: t._id });
    await Tournament.deleteOne({ _id: t._id });

    return res.json({ ok: true });
  } catch (e) {
    console.error("Delete tournament error:", e);
    return res.status(500).json({ message: "Error deleting tournament", error: e.message });
  }
});


/* =========================
 * PUBLIC list
 * GET /api/v1/tournaments
 * ========================= */
router.get("/tournaments", async (_req, res) => {
  await refreshStatusesInDb(); // ✅ keeps DB correct for filters (except manual)
  const list = await Tournament.find().sort({ createdAt: -1 }).lean();
  res.json(list);
});

/* =========================
 * MY tournaments (auth)
 * GET /api/v1/tournaments/mine
 * ========================= */
router.get("/tournaments/mine", verifyToken, async (req, res) => {
  await refreshStatusesInDb(); // ✅ keeps DB correct for filters (except manual)

  if (!mongoose.Types.ObjectId.isValid(req.userId)) {
    return res.status(401).json({ message: "Unauthorized: invalid user id" });
  }

  const me = await User.findById(req.userId).lean();
  if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

  const list = await Tournament.find({ createdBy: me._id }).sort({ createdAt: -1 }).lean();
  res.json(list);
});

/* =========================
 * TOURNAMENTS I JOINED (auth)
 * GET /api/v1/tournaments/joined
 * ========================= */
router.get("/tournaments/joined", verifyToken, async (req, res) => {
  try {
    await refreshStatusesInDb(); // ✅ keeps DB correct for filters (except manual)

    if (!mongoose.Types.ObjectId.isValid(req.userId)) {
      return res.json([]);
    }

    const me = await User.findById(req.userId).lean();
    if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

    const myTeams = await Team.find({ user: me._id }).select("tournament").lean();
    const tids = myTeams.map((t) => t.tournament);
    const list = await Tournament.find({ _id: { $in: tids } }).sort({ createdAt: -1 }).lean();
    res.json(list);
  } catch (e) {
    console.error("Joined list error:", e);
    res.status(500).json({ message: "Failed to fetch joined tournaments" });
  }
});

/* =========================
 * ORGANIZER: list teams for a tournament
 * GET /api/v1/tournaments/:id/teams
 * ========================= */
router.get("/tournaments/:id/teams", verifyToken, async (req, res) => {
  try {
    const tid = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(tid)) {
      return res.status(400).json({ message: "Invalid tournament id" });
    }

    const me = await User.findById(req.userId).lean();
    if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

    const t = await Tournament.findById(tid).lean();
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    if (String(t.createdBy) !== String(me._id)) {
      return res.status(403).json({ message: "Forbidden: not your tournament" });
    }

    const teams = await Team.find({ tournament: t._id })
      .sort({ createdAt: -1 })
      .select("teamName captainName captainPhone userEmail createdAt")
      .lean();

    return res.json({ tournament: t, teams, count: teams.length });
  } catch (e) {
    console.error("Organizer teams error:", e);
    return res.status(500).json({ message: "Failed to fetch teams" });
  }
});

/* =========================
 * JOIN a tournament (auth)
 * POST /api/v1/tournaments/:id/join
 * ========================= */
router.post("/tournaments/:id/join", verifyToken, async (req, res) => {
  try {
    console.log("JOIN_HIT", { id: req.params.id, body: req.body, userId: req.userId });

    const me = await User.findById(req.userId).lean();
    if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

    const t = await Tournament.findById(req.params.id).lean();
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    // ✅ block joining unless upcoming (respects manual status because we no longer auto-refresh those)
    if (String(t.status || "").toLowerCase() !== "upcoming") {
      return res.status(400).json({ message: `Cannot join. Tournament is ${t.status || "not upcoming"}` });
    }

    const teamName = String(req.body.teamName ?? "").trim();
    const captainName = String(req.body.captainName ?? req.body.leaderName ?? "").trim();
    const captainPhone = normalizePhone(req.body.captainPhone ?? req.body.leaderPhone ?? "");

    if (!teamName || !captainName || !captainPhone) {
      return res
        .status(400)
        .json({ message: "teamName, captainName and captainPhone are required" });
    }

    if (!isPhoneValid(captainPhone)) {
      return res.status(400).json({
        message:
          "Invalid phone number. Use 7–20 chars (digits, +, space, -, parentheses).",
      });
    }

    const current = await Team.countDocuments({ tournament: t._id });
    const cap = Number(t.totalTeams || 0);
    if (cap > 0 && current >= cap) {
      return res.status(409).json({ message: "Tournament is full", joinedCount: current });
    }

    const exists = await Team.exists({ tournament: t._id, user: me._id });
    if (exists) {
      return res.status(409).json({ message: "Already joined", joinedCount: current });
    }

    const team = await Team.create({
      tournament: t._id,
      user: me._id,
      userEmail: me.email.toLowerCase(),
      teamName,
      captainName,
      captainPhone,
    });

    await Tournament.updateOne(
      { _id: t._id },
      {
        $push: {
          registrations: {
            user: me._id,
            teamName,
            leaderName: captainName,
            leaderPhone: captainPhone,
            userEmail: me.email.toLowerCase(),
            joinedAt: new Date(),
          },
        },
        $inc: { currentTeams: 1 },
      }
    );

    await User.updateOne({ _id: me._id }, { $addToSet: { joinedTournaments: t._id } });

    const joinedCount = await Team.countDocuments({ tournament: t._id });

    return res.status(201).json({
      message: "Joined successfully",
      team,
      joinedCount,
    });
  } catch (e) {
    console.error("JOIN_ERROR", e);

    if (e?.name === "ValidationError") {
      return res.status(400).json({
        message: e.message || "Validation error",
        error: "VALIDATION_ERROR",
      });
    }

    if (e?.code === 11000) {
      return res.status(409).json({ message: "Already joined" });
    }

    return res.status(500).json({
      message: "Failed to join tournament",
      error: String(e?.message || e),
    });
  }
});

/* =========================
 * PUBLIC details
 * GET /api/v1/tournaments/:id
 * ========================= */
router.get("/tournaments/:id", async (req, res) => {
  try {
    await refreshStatusesInDb();

    const t = await Tournament.findById(req.params.id).lean();
    if (!t) return res.status(404).json({ message: "Tournament not found" });
    res.json(t);
  } catch {
    res.status(404).json({ message: "Tournament not found" });
  }
});

/* =========================
 * UPDATE tournament (auth, organizer)
 * PUT /api/v1/tournaments/:id
 * ========================= */
router.put(
  "/tournaments/:id",
  verifyToken,
  upload.fields([{ name: "poster" }, { name: "ruleBook" }]),
  async (req, res) => {
    try {
      const me = await User.findById(req.userId).lean();
      if (!me) return res.status(401).json({ message: "Unauthorized: user not found" });

      const t = await Tournament.findById(req.params.id);
      if (!t) return res.status(404).json({ message: "Tournament not found" });
      if (String(t.createdBy) !== String(me._id)) {
        return res.status(403).json({ message: "Forbidden: not your tournament" });
      }

      const fields = [
        "name",
        "sport",
        "totalTeams",
        "teamSize",
        "entryFee",
        "endDate",
        "startDate",
        "tournamentEndDate",
        "prizeMoney",
        "location",
        "status",
        "locationName",

        "organizerPhone",
        "ballType",
        "ageGroup",
        "esportGame",
      ];

      fields.forEach((k) => {
        if (req.body[k] !== undefined) t[k] = req.body[k];
      });

      // ✅ keep teamSize correct type after update
      if (req.body.teamSize !== undefined) {
        const sportNow = String(req.body.sport ?? t.sport ?? "").trim();
        t.teamSize =
          sportNow === "Esport"
            ? String(req.body.teamSize ?? "").trim()
            : Number(req.body.teamSize || 0);
      }

      if (req.files?.poster?.[0]) t.poster = req.files.poster[0].path;
      if (req.files?.ruleBook?.[0]) t.ruleBook = req.files.ruleBook[0].path;

      // ✅ IMPORTANT:
      // If organiser explicitly sets status to upcoming/ongoing/completed/cancelled
      // => SAVE IT and mark manual so nothing overrides it later.
      const allowed = new Set(["upcoming", "ongoing", "completed", "cancelled"]);
      const raw = req.body.status;

      if (raw !== undefined) {
        const st = String(raw ?? "").trim().toLowerCase();

        // ✅ ignore empty status (do not overwrite)
        if (st) {
          if (allowed.has(st)) {
            t.status = st;
            t.statusManual = true; // ✅ this is the main fix
          }
        }
      }

      // ✅ If NOT manual and NOT cancelled, keep auto status from dates (same behavior as before)
      const cur = String(t.status || "").trim().toLowerCase();
      if (cur === "cancelled") {
        t.status = "cancelled";
        t.statusManual = true;
      } else if (t.statusManual !== true) {
        t.status = computeStatus(t.startDate, t.tournamentEndDate, t.endDate);
      }

      await t.save();
      res.json({ message: "Updated", tournament: t.toObject() });
    } catch (e) {
      console.error("Update tournament error:", e);
      res.status(500).json({ message: "Failed to update tournament" });
    }
  }
);

// باقي code same as your file (no changes below)
export default router;
