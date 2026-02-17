import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { API_BASE } from "../../api";
import { tournamentPath } from "../../seo";

const STORAGE_KEY = "__tournaments_event__";
const JOIN_EVENT = "tournaments:joined";


const TOKEN_KEY = "token";

/** ✅ bulk counts helper */
async function fetchBulkCounts(ids) {
  if (!ids || ids.length === 0) return {};
  const qs = encodeURIComponent(ids.join(","));
  const res = await fetch(`${API_BASE}/api/v1/teams/counts?ids=${qs}`);
  const json = await res.json();
  return json?.counts || {};
}

export default function UserDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const isAuthed = useMemo(() => !!localStorage.getItem(TOKEN_KEY), []);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) throw new Error("Not authenticated");

      const res = await fetch(`${API_BASE}/api/v1/tournaments/joined`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load tournaments");

      const list = Array.isArray(data) ? data : [];
      setItems(list);

      // ✅ hydrate counts once
      try {
        const ids = list.map((t) => t._id);
        const counts = await fetchBulkCounts(ids);
        setItems((prev) => prev.map((t) => ({ ...t, currentTeams: Number(counts[t._id] || 0) })));
      } catch {}
    } catch (e) {
      setErr(e.message || "Something went wrong.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthed) load();
    else {
      setItems([]);
      setLoading(false);
      setErr("Not logged in");
    }
  }, [isAuthed]);

  // ✅ LIVE UPDATE LISTENER
  useEffect(() => {
    const onJoined = (payload) => {
      if (!payload || payload.type !== "joined") return;
      const tid = String(payload.id || "");
      if (!tid) return;

      const next = Number(payload.count);
      if (!Number.isFinite(next) || next < 0) return;

      // bump counts for items already visible
      setItems((prev) =>
        prev.map((t) => {
          if (String(t._id) !== tid) return t;
          return { ...t, currentTeams: next };
        })
      );

      // if you joined a new tournament, refresh list automatically
      if (payload.joinedByMe === true) {
        load();
      }
    };

    let bc = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      bc = new BroadcastChannel("tournaments");
      bc.addEventListener("message", (e) => onJoined(e?.data));
    }

    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        onJoined(JSON.parse(e.newValue));
      } catch {}
    };

    const onCustom = (e) => onJoined(e?.detail);

    window.addEventListener("storage", onStorage);
    window.addEventListener(JOIN_EVENT, onCustom);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(JOIN_EVENT, onCustom);
      if (bc) bc.close?.();
    };
  }, []);

  // ✅ polling counts
  useEffect(() => {
    if (!items || items.length === 0) return;

    let timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const ids = items.map((t) => t._id);
        const counts = await fetchBulkCounts(ids);
        setItems((prev) =>
          prev.map((t) => ({ ...t, currentTeams: Number(counts[t._id] || 0) }))
        );
      } catch {}
    }, 12000);

    return () => clearInterval(timer);
  }, [items]);

  if (!isAuthed) {
    return (
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
          <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-white mb-4">Authentication Required</h3>
        <p className="text-gray-400">Please log in to view your joined tournaments.</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .glass-card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.3);
          transform: translateY(-8px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.3);
        }
        
        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-3xl font-bold text-white mb-2">
              My <span className="gradient-text">Tournaments</span>
            </h3>
            <p className="text-gray-400">Tournaments you have joined</p>
          </div>
          {/* <button
            onClick={load}
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            🔄 Refresh
          </button> */}
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-6 rounded-3xl">
                <div className="h-8 bg-gray-700/50 rounded-xl animate-pulse mb-4" />
                <div className="h-4 bg-gray-700/50 rounded animate-pulse mb-2" />
                <div className="h-4 bg-gray-700/50 rounded animate-pulse mb-2" />
                <div className="h-4 bg-gray-700/50 rounded animate-pulse mb-4" />
                <div className="h-10 bg-gray-700/50 rounded-xl animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {!loading && err && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-3xl p-8 text-center"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
              <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Error Loading Tournaments</h3>
            <p className="text-gray-400 mb-6">{err}</p>
            <button
              onClick={load}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {!loading && !err && items.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-3xl p-12 text-center"
          >
            <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">No Joined Tournaments</h3>
            <p className="text-gray-400 max-w-md mx-auto mb-6">
              You haven't joined any tournaments yet. Explore tournaments and join to compete!
            </p>
            <a
              href="/allSports"
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all inline-block"
            >
              Explore Tournaments
            </a>
          </motion.div>
        )}

        {!loading && !err && items.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {items.map((t) => {
              const total = Number(t.totalTeams || 0);
              const registered = Number(t.currentTeams || 0);
              const percent = total > 0 ? Math.min((registered / total) * 100, 100) : 0;

              return (
                <motion.div
                  key={t._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-3xl overflow-hidden group"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-bold text-white truncate mb-1">{t.name}</h4>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                            {t.sport || "-"}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            t.status === "upcoming" ? "bg-green-500/20 text-green-300" :
                            t.status === "ongoing" ? "bg-blue-500/20 text-blue-300" :
                            "bg-gray-500/20 text-gray-300"
                          }`}>
                            {String(t.status || "").toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-500 to-green-500 text-white">
                        JOINED ✓
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Teams Registered</span>
                        <span className="text-white font-semibold">
                          {total > 0 ? `${registered} / ${total}` : `${registered} / -`}
                        </span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-2 text-sm text-gray-300 mb-4">
                      <div className="flex items-center gap-2">
                        <span>💰</span>
                        <span>Prize: <span className="text-emerald-400 font-semibold">₹{Number(t.prizeMoney || 0).toLocaleString("en-IN")}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>🎟️</span>
                        <span>Entry: <span className="text-white font-semibold">₹{t.entryFee || "Free"}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        <span className="truncate">{t.locationName || t.location?.label || t.location || "-"}</span>
                      </div>
                      {(t.startDate || t.tournamentEndDate || t.endDate) && (
                        <div className="flex items-center gap-2 text-xs">
                          <span>📅</span>
                          <span>
                            {t.startDate ? new Date(t.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}
                            {t.startDate && (t.tournamentEndDate || t.endDate) ? " → " : ""}
                            {(t.tournamentEndDate || t.endDate) ? new Date(t.tournamentEndDate || t.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-4 border-t border-white/10">
                      <a
                        href={tournamentPath(t)}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-center block shadow-lg hover:shadow-xl transition-all"
                      >
                        View Tournament →
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </>
  );
}
