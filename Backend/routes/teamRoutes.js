// Backend/routes/teamRoutes.js
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  bulkCounts,
  countForTournament,
  statusForTournament,
} from "../controllers/teamControllers.js";

const router = express.Router();

router.get("/count/:id", countForTournament);

// ✅ status must be authenticated to know "joinedByMe"
router.get("/status/:id", authMiddleware, statusForTournament);

router.get("/counts", bulkCounts);

export default router;
