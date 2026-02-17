// Backend/controllers/tournamentController.js
import Tournament from "../Models/Tournament.js";
import Team from "../Models/Team.js";

// ✅ Same logic as model (kept here too for query-time updates)
function computeStatus({ status, startDate, endDate, tournamentEndDate }) {
  const cur = String(status || "").trim().toLowerCase();
  if (cur === "cancelled") return "cancelled";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = startDate ? new Date(startDate) : null;
  const endValue = tournamentEndDate || endDate;
  const end = endValue ? new Date(endValue) : null;

  const startOk = start instanceof Date && !Number.isNaN(start.getTime());
  const endOk = end instanceof Date && !Number.isNaN(end.getTime());

  if (startOk && start > today) return "upcoming";
  if (endOk && end < today) return "completed";

  if (startOk && endOk && start <= today && today <= end) return "ongoing";
  if (endOk && end >= today) return "ongoing";

  return "upcoming";
}

// ✅ helper: update statuses in DB without touching cancelled OR manual
async function lazyFixStatuses(list) {
  const updates = [];
  for (const t of list) {
    // ✅ do not touch cancelled tournaments
    if (String(t.status || "").toLowerCase() === "cancelled") continue;

    // ✅ do not touch manual tournaments
    if (t.statusManual === true) continue;

    const next = computeStatus({
      status: t.status,
      startDate: t.startDate,
      endDate: t.endDate,
      tournamentEndDate: t.tournamentEndDate,
    });

    if (String(t.status || "").toLowerCase() !== next) {
      updates.push(Tournament.updateOne({ _id: t._id }, { $set: { status: next } }));
    }
  }
  if (updates.length) await Promise.allSettled(updates);
}

export const getAllTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find().sort({ createdAt: -1 });

    // ✅ keep DB updated automatically (lazy update)
    await lazyFixStatuses(tournaments);

    // Return fresh statuses (manual/cancelled preserved)
    const out = tournaments.map((t) => {
      const obj = t.toObject();

      const cur = String(obj.status || "").trim().toLowerCase();
      if (cur === "cancelled" || obj.statusManual === true) {
        return obj; // ✅ keep stored status
      }

      obj.status = computeStatus({
        status: obj.status,
        startDate: obj.startDate,
        endDate: obj.endDate,
        tournamentEndDate: obj.tournamentEndDate,
      });
      return obj;
    });

    res.json(out);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching tournaments",
      error: err.message,
    });
  }
};

export const getTournamentById = async (req, res) => {
  try {
    const t = await Tournament.findById(req.params.id);
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    const cur = String(t.status || "").trim().toLowerCase();

    // ✅ update DB if needed (except cancelled/manual)
    if (cur !== "cancelled" && t.statusManual !== true) {
      const next = computeStatus({
        status: t.status,
        startDate: t.startDate,
        endDate: t.endDate,
        tournamentEndDate: t.tournamentEndDate,
      });

      if (String(t.status || "").toLowerCase() !== next) {
        t.status = next;
        await t.save();
      }
    }

    res.json(t);
  } catch (err) {
    res.status(500).json({ message: "Error fetching tournament", error: err.message });
  }
};

export const createTournament = async (req, res) => {
  try {
    // If you use multer/form-data, req.body will be strings
    const payload = { ...req.body };

    // normalize
    if (payload.status) payload.status = String(payload.status).trim().toLowerCase();

    // ✅ status auto
    payload.status = computeStatus({
      status: payload.status,
      startDate: payload.startDate,
      endDate: payload.endDate,
      tournamentEndDate: payload.tournamentEndDate,
    });

    // ✅ default auto mode
    payload.statusManual = false;

    // If you store uploaded files:
    if (req.files?.poster?.[0]) payload.poster = req.files.poster[0].path;
    if (req.files?.ruleBook?.[0]) payload.ruleBook = req.files.ruleBook[0].path;
    if (req.file?.poster) payload.poster = req.file.poster.path;

    const created = await Tournament.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: "Error creating tournament", error: err.message });
  }
};

export const updateTournament = async (req, res) => {
  try {
    const t = await Tournament.findById(req.params.id);
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    const body = { ...req.body };

    // ✅ Update allowed fields
    const allowed = [
      "name",
      "sport",
      "totalTeams",
      "teamSize",
      "entryFee",
      "startDate",
      "endDate",
      "tournamentEndDate",
      "prizeMoney",
      "location",
      "locationName",
      "organizerPhone",
      "ballType",
      "ageGroup",
      "esportGame",
      "status",
    ];

    for (const k of allowed) {
      if (body[k] === undefined) continue;

      // ✅ don't overwrite status with empty string
      if (k === "status" && (!body[k] || String(body[k]).trim() === "")) continue;

      // normalize status
      if (k === "status") {
        t.status = String(body.status).trim().toLowerCase();
        t.statusManual = true; // ✅ main fix
        continue;
      }

      t[k] = body[k];
    }

    // files (if you use multer)
    if (req.files?.poster?.[0]) t.poster = req.files.poster[0].path;
    if (req.files?.ruleBook?.[0]) t.ruleBook = req.files.ruleBook[0].path;

    // ✅ Auto status ONLY when not manual and not cancelled
    const cur = String(t.status || "").trim().toLowerCase();
    if (cur !== "cancelled" && t.statusManual !== true) {
      t.status = computeStatus({
        status: t.status,
        startDate: t.startDate,
        endDate: t.endDate,
        tournamentEndDate: t.tournamentEndDate,
      });
    } else if (cur === "cancelled") {
      t.statusManual = true;
      t.status = "cancelled";
    }

    await t.save();
    res.json({ tournament: t });
  } catch (err) {
    res.status(400).json({ message: "Error updating tournament", error: err.message });
  }
};

