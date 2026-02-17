// Backend/Models/Tournament.js
import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    teamName: { type: String, required: true, trim: true },
    leaderName: { type: String, required: true, trim: true },
    leaderPhone: { type: String, required: true, trim: true },
    userEmail: { type: String, default: "", trim: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// ✅ GeoJSON sub-schema (optional)
const geoSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Point"], required: true },
    coordinates: {
      type: [Number], // [lng, lat]
      required: true,
      validate: {
        validator(v) {
          return (
            Array.isArray(v) &&
            v.length === 2 &&
            Number.isFinite(v[0]) &&
            Number.isFinite(v[1])
          );
        },
        message: "locationGeo.coordinates must be [lng, lat] numbers",
      },
    },
  },
  { _id: false }
);

function computeStatus(startDate, tournamentEndDate, registrationEndDate) {
  const now = new Date();

  const s = startDate ? new Date(startDate) : null;
  const endValue = tournamentEndDate || registrationEndDate;
  const e = endValue ? new Date(endValue) : null;

  const sOk = s && !Number.isNaN(s.getTime());
  const eOk = e && !Number.isNaN(e.getTime());

  // If no valid dates, default upcoming (safe)
  if (!sOk && !eOk) return "upcoming";

  // If only endDate exists
  if (!sOk && eOk) {
    if (now <= e) return "ongoing";
    return "completed";
  }

  // If only startDate exists
  if (sOk && !eOk) {
    if (now < s) return "upcoming";
    return "ongoing";
  }

  // Both valid
  if (now < s) return "upcoming";
  if (now >= s && now <= e) return "ongoing";
  return "completed";
}

const tournamentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sport: { type: String, required: true, trim: true },

    totalTeams: { type: Number, default: 0 },

    // ✅ IMPORTANT: Esport needs "Solo/Duo/Squad"
    teamSize: { type: mongoose.Schema.Types.Mixed, default: 0 },

    entryFee: { type: Number, default: 0 },

    startDate: { type: Date }, // tournament start date
    endDate: { type: Date }, // registration end date
    tournamentEndDate: { type: Date },

    poster: { type: String, default: "" },
    ruleBook: { type: String, default: "" },

    location: { type: String, default: "" },
    locationName: { type: String, default: "" },

    locationGeo: { type: geoSchema, default: undefined },

    prizeMoney: { type: Number, default: 0 },

    // ✅ Status stored in DB (this fixes cancelled filter)
    status: {
      type: String,
      trim: true,
      lowercase: true,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },

    // ✅ NEW: manual override flag (so upcoming/ongoing/completed also persist like cancelled)
    statusManual: { type: Boolean, default: false },

    // ✅ NEW FIELDS
    organizerPhone: { type: String, default: "", trim: true },
    ballType: { type: String, default: "", trim: true },
    ageGroup: { type: String, default: "", trim: true },
    esportGame: { type: String, default: "", trim: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdByEmail: { type: String, default: "" },

    currentTeams: { type: Number, default: 0 },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    registrations: [registrationSchema],
  },
  { timestamps: true }
);

tournamentSchema.index(
  { locationGeo: "2dsphere" },
  { partialFilterExpression: { locationGeo: { $exists: true } } }
);

// ✅ Auto-update status from dates BUT never override "cancelled" OR manual status
tournamentSchema.pre("save", function (next) {
  try {
    const cur = String(this.status || "").trim().toLowerCase();

    // organiser cancelled stays cancelled
    if (cur === "cancelled") return next();

    // ✅ if organizer manually set status, keep it
    if (this.statusManual === true) return next();

    this.status = computeStatus(this.startDate, this.tournamentEndDate, this.endDate);
    return next();
  } catch (e) {
    return next();
  }
});

export default mongoose.model("Tournament", tournamentSchema);
