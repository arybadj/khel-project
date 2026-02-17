import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../../api";
import { setMetaTags, tournamentPath } from "../../seo";


const tabs = [
  { key: "tournaments", label: "Tournaments" },
  { key: "organizers", label: "Organizers" },
  { key: "users", label: "Users" },
  { key: "blogs", label: "Blogs" },
];

const emptyForm = {
  title: "",
  excerpt: "",
  content: "",
  tags: "",
  category: "",
  author: "Khel Team",
  readTime: "",
  isPublished: true,
  isFeatured: false,
  publishedAt: "",
  coverImage: null,
};

export default function AdminDashboard() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/admin` : undefined;
    setMetaTags({
      title: "KHEL - Admin",
      description: "Admin dashboard for KHEL.",
      url,
      type: "website",
    });
  }, []);

  const token = localStorage.getItem("token") || "";
  const navigate = useNavigate();
  const authHeaders = useMemo(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  );

  const [tab, setTab] = useState("tournaments");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [tournaments, setTournaments] = useState([]);
  const [users, setUsers] = useState([]);
  const [organizers, setOrganizers] = useState([]);
  const [blogs, setBlogs] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingBlog, setEditingBlog] = useState(null);
  const [blogSaving, setBlogSaving] = useState(false);
  const [blockReasons, setBlockReasons] = useState({});

  const fetchJson = async (url, options = {}) => {
    const res = await fetch(url, options);
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = {};
    }
    if (!res.ok) throw new Error(data?.message || "Request failed");
    return data;
  };

  const loadTournaments = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await fetchJson(`${API_BASE}/api/v1/admin/tournaments`, {
        headers: authHeaders,
      });
      setTournaments(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message || "Failed to load tournaments");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await fetchJson(`${API_BASE}/api/v1/admin/users`, {
        headers: authHeaders,
      });
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const loadOrganizers = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await fetchJson(`${API_BASE}/api/v1/admin/organizers`, {
        headers: authHeaders,
      });
      setOrganizers(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message || "Failed to load organizers");
    } finally {
      setLoading(false);
    }
  };

  const loadBlogs = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await fetchJson(`${API_BASE}/api/v1/admin/blogs`, {
        headers: authHeaders,
      });
      setBlogs(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message || "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "tournaments") loadTournaments();
    if (tab === "users") loadUsers();
    if (tab === "organizers") loadOrganizers();
    if (tab === "blogs") loadBlogs();
  }, [tab]);

  const cancelTournament = async (id) => {
    try {
      await fetchJson(`${API_BASE}/api/v1/admin/tournaments/${id}/cancel`, {
        method: "PATCH",
        headers: authHeaders,
      });
      setTournaments((prev) =>
        prev.map((t) => (String(t._id) === String(id) ? { ...t, status: "cancelled" } : t))
      );
    } catch (e) {
      setErr(e.message || "Failed to cancel tournament");
    }
  };

  const blockEmail = async (email) => {
    try {
      const reason = blockReasons[email] || "";
      await fetchJson(`${API_BASE}/api/v1/admin/blocklist`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ email, reason }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.email === email ? { ...u, isBlocked: true } : u))
      );
      setOrganizers((prev) =>
        prev.map((u) => (u.email === email ? { ...u, isBlocked: true } : u))
      );
      setBlockReasons((prev) => ({ ...prev, [email]: "" }));
    } catch (e) {
      setErr(e.message || "Failed to block user");
    }
  };

  const unblockEmail = async (email) => {
    try {
      await fetchJson(`${API_BASE}/api/v1/admin/blocklist/${encodeURIComponent(email)}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setUsers((prev) =>
        prev.map((u) => (u.email === email ? { ...u, isBlocked: false } : u))
      );
      setOrganizers((prev) =>
        prev.map((u) => (u.email === email ? { ...u, isBlocked: false } : u))
      );
    } catch (e) {
      setErr(e.message || "Failed to unblock user");
    }
  };

  const submitBlog = async (e) => {
    e.preventDefault();
    setBlogSaving(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("excerpt", form.excerpt);
      fd.append("content", form.content);
      fd.append("tags", form.tags);
      fd.append("category", form.category);
      fd.append("author", form.author);
      fd.append("readTime", form.readTime || 0);
      fd.append("isPublished", form.isPublished ? "true" : "false");
      fd.append("isFeatured", form.isFeatured ? "true" : "false");
      if (form.publishedAt) fd.append("publishedAt", form.publishedAt);
      if (form.coverImage) fd.append("coverImage", form.coverImage);

      if (editingBlog) {
        await fetchJson(`${API_BASE}/api/v1/admin/blogs/${editingBlog._id}`, {
          method: "PUT",
          headers: authHeaders,
          body: fd,
        });
      } else {
        await fetchJson(`${API_BASE}/api/v1/admin/blogs`, {
          method: "POST",
          headers: authHeaders,
          body: fd,
        });
      }

      setForm(emptyForm);
      setEditingBlog(null);
      await loadBlogs();
    } catch (e2) {
      setErr(e2.message || "Failed to save blog");
    } finally {
      setBlogSaving(false);
    }
  };

  const editBlog = (blog) => {
    setEditingBlog(blog);
    setForm({
      title: blog.title || "",
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      tags: Array.isArray(blog.tags) ? blog.tags.join(", ") : "",
      category: blog.category || "",
      author: blog.author || "Khel Team",
      readTime: blog.readTime || "",
      isPublished: blog.isPublished !== false,
      isFeatured: blog.isFeatured === true,
      publishedAt: blog.publishedAt ? new Date(blog.publishedAt).toISOString().slice(0, 10) : "",
      coverImage: null,
    });
  };


  const deleteBlog = async (id) => {
    const ok = window.confirm("Delete this blog?");
    if (!ok) return;
    try {
      await fetchJson(`${API_BASE}/api/v1/admin/blogs/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setBlogs((prev) => prev.filter((b) => String(b._id) !== String(id)));
      if (editingBlog && String(editingBlog._id) === String(id)) {
        setEditingBlog(null);
        setForm(emptyForm);
      }
    } catch (e) {
      setErr(e.message || "Failed to delete blog");
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .admin * { font-family: 'Plus Jakarta Sans', sans-serif; }

        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .glass-card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.3);
          transform: translateY(-4px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.25);
        }

        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div className="admin min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
          >
            <div>
              <h2 className="text-4xl font-bold text-white mb-2">
                Admin <span className="gradient-text">Dashboard</span>
              </h2>
              <p className="text-gray-400">Manage platform data, users, and content.</p>
            </div>

            <div className="inline-flex rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-6 py-3 text-sm font-semibold transition-all ${
                    tab === t.key
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </motion.div>

          {err && (
            <div className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-red-300">
              {err}
            </div>
          )}

          {loading && (
            <div className="glass-card rounded-3xl p-8 text-gray-300">Loading...</div>
          )}

          {!loading && tab === "tournaments" && (
            <div className="grid gap-5">
              {tournaments.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center text-gray-300">
                  No tournaments found.
                </div>
              ) : (
                tournaments.map((t) => (
                  <div
                    key={t._id}
                    className="glass-card rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-xl font-bold text-white">{t.name}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-gray-300">
                        <span className="px-2 py-1 rounded-full bg-white/10 border border-white/10">
                          {t.sport}
                        </span>
                        <span className="px-2 py-1 rounded-full bg-white/10 border border-white/10">
                          {String(t.status || "upcoming").toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        to={tournamentPath(t)}
                        className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => cancelTournament(t._id)}
                        disabled={String(t.status || "") === "cancelled"}
                        className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 hover:bg-red-500/20 transition disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {!loading && tab === "users" && (
            <div className="grid gap-4">
              {users.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center text-gray-300">
                  No users found.
                </div>
              ) : (
                users.map((u) => (
                  <div
                    key={u._id}
                    className="glass-card rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {u.name || u.email}
                      </h3>
                      <p className="text-gray-300 text-sm">{u.email}</p>
                      {u.isBlocked && (
                        <span className="inline-flex mt-2 text-xs px-2 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-300">
                          Blocked
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {!u.isBlocked ? (
                        <>
                          <input
                            value={blockReasons[u.email] || ""}
                            onChange={(e) =>
                              setBlockReasons((prev) => ({ ...prev, [u.email]: e.target.value }))
                            }
                            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                            placeholder="Reason (optional)"
                          />
                          <button
                            onClick={() => blockEmail(u.email)}
                            className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 hover:bg-red-500/20 transition"
                          >
                            Block
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => unblockEmail(u.email)}
                          className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition"
                        >
                          Unblock
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {!loading && tab === "organizers" && (
            <div className="grid gap-4">
              {organizers.length === 0 ? (
                <div className="glass-card rounded-3xl p-10 text-center text-gray-300">
                  No organizers found.
                </div>
              ) : (
                organizers.map((o) => (
                  <div
                    key={o._id}
                    className="glass-card rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {o.name || o.email}
                      </h3>
                      <p className="text-gray-300 text-sm">{o.email}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        Tournaments: {o.tournamentsCount || 0}
                      </p>
                      {o.isBlocked && (
                        <span className="inline-flex mt-2 text-xs px-2 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-300">
                          Blocked
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {!o.isBlocked ? (
                        <>
                          <input
                            value={blockReasons[o.email] || ""}
                            onChange={(e) =>
                              setBlockReasons((prev) => ({ ...prev, [o.email]: e.target.value }))
                            }
                            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                            placeholder="Reason (optional)"
                          />
                          <button
                            onClick={() => blockEmail(o.email)}
                            className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 hover:bg-red-500/20 transition"
                          >
                            Block
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => unblockEmail(o.email)}
                          className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition"
                        >
                          Unblock
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {!loading && tab === "blogs" && (
            <div className="grid gap-6">
              <div className="glass-card rounded-3xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">
                  {editingBlog ? "Edit Blog" : "Create Blog"}
                </h3>
                <form onSubmit={submitBlog} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-300 mb-2">Title *</label>
                    <input
                      value={form.title}
                      onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-300 mb-2">Excerpt</label>
                    <input
                      value={form.excerpt}
                      onChange={(e) => setForm((s) => ({ ...s, excerpt: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-300 mb-2">Content *</label>
                    <textarea
                      value={form.content}
                      onChange={(e) => setForm((s) => ({ ...s, content: e.target.value }))}
                      required
                      rows={8}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">Tags (comma)</label>
                    <input
                      value={form.tags}
                      onChange={(e) => setForm((s) => ({ ...s, tags: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    >
                      <option value="" className="bg-slate-800">Select sport</option>
                      <option value="Cricket" className="bg-slate-800">Cricket</option>
                      <option value="Kabaddi" className="bg-slate-800">Kabaddi</option>
                      <option value="Esports" className="bg-slate-800">Esports</option>
                      <option value="Football" className="bg-slate-800">Football</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">Author</label>
                    <input
                      value={form.author}
                      onChange={(e) => setForm((s) => ({ ...s, author: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">Read Time (min)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.readTime}
                      onChange={(e) => setForm((s) => ({ ...s, readTime: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">Published Date</label>
                    <input
                      type="date"
                      value={form.publishedAt}
                      onChange={(e) => setForm((s) => ({ ...s, publishedAt: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">Cover Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setForm((s) => ({ ...s, coverImage: e.target.files?.[0] || null }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm((s) => ({ ...s, isPublished: e.target.checked }))}
                    />
                    <span className="text-sm text-gray-300">Published</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm((s) => ({ ...s, isFeatured: e.target.checked }))}
                    />
                    <span className="text-sm text-gray-300">Featured</span>
                  </div>
                  <div className="md:col-span-2 flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={blogSaving}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transition"
                    >
                      {blogSaving ? "Saving..." : editingBlog ? "Update Blog" : "Publish Blog"}
                    </button>
                    {editingBlog && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBlog(null);
                          setForm(emptyForm);
                        }}
                        className="px-6 py-3 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="grid gap-4">
                {blogs.length === 0 ? (
                  <div className="glass-card rounded-3xl p-10 text-center text-gray-300">
                    No blogs yet.
                  </div>
                ) : (
                  blogs.map((b) => (
                    <div
                      key={b._id}
                      className="glass-card rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                    >
                      <div>
                        <h4 className="text-lg font-bold text-white">{b.title}</h4>
                        <p className="text-gray-300 text-sm">{b.category}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          Views: {Number(b.views || 0)} | Likes: {Number(b.likes || 0)} | Comments:{" "}
                          {Array.isArray(b.comments) ? b.comments.length : 0}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => navigate(`/admin/blogs/${b._id}`)}
                          className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition"
                        >
                          View
                        </button>
                        <button
                          onClick={() => editBlog(b)}
                          className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteBlog(b._id)}
                          className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 hover:bg-red-500/20 transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}


