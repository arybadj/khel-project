import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GoogleMap, MarkerF, useLoadScript } from "@react-google-maps/api";
import ConfettiOverlay from "../common/ConfettiOverlay";
import { API_BASE } from "../../api";
import { setMetaTags, setJsonLd, tournamentPath, tournamentSlug } from "../../seo";

const LIBRARIES = [];
const DEFAULT_CENTER = { lat: 26.9124, lng: 75.7873 };
const STORAGE_KEY = "__tournaments_event__";
const JOIN_EVENT = "tournaments:joined";


const GOOGLE_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "";

function getToken() {
  return localStorage.getItem("token") || "";
}

function authHeaders() {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function safeJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function parseCoords(t) {
  const coords = t?.locationGeo?.coordinates;
  if (Array.isArray(coords) && coords.length === 2) {
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  }
  const lat1 = Number(t?.locationLat);
  const lng1 = Number(t?.locationLng);
  if (Number.isFinite(lat1) && Number.isFinite(lng1)) return { lat: lat1, lng: lng1 };

  const loc = typeof t?.location === "string" ? t.location : "";
  if (loc.includes(",")) {
    const [a, b] = loc.split(",");
    const lat2 = Number.parseFloat(String(a).trim());
    const lng2 = Number.parseFloat(String(b).trim());
    if (Number.isFinite(lat2) && Number.isFinite(lng2)) return { lat: lat2, lng: lng2 };
  }
  return null;
}

function normalizeIndianPhone(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 10);
}

function isValidPhone(value) {
  return normalizeIndianPhone(value).length === 10;
}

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

