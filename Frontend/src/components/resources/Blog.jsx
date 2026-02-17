// ? Blog.jsx (enhanced UI + animations + home-page theme)
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import ResourceLayout, { IconBadge } from "./ResourceLayout";
import { setJsonLd, setMetaTags } from "../../seo";
import { API_BASE } from "../../api";


const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut", delay: i * 0.08 },
  }),
};

function tagGradient(tag) {
  const t = String(tag || "").toLowerCase();
  if (t.includes("guide")) return "from-indigo-500 to-cyan-500";
  if (t.includes("organ")) return "from-emerald-500 to-green-500";
  if (t.includes("train")) return "from-orange-500 to-red-500";
  if (t.includes("update")) return "from-purple-500 to-pink-500";
  return "from-indigo-500 to-violet-600";
}

export default function Blog() {
  const filters = ["All Sports", "Cricket", "Kabaddi", "Esports", "Football"];
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [activeTopic, setActiveTopic] = useState("All Sports");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");
    fetch(`${API_BASE}/api/v1/blogs`)
      .then(async (res) => {
        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {}
        if (!res.ok) throw new Error(data?.message || "Failed to load blogs");
        return data;
      })
      .then((data) => {
        if (!alive) return;
        setPosts(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e.message || "Failed to load blogs");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/blog`;
    setMetaTags({
      title: "Khel - Blog",
      description:
        "Read the latest cricket, football, kabaddi and esports stories, tips, and updates from Khel.",
      url,
      type: "website",
    });
    setJsonLd("blog-list", {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Khel Blog",
      url,
      description:
        "Sports updates, training tips, organizer insights, and community stories.",
    });
  }, []);

  const filtered = useMemo(() => {
    if (activeTopic === "All Sports") return posts;
    const target = String(activeTopic || "").toLowerCase();
    return posts.filter((p) => String(p.category || "").toLowerCase() === target);
  }, [activeTopic, posts]);

  return (
    <ResourceLayout
      eyebrow="Blog"
      title={
        <>
          Stories, Tips, and <span className="gradient-text">Updates</span>
        </>
      }
      subtitle="Insights for players and organizers. Fresh content from the Khel team."
    >
      {/* ? Topic filter bar */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="glass-card rounded-3xl p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <IconBadge>
              <svg
                className="h-5 w-5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="8" />
                <path d="M4 12h16M12 4v16" />
              </svg>
            </IconBadge>
            <div>
              <p className="text-white font-bold leading-tight">Browse Sports</p>
              <p className="text-gray-300 text-sm">Filter posts by sport category</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((t) => {
              const active = activeTopic === t;
              return (
                <motion.button
                  key={t}
                  type="button"
                  onClick={() => setActiveTopic(t)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className={[
                    "px-4 py-2 rounded-full text-sm font-semibold transition-all",
                    active
                      ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-[0_0_18px_rgba(99,102,241,0.45)]"
                      : "bg-white/5 border border-white/10 text-gray-200 hover:bg-white/10",
                  ].join(" ")}
                >
                  {t}
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* ? Posts grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {loading && (
          <div className="glass-card rounded-3xl p-8 text-center text-gray-300">
            Loading posts...
          </div>
        )}

        {!loading && err && (
          <div className="glass-card rounded-3xl p-8 text-center text-red-300 border border-red-500/20">
            {err}
          </div>
        )}

        {!loading && !err && filtered.length === 0 && (
          <div className="glass-card rounded-3xl p-8 text-center text-gray-300">
            No posts yet.
          </div>
        )}

        {!loading &&
          !err &&
          filtered.map((post, i) => (
            <motion.div
              key={post._id || post.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={i}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.25 }}
              className="glass-card rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-primary/15 rounded-full blur-3xl" />
              <div className="relative">
                {post.coverImage && (
                  <div className="mb-4 rounded-2xl overflow-hidden border border-white/10">
                    <img
                      src={`${API_BASE}/${post.coverImage}`}
                      alt={post.title}
                      className="h-40 w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${tagGradient(
                      post.category || post.tags?.[0]
                    )}`}
                  >
                    <span className="inline-block h-2 w-2 rounded-full bg-white/80" /> {post.category || post.tags?.[0] || "Updates"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-black text-white mb-3 leading-snug">
                  {post.title}
                </h2>

                <p
                  className="text-gray-300 text-sm leading-relaxed"
                  style={{
                    display: "-webkit-box",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 3,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {post.excerpt || "Read the full story for details and insights."}
                </p>

                <div className="mt-6 flex items-center justify-between">
                  <Link
                    to={`/blog/${post.slug}`}
                    className="text-indigo-200 text-sm font-semibold hover:text-indigo-100"
                  >
                    Read more
                  </Link>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-200 hover:bg-white/10 transition cursor-pointer"
                    aria-label={`Read ${post.title}`}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
      </div>
    </ResourceLayout>
  );
}










