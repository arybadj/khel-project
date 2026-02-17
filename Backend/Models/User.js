// Models/User.js
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String },
    passwordHash: { type: String, required: true },
    joinedTournaments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' }],
    isBlocked: { type: Boolean, default: false },
    blockedReason: { type: String, default: "" },
    blockedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('User', UserSchema);
