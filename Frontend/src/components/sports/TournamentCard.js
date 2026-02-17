import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api";
import { tournamentPath } from "../../seo";

const STORAGE_KEY = "__tournaments_event__";
const JOIN_EVENT = "tournaments:joined"; // ✅ same-tab fallback



const DEFAULT_POSTER = "/images/1.png";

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

function statusColor(status) {
  switch (status) {
    case "upcoming":
      return "bg-green-500";
    case "ongoing":
      return "bg-blue-500";
    case "completed":
      return "bg-gray-500";
    case "cancelled":
      return "bg-red-500";
    default:
      return "bg-gray-400";
  }
}

/** ✅ EXACT SAME helper as UserDashboard */
async function fetchBulkCounts(ids) {
  if (!ids || ids.length === 0) return {};
  const qs = encodeURIComponent(ids.join(","));
  const res = await fetch(`${API_BASE}/api/v1/teams/counts?ids=${qs}`);
  const json = await res.json();
  return json?.counts || {};
}

export default function TournamentCard({ tournament }) {
  const navigate = useNavigate();
  const [count, setCount] = useState(0);

  const totalTeams = Number(tournament.totalTeams || 0);

  const locationLabel = useMemo(() => {
    const locName =
      typeof tournament.locationName === "string"
        ? tournament.locationName.trim()
        : "";
    if (locName) return locName;

    const loc = typeof tournament.location === "string" ? tournament.location.trim() : "";
    if (loc && !loc.includes(",")) return loc;

    return "-";
  }, [tournament.locationName, tournament.location]);

  const posterSrc = tournament.poster ? `${API_BASE}/${tournament.poster}` : DEFAULT_POSTER;

  const effectiveStatus = useMemo(() => {
    const st = String(tournament?.status || "").trim().toLowerCase();
    if (st === "cancelled") return "cancelled";
    if (st === "upcoming" || st === "ongoing" || st === "completed") return st;
    return computeStatusFromDates(
      tournament?.startDate,
      tournament?.tournamentEndDate,
      tournament?.endDate
    );
  }, [tournament?.status, tournament?.startDate, tournament?.tournamentEndDate, tournament?.endDate]);

  // ✅ FIX: load count EXACTLY like dashboard
  useEffect(() => {
    let ok = true;
    let timer = null;

    const run = async () => {
      try {
        const counts = await fetchBulkCounts([tournament._id]);
        const n = Number(counts[tournament._id] || 0);
        if (ok) setCount(n);
      } catch {
        // do nothing (don't force 0 repeatedly)
      }
    };

    run();

    timer = setInterval(() => {
      if (document.visibilityState === "visible") run();
    }, 10000);

    return () => {
      ok = false;
      clearInterval(timer);
    };
  }, [tournament._id]);

  // ✅ live bump (BroadcastChannel + localStorage + CustomEvent)
  useEffect(() => {
    const onJoined = (payload) => {
      if (!payload || payload.type !== "joined") return;
      if (String(payload.id) !== String(tournament._id)) return;

      const next = Number(payload?.count);
      if (Number.isFinite(next) && next >= 0) setCount(next);
      else setCount((c) => c + 1);
    };

    let bc = null;
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        bc = new BroadcastChannel("tournaments");
        bc.onmessage = (e) => onJoined(e?.data);
        bc.addEventListener?.("message", (e) => onJoined(e?.data));
      }
    } catch {}

    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        onJoined(JSON.parse(e.newValue));
      } catch {}
    };
    window.addEventListener("storage", onStorage);

    const onCustom = (e) => onJoined(e?.detail);
    window.addEventListener(JOIN_EVENT, onCustom);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(JOIN_EVENT, onCustom);
      if (bc) bc.close?.();
    };
  }, [tournament._id]);

  const handleCardClick = () => navigate(tournamentPath(tournament));

  return (
  <div
    onClick={handleCardClick}
    className="
      group cursor-pointer
      w-full max-w-[340px]
      rounded-3xl overflow-hidden
      bg-white/5 backdrop-blur-xl
      border border-white/10
      shadow-[0_16px_50px_rgba(0,0,0,0.45)]
      transition-all duration-500
      hover:-translate-y-1.5
      hover:border-indigo-400/40
      hover:shadow-[0_26px_70px_rgba(99,102,241,0.45)]
    "
  >
    {/* IMAGE */}
    <div className="relative w-full h-[200px] bg-black/30 flex items-center justify-center">
      <img
  src={posterSrc}
  alt="Tournament Poster"
  className="
    w-full h-full
    object-cover
    transition-transform duration-500
    group-hover:scale-[1.04]
  "
  loading="lazy"
  onError={(e) => {
    e.currentTarget.src = DEFAULT_POSTER;
  }}
/>


      {/* STATUS */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur border border-white/10">
        <span className="relative flex h-2 w-2">
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${statusColor(
              effectiveStatus
            )}`}
          />
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${statusColor(
              effectiveStatus
            )}`}
          />
        </span>
        <span className="text-[11px] font-semibold text-white">
          {capWord(effectiveStatus)}
        </span>
      </div>

      {/* SPORT CHIP */}
      <div className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white
        bg-gradient-to-r from-indigo-500 to-pink-500">
        {tournament.sport}
      </div>
    </div>

    {/* CONTENT */}
    <div className="px-4 pt-4 pb-4 flex flex-col gap-3 text-white">
      <h2 className="text-[15px] font-extrabold leading-snug line-clamp-2 min-h-[2.6rem]">
        {tournament.name}
      </h2>

      <div className="space-y-1.5 text-[13px] text-gray-300">
        <Row label="Prize">
          <span className="font-bold text-emerald-400">
            ₹{Number(tournament.prizeMoney || 0).toLocaleString("en-IN")}
          </span>
        </Row>

        <Row label="Entry">
          {tournament.entryFee ? `₹${tournament.entryFee}` : "Free"}
        </Row>

        <Row label="Teams">
          {totalTeams > 0
            ? `${Math.min(count, totalTeams)}/${totalTeams}`
            : `${count}/-`}
        </Row>

        <Row label="Reg. End">
          {tournament.endDate
            ? new Date(tournament.endDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })
            : "-"}
        </Row>

        <div className="flex justify-between gap-3">
          <span className="font-medium text-gray-400">Location</span>
          <span className="text-right text-gray-200 line-clamp-1">
            {locationLabel}
          </span>
        </div>
      </div>

      {/* CTA */}
      <button
        className="
          mt-2 py-2.5 rounded-xl
          bg-gradient-to-r from-indigo-500 to-violet-600
          text-sm font-semibold text-white
          transition-all duration-300
          hover:shadow-[0_0_24px_rgba(99,102,241,0.55)]
        "
      >
        View Details →
      </button>
    </div>
  </div>
);

}

function Row({ label, children }) {
  return (
    <div className="flex justify-between">
      <span className="font-medium">{label}:</span>
      <span className="ml-4 text-right">{children}</span>
    </div>
  );
}