function capWord(x) {
  const s = String(x || "");
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function TournamentDetails() {
  const { id, slug } = useParams();
  const navigate = useNavigate();

  const [tournament, setTournament] = useState(null);
  const [error, setError] = useState("");
  const [locationCoords, setLocationCoords] = useState(null);
  const [prettyAddress, setPrettyAddress] = useState("");
  const geocoderRef = useRef(null);

  const [joinOpen, setJoinOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [teamName, setTeamName] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [leaderPhone, setLeaderPhone] = useState("");

  const [teamCount, setTeamCount] = useState(0);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: GOOGLE_KEY,
    libraries: LIBRARIES,
  });

  const totalTeams = useMemo(() => {
    const n = Number(tournament?.totalTeams);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [tournament]);

  const isFull = totalTeams > 0 && teamCount >= totalTeams;

  const effectiveStatus = useMemo(() => {
    const st = String(tournament?.status || "").trim().toLowerCase();
    if (st === "cancelled") return "cancelled";
    if (st === "upcoming" || st === "ongoing" || st === "completed") return st;
    return computeStatusFromDates(
      tournament?.startDate,
      tournament?.tournamentEndDate,
      tournament?.endDate
    );
  }, [tournament]);

  const canJoin = effectiveStatus === "upcoming" && !isFull && !joined && !joining;

  // ✅ Load tournament
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/tournaments/${id}`, {
          credentials: "include",
        });
        const data = await safeJson(res);
        if (!res.ok) throw new Error(data?.message || "Not found");

        setTournament(data);
        const c = parseCoords(data);
        setLocationCoords(c);

        const savedName = typeof data?.locationName === "string" ? data.locationName.trim() : "";
        setPrettyAddress(savedName || "");
      } catch (e) {
        setError(e.message || "Failed to fetch tournament");
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!tournament?._id) return;
    const desiredSlug = tournamentSlug(tournament);
    if (slug !== desiredSlug) {
      navigate(tournamentPath(tournament), { replace: true });
    }
  }, [tournament, slug, navigate]);

  useEffect(() => {
    if (!tournament) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const title = tournament?.name ? String(tournament.name).trim() : "Tournament";
    const url = origin ? `${origin}${tournamentPath(tournament)}` : undefined;
    const image = tournament?.poster ? `${API_BASE}/${tournament.poster}` : undefined;
    setMetaTags({
      title,
      description:
        tournament?.description ||
        "Join this exciting tournament and showcase your skills!",
      image,
      url,
      type: "article",
    });
    if (url) {
      setJsonLd("tournament", {
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: title,
        url,
        image: image ? [image] : undefined,
        startDate: tournament?.startDate || undefined,
        endDate: tournament?.tournamentEndDate || tournament?.endDate || undefined,
        eventStatus: tournament?.status ? String(tournament.status).toLowerCase() : undefined,
        location: tournament?.locationName || tournament?.location || undefined,
      });
    }
  }, [tournament]);

  // ✅ Reverse geocode if missing
  useEffect(() => {
    if (!isLoaded || !locationCoords) return;
    if (prettyAddress) return;

    try {
      if (!geocoderRef.current && window.google?.maps) {
        geocoderRef.current = new window.google.maps.Geocoder();
      }
      const geocoder = geocoderRef.current;
      if (!geocoder) return;

      geocoder.geocode({ location: locationCoords }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          setPrettyAddress(results[0].formatted_address || "");
        }
      });
    } catch {}
  }, [isLoaded, locationCoords, prettyAddress]);

  // ✅ IMPORTANT: On every mount/reload, load JOINED status + latest count
  useEffect(() => {
    if (!id) return;

    let alive = true;
    let timer = null;

    const fetchJoinedAndCount = async () => {
      try {
        // ✅ 1) JOINED status
        try {
          const token = localStorage.getItem("token");
          if (token) {
            const rj = await fetch(`${API_BASE}/api/v1/tournaments/joined?ts=${Date.now()}`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            const txt = await rj.text();
            let data;
            try {
              data = txt ? JSON.parse(txt) : [];
            } catch {
              data = [];
            }

            if (rj.ok) {
              const list = Array.isArray(data)
                ? data
                : Array.isArray(data?.data)
                ? data.data
                : [];
              const didJoin = list.some((t) => String(t?._id) === String(id));
              if (alive) setJoined(didJoin);
            }
          } else {
            if (alive) setJoined(false);
          }
        } catch {}

        // ✅ 2) COUNT
        try {
          const qs = encodeURIComponent(String(id));
          const rc = await fetch(`${API_BASE}/api/v1/teams/counts?ids=${qs}&ts=${Date.now()}`, {
            credentials: "include",
            cache: "no-store",
          });
          const jc = await safeJson(rc);
          if (rc.ok) {
            const counts = jc?.counts || {};
            const n = Number(counts[String(id)] ?? 0);
            if (alive) setTeamCount(Number.isFinite(n) ? n : 0);
            return;
          }
        } catch {}

        // ✅ fallback count
        try {
          const r2 = await fetch(`${API_BASE}/api/v1/teams/count/${id}`, {
            credentials: "include",
          });
          const j2 = await safeJson(r2);
          if (alive) setTeamCount(Number(j2?.count || 0));
        } catch {}
      } catch {}
    };

    fetchJoinedAndCount();

    timer = setInterval(() => {
      if (document.visibilityState === "visible") fetchJoinedAndCount();
    }, 7000);

    const onVis = () => {
      if (document.visibilityState === "visible") fetchJoinedAndCount();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [id]);

  // ✅ LIVE UPDATE: join events
  useEffect(() => {
    if (!id) return;

    const onJoined = (payload) => {
      if (!payload || payload.type !== "joined") return;
      if (String(payload.id) !== String(id)) return;

      const next = Number(payload?.count);
      if (Number.isFinite(next) && next >= 0) setTeamCount(next);
      else setTeamCount((c) => c + 1);

      if (payload?.joinedByMe === true) setJoined(true);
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
  }, [id]);

  const openJoin = () => {
    if (effectiveStatus !== "upcoming") return;
    if (joined || isFull || joining) return;
    setJoinOpen(true);
  };

  const broadcastJoined = (newCount, joinedByMe = false) => {
    const payload = { type: "joined", id, count: Number(newCount || 0), joinedByMe };

    try {
      window.dispatchEvent(new CustomEvent(JOIN_EVENT, { detail: payload }));
    } catch {}

    try {
      if ("BroadcastChannel" in window) {
        const bc = new BroadcastChannel("tournaments");
        bc.postMessage(payload);
        bc.close?.();
      }
    } catch {}

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  const submitJoin = async (e) => {
    e.preventDefault();

    if (!teamName.trim() || !leaderName.trim() || !leaderPhone.trim()) {
      return alert("All fields are required");
    }

    if (!isValidPhone(leaderPhone)) {
      return alert("Enter a valid 10-digit phone number.");
    }

    if (!canJoin) return;

    setJoining(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/tournaments/${id}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        credentials: "include",
        body: JSON.stringify({
          teamName,
          captainName: leaderName,
          captainPhone: `+91${normalizeIndianPhone(leaderPhone)}`,
        }),
      });

      const payload = await safeJson(res);

      if (res.status === 401) {
        alert("Please log in to join.");
        return navigate("/login");
      }

      if (res.status === 409) {
        alert(payload?.message || "Cannot join tournament");
        setJoined(true);
        setJoinOpen(false);
        return;
      }

      if (!res.ok) throw new Error(payload?.message || `Failed (${res.status})`);

      setJoined(true);
      setJoinOpen(false);
      setSuccessMessage("You have successfully joined the tournament.");
      setSuccessOpen(true);

      let nextCount = teamCount;
      try {
        const qs = encodeURIComponent(String(id));
        const rc = await fetch(`${API_BASE}/api/v1/teams/counts?ids=${qs}&ts=${Date.now()}`, {
          credentials: "include",
          cache: "no-store",
        });
        const jc = await safeJson(rc);
        if (rc.ok) {
          const counts = jc?.counts || {};
          const n = Number(counts[String(id)] ?? 0);
          if (Number.isFinite(n)) nextCount = n;
        }
      } catch {}

      setTeamCount(nextCount);
      broadcastJoined(nextCount, true);
    } catch (e2) {
      alert(e2.message || "Failed to join tournament");
      console.error("Join error:", e2);
    } finally {
      setJoining(false);
    }
  };

  const openGoogleMaps = () => {
    if (!locationCoords) return;
    const { lat, lng } = locationCoords;
    window.open(`https://www.google.com/maps?q=${lat},${lng}&z=17`, "_blank", "noopener,noreferrer");
  };

  const downloadRuleBook = async () => {
    try {
      if (!tournament?.ruleBook) return;

      const fileUrl = `${API_BASE}/${tournament.ruleBook}`;
      const res = await fetch(fileUrl, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to download rule book");

      const blob = await res.blob();

      const fallbackName = (tournament?.name || "rulebook")
        .replace(/[^a-z0-9]+/gi, "_")
        .toLowerCase();

      const original = String(tournament.ruleBook || "").split("/").pop() || `${fallbackName}.pdf`;
      const filename = original.toLowerCase().endsWith(".pdf") ? original : `${fallbackName}.pdf`;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message || "Download failed");
    }
  };

  if (!GOOGLE_KEY) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 flex items-center justify-center p-6">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Missing API Key</h3>
          <p className="text-gray-400 mb-6">
            Google Maps API key is missing. Add <b>REACT_APP_GOOGLE_MAPS_API_KEY</b> to your environment variables.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 flex items-center justify-center p-6">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
            <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Tournament Not Found</h3>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => navigate("/allSports")}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Browse Tournaments
          </button>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin" />
          </div>
          <p className="text-gray-300 text-lg font-medium">Loading tournament details...</p>
        </div>
      </div>
    );
  }

  const posterSrc = tournament?.poster ? `${API_BASE}/${tournament.poster}` : "/images/1.png";

  const buttonText = joined
    ? "Joined ✓"
    : isFull
    ? "Full"
    : joining
    ? "Joining…"
    : effectiveStatus === "upcoming"
    ? "JOIN TOURNAMENT"
    : capWord(effectiveStatus);

  const buttonClass = joined
    ? "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700"
    : isFull
    ? "bg-gradient-to-r from-gray-600 to-gray-700 cursor-not-allowed"
    : joining
    ? "bg-gradient-to-r from-blue-600 to-cyan-600 cursor-not-allowed"
    : effectiveStatus === "upcoming"
    ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
    : "bg-gradient-to-r from-gray-600 to-gray-700 cursor-not-allowed";

  const prizeValue = tournament?.prizeMoney ?? tournament?.prize ?? tournament?.prizePool;
  const hasPrize =
    prizeValue !== undefined && prizeValue !== null && String(prizeValue).trim() !== "";
  const prizeNumber = Number(prizeValue);
  const prizeText = hasPrize
    ? Number.isFinite(prizeNumber)
      ? `₹${prizeNumber.toLocaleString("en-IN")}`
      : `₹${String(prizeValue).trim()}`
    : "TBD";

  const portalTarget = typeof document !== "undefined" ? document.body : null;
  const renderPortal = (node) => (portalTarget ? createPortal(node, portalTarget) : node);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        .tournament-details * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        
        body {
          background: #0f172a;
        }

        .tournament-details {
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 45%, #312e81 100%);
          min-height: 100vh;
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
          transform: translateY(-4px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.3);
        }
        
        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <ConfettiOverlay
        open={successOpen}
        message={successMessage}
        onClose={() => setSuccessOpen(false)}
      />

      <div className="tournament-details min-h-screen">
        {/* Hero Section */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50" />
          <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />

          <div className="relative max-w-7xl mx-auto px-6 py-12 lg:py-16">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-3xl overflow-hidden"
            >
              <div className="p-8 md:p-10">
                <div className="flex flex-col lg:grid lg:grid-cols-[1fr_2fr] gap-8 items-stretch lg:min-h-[360px]">
                  {/* Tournament Image */}
                  <div className="h-full self-stretch">
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl h-full min-h-[280px] lg:min-h-0">
                      <img
                        src={posterSrc}
                        alt="Tournament Poster"
                        className="w-full h-full object-cover"
                        onError={(e) => (e.currentTarget.src = "/images/1.png")}
                      />
                      <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-bold">
                        {tournament.sport}
                      </div>
                    </div>
                  </div>

                  {/* Tournament Info */}
                  <div className="h-full">
                    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8 h-full">
                      <div className="absolute -top-24 -right-16 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
                      <div className="absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl" />

                      <div className="relative">
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30">
                            {tournament.sport}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              effectiveStatus === "upcoming"
                                ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                : effectiveStatus === "ongoing"
                                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                : effectiveStatus === "completed"
                                ? "bg-gray-500/20 text-gray-300 border border-gray-500/30"
                                : "bg-red-500/20 text-red-300 border border-red-500/30"
                            }`}
                          >
                            {capWord(effectiveStatus)}
                          </span>
                        </div>

                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 leading-tight">
                          {tournament.name}
                        </h1>

                        <p className="text-gray-300 text-base md:text-lg leading-relaxed max-w-3xl">
                          {tournament.description || "Join this exciting tournament and showcase your skills!"}
                        </p>

                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white shadow-sm">
                            <div className="text-xs uppercase tracking-wide text-amber-300/80">Prize Money</div>
                            <div className="mt-1 text-xl font-bold">{prizeText}</div>
                          </div>
                          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white shadow-sm">
                            <div className="text-xs uppercase tracking-wide text-emerald-300/80">Teams Joined</div>
                            <div className="mt-1 text-xl font-bold">{teamCount || 0}</div>
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-4">
                          <button
                            onClick={openJoin}
                            disabled={!canJoin}
                            className={`${buttonClass} text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:cursor-not-allowed disabled:opacity-70 flex items-center gap-3`}
                            title={
                              joined
                                ? "You already joined"
                                : isFull
                                ? "Tournament is full"
                                : effectiveStatus !== "upcoming"
                                ? `Tournament is ${effectiveStatus}`
                                : "Join tournament"
                            }
                          >
                            <span>{buttonText}</span>
                            {!joined && !isFull && effectiveStatus === "upcoming" && (
                              <span className="text-lg">-&gt;</span>
                            )}
                          </button>

                          {tournament.ruleBook && (
                            <button
                              onClick={downloadRuleBook}
                              className="px-5 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all border border-white/10"
                            >
                              Rule Book
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pb-20">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8">
            {/* Left Column - Details */}
            <div>
              <div className="glass-card rounded-3xl p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-white">Tournament Details</h2>
                    <p className="text-xs text-gray-400 mt-1">Everything you need before joining</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoCard
                    label="Team Size"
                    value={tournament.teamSize}
                    icon="👥"
                    color="from-indigo-500 to-purple-500"
                  />
                  <InfoCard
                    label="Entry Fee"
                    value={`Rs. ${tournament.entryFee || "Free"}`}
                    icon="💰"
                    color="from-emerald-500 to-green-500"
                  />
                  <InfoCard
                    label="Registration End"
                    value={
                      tournament.endDate
                        ? new Date(tournament.endDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"
                    }
                    icon="🗓️"
                    color="from-amber-500 to-orange-500"
                  />
                  <InfoCard
                    label="Tournament Start"
                    value={
                      tournament.startDate
                        ? new Date(tournament.startDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"
                    }
                    icon="▶️"
                    color="from-indigo-500 to-purple-500"
                  />
                  <InfoCard
                    label="Tournament End"
                    value={
                      tournament.tournamentEndDate
                        ? new Date(tournament.tournamentEndDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"
                    }
                    icon="⏹️"
                    color="from-rose-500 to-pink-500"
                  />
                  {tournament.sport === "Cricket" && tournament.ballType && (
                    <InfoCard
                      label="Ball Type"
                      value={tournament.ballType}
                      icon="🏏"
                      color="from-red-500 to-pink-500"
                    />
                  )}
                  {tournament.sport !== "Esport" && tournament.ageGroup && (
                    <InfoCard
                      label="Age Group"
                      value={tournament.ageGroup}
                      icon="🎯"
                      color="from-violet-500 to-purple-500"
                    />
                  )}
                  {tournament.sport === "Esport" && tournament.esportGame && (
                    <InfoCard
                      label="Esport Game"
                      value={tournament.esportGame}
                      icon="🎮"
                      color="from-purple-500 to-pink-500"
                    />
                  )}
                  {tournament.organizerPhone && (
                    <InfoCard
                      label="Organizer Contact"
                      value={tournament.organizerPhone}
                      icon="📞"
                      color="from-cyan-500 to-blue-500"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Map */}
            <div>
              <div className="glass-card rounded-3xl p-6 h-full flex flex-col">
                <div className="mb-5">
                  <h2 className="text-xl font-bold text-white">Tournament Location</h2>
                  <p className="text-xs text-gray-400 mt-1">Find the exact venue on the map</p>
                </div>

                <div className="flex-1 flex flex-col">
                  {loadError ? (
                    <div className="text-red-400 text-center py-8">Error loading map</div>
                  ) : !isLoaded ? (
                    <div className="text-gray-400 text-center py-8">Loading map...</div>
                  ) : (
                    <div className="rounded-2xl overflow-hidden relative flex-1 min-h-[260px] border border-white/10">
                      <GoogleMap
                        mapContainerStyle={{ width: "100%", height: "100%" }}
                        zoom={locationCoords ? 15 : 10}
                        center={locationCoords || DEFAULT_CENTER}
                        options={{
                          streetViewControl: false,
                          mapTypeControl: false,
                          fullscreenControl: false,
                          clickableIcons: false,
                          gestureHandling: "greedy",
                          backgroundColor: "#ffffff",
                        }}
                      >
                        {locationCoords && (
                          <MarkerF
                            position={locationCoords}
                            icon="https://maps.google.com/mapfiles/ms/icons/red-dot.png"
                          />
                        )}
                      </GoogleMap>
                    </div>
                  )}
                </div>

                <div className="mt-5 text-center text-gray-300 text-sm">
                  {prettyAddress || "Location details not available"}
                </div>

                {locationCoords && (
                  <button
                    onClick={openGoogleMaps}
                    className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold transition-all shadow-lg hover:shadow-xl"
                  >
                    Open in Maps
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

{/* Join Modal */}
        {joinOpen &&
          renderPortal(
            <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl shadow-2xl border border-white/10 w-full max-w-md"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-white">Join Tournament</h3>
                  <button
                    onClick={() => setJoinOpen(false)}
                    disabled={joining}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form onSubmit={submitJoin} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Team Name *</label>
                    <input
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      required
                      placeholder="Enter your team name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Leader Name *</label>
                    <input
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={leaderName}
                      onChange={(e) => setLeaderName(e.target.value)}
                      required
                      placeholder="Enter leader's name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Leader Phone *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        +91
                      </span>
                      <input
                        type="tel"
                        className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-14 pr-3 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={leaderPhone}
                        onChange={(e) => setLeaderPhone(normalizeIndianPhone(e.target.value))}
                        required
                        inputMode="numeric"
                        maxLength={10}
                        pattern="^[0-9]{10}$"
                        placeholder="Enter 10-digit number"
                        title="Enter a valid 10-digit phone number."
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setJoinOpen(false)}
                      className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all"
                      disabled={joining}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={joining}
                      className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                    >
                      {joining ? "Joining..." : "Join Tournament"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
          )}
      </div>
    </>
  );
}

function InfoCard({ label, value, icon, color }) {
  return (
    <div className="glass-card rounded-2xl p-5 hover:scale-[1.02] transition-transform">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
          <span className="text-xl">{icon}</span>
        </div>
        <div>
          <div className="text-sm text-gray-400 mb-1">{label}</div>
          <div className="text-lg font-bold text-white">{value}</div>
        </div>
      </div>
    </div>
  );
}
