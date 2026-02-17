// app.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import mongoose from "mongoose";

import tournamentRoutes from "./routes/tournamentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import geoRoutes from "./routes/geoRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";

import Tournament from "./Models/Tournament.js";

dotenv.config();

const app = express();

// ✅ Railway/Reverse proxy friendly (doesn't harm localhost)
app.set("trust proxy", 1);

const PORT = process.env.PORT || 8080;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/khel";

/**
 * ✅ CORS allowlist
 * Use ONE env var name in both local + Railway:
 * CORS_ORIGINS=http://localhost:3000,https://your-vercel-app.vercel.app
 *
 * Fallback: FRONTEND_ORIGIN (older name)
 */
const fromEnv = (process.env.CORS_ORIGINS || process.env.FRONTEND_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// ✅ common dev origins
const ALLOWED = [
  ...fromEnv,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

// ✅ CORS options
const corsOptions = {
  origin(origin, cb) {
    // Allow Postman/curl/server-to-server (no Origin header)
    if (!origin) return cb(null, true);

    // Allow exact matches
    if (ALLOWED.includes(origin)) return cb(null, true);

    // Block others
    return cb(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  exposedHeaders: ["set-cookie"],
  optionsSuccessStatus: 204,
};

// ✅ CORS must be BEFORE routes
app.use(cors(corsOptions));

// ✅ Handle preflight for all routes
app.options("*", cors(corsOptions));

// parsers
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// routes
app.use("/api/v1/geo", geoRoutes);

// static files (posters / PDFs)
app.use("/uploads", express.static("uploads"));

// health
app.get("/api/v1/health", (_req, res) => res.json({ ok: true }));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1", tournamentRoutes);
app.use("/api/v1/teams", teamRoutes);
app.use("/api/v1", blogRoutes);
app.use("/api/v1", adminRoutes);

// ✅ added (ONLY 4 statuses; cancelled not overwritten)
const normalizeStatus = (v) => String(v ?? "").trim().toLowerCase();

const computeTournamentStatus = ({ status, startDate, endDate, tournamentEndDate }) => {
  const cur = normalizeStatus(status);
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
};

const updateStatusesInDb = async () => {
  const list = await Tournament.find(
    { status: { $ne: "cancelled" } },
    { status: 1, startDate: 1, endDate: 1, tournamentEndDate: 1 }
  ).lean();

  const ops = [];
  for (const t of list) {
    const next = computeTournamentStatus({
      status: t.status,
      startDate: t.startDate,
      endDate: t.endDate,
      tournamentEndDate: t.tournamentEndDate,
    });
    if (normalizeStatus(t.status) !== next) {
      ops.push({
        updateOne: {
          filter: { _id: t._id },
          update: { $set: { status: next } },
        },
      });
    }
  }

  if (ops.length) await Tournament.bulkWrite(ops);
};

// ✅ Error handler (very important for debugging CORS + API errors)
app.use((err, _req, res, _next) => {
  // CORS errors come here
  if (err?.message?.startsWith("CORS blocked")) {
    return res.status(403).json({ ok: false, message: err.message });
  }

  console.error("Server error:", err);
  return res.status(500).json({ ok: false, message: "Internal Server Error" });
});

// DB + start
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    console.log("DB name:", mongoose.connection.name);
    console.log(
      "DB host:",
      mongoose.connection.host,
      "port:",
      mongoose.connection.port
    );

    app.listen(PORT, () =>
      console.log(`✅ Backend running on http://localhost:${PORT}`)
    );

    // ✅ auto update statuses every 30 minutes
    setInterval(() => {
      updateStatusesInDb().catch(() => {});
    }, 30 * 60 * 1000);
  })
  .catch((e) => {
    console.error("Mongo connection error:", e);
    process.exit(1);
  });