// ✅ JOIN TOURNAMENT (stores in MongoDB "teams" collection)
export const joinTournament = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userEmail = String(req.user?.email || "").toLowerCase().trim();

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const t = await Tournament.findById(req.params.id);
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    // ✅ respect manual status if set
    const effective =
      t.statusManual === true
        ? String(t.status || "").trim().toLowerCase()
        : computeStatus({
            status: t.status,
            startDate: t.startDate,
            endDate: t.endDate,
            tournamentEndDate: t.tournamentEndDate,
          });

    if (String(t.status || "").trim().toLowerCase() === "cancelled" || effective === "cancelled") {
      const joinedCount = await Team.countDocuments({ tournament: t._id });
      return res.status(409).json({
        code: "CANCELLED",
        message: "Tournament is cancelled",
        joinedCount,
      });
    }

    if (effective !== "upcoming") {
      const joinedCount = await Team.countDocuments({ tournament: t._id });
      return res.status(409).json({
        code: "NOT_UPCOMING",
        message: `Tournament is ${effective}`,
        joinedCount,
      });
    }

    const { teamName, captainName, captainPhone } = req.body;

    if (!String(teamName || "").trim() || !String(captainName || "").trim() || !String(captainPhone || "").trim()) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // already joined?
    const already = await Team.exists({ tournament: t._id, user: userId });
    if (already) {
      const joinedCount = await Team.countDocuments({ tournament: t._id });
      return res.status(409).json({
        code: "ALREADY_JOINED",
        message: "You already joined this tournament",
        joinedCount,
        joinedByMe: true,
      });
    }

    // full?
    const totalTeams = Number(t.totalTeams || 0);
    const joinedCount = await Team.countDocuments({ tournament: t._id });

    if (totalTeams > 0 && joinedCount >= totalTeams) {
      return res.status(409).json({
        code: "FULL",
        message: "Tournament is full",
        joinedCount,
      });
    }

    await Team.create({
      tournament: t._id,
      user: userId,
      userEmail: userEmail || "unknown@example.com",
      teamName: String(teamName).trim(),
      captainName: String(captainName).trim(),
      captainPhone: String(captainPhone).trim(),
    });

    return res.json({
      message: "Joined successfully",
      joinedCount: joinedCount + 1,
      joinedByMe: true,
    });
  } catch (err) {
    if (String(err?.code) === "11000") {
      const joinedCount = await Team.countDocuments({ tournament: req.params.id });
      return res.status(409).json({
        code: "ALREADY_JOINED",
        message: "You already joined this tournament",
        joinedCount,
        joinedByMe: true,
      });
    }
    return res.status(500).json({ message: "Failed to join tournament", error: err.message });
  }
};

// ✅ ORGANIZER: my tournaments (used by OrganizerDashboard)
export const getMyTournaments = async (req, res) => {
  try {
    const email = String(req.user?.email || "").toLowerCase().trim();

    const query = email
      ? { $or: [{ createdByEmail: email }, { organizerEmail: email }, { userEmail: email }] }
      : { createdBy: req.user?._id };

    const list = await Tournament.find(query).sort({ createdAt: -1 });

    // attach currentTeams from Team collection
    const ids = list.map((x) => x._id);
    const rows =
      ids.length === 0
        ? []
        : await Team.aggregate([
            { $match: { tournament: { $in: ids } } },
            { $group: { _id: "$tournament", count: { $sum: 1 } } },
          ]);

    const map = {};
    for (const r of rows) map[String(r._id)] = Number(r.count || 0);

    const out = list.map((t) => {
      const obj = t.toObject();
      obj.currentTeams = map[String(obj._id)] || 0;
      return obj;
    });

    res.json(out);
  } catch (err) {
    res.status(500).json({ message: "Error fetching your tournaments", error: err.message });
  }
};

// ✅ USER: joined tournaments list (used by UserDashboard)
export const getJoinedTournaments = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const teams = await Team.find({ user: userId }, { tournament: 1 }).lean();
    const ids = teams.map((x) => x.tournament).filter(Boolean);

    if (ids.length === 0) return res.json([]);

    const list = await Tournament.find({ _id: { $in: ids } }).sort({ createdAt: -1 });

    const rows =
      ids.length === 0
        ? []
        : await Team.aggregate([
            { $match: { tournament: { $in: ids } } },
            { $group: { _id: "$tournament", count: { $sum: 1 } } },
          ]);

    const map = {};
    for (const r of rows) map[String(r._id)] = Number(r.count || 0);

    const out = list.map((t) => {
      const obj = t.toObject();
      obj.currentTeams = map[String(obj._id)] || 0;
      return obj;
    });

    res.json(out);
  } catch (err) {
    res.status(500).json({ message: "Error fetching joined tournaments", error: err.message });
  }
};

// ✅ DELETE tournament + all joined teams (OrganizerDashboard delete)
export const deleteTournament = async (req, res) => {
  try {
    const t = await Tournament.findById(req.params.id);
    if (!t) return res.status(404).json({ message: "Tournament not found" });

    await Team.deleteMany({ tournament: t._id });
    await Tournament.deleteOne({ _id: t._id });

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Error deleting tournament", error: err.message });
  }
};
