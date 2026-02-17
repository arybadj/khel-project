import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import ResourceLayout, { IconBadge } from "./ResourceLayout";
import { setJsonLd, setMetaTags } from "../../seo";
import { API_BASE } from "../../api";


export default function BlogPost() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [likeCount, setLikeCount] = useState(0);
  const [liking, setLiking] = useState(false);
  const [comment, setComment] = useState({ name: "", email: "", message: "" });
  const [commentStatus, setCommentStatus] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    fetch(`${API_BASE}/api/v1/blogs/${encodeURIComponent(slug || "")}`)
      .then(async (res) => {
        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {}
        if (!res.ok) throw new Error(data?.message || "Failed to load blog");
        return data;
      })
      .then((data) => {
        if (!alive) return;
        setBlog(data);
        setLikeCount(Number(data?.likes || 0));
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e.message || "Failed to load blog");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    let alive = true;
    fetch(`${API_BASE}/api/v1/blogs?featured=true&limit=4`)
      .then(async (res) => {
        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {}
        if (!res.ok) throw new Error(data?.message || "Failed to load featured blogs");
        return data;
      })
      .then((data) => {
        if (!alive) return;
        setFeatured(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!alive) return;
        setFeatured([]);
      });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!blog) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/blog/${blog.slug}`;
    const cover = blog?.coverImage ? `${API_BASE}/${blog.coverImage}` : "";
    setMetaTags({
      title: `${blog.title} | Khel Blog`,
      description: blog.excerpt || "Read the latest sports insights from Khel.",
      image: cover,
      url,
      type: "article",
    });
    setJsonLd("blog-post", {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.excerpt || "Sports insights and updates from Khel.",
      datePublished: blog.publishedAt,
      dateModified: blog.updatedAt || blog.publishedAt,
      author: {
        "@type": "Person",
        name: blog.author || "Khel Team",
      },
      image: cover ? [cover] : undefined,
      mainEntityOfPage: url,
    });
  }, [blog]);

  const cover = blog?.coverImage ? `${API_BASE}/${blog.coverImage}` : "";
  const paragraphs = useMemo(() => {
    const text = String(blog?.content || "");
    return text
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [blog?.content]);

  const published = blog?.publishedAt
    ? new Date(blog.publishedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  const likeBlog = async () => {
    if (!blog || liking) return;
    setLiking(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/blogs/${blog.slug}/like`, {
        method: "POST",
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {}
      if (!res.ok) throw new Error(data?.message || "Failed to like");
      setLikeCount(Number(data?.likes || 0));
    } catch {}
    setLiking(false);
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!blog) return;
    setCommentStatus("");
    try {
      const res = await fetch(`${API_BASE}/api/v1/blogs/${blog.slug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(comment),
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {}
      if (!res.ok) throw new Error(data?.message || "Failed to submit comment");
      setComment({ name: "", email: "", message: "" });
      setCommentStatus("Thanks! Your comment was sent to the admin.");
    } catch (e2) {
      setCommentStatus(e2.message || "Failed to submit comment");
    }
  };

  return (
    <ResourceLayout
      eyebrow="Blog"
      title={<span className="gradient-text">{blog?.title || "Blog Post"}</span>}
      subtitle={blog?.excerpt || "Fresh insights from the Khel team."}
    >
      {loading && (
        <div className="glass-card rounded-3xl p-12 text-center">
          <div className="inline-flex items-center gap-3">
            <div className="h-5 w-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            <span className="text-gray-300 text-lg">Loading article...</span>
          </div>
        </div>
      )}

      {!loading && err && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-3xl p-12 text-center border border-red-500/30 bg-red-500/5"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
            <svg className="h-8 w-8 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <p className="text-red-300 text-lg font-medium">{err}</p>
        </motion.div>
      )}

      {!loading && !err && blog && (
        <div className="grid gap-6 lg:gap-8 lg:grid-cols-12">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Article Card */}
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass-card rounded-3xl overflow-hidden shadow-2xl"
            >
              {/* Cover Image */}
              {cover && (
                <div className="relative h-56 sm:h-72 md:h-[28rem] overflow-hidden group">
                  <img
                    src={cover}
                    alt={blog.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80" />
                  
                  {/* Floating metadata on image */}
                  <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-sm font-medium">
                        {blog.category || "Updates"}
                      </span>
                      {published && (
                        <span className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 text-sm">
                          {published}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Article Body */}
              <div className="p-6 sm:p-8 lg:p-12">
                {/* Meta Information */}
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8 pb-6 border-b border-white/10">
                  {blog.readTime && (
                    <div className="flex items-center gap-2">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{blog.readTime} min read</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>{blog.views || 0} views</span>
                  </div>
                </div>

                {/* Author Section */}
                <div className="flex items-center gap-4 mb-6 sm:mb-10">
                  <div className="relative">
                    <IconBadge>
                      <svg
                        className="h-5 w-5 text-white"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
                      </svg>
                    </IconBadge>
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-black"></div>
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">
                      {blog.author || "Khel Team"}
                    </p>
                    <p className="text-gray-400 text-sm">Official contributor</p>
                  </div>
                </div>

                {/* Article Content */}
                <div className="prose prose-invert sm:prose-lg max-w-none">
                  {paragraphs.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 mb-4">
                        <svg className="h-8 w-8 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                      </div>
                      <p className="text-gray-400 text-lg">Content coming soon.</p>
                    </div>
                  ) : (
                    paragraphs.map((p, i) => (
                      <p 
                        key={`${p}-${i}`} 
                        className="text-gray-200 leading-relaxed mb-5 sm:mb-6 text-base sm:text-lg"
                        style={{ textAlign: 'left' }}
                      >
                        {p}
                      </p>
                    ))
                  )}
                </div>

                {/* Tags */}
                {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                  <div className="mt-10 pt-8 border-t border-white/10">
                    <div className="flex items-center gap-2 mb-4">
                      <svg className="h-4 w-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                        <line x1="7" y1="7" x2="7.01" y2="7" />
                      </svg>
                      <span className="text-gray-400 text-sm font-medium">Tags:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {blog.tags.map((t) => (
                        <span
                          key={t}
                          className="px-4 py-2 rounded-full text-sm bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20 transition-colors cursor-default"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-10 pt-8 border-t border-white/10">
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      onClick={likeBlog}
                      disabled={liking}
                      className="group px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 text-white hover:from-indigo-600/30 hover:to-purple-600/30 hover:border-indigo-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <svg
                          className={`h-5 w-5 transition-transform ${liking ? 'animate-pulse' : 'group-hover:scale-110'}`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M7 11v9H4a1 1 0 01-1-1v-7a1 1 0 011-1h3z" />
                          <path d="M7 11l3.5-7.5A2 2 0 0112.3 2h1.2a1.5 1.5 0 011.5 1.8L14 11h5a2 2 0 012 2l-1 6a2 2 0 01-2 1H7" />
                        </svg>
                        <span className="font-medium">Like</span>
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-semibold">
                          {likeCount}
                        </span>
                      </span>
                    </button>
                    <div className="flex items-center gap-2 text-gray-400">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                      </svg>
                      <span className="text-sm">Share your thoughts below</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>

            {/* Comment Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass-card rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30">
                  <svg className="h-6 w-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white">Leave a Comment</h3>
              </div>
              
              {commentStatus && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200"
                >
                  <div className="flex items-center gap-2">
                    <svg className="h-5 w-5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{commentStatus}</span>
                  </div>
                </motion.div>
              )}
              
              <form onSubmit={submitComment} className="space-y-4 sm:space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      value={comment.name}
                      onChange={(e) => setComment((s) => ({ ...s, name: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email <span className="text-gray-500 text-xs">(optional)</span>
                    </label>
                    <input
                      type="email"
                      value={comment.email}
                      onChange={(e) => setComment((s) => ({ ...s, email: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Comment <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={comment.message}
                    onChange={(e) => setComment((s) => ({ ...s, message: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none"
                    rows={4}
                    placeholder="Share your thoughts on this article..."
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  className="group w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-black transition-all shadow-lg hover:shadow-indigo-500/25"
                >
                  <span className="inline-flex items-center gap-2">
                    <span>Send Comment</span>
                    <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </button>
              </form>
            </motion.div>
          </div>

          {/* Sidebar - Featured Articles (STICKY) */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              style={{ position: "sticky", top: "5rem" }}
              className="glass-card rounded-3xl p-5 sm:p-6 shadow-xl lg:sticky"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-gradient-to-br from-amber-600/20 to-orange-600/20 border border-amber-500/30">
                  <svg
                    className="h-6 w-6 text-amber-400"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3.1 1.2-6.5L2.5 8.9 9.1 8z" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-white">Featured Articles</h4>
              </div>

              {featured.length === 0 ? (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 mb-3">
                    <svg className="h-6 w-6 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <p className="text-gray-400 text-sm">No featured posts yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {featured.map((f, idx) => (
                    <motion.div
                      key={f._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + idx * 0.1 }}
                    >
                      <Link
                        to={`/blog/${f.slug}`}
                        className="group block rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all p-4"
                      >
                        <div className="flex gap-4">
                          {f.coverImage ? (
                            <div className="relative flex-shrink-0">
                              <img
                                src={`${API_BASE}/${f.coverImage}`}
                                alt={f.title}
                                className="h-16 w-16 rounded-xl object-cover transition-transform group-hover:scale-105"
                              />
                              <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/40 to-transparent"></div>
                            </div>
                          ) : (
                            <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center flex-shrink-0">
                              <svg className="h-6 w-6 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                              </svg>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-white font-semibold text-sm mb-1.5 group-hover:text-indigo-300 transition-colors line-clamp-2"
                            >
                              {f.title}
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-white/10 text-gray-400 text-xs font-medium">
                                {f.category || "Updates"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </ResourceLayout>
  );
}
