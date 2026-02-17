// Backend/routes/form.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";

import Tournament from "../Models/Tournament.js";
import User from "../Models/User.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

const toPosix = (p) => p.replace(/\\/g, "/");

// ✅ same validation as your tournamentRoutes.js
const normalizePhone = (v) => String(v ?? "").trim();
const isPhoneValid = (phone) => {
  const p = normalizePhone(phone);
  if (p.length < 7 || p.length > 20) return false;
  return /^[0-9+\-\s()]{7,20}$/.test(p);
};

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
        locationLat,
        locationLng,
        locationName,
        addressLabel,

        // ✅ NEW
        organizerPhone,
        ballType,
        ageGroup,
        esportGame,
      } = req.body;

      if (!name || !sport) return res.status(400).json({ message: "name and sport are required." });
      if (!location) return res.status(400).json({ message: "location is required." });

      // ✅ required organizer phone + validate
      const orgPhone = normalizePhone(organizerPhone);
      if (!orgPhone) return res.status(400).json({ message: "organizerPhone is required." });
      if (!isPhoneValid(orgPhone)) {
        return res.status(400).json({
          message: "Invalid organizer phone. Use 7–20 chars (digits, +, space, -, parentheses).",
        });
      }

      const sportTrim = String(sport).trim();

      // ✅ Conditional required checks
      if (sportTrim === "Cricket" && !String(ballType ?? "").trim()) {
        return res.status(400).json({ message: "ballType is required for Cricket." });
      }
      if (sportTrim === "Esport" && !String(esportGame ?? "").trim()) {
        return res.status(400).json({ message: "esportGame is required for Esport." });
      }
      if (sportTrim !== "Esport" && !String(ageGroup ?? "").trim()) {
        return res.status(400).json({ message: "ageGroup is required (except Esport)." });
      }

      const lat = locationLat !== undefined ? parseFloat(locationLat) : NaN;
      const lng = locationLng !== undefined ? parseFloat(locationLng) : NaN;
      const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

      // ✅ teamSize: Esport string else number
      const teamSizeValue =
        sportTrim === "Esport"
          ? String(teamSize ?? "").trim()
          : Number(teamSize || 0);

      const t = new Tournament({
        name: String(name).trim(),
        sport: sportTrim,
        totalTeams: Number(totalTeams || 0),
        teamSize: teamSizeValue,
        entryFee: Number(entryFee || 0),
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        tournamentEndDate: tournamentEndDate ? new Date(tournamentEndDate) : undefined,
        location: String(location).trim(),
        locationName: String(locationName ?? addressLabel ?? "").trim(),
        prizeMoney: Number(prizeMoney || 0),

        // ✅ save new fields
        organizerPhone: orgPhone,
        ballType: sportTrim === "Cricket" ? String(ballType ?? "").trim() : "",
        ageGroup: sportTrim !== "Esport" ? String(ageGroup ?? "").trim() : "",
        esportGame: sportTrim === "Esport" ? String(esportGame ?? "").trim() : "",

        locationGeo: hasCoords ? { type: "Point", coordinates: [lng, lat] } : undefined,

        poster: req.files?.poster?.[0]?.path ? toPosix(req.files.poster[0].path) : undefined,
        ruleBook: req.files?.ruleBook?.[0]?.path ? toPosix(req.files.ruleBook[0].path) : undefined,

        createdBy: me._id,
        createdByEmail: String(me.email).toLowerCase(),
      });

      await t.save();
      res.json({ message: "Tournament created successfully!", tournament: t });
    } catch (error) {
      console.error("Error saving tournament:", error);
      res.status(500).json({ message: "Failed to create tournament" });
    }
  }
);

export default router;
