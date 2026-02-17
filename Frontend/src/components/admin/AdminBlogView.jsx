import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { API_BASE } from "../../api";
import { setMetaTags } from "../../seo";


export default function AdminBlogView() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const token = localStorage.getItem("token") || "";

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    fetch(`${API_BASE}/api/v1/admin/blogs/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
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
  }, [id, token]);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/admin/blogs/${id}` : undefined;
    setMetaTags({
      title: "KHEL - Admin Blog",
      description: "Admin blog view.",
      url,
      type: "website",
    });
  }, [id]);

  const paragraphs = useMemo(() => {
    const text = String(blog?.content || "");
    return text
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [blog?.content]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-6 text-white">
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold">Blog Insights</h1>
            <p className="text-gray-400">Admin view of blog performance and comments.</p>
          </div>
          <Link
            to="/admin"
            className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition"
          >
            Back to Admin
          </Link>
        </motion.div>

        {loading && (
          <div className="rounded-3xl bg-white/5 border border-white/10 p-8 text-gray-300">
            Loading...
          </div>
        )}

        {!loading && err && (
          <div className="rounded-3xl bg-red-500/10 border border-red-500/20 p-8 text-red-200">
            {err}
          </div>
        )}

        {!loading && !err && blog && (
          <>
            <div className="rounded-3xl bg-white/5 border border-white/10 p-6">
              <h2 className="text-2xl font-bold">{blog.title}</h2>
              <p className="text-gray-300 text-sm mt-1">{blog.category}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="px-2 py-1 rounded-full bg-white/10 border border-white/10">
                  Views: {Number(blog.views || 0)}
                </span>
                <span className="px-2 py-1 rounded-full bg-white/10 border border-white/10">
                  Likes: {Number(blog.likes || 0)}
                </span>
                <span className="px-2 py-1 rounded-full bg-white/10 border border-white/10">
                  Comments: {Array.isArray(blog.comments) ? blog.comments.length : 0}
                </span>
                {blog.isFeatured && (
                  <span className="px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-200">
                    Featured
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white/5 border border-white/10 p-6">
              <h3 className="text-xl font-semibold mb-4">Content Preview</h3>
              <div className="space-y-4 text-gray-200">
                {paragraphs.length === 0 ? (
                  <p>Content coming soon.</p>
                ) : (
                  paragraphs.map((p, i) => <p key={`${p}-${i}`}>{p}</p>)
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white/5 border border-white/10 p-6">
              <h3 className="text-xl font-semibold mb-4">Comments</h3>
              {Array.isArray(blog.comments) && blog.comments.length > 0 ? (
                <div className="space-y-3">
                  {blog.comments.map((c, i) => (
                    <div
                      key={`${c.email || c.name || "comment"}-${i}`}
                      className="rounded-2xl bg-white/5 border border-white/10 p-4"
                    >
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{c.name || "Anonymous"}</span>
                        <span>
                          {c.createdAt
                            ? new Date(c.createdAt).toLocaleString("en-IN")
                            : ""}
                        </span>
                      </div>
                      <p className="text-gray-200 mt-2 text-sm">{c.message}</p>
                      {c.email && <p className="text-gray-500 text-xs mt-2">{c.email}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No comments yet.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
