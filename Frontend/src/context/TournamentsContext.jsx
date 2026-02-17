import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { API_BASE } from "../api";



const TournamentsContext = createContext(null);

// sync across tabs/pages
const CHANNEL_NAME = "tournaments_live";
const STORAGE_KEY = "__tournaments_new__";

function normalizeTournament(t) {
  if (!t || !t._id) return null;
  return {
    ...t,
    _id: String(t._id),
    sport: t.sport || "",
    createdAt: t.createdAt || new Date().toISOString(),
  };
}

export function TournamentsProvider({ children }) {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // ✅ location filter used by SportPage
  // { lat, lng, label, radiusMeters }
  const [locationFilter, setLocationFilter] = useState(null);

  const bcRef = useRef(null);

  const fetchAll = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`${API_BASE}/api/v1/tournaments`);
      const text = await res.text();
      const json = text ? JSON.parse(text) : [];
      if (!res.ok) throw new Error(json?.message || `Failed (${res.status})`);

      const list = Array.isArray(json) ? json : [];
      const cleaned = list.map(normalizeTournament).filter(Boolean);

      cleaned.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setTournaments(cleaned);
    } catch (e) {
      setErr(e.message || "Failed to load tournaments");
      setTournaments([]);
    } finally {
      setLoading(false);
    }
  };

  const addTournament = (t) => {
    const nt = normalizeTournament(t);
    if (!nt) return;

    setTournaments((prev) => {
      const exists = prev.some((x) => String(x._id) === String(nt._id));
      if (exists) return prev;

      const next = [nt, ...prev];
      next.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      return next;
    });

    // broadcast creation to other tabs
    const payload = { type: "created", tournament: nt };

    try {
      if ("BroadcastChannel" in window) {
        if (!bcRef.current) bcRef.current = new BroadcastChannel(CHANNEL_NAME);
        bcRef.current.postMessage(payload);
      }
    } catch {}

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  // ✅ set/clear location filter
  const setLocationFilter30km = ({ lat, lng, label }) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    setLocationFilter({
      lat,
      lng,
      label: String(label || "").trim() || "Selected location",
      radiusMeters: 30000,
    });
  };

  const clearLocationFilter = () => setLocationFilter(null);

  // initial load
  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // listen for created events
  useEffect(() => {
    const onMessage = (msg) => {
      const data = msg?.data;
      if (data?.type === "created" && data?.tournament) addTournament(data.tournament);
    };

    let bc = null;
    try {
      if ("BroadcastChannel" in window) {
        bc = new BroadcastChannel(CHANNEL_NAME);
        bc.addEventListener("message", onMessage);
      }
    } catch {}

    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const data = JSON.parse(e.newValue);
        if (data?.type === "created" && data?.tournament) addTournament(data.tournament);
      } catch {}
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      try {
        bc?.removeEventListener("message", onMessage);
        bc?.close?.();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({
      tournaments,
      loading,
      err,
      refetch: fetchAll,
      addTournament,

      locationFilter,
      setLocationFilter30km,
      clearLocationFilter,
    }),
    [tournaments, loading, err, locationFilter]
  );

  return (
    <TournamentsContext.Provider value={value}>
      {children}
    </TournamentsContext.Provider>
  );
}

export function useTournaments() {
  const ctx = useContext(TournamentsContext);
  if (!ctx) throw new Error("useTournaments must be used within TournamentsProvider");
  return ctx;
}
