// Models/Team.js
import mongoose from "mongoose";

const { Schema } = mongoose;

const TeamSchema = new Schema(
  {
    // tournament this team belongs to
    tournament: {
      type: Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
      index: true,
    },

    // user who created/joined the team
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // store email for fast reads (status endpoint)
    userEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    teamName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    // ✅ Keep your new naming (captainName/captainPhone)
    captainName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    captainPhone: {
      type: String,
      required: true,
      trim: true,
      minlength: 7,
      maxlength: 20,
      validate: {
        validator: function (v) {
          // basic international/india safe pattern
          // allows: +, digits, space, -, ()
          return /^[0-9+\-\s()]{7,20}$/.test(String(v || "").trim());
        },
        message: "Invalid captainPhone format",
      },
    },

    /**
     * ✅ Backward compatibility fields (optional)
     * If any old FE/backend still sends leaderName/leaderPhone,
     * you can store them too without breaking.
     *
     * You DON'T need to use these in new code.
     */
    leaderName: { type: String, trim: true, default: "" },
    leaderPhone: { type: String, trim: true, default: "" },

    /**
     * ✅ Optional compatibility with older logic:
     * Some codebases use createdBy/createdByEmail in Team docs.
     * Keeping these avoids surprises.
     */
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    createdByEmail: { type: String, trim: true, lowercase: true, default: "" },
  },
  { timestamps: true }
);

/** ✅ Always normalize email fields */
TeamSchema.pre("validate", function (next) {
  if (this.userEmail) this.userEmail = String(this.userEmail).toLowerCase().trim();
  if (this.createdByEmail) this.createdByEmail = String(this.createdByEmail).toLowerCase().trim();

  // If old fields came, copy into new fields if missing
  if (!this.captainName && this.leaderName) this.captainName = this.leaderName;
  if (!this.captainPhone && this.leaderPhone) this.captainPhone = this.leaderPhone;

  // If new fields came, also copy into old fields (optional)
  if (!this.leaderName && this.captainName) this.leaderName = this.captainName;
  if (!this.leaderPhone && this.captainPhone) this.leaderPhone = this.captainPhone;

  // createdBy compatibility
  if (!this.createdBy && this.user) this.createdBy = this.user;
  if (!this.createdByEmail && this.userEmail) this.createdByEmail = this.userEmail;

  next();
});

/** ✅ One team per user per tournament (hard guarantee) */
TeamSchema.index({ tournament: 1, user: 1 }, { unique: true });

/** ✅ Fast counts per tournament */
TeamSchema.index({ tournament: 1, createdAt: -1 });

/** ✅ Fast "did user join?" */
TeamSchema.index({ tournament: 1, userEmail: 1 });

export default mongoose.model("Team", TeamSchema);
// collection name will be: "teams"
