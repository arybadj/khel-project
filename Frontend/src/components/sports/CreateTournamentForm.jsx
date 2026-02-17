//google maps api

// src/components/sports/CreateTournamentForm.jsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import ConfettiOverlay from "../common/ConfettiOverlay";
import { API_BASE } from "../../api";


const GOOGLE_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "";

const LIBRARIES = [];
const JAIPUR_CENTER = { lat: 26.9124, lng: 75.7873 };
const JAIPUR_RADIUS_METERS = 30000;
const MAP_CONTAINER_STYLE = { width: "100%", height: "320px", borderRadius: "12px" };

const PLACES_AUTOCOMPLETE_URL = "https://places.googleapis.com/v1/places:autocomplete";
const PLACES_GET_BASE = "https://places.googleapis.com/v1/places/";

function makeSessionToken() {
  if (typeof window !== "undefined" && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function safeJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text || "" };
  }
}

const val = (x) => String(x ?? "");

function normalizeIndianPhone(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 10);
}

function isValidPhone(value) {
  return normalizeIndianPhone(value).length === 10;
}

const TEAM_SIZE_LIMITS = {
  Cricket: 15,
  Football: 15,
  Kabaddi: 10,
};
const BALL_TYPES = ["Leather", "Tennis"];
const AGE_GROUPS = ["Below 18", "Open for all"];
const ESPORT_TEAM_SIZES = ["Solo", "Duo", "Squad"];
const ESPORT_GAMES = ["PUBG", "Free Fire", "Call of Duty", "Modern Strike"];

