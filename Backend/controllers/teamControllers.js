// Backend/controllers/teamController.js
import mongoose from "mongoose";
import Team from "../Models/Team.js";

export const countForTournament = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id || ""))) {
      return res.json({ count: 0 });
    }

    const count = await Team.countDocuments({ tournament: id });
    return res.json({ count });
  } catch {
    return res.status(500).json({ message: "Failed to count teams" });
  }
};

export const statusForTournament = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(id || ""))) {
      return res.json({ count: 0, joinedByMe: false });
    }

    // ✅ support different auth middleware shapes
    const userId = req.user?._id || req.user?.id || null;
    const userEmailRaw =
      req.user?.email || req.userEmail || req.user?.userEmail || "";
    const userEmail = String(userEmailRaw || "").toLowerCase().trim();

    const countPromise = Team.countDocuments({ tournament: id });

    // ✅ joined check by userId OR by email (for safety)
    const joinedPromise = userId
      ? Team.exists({ tournament: id, user: userId })
      : userEmail
      ? Team.exists({ tournament: id, userEmail })
      : Promise.resolve(false);

    const [count, mine] = await Promise.all([countPromise, joinedPromise]);

    return res.json({ count, joinedByMe: !!mine });
  } catch {
    return res.status(500).json({ message: "Failed to fetch team status" });
  }
};

export const bulkCounts = async (req, res) => {
  try {
    const raw = String(req.query.ids || "").trim();
    if (!raw) return res.json({ counts: {} });

    const ids = raw
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

    if (ids.length === 0) return res.json({ counts: {} });

    const validIds = ids.filter((x) => mongoose.Types.ObjectId.isValid(x));
    const objIds = validIds.map((x) => new mongoose.Types.ObjectId(x));

    const rows =
      objIds.length === 0
        ? []
        : await Team.aggregate([
            { $match: { tournament: { $in: objIds } } },
            { $group: { _id: "$tournament", count: { $sum: 1 } } },
          ]);

    const counts = {};
    for (const r of rows) counts[String(r._id)] = Number(r.count || 0);

    // ensure 0s exist too
    for (const tid of ids) {
      if (counts[tid] == null) counts[tid] = 0;
    }

    return res.json({ counts });
  } catch {
    return res.status(500).json({ message: "Failed to fetch bulk counts" });
  }
};
