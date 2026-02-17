// routes/adminRoutes.js
import { Router } from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

import verifyAdmin from "../middleware/adminMiddleware.js";
import Tournament from "../Models/Tournament.js";
import User from "../Models/User.js";
import Blog from "../Models/Blog.js";
import BlockedEmail from "../Models/BlockedEmail.js";

const router = Router();

// uploads
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

const normalizeEmail = (v) => String(v || "").trim().toLowerCase();

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

async function makeUniqueSlug(base) {
  let slug = slugify(base);
  if (!slug) slug = `blog-${Date.now()}`;
  const exists = await Blog.exists({ slug });
  if (!exists) return slug;
  let i = 2;
  while (await Blog.exists({ slug: `${slug}-${i}` })) i += 1;
  return `${slug}-${i}`;
}

// ===== Admin: tournaments =====
router.get("/admin/tournaments", verifyAdmin, async (_req, res) => {
  try {
    const list = await Tournament.find().sort({ createdAt: -1 }).lean();
    res.json(list || []);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch tournaments" });
  }
});

router.patch("/admin/tournaments/:id/cancel", verifyAdmin, async (req, res) => {
  try {
    const tid = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(tid)) {
      return res.status(400).json({ message: "Invalid tournament id" });
    }
    const t = await Tournament.findById(tid);
    if (!t) return res.status(404).json({ message: "Tournament not found" });
    t.status = "cancelled";
    t.statusManual = true;
    await t.save();
    return res.json({ message: "Tournament cancelled", tournament: t.toObject() });
  } catch (e) {
    res.status(500).json({ message: "Failed to cancel tournament" });
  }
});

// ===== Admin: users/organizers =====
router.get("/admin/users", verifyAdmin, async (_req, res) => {
  try {
    const list = await User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
    res.json(list || []);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

router.get("/admin/organizers", verifyAdmin, async (_req, res) => {
  try {
    const rows = await Tournament.aggregate([
      { $match: { createdBy: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: "$createdBy",
          email: { $first: "$createdByEmail" },
          tournamentsCount: { $sum: 1 },
          latestCreatedAt: { $max: "$createdAt" },
        },
      },
      { $sort: { latestCreatedAt: -1 } },
    ]);

    const ids = rows.map((r) => r._id).filter(Boolean);
    const users = await User.find({ _id: { $in: ids } }, { passwordHash: 0 }).lean();
    const map = new Map(users.map((u) => [String(u._id), u]));

    const out = rows.map((r) => {
      const user = map.get(String(r._id)) || {};
      return {
        _id: r._id,
        email: r.email || user.email || "",
        name: user.name || "",
        tournamentsCount: r.tournamentsCount || 0,
        isBlocked: Boolean(user.isBlocked),
        latestCreatedAt: r.latestCreatedAt,
      };
    });

    res.json(out);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch organizers" });
  }
});

// ===== Admin: blocklist =====
router.get("/admin/blocklist", verifyAdmin, async (_req, res) => {
  try {
    const list = await BlockedEmail.find().sort({ createdAt: -1 }).lean();
    res.json(list || []);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch blocklist" });
  }
});

router.post("/admin/blocklist", verifyAdmin, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const reason = String(req.body.reason || "").trim();
    if (!email) return res.status(400).json({ message: "Email is required" });

    await BlockedEmail.updateOne(
      { email },
      { $set: { email, reason, blockedBy: "admin" } },
      { upsert: true }
    );

    await User.updateOne(
      { email },
      { $set: { isBlocked: true, blockedReason: reason, blockedAt: new Date() } }
    );

    res.json({ message: "Blocked", email });
  } catch (e) {
    res.status(500).json({ message: "Failed to block email" });
  }
});

router.delete("/admin/blocklist/:email", verifyAdmin, async (req, res) => {
  try {
    const email = normalizeEmail(req.params.email);
    if (!email) return res.status(400).json({ message: "Email is required" });

    await BlockedEmail.deleteOne({ email });
    await User.updateOne(
      { email },
      { $set: { isBlocked: false, blockedReason: "", blockedAt: null } }
    );

    res.json({ message: "Unblocked", email });
  } catch (e) {
    res.status(500).json({ message: "Failed to unblock email" });
  }
});

// ===== Admin: blogs =====
router.get("/admin/blogs", verifyAdmin, async (_req, res) => {
  try {
    const list = await Blog.find().sort({ createdAt: -1 }).lean();
    res.json(list || []);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch blogs" });
  }
});

router.get("/admin/blogs/:id", verifyAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid blog id" });
    }
    const blog = await Blog.findById(id).lean();
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch blog" });
  }
});

router.post("/admin/blogs", verifyAdmin, upload.single("coverImage"), async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const excerpt = String(req.body.excerpt || "").trim();
    const content = String(req.body.content || "").trim();
    const tags = String(req.body.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const category = String(req.body.category || "").trim();
    const author = String(req.body.author || "").trim() || "Khel Team";
    const readTime = Number(req.body.readTime || 0);
    const isPublished = String(req.body.isPublished || "true") !== "false";
    const isFeatured = String(req.body.isFeatured || "false") === "true";
    const publishedAt = req.body.publishedAt ? new Date(req.body.publishedAt) : new Date();

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const slug = await makeUniqueSlug(title);
    const coverImage = req.file?.path || "";

    const blog = await Blog.create({
      title,
      slug,
      excerpt,
      content,
      coverImage,
      tags,
      category,
      author,
      readTime,
      isPublished,
      isFeatured,
      publishedAt,
    });

    res.json({ message: "Blog created", blog });
  } catch (e) {
    res.status(500).json({ message: "Failed to create blog" });
  }
});

router.put("/admin/blogs/:id", verifyAdmin, upload.single("coverImage"), async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid blog id" });
    }

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const title = String(req.body.title || blog.title).trim();
    const excerpt = String(req.body.excerpt ?? blog.excerpt ?? "").trim();
    const content = String(req.body.content || blog.content).trim();
    const tags = String(req.body.tags || blog.tags?.join(",") || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const category = String(req.body.category ?? blog.category ?? "").trim();
    const author = String(req.body.author ?? blog.author ?? "Khel Team").trim();
    const readTime = Number(req.body.readTime ?? blog.readTime ?? 0);
    const isPublished = String(req.body.isPublished ?? blog.isPublished ?? "true") !== "false";
    const isFeatured = String(req.body.isFeatured ?? blog.isFeatured ?? "false") === "true";
    const publishedAt = req.body.publishedAt ? new Date(req.body.publishedAt) : blog.publishedAt;

    blog.title = title;
    blog.excerpt = excerpt;
    blog.content = content;
    blog.tags = tags;
    blog.category = category;
    blog.author = author;
    blog.readTime = readTime;
    blog.isPublished = isPublished;
    blog.isFeatured = isFeatured;
    blog.publishedAt = publishedAt;

    if (req.file?.path) {
      blog.coverImage = req.file.path;
    }

    await blog.save();
    res.json({ message: "Blog updated", blog });
  } catch (e) {
    res.status(500).json({ message: "Failed to update blog" });
  }
});

router.delete("/admin/blogs/:id", verifyAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid blog id" });
    }
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    await Blog.deleteOne({ _id: id });
    res.json({ message: "Blog deleted" });
  } catch (e) {
    res.status(500).json({ message: "Failed to delete blog" });
  }
});

export default router;