export default function CreateTournamentForm({ showForm, setShowForm, onCreated }) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_KEY,
    libraries: LIBRARIES,
  });

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [phonePopupOpen, setPhonePopupOpen] = useState(false);
  const [phonePopupMsg, setPhonePopupMsg] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    sport: "",
    totalTeams: "",
    teamSize: "",
    entryFee: "",
    endDate: "",
    startDate: "",
    tournamentEndDate: "",
    poster: null,
    ruleBook: null,
    prizeMoney: "",
    organizerPhone: "",
    ballType: "",
    ageGroup: "",
    esportGame: "",
    location: "",
    locationLat: "",
    locationLng: "",
    locationName: "",
  });

  const [query, setQuery] = useState("");
  const [openSuggest, setOpenSuggest] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [highlight, setHighlight] = useState(-1);

  const selectingRef = useRef(false);
  const blurTimerRef = useRef(null);
  const [mapCenter, setMapCenter] = useState(JAIPUR_CENTER);
  const [markerPosition, setMarkerPosition] = useState(null);
  const geocoderRef = useRef(null);
  const cacheRef = useRef(new Map());
  const abortRef = useRef(null);
  const reqSeqRef = useRef(0);
  const sessionTokenRef = useRef(makeSessionToken());

  const suggestionsSafe = Array.isArray(suggestions) ? suggestions : [];

  function getToken() {
    const raw = localStorage.getItem("token");
    if (!raw) return "";
    return raw.startsWith("Bearer ") ? raw.slice(7) : raw;
  }

  const resetAll = () => {
    clearTimeout(blurTimerRef.current);
    if (abortRef.current) abortRef.current.abort();

    setShowForm(false);
    setStep(1);
    setError("");
    setSubmitting(false);
    setPhonePopupOpen(false);
    setPhonePopupMsg("");

    setForm({
      name: "",
      sport: "",
      totalTeams: "",
      teamSize: "",
      entryFee: "",
      endDate: "",
      startDate: "",
      tournamentEndDate: "",
      poster: null,
      ruleBook: null,
      prizeMoney: "",
      organizerPhone: "",
      ballType: "",
      ageGroup: "",
      esportGame: "",
      location: "",
      locationLat: "",
      locationLng: "",
      locationName: "",
    });

    setQuery("");
    setOpenSuggest(false);
    setSuggestions([]);
    setHighlight(-1);
    setMapCenter(JAIPUR_CENTER);
    setMarkerPosition(null);
    cacheRef.current.clear();
    sessionTokenRef.current = makeSessionToken();
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setForm((prev) => ({ ...prev, [name]: files.length ? files[0] : null }));
      return;
    }
    if (name === "organizerPhone") {
      const digits = normalizeIndianPhone(value);
      setForm((prev) => ({ ...prev, organizerPhone: digits }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value ?? "" }));
  };

  const handleSportChange = (e) => {
    const newSport = e.target.value ?? "";
    setForm((prev) => {
      const next = { ...prev, sport: newSport };
      if (newSport !== "Cricket") next.ballType = "";
      if (newSport === "Esport") {
        next.ageGroup = "";
      } else {
        next.esportGame = "";
      }
      if (newSport !== "Esport") {
        const max = TEAM_SIZE_LIMITS[newSport];
        if (max) {
          const n = Number(next.teamSize);
          if (Number.isFinite(n) && n > max) next.teamSize = String(max);
        }
      } else {
        if (!ESPORT_TEAM_SIZES.includes(next.teamSize)) next.teamSize = "";
      }
      return next;
    });
  };

  const handleTeamSizeChange = (e) => {
    const value = e.target.value ?? "";
    setForm((prev) => {
      if (prev.sport === "Esport") {
        return { ...prev, teamSize: value };
      }
      const max = TEAM_SIZE_LIMITS[prev.sport];
      if (!max) return { ...prev, teamSize: value };
      const n = Number(value);
      if (!Number.isFinite(n)) return { ...prev, teamSize: value };
      return { ...prev, teamSize: String(Math.min(n, max)) };
    });
  };

  useEffect(() => {
    if (!isLoaded) return;
    if (!window.google?.maps) return;
    if (!geocoderRef.current) geocoderRef.current = new window.google.maps.Geocoder();
  }, [isLoaded]);

  const reverseGeocode = async (lat, lng) => {
    const geocoder = geocoderRef.current;
    if (!geocoder) return "";
    return new Promise((resolve) => {
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === "OK" && results?.length) resolve(results[0].formatted_address || "");
        else resolve("");
      });
    });
  };

  const fetchJaipurAutocomplete = async (input, signal) => {
    const body = {
      input,
      locationRestriction: {
        circle: {
          center: { latitude: JAIPUR_CENTER.lat, longitude: JAIPUR_CENTER.lng },
          radius: JAIPUR_RADIUS_METERS,
        },
      },
      includedRegionCodes: ["in"],
      languageCode: "en",
      regionCode: "IN",
      sessionToken: sessionTokenRef.current,
    };

    const res = await fetch(PLACES_AUTOCOMPLETE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_KEY,
        "X-Goog-FieldMask":
          "suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat",
      },
      body: JSON.stringify(body),
      signal,
    });

    const data = await safeJson(res);
    if (!res.ok) {
      const msg = data?.error?.message || data?.message || `Places autocomplete failed (${res.status})`;
      throw new Error(msg);
    }

    const list = Array.isArray(data?.suggestions) ? data.suggestions : [];
    return list
      .map((s) => s?.placePrediction)
      .filter(Boolean)
      .map((p) => {
        const label =
          p?.text?.text ||
          [p?.structuredFormat?.mainText?.text, p?.structuredFormat?.secondaryText?.text]
            .filter(Boolean)
            .join(", ") ||
          "";
        return { placeId: p.placeId, label };
      })
      .filter((x) => x.placeId && x.label)
      .slice(0, 10);
  };

  const fetchPlaceDetails = async (placeId) => {
    const res = await fetch(`${PLACES_GET_BASE}${encodeURIComponent(placeId)}`, {
      method: "GET",
      headers: {
        "X-Goog-Api-Key": GOOGLE_KEY,
        "X-Goog-FieldMask": "location,formattedAddress,displayName",
      },
    });

    const data = await safeJson(res);
    if (!res.ok) {
      const msg = data?.error?.message || data?.message || `Place details failed (${res.status})`;
      throw new Error(msg);
    }

    const lat = data?.location?.latitude;
    const lng = data?.location?.longitude;
    const label = data?.formattedAddress || data?.displayName?.text || data?.displayName || "";

    if (typeof lat !== "number" || typeof lng !== "number") {
      throw new Error("Place details missing coordinates.");
    }

    return { lat, lng, label };
  };

  useEffect(() => {
    if (!openSuggest) return;
    const q = (query || "").trim();
    if (q.length < 1) {
      setSuggestions([]);
      setHighlight(-1);
      return;
    }

    const cacheKey = q.toLowerCase();
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setSuggestions(Array.isArray(cached) ? cached : []);
      setHighlight(-1);
      return;
    }

    const t = setTimeout(async () => {
      try {
        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const seq = ++reqSeqRef.current;
        const results = await fetchJaipurAutocomplete(q, controller.signal);
        if (seq !== reqSeqRef.current) return;

        cacheRef.current.set(cacheKey, results);
        setSuggestions(Array.isArray(results) ? results : []);
        setHighlight(-1);
      } catch (e) {
        if (e?.name === "AbortError") return;
        setSuggestions([]);
        setHighlight(-1);
      }
    }, 180);

    return () => clearTimeout(t);
  }, [query, openSuggest]);

  const choosePrediction = async (item) => {
    if (!item?.placeId) return;
    setError("");

    try {
      const { lat, lng, label } = await fetchPlaceDetails(item.placeId);

      const pos = { lat, lng };
      setMarkerPosition(pos);
      setMapCenter(pos);

      setQuery(label || "");

      setForm((prev) => ({
        ...prev,
        location: `${lat},${lng}`,
        locationLat: String(lat),
        locationLng: String(lng),
        locationName: label || "",
      }));

      setOpenSuggest(false);
      setSuggestions([]);
      setHighlight(-1);
      sessionTokenRef.current = makeSessionToken();
    } catch (e) {
      console.error(e);
      setError(e?.message || "Failed to fetch selected location details.");
    }
  };

  const setFromLatLng = async (lat, lng) => {
    setError("");
    const label = await reverseGeocode(lat, lng);

    const pos = { lat, lng };
    setMarkerPosition(pos);
    setMapCenter(pos);

    if (label) setQuery(label);

    setForm((prev) => ({
      ...prev,
      location: `${lat},${lng}`,
      locationLat: String(lat),
      locationLng: String(lng),
      locationName: label || prev.locationName || "",
    }));
  };

  const showPhonePopup = (msg) => {
    setPhonePopupMsg(msg);
    setPhonePopupOpen(true);
  };

  const nextStep = (e) => {
    e.preventDefault();
    setError("");

    const required = [
      "name",
      "sport",
      "totalTeams",
      "teamSize",
      "entryFee",
      "endDate",
      "startDate",
      "tournamentEndDate",
      "prizeMoney",
      "organizerPhone",
    ];
    const missing = required.find((k) => !String(form[k] ?? "").trim());
    if (missing) return setError("Please fill all required fields to continue.");

    if (!isValidPhone(form.organizerPhone)) {
      showPhonePopup(
        "Invalid Organizer Phone.\n\nInstructions:\n- Enter 10 digits only\n- Do not type +91\n- Example: 9876543210"
      );
      return;
    }

    if (form.sport === "Cricket" && !String(form.ballType ?? "").trim()) {
      return setError("Please select Ball Type for Cricket.");
    }

    if (form.sport !== "Esport" && !String(form.ageGroup ?? "").trim()) {
      return setError("Please select Age Group.");
    }

    if (form.sport === "Esport" && !String(form.esportGame ?? "").trim()) {
      return setError("Please select Esport Game.");
    }

    if (form.sport !== "Esport") {
      const max = TEAM_SIZE_LIMITS[form.sport];
      if (max) {
        const n = Number(form.teamSize);
        if (!Number.isFinite(n) || n < 1) return setError("Please enter a valid Team Size.");
        if (n > max) return setError(`For ${form.sport}, Team Size cannot exceed ${max}.`);
      }
    } else {
      if (!ESPORT_TEAM_SIZES.includes(form.teamSize)) {
        return setError("Please select Team Size as Solo / Duo / Squad for Esport.");
      }
    }

    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const token = getToken();
    if (!token) return (window.location.href = "/login");

    if (!String(form.location ?? "").includes(",")) {
      return setError("Please select a valid Jaipur location from suggestions or map.");
    }
    if (!String(form.locationLat ?? "").trim() || !String(form.locationLng ?? "").trim()) {
      return setError("Please pin/select a valid location on the map.");
    }
    if (!String(form.prizeMoney ?? "").trim()) {
      return setError("Prize Money is required.");
    }
    if (!form.poster) {
      return setError("Tournament poster is required.");
    }

    const fd = new FormData();

    Object.entries(form).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "") return;
      if (k === "organizerPhone") {
        const digits = normalizeIndianPhone(v);
        if (digits.length === 10) fd.append(k, `+91${digits}`);
        return;
      }
      fd.append(k, v);
    });

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/post`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        throw new Error("Session expired. Please login again.");
      }

      const payload = await safeJson(res);
      if (!res.ok) throw new Error(payload?.message || `Failed (${res.status})`);

      const created = payload?.tournament || payload?.data?.tournament || null;

      const successText = payload?.message || "Tournament created successfully!";
      setSuccessMessage(successText);
      setSuccessOpen(true);

      if (created && created._id && typeof onCreated === "function") {
        onCreated(created);
      }

      resetAll();
    } catch (err) {
      console.error("Create tournament error:", err);
      setError(err?.message || "Failed to create tournament.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!showForm && !successOpen) return null;

  const portalTarget = typeof document !== "undefined" ? document.body : null;
  const renderPortal = (node) => (portalTarget ? createPortal(node, portalTarget) : node);

  if (showForm && !GOOGLE_KEY) {
    return renderPortal(
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl border border-white/10 p-6 w-full max-w-xl text-center">
          <h3 className="text-lg font-semibold text-white mb-2">Missing Google Maps Key</h3>
          <p className="text-gray-300">Add REACT_APP_GOOGLE_MAPS_API_KEY to your environment variables.</p>
        </div>
      </div>
    );
  }

  if (showForm && loadError) {
    return renderPortal(
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl border border-white/10 p-6 w-full max-w-xl text-center">
          <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Google Maps</h3>
          <p className="text-gray-300">Please check your internet connection and try again.</p>
        </div>
      </div>
    );
  }

  const maxTeamSize = form.sport && form.sport !== "Esport" ? TEAM_SIZE_LIMITS[form.sport] : undefined;

  return (
    <>
      {showForm &&
        renderPortal(
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl shadow-2xl border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-bold text-white">Create New Tournament</h2>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 1 ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white" : "bg-white/10 text-gray-300"}`}>
                  1
                </div>
                <span className={`text-sm font-medium ${step === 1 ? "text-indigo-300" : "text-gray-400"}`}>Basic Details</span>
              </div>
              <div className="w-8 h-0.5 bg-white/10" />
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 2 ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white" : "bg-white/10 text-gray-300"}`}>
                  2
                </div>
                <span className={`text-sm font-medium ${step === 2 ? "text-indigo-300" : "text-gray-400"}`}>Location & Files</span>
              </div>
            </div>
          </div>
          <button
            onClick={resetAll}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            disabled={submitting}
          >
            <span className="text-white/80 text-xl">✕</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              <div className="flex items-center gap-2 text-red-300">
                <div className="w-5 h-5 flex items-center justify-center rounded-full bg-red-500/20">
                  !
                </div>
                <span>{error}</span>
              </div>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={nextStep} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tournament Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Tournament Name *
                  </label>
                  <input
                    name="name"
                    value={val(form.name)}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    placeholder="Enter tournament name"
                  />
                </div>

                {/* Sport */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Sport *
                  </label>
                  <select
                    name="sport"
                    value={val(form.sport)}
                    onChange={handleSportChange}
                    required
                    className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  >
                    <option value="" className="bg-slate-800">Select Sport</option>
                    <option value="Cricket" className="bg-slate-800">Cricket</option>
                    <option value="Kabaddi" className="bg-slate-800">Kabaddi</option>
                    <option value="Football" className="bg-slate-800">Football</option>
                    <option value="Esport" className="bg-slate-800">Esport</option>
                  </select>
                </div>
              </div>

              {/* Sport-specific fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {form.sport === "Cricket" && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Ball Type *
                    </label>
                    <select
                      name="ballType"
                      value={val(form.ballType)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    >
                      <option value="" className="bg-slate-800">Select Ball Type</option>
                      {BALL_TYPES.map((b) => (
                        <option key={b} value={b} className="bg-slate-800">{b}</option>
                      ))}
                    </select>
                  </div>
                )}

                {form.sport === "Esport" && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Esport Game *
                    </label>
                    <select
                      name="esportGame"
                      value={val(form.esportGame)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    >
                      <option value="" className="bg-slate-800">Select Game</option>
                      {ESPORT_GAMES.map((g) => (
                        <option key={g} value={g} className="bg-slate-800">{g}</option>
                      ))}
                    </select>
                  </div>
                )}

                {form.sport && form.sport !== "Esport" && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Age Group *
                    </label>
                    <select
                      name="ageGroup"
                      value={val(form.ageGroup)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    >
                      <option value="" className="bg-slate-800">Select Age Group</option>
                      {AGE_GROUPS.map((a) => (
                        <option key={a} value={a} className="bg-slate-800">{a}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Team Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Total Teams *
                  </label>
                  <input
                    type="number"
                    name="totalTeams"
                    value={val(form.totalTeams)}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    min={1}
                    placeholder="e.g., 16"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Team Size *
                  </label>
                  {form.sport === "Esport" ? (
                    <select
                      name="teamSize"
                      value={val(form.teamSize)}
                      onChange={handleTeamSizeChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    >
                      <option value="" className="bg-slate-800">Select Team Size</option>
                      {ESPORT_TEAM_SIZES.map((t) => (
                        <option key={t} value={t} className="bg-slate-800">{t}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="relative">
                      <input
                        type="number"
                        name="teamSize"
                        value={val(form.teamSize)}
                        onChange={handleTeamSizeChange}
                        required
                        className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                        min={1}
                        max={maxTeamSize}
                        placeholder={`Max ${maxTeamSize || '∞'}`}
                      />
                      {maxTeamSize && (
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                          Max: {maxTeamSize}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Entry Fee & Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Entry Fee (₹) *
                  </label>
                  <input
                    type="number"
                    name="entryFee"
                    value={val(form.entryFee)}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    min={0}
                    placeholder="e.g., 5000"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Organizer Phone *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      +91
                    </span>
                    <input
                      type="tel"
                      name="organizerPhone"
                      value={val(form.organizerPhone)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-16 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                      placeholder="Enter 10-digit number"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="^[0-9]{10}$"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    This will be visible to participants for queries
                  </p>
                </div>

              </div>

              {/* Optional Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                   Tournament Start Date *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">📅</span>
                    <input
                      type="date"
                      name="startDate"
                      value={val(form.startDate)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Tournament End Date *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">📅</span>
                    <input
                      type="date"
                      name="tournamentEndDate"
                      value={val(form.tournamentEndDate)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Prize Money (₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🏆</span>
                    <input
                      type="number"
                      name="prizeMoney"
                      value={val(form.prizeMoney)}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                      min={0}
                      placeholder="e.g., 50000"
                    />
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-6 py-3 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-colors flex items-center gap-2"
                  disabled={submitting}
                >
                  Next Step
                  <span>→</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* File Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Tournament Poster *
                  </label>
                  <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center bg-white/5 hover:border-indigo-400/50 transition-colors relative">
                    <span className="text-gray-400 text-3xl mb-2 block">📤</span>
                    <p className="text-sm text-gray-300 mb-2">Click to upload poster</p>
                    <p className="text-xs text-gray-400">PNG, JPG, GIF up to 5MB</p>
                    <input
                      type="file"
                      name="poster"
                      accept="image/*"
                      onChange={handleChange}
                      required
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {form.poster && (
                      <p className="mt-2 text-sm text-emerald-400">✓ {form.poster.name}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Rule Book (PDF, optional)
                  </label>
                  <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center bg-white/5 hover:border-indigo-400/50 transition-colors relative">
                    <span className="text-gray-400 text-3xl mb-2 block">📤</span>
                    <p className="text-sm text-gray-300 mb-2">Click to upload rule book</p>
                    <p className="text-xs text-gray-400">PDF up to 10MB</p>
                    <input
                      type="file"
                      name="ruleBook"
                      accept="application/pdf"
                      onChange={handleChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {form.ruleBook && (
                      <p className="mt-2 text-sm text-emerald-400">✓ {form.ruleBook.name}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Location Search */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Location (Jaipur) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">📍</span>
                  <input
                    value={val(query)}
                    onChange={(e) => {
                      setQuery(e.target.value ?? "");
                      setOpenSuggest(true);
                    }}
                    onFocus={() => setOpenSuggest(true)}
                    onBlur={() => {
                      blurTimerRef.current = setTimeout(() => {
                        if (!selectingRef.current) setOpenSuggest(false);
                      }, 150);
                    }}
                    placeholder="Search for venues in Jaipur..."
                    className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                    onKeyDown={(e) => {
                      const arr = suggestionsSafe;
                      if (!openSuggest || arr.length === 0) return;

                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setHighlight((h) => Math.min(h + 1, arr.length - 1));
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setHighlight((h) => Math.max(h - 1, 0));
                      } else if (e.key === "Enter" && highlight >= 0) {
                        e.preventDefault();
                        choosePrediction(arr[highlight]);
                      }
                    }}
                  />

                  {openSuggest && suggestionsSafe.length > 0 && (
                    <ul
                      className="absolute left-0 right-0 mt-1 max-h-64 overflow-auto bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-50"
                      style={{ zIndex: 9999 }}
                      onMouseDown={() => {
                        selectingRef.current = true;
                        clearTimeout(blurTimerRef.current);
                      }}
                      onMouseUp={() => {
                        selectingRef.current = false;
                      }}
                    >
                      {suggestionsSafe.map((p, i) => (
                        <li
                          key={`${p.placeId}-${i}`}
                          className={`px-4 py-3 cursor-pointer hover:bg-white/10 border-b border-white/10 last:border-b-0 ${
                            i === highlight ? "bg-indigo-500/20" : ""
                          }`}
                          onClick={() => choosePrediction(p)}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-gray-400">📍</span>
                            <span className="text-gray-200">{p.label}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Map */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Pin Location on Map *
                </label>
                <div className="border border-white/10 rounded-xl overflow-hidden">
                  {isLoaded ? (
                    <GoogleMap
                      mapContainerStyle={MAP_CONTAINER_STYLE}
                      center={markerPosition || mapCenter}
                      zoom={markerPosition ? 16 : 12}
                      options={{
                        clickableIcons: false,
                        streetViewControl: false,
                        mapTypeControl: false,
                        fullscreenControl: false,
                        styles: [
                          {
                            featureType: "poi",
                            elementType: "labels",
                            stylers: [{ visibility: "off" }]
                          }
                        ]
                      }}
                      onClick={(e) => setFromLatLng(e.latLng.lat(), e.latLng.lng())}
                    >
                      {markerPosition && (
                        <MarkerF
                          position={markerPosition}
                          draggable
                          onDragEnd={(e) => setFromLatLng(e.latLng.lat(), e.latLng.lng())}
                        />
                      )}
                    </GoogleMap>
                  ) : (
                    <div className="h-80 bg-white/5 animate-pulse flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-white/10 rounded-full mx-auto mb-3" />
                        <p className="text-gray-300">Loading map...</p>
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400">Click on the map or drag the marker to set location</p>
                
                {form.location && (
                  <div className="mt-2 p-3 bg-white/5 border border-white/10 rounded-xl">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <span className="text-emerald-400">✓</span>
                      <span>Location set: {form.locationName || "Selected location"}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 rounded-xl bg-white/10 border border-white/10 text-white hover:bg-white/20 transition-colors flex items-center gap-2"
                  disabled={submitting}
                >
                  <span>←</span>
                  Back
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-6 py-3 rounded-xl transition-colors flex items-center gap-2 ${
                    submitting
                      ? "bg-indigo-500/60 text-white"
                      : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
                  }`}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      Create Tournament
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Phone Popup */}
      {phonePopupOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl shadow-2xl border border-white/10 w-full max-w-md p-6">
            <div className="text-center mb-4">
              <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-red-400 text-2xl">📱</span>
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">Phone Number Error</h4>
              <p className="text-gray-300 whitespace-pre-line text-sm">{phonePopupMsg}</p>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setPhonePopupOpen(false)}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
        )}
      <ConfettiOverlay
        open={successOpen}
        message={successMessage}
        onClose={() => setSuccessOpen(false)}
      />
    </>
  );
}








