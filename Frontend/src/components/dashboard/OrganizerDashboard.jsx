import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import UserDashboard from "./UserDashboard";
import { API_BASE } from "../../api";
import { setMetaTags, tournamentPath } from "../../seo";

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

/** Format date to yyyy-mm-dd for input[type=date] */
const toDateInput = (val) => {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

function computeStatusFromDates(startDate, tournamentEndDate, registrationEndDate) {
  const now = new Date();

  const s = startDate ? new Date(startDate) : null;
  const endValue = tournamentEndDate || registrationEndDate;
  const e = endValue ? new Date(endValue) : null;

  const sOk = s && !Number.isNaN(s.getTime());
  const eOk = e && !Number.isNaN(e.getTime());

  if (!sOk && !eOk) return "upcoming";
  if (!sOk && eOk) return now <= e ? "ongoing" : "completed";
  if (sOk && !eOk) return now < s ? "upcoming" : "ongoing";

  if (now < s) return "upcoming";
  if (now >= s && now <= e) return "ongoing";
  return "completed";
}

/** ===============================
 *  Edit Modal
 *  =============================== */
function EditTournamentModal({ open, onClose, initial, onSaved }) {
  const autoStatus = useMemo(() => {
    const saved = String(initial?.status || "").trim().toLowerCase();
    if (saved === "cancelled" || saved === "upcoming" || saved === "ongoing" || saved === "completed") {
      return saved;
    }
    return computeStatusFromDates(
      initial?.startDate,
      initial?.tournamentEndDate,
      initial?.endDate
    );
  }, [initial]);

  const [form, setForm] = useState(() => ({
    name: initial?.name || "",
    sport: initial?.sport || "",
    totalTeams: initial?.totalTeams || "",
    teamSize: initial?.teamSize || "",
    entryFee: initial?.entryFee || "",
    endDate: toDateInput(initial?.endDate),
    startDate: toDateInput(initial?.startDate || ""),
    tournamentEndDate: toDateInput(initial?.tournamentEndDate || ""),
    prizeMoney: initial?.prizeMoney || "",
    location: initial?.location || "",
    status: autoStatus || "",
    poster: null,
    ruleBook: null,
  }));

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;

    const saved = String(initial?.status || "").trim().toLowerCase();
    const nextStatus =
      saved === "cancelled" || saved === "upcoming" || saved === "ongoing" || saved === "completed"
        ? saved
        : computeStatusFromDates(
            initial?.startDate,
            initial?.tournamentEndDate,
            initial?.endDate
          );

    setForm({
      name: initial?.name || "",
      sport: initial?.sport || "",
      totalTeams: initial?.totalTeams || "",
      teamSize: initial?.teamSize || "",
      entryFee: initial?.entryFee || "",
      endDate: toDateInput(initial?.endDate),
      startDate: toDateInput(initial?.startDate || ""),
      tournamentEndDate: toDateInput(initial?.tournamentEndDate || ""),
      prizeMoney: initial?.prizeMoney || "",
      location: initial?.location || "",
      status: nextStatus || "",
      poster: null,
      ruleBook: null,
    });
    setErr("");
    setSaving(false);
  }, [open, initial]);

  if (!open) return null;

  const portalTarget = typeof document !== "undefined" ? document.body : null;
  const renderPortal = (node) => (portalTarget ? createPortal(node, portalTarget) : node);

  const onChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSaving(true);

    try {
      const fd = new FormData();
      [
        "name",
        "sport",
        "totalTeams",
        "teamSize",
        "entryFee",
        "endDate",
        "startDate",
        "tournamentEndDate",
        "prizeMoney",
        "location",
        "status",
      ].forEach((k) => {
        if (form[k] !== undefined && form[k] !== null) fd.append(k, String(form[k]));
      });

      if (form.poster) fd.append("poster", form.poster);
      if (form.ruleBook) fd.append("ruleBook", form.ruleBook);

      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(`${API_BASE}/api/v1/tournaments/${initial._id}`, {
        method: "PUT",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: fd,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result?.message || "Failed to update tournament");

      onSaved(result?.tournament || result);
      onClose();
    } catch (e2) {
      setErr(e2.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  return renderPortal(
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl shadow-2xl border border-white/10 w-full max-w-5xl max-h-[85vh] overflow-y-auto"
      >
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">Edit Tournament</h3>
            <button
              onClick={onClose}
              disabled={saving}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {err && (
            <div className="mb-6 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-red-300">
              {err}
            </div>
          )}

          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                required
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Sport *</label>
              <select
                name="sport"
                value={form.sport}
                onChange={onChange}
                required
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="" className="bg-slate-800">Select Sport</option>
                <option value="Cricket" className="bg-slate-800">Cricket</option>
                <option value="Kabaddi" className="bg-slate-800">Kabaddi</option>
                <option value="Football" className="bg-slate-800">Football</option>
                <option value="Esport" className="bg-slate-800">Esport</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
              <select
                name="status"
                value={form.status || ""}
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="" className="bg-slate-800">— Auto from dates —</option>
                <option value="upcoming" className="bg-slate-800">Upcoming</option>
                <option value="ongoing" className="bg-slate-800">Ongoing</option>
                <option value="completed" className="bg-slate-800">Completed</option>
                <option value="cancelled" className="bg-slate-800">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Total Teams *</label>
              <input
                type="number"
                name="totalTeams"
                value={form.totalTeams}
                onChange={onChange}
                required
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Team Size *</label>
              <input
                type="text"
                name="teamSize"
                value={form.teamSize}
                onChange={onChange}
                required
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder={String(form.sport).trim() === "Esport" ? "Solo / Duo / Squad" : "e.g. 11"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Entry Fee (₹) *</label>
              <input
                type="number"
                name="entryFee"
                value={form.entryFee}
                onChange={onChange}
                required
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Prize Money (₹)</label>
              <input
                type="number"
                name="prizeMoney"
                value={form.prizeMoney}
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Tournament Start Date</label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Registration End Date *</label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={onChange}
                required
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Tournament End Date</label>
              <input
                type="date"
                name="tournamentEndDate"
                value={form.tournamentEndDate}
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Location (lat,lng)</label>
              <input
                name="location"
                placeholder="26.9124,75.7873"
                value={form.location}
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {initial?.location && (
                <p className="text-xs text-gray-400 mt-2">Current: {initial.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Poster (image)</label>
              <input
                type="file"
                name="poster"
                accept="image/*"
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
              />
              {initial?.poster && (
                <a
                  href={`${API_BASE}/${initial.poster}`}
                  className="text-sm text-indigo-400 hover:text-indigo-300 hover:underline mt-2 inline-block"
                  target="_blank"
                  rel="noreferrer"
                >
                  View current poster
                </a>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Rule Book (PDF)</label>
              <input
                type="file"
                name="ruleBook"
                accept="application/pdf"
                onChange={onChange}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
              />
              {initial?.ruleBook && (
                <a
                  href={`${API_BASE}/${initial.ruleBook}`}
                  className="text-sm text-purple-400 hover:text-purple-300 hover:underline mt-2 inline-block"
                  target="_blank"
                  rel="noreferrer"
                >
                  View current rule book
                </a>
              )}
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

/** ===============================
 *  Organizer Dashboard
 *  =============================== */
export default function OrganizerDashboard() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/dashboard` : undefined;
    setMetaTags({
      title: "KHEL - Dashboard",
      description: "Manage your tournaments and registrations on KHEL.",
      url,
      type: "website",
    });
  }, []);

  const navigate = useNavigate();

  const [tab, setTab] = useState("organizer");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [isAuthed, setIsAuthed] = useState(!!localStorage.getItem(TOKEN_KEY));
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === TOKEN_KEY) setIsAuthed(!!localStorage.getItem(TOKEN_KEY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // ✅ LIVE: update counts instantly in organizer list
  useEffect(() => {
    const applyJoined = (payload) => {
      if (!payload || payload.type !== "joined") return;
      const tid = String(payload.id || "");
      if (!tid) return;

      const next = Number(payload.count);
      if (!Number.isFinite(next) || next < 0) return;

      setItems((prev) =>
        prev.map((t) => {
          if (String(t._id) !== tid) return t;
          return { ...t, currentTeams: next };
        })
      );
    };

    let bc = null;
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        bc = new BroadcastChannel("tournaments");
        bc.onmessage = (e) => applyJoined(e?.data);
        bc.addEventListener?.("message", (e) => applyJoined(e?.data));
      }
    } catch {}

    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        applyJoined(JSON.parse(e.newValue));
      } catch {}
    };
    window.addEventListener("storage", onStorage);

    const onCustom = (e) => applyJoined(e?.detail);
    window.addEventListener(JOIN_EVENT, onCustom);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(JOIN_EVENT, onCustom);
      if (bc) bc.close?.();
    };
  }, []);

  const load = async () => {
    if (tab !== "organizer") return;
    setLoading(true);
    setErr("");
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) throw new Error("Not authenticated");

      const res = await fetch(`${API_BASE}/api/v1/tournaments/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load tournaments");

      const list = Array.isArray(data) ? data : [];
      const sorted = [...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setItems(sorted);

      // ✅ hydrate currentTeams once
      try {
        const ids = sorted.map((t) => t._id);
        const counts = await fetchBulkCounts(ids);
        setItems((prev) =>
          prev.map((t) => ({ ...t, currentTeams: Number(counts[t._id] || 0) }))
        );
      } catch {}
    } catch (e) {
      setErr(e.message || "Something went wrong.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthed && tab === "organizer") load();
    else {
      setItems([]);
      setLoading(false);
      setErr("");
    }
  }, [isAuthed, tab]);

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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 flex items-center justify-center p-6">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Authentication Required</h3>
          <p className="text-gray-400 mb-6">Please log in to access your dashboard.</p>
          <button
            onClick={() => navigate("/login")}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const openEdit = (t) => {
    setEditing(t);
    setEditOpen(true);
  };

  const onSaved = (updated) => {
    setItems((prev) => prev.map((x) => (String(x._id) === String(updated._id) ? updated : x)));
  };

  const deleteTournament = async (t) => {
    const ok = window.confirm(
      `Delete "${t.name}"?\n\nThis will remove the tournament from database and also delete all joined teams.`
    );
    if (!ok) return;

    const snapshot = items;
    setItems((prev) => prev.filter((x) => String(x._id) !== String(t._id)));

    try {
      const token = localStorage.getItem(TOKEN_KEY);
      await fetch(`${API_BASE}/api/v1/tournaments/${t._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (e) {
      alert(e.message || "Failed to delete tournament");
      setItems(snapshot);
    }
  };

  const viewTeams = (tid) => navigate(`/dashboard/tournament/${tid}/teams`);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        .dashboard * {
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

      <div className="dashboard min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
          >
            <div>
              <h2 className="text-4xl font-bold text-white mb-2">
                Tournament <span className="gradient-text">Dashboard</span>
              </h2>
              <p className="text-gray-400">Manage your tournaments and track registrations</p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden">
                <button
                  onClick={() => setTab("organizer")}
                  className={`px-6 py-3 text-sm font-semibold transition-all ${
                    tab === "organizer"
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  🏆 Organizer
                </button>
                <button
                  onClick={() => setTab("user")}
                  className={`px-6 py-3 text-sm font-semibold transition-all ${
                    tab === "user"
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  👤 User
                </button>
              </div>
              
              {/* <button
                onClick={load}
                disabled={tab !== "organizer"}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                🔄 Refresh
              </button> */}
            </div>
          </motion.div>

          {tab === "organizer" && (
            <>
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
                <div className="glass-card rounded-3xl p-8 text-center">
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
                </div>
              )}

              {!loading && !err && items.length === 0 && (
                <div className="glass-card rounded-3xl p-12 text-center">
                  <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
                    <svg className="w-16 h-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">No Tournaments Found</h3>
                  <p className="text-gray-400 mb-6">Create your first tournament to get started</p>
                  <button
                    onClick={() => window.location.href = "/create-tournament"}
                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    + Create Tournament
                  </button>
                </div>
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
                          {/* Header with delete */}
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
                                  t.status === "completed" ? "bg-gray-500/20 text-gray-300" :
                                  "bg-red-500/20 text-red-300"
                                }`}>
                                  {String(t.status || "").toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => deleteTournament(t)}
                              className="p-2 rounded-lg hover:bg-red-500/10 transition-colors group/tooltip relative"
                              title="Delete tournament"
                            >
                              <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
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
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-500"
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
                          <div className="flex items-center justify-between pt-4 border-t border-white/10">
                            <button
                              onClick={() => viewTeams(t._id)}
                              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-all"
                            >
                              View Teams
                            </button>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEdit(t)}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 hover:from-indigo-500/30 hover:to-purple-500/30 text-white text-sm font-semibold transition-all"
                              >
                                Edit
                              </button>
                              <a
                                href={tournamentPath(t)}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-white text-sm font-semibold transition-all"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Public
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </>
          )}

          {tab === "user" && <UserDashboard />}

          <EditTournamentModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            initial={editing}
            onSaved={onSaved}
          />
        </div>
      </div>
    </>
  );
}
