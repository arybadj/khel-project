// routes/blogRoutes.js
import { Router } from "express";
import Blog from "../Models/Blog.js";

const router = Router();

// Public: list published blogs
router.get("/blogs", async (req, res) => {
  try {
    const featuredOnly = String(req.query.featured || "") === "true";
    const limit = Number(req.query.limit || 0);
    const query = { isPublished: true, ...(featuredOnly ? { isFeatured: true } : {}) };

    let cursor = Blog.find(query, { comments: 0 }).sort({
      publishedAt: -1,
      createdAt: -1,
    });
    if (limit > 0) cursor = cursor.limit(limit);

    const list = await cursor.lean();
    res.json(list || []);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch blogs" });
  }
});

// Public: get blog by slug
router.get("/blogs/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const blog = await Blog.findOneAndUpdate(
      { slug, isPublished: true },
      { $inc: { views: 1 } },
      { new: true, projection: { comments: 0 } }
    ).lean();
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch blog" });
  }
});

router.post("/blogs/:slug/like", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const blog = await Blog.findOneAndUpdate(
      { slug, isPublished: true },
      { $inc: { likes: 1 } },
      { new: true, projection: { comments: 0 } }
    ).lean();
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json({ likes: blog.likes || 0 });
  } catch (e) {
    res.status(500).json({ message: "Failed to like blog" });
  }
});

router.post("/blogs/:slug/comments", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const message = String(req.body.message || "").trim();

    if (!name || !message) {
      return res.status(400).json({ message: "Name and comment are required" });
    }

    const blog = await Blog.findOneAndUpdate(
      { slug, isPublished: true },
      { $push: { comments: { name, email, message } } },
      { new: true }
    ).lean();
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json({ message: "Comment added" });
  } catch (e) {
    res.status(500).json({ message: "Failed to add comment" });
  }
});

export default router;
