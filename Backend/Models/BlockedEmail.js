// Models/BlockedEmail.js
import mongoose from "mongoose";

const blockedEmailSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    reason: { type: String, default: "" },
    blockedBy: { type: String, default: "admin" },
  },
  { timestamps: true }
);

export default mongoose.model("BlockedEmail", blockedEmailSchema);
