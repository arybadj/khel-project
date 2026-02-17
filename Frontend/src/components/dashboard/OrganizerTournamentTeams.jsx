import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { API_BASE } from "../../api";
import { setMetaTags, tournamentPath } from "../../seo";



const TOKEN_KEY = "token";

/** authFetch */
async function authFetch(path, opts = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  const res = await fetch(`${API_BASE}${path}`, {
    method: opts.method || "GET",
    headers: {
      ...(opts.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
    credentials: "include",
    body:
      opts.body instanceof FormData
        ? opts.body
        : opts.body
        ? JSON.stringify(opts.body)
        : undefined,
  });

  const text = await res.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    if (text && text.trim()) throw new Error("Invalid JSON response from server.");
    payload = {};
  }

  if (res.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    throw new Error(payload?.message || "Unauthorized");
  }
  if (!res.ok) throw new Error(payload?.message || `Request failed (${res.status})`);

  return payload?.data ?? payload;
}

export default function OrganizerTournamentTeams() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [tournament, setTournament] = useState(null);
  const [teams, setTeams] = useState([]);
  const [q, setQ] = useState("");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await authFetch(`/api/v1/tournaments/${id}/teams`);
      setTournament(data?.tournament || null);
      setTeams(Array.isArray(data?.teams) ? data.teams : []);
    } catch (e) {
      setErr(e.message || "Failed to load teams");
      setTournament(null);
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/dashboard/tournament/${id}/teams` : undefined;
    setMetaTags({
      title: "KHEL - Tournament Teams",
      description: "View joined teams for your tournament.",
      url,
      type: "website",
    });
  }, [id]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return teams;

    return teams.filter((t) => {
      const hay = [t.teamName, t.captainName, t.captainPhone, t.userEmail]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(s);
    });
  }, [teams, q]);

  /** ✅ Download Excel (.xlsx) */
  const downloadExcel = () => {
    const rows = filtered.map((t, idx) => ({
      "S.No": idx + 1,
      "Team Name": t.teamName || "",
      "Leader Name": t.captainName || "",
      "Leader Phone": t.captainPhone || "",
      "User Email": t.userEmail || "",
      "Joined At": t.createdAt ? new Date(t.createdAt).toLocaleString("en-IN") : "",
    }));

    const ws = XLSX.utils.json_to_sheet(rows);

    ws["!cols"] = [
      { wch: 6 },
      { wch: 24 },
      { wch: 22 },
      { wch: 18 },
      { wch: 30 },
      { wch: 22 },
    ];

    const wb = XLSX.utils.book_new();
    const sheetName = "Teams";
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const safeName = String(tournament?.name || "tournament")
      .replace(/[\\/:*?"<>|]+/g, "")
      .slice(0, 60);

    const fileName = `${safeName}-teams.xlsx`;
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });

    saveAs(
      new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      fileName
    );
  };

  const canDownload = filtered.length > 0 && !loading && !err;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        .teams-page * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        
        body {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
        }
        
        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .glass-card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.3);
        }
        
        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div className="teams-page min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8"
          >
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Joined <span className="gradient-text">Teams</span>
              </h2>
              <p className="text-gray-400">Manage and export tournament registrations</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate("/dashboard")}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all border border-white/10"
              >
                ← Back
              </button>

              {/* <button
                onClick={load}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                🔄 Refresh
              </button> */}

              <button
                onClick={downloadExcel}
                disabled={!canDownload}
                className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
                  canDownload
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl"
                    : "bg-white/5 text-gray-500 cursor-not-allowed"
                }`}
                title={!canDownload ? "No data to export" : "Download Excel"}
              >
                📊 Export Excel
              </button>
            </div>
          </motion.div>

          {loading && (
            <div className="space-y-8">
              <div className="flex flex-col items-center justify-center py-8">
                
                <p className="text-gray-300 text-lg font-medium">Loading teams...</p>
              </div>
              <div className="space-y-6">
                <div className="glass-card p-6 rounded-3xl">
                  <div className="h-8 bg-gray-700/50 rounded-xl animate-pulse mb-4" />
                  <div className="h-10 bg-gray-700/50 rounded-xl animate-pulse" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="glass-card p-6 rounded-3xl">
                      <div className="h-6 bg-gray-700/50 rounded animate-pulse mb-4" />
                      <div className="h-4 bg-gray-700/50 rounded animate-pulse mb-2" />
                      <div className="h-4 bg-gray-700/50 rounded animate-pulse mb-2" />
                      <div className="h-4 bg-gray-700/50 rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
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
              <h3 className="text-2xl font-bold text-white mb-4">Error Loading Teams</h3>
              <p className="text-gray-400 mb-6">{err}</p>
              <button
                onClick={load}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Try Again
              </button>
            </motion.div>
          )}

          {!loading && !err && (
            <>
              {/* Tournament Header Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-3xl p-6 mb-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                      {tournament?.sport === "Cricket" ? "🏏" :
                       tournament?.sport === "Football" ? "⚽" :
                       tournament?.sport === "Kabaddi" ? "🤼" : "🎮"}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">
                        {tournament?.name || "Tournament"}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                          {tournament?.sport || "-"}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          tournament?.status === "upcoming" ? "bg-green-500/20 text-green-300" :
                          tournament?.status === "ongoing" ? "bg-blue-500/20 text-blue-300" :
                          "bg-gray-500/20 text-gray-300"
                        }`}>
                          {String(tournament?.status || "").toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center md:text-right">
                    <div className="text-3xl font-bold text-white mb-1">
                      {filtered.length}
                    </div>
                    <p className="text-sm text-gray-400">Total Teams</p>
                    {typeof tournament?.totalTeams !== "undefined" && tournament?.totalTeams !== null && (
                      <p className="text-xs text-gray-500 mt-1">
                        Capacity: {tournament.totalTeams} teams
                      </p>
                    )}
                  </div>
                </div>

                {/* Search */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search by team name, leader, phone, email…"
                    className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </motion.div>

              {/* Empty State */}
              {teams.length === 0 && (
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
                  <h3 className="text-2xl font-bold text-white mb-4">No Teams Yet</h3>
                  <p className="text-gray-400 max-w-md mx-auto mb-6">
                    No teams have joined this tournament yet. Share the tournament link to get registrations!
                  </p>
                  <button
                    onClick={() =>
                      (window.location.href = tournamentPath({
                        _id: id,
                        name: tournament?.name,
                      }))
                    }
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    View Public Page
                  </button>
                </motion.div>
              )}

              {/* Desktop Table */}
              {teams.length > 0 && (
                <div className="hidden md:block">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card rounded-3xl overflow-hidden"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/10">
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Team Name</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Leader Name</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Leader Phone</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">User Email</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Joined At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((t) => (
                            <tr key={t._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="px-6 py-4 font-medium text-white">{t.teamName || "-"}</td>
                              <td className="px-6 py-4 text-gray-300">{t.captainName || "-"}</td>
                              <td className="px-6 py-4 text-gray-300">{t.captainPhone || "-"}</td>
                              <td className="px-6 py-4 text-gray-300">{t.userEmail || "-"}</td>
                              <td className="px-6 py-4 text-gray-400 text-sm">
                                {t.createdAt ? new Date(t.createdAt).toLocaleString("en-IN") : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Mobile Cards */}
              {teams.length > 0 && (
                <div className="md:hidden space-y-4">
                  {filtered.map((t) => (
                    <motion.div
                      key={t._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card rounded-2xl p-5"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-bold text-white text-lg">{t.teamName || "-"}</h4>
                        <span className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300">
                          Team
                        </span>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400 w-24">Leader:</span>
                          <span className="text-white">{t.captainName || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400 w-24">Phone:</span>
                          <span className="text-white">{t.captainPhone || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400 w-24">Email:</span>
                          <span className="text-white truncate">{t.userEmail || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400 w-24">Joined:</span>
                          <span className="text-gray-400 text-xs">
                            {t.createdAt ? new Date(t.createdAt).toLocaleString("en-IN") : "-"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
