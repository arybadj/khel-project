import React, { useMemo, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TournamentCard from "./TournamentCard";
import { useTournaments } from "../../context/TournamentsContext";
import { setMetaTags } from "../../seo";
import FiltersSidebar from "./FiltersSidebar";

/* ======================== HELPERS (UNCHANGED) ======================== */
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

function distanceMeters(a, b) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function toNumber(x) {
  const n = Number(String(x ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function normalizeStr(x) {
  return String(x ?? "").trim().toLowerCase();
}

function getTournamentStatus(t) {
  const statusText = normalizeStr(t?.status);
  if (statusText === "cancelled" || statusText.includes("cancel")) return "cancelled";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = t?.startDate ? new Date(t.startDate) : null;
  const end = t?.endDate ? new Date(t.endDate) : null;

  const startOk = start instanceof Date && !Number.isNaN(start.getTime());
  const endOk = end instanceof Date && !Number.isNaN(end.getTime());

  if (startOk && start > today) return "upcoming";
  if (endOk && end < today) return "completed";
  if (startOk && endOk && start <= today && today <= end) return "ongoing";
  if (endOk && end >= today) return "ongoing";

  return "upcoming";
}

function ageGroupMatches(tAge, filter) {
  if (filter === "all") return true;
  const a = normalizeStr(tAge);
  if (filter === "under18") return a.includes("under") || a.includes("u18");
  if (filter === "open") return a.includes("open") || a.includes("all");
  return true;
}
/* =================================================================== */

export default function SportPage({ sport }) {
  const { tournaments, loading, err, refetch, locationFilter, clearLocationFilter } =
    useTournaments();

  const PAGE_SIZE = 12;
  const [sortEntryFee, setSortEntryFee] = useState("none");
  const [sortPrizeMoney, setSortPrizeMoney] = useState("none");
  const [distanceKm, setDistanceKm] = useState(30);
  const [ballType, setBallType] = useState("all");
  const [status, setStatus] = useState("all");
  const [ageGroup, setAgeGroup] = useState("all");
  const [esportGame, setEsportGame] = useState("all");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const sportLabel = sport === "all" ? "All Sports" : String(sport || "").trim();
    const title = sport === "all" ? "KHEL - All Sports" : `KHEL - ${sportLabel}`;
    const path =
      sport === "all"
        ? "/allSports"
        : `/${String(sportLabel).toLowerCase().replace(/\s+/g, "")}`;
    setMetaTags({
      title,
      description:
        sport === "all"
          ? "Browse all sports tournaments on KHEL."
          : `Browse ${sportLabel} tournaments on KHEL.`,
      url: origin ? `${origin}${path}` : undefined,
      type: "website",
    });
  }, [sport]);

  useEffect(() => {
    if (!locationFilter) setDistanceKm(30);
  }, [locationFilter]);

  const filteredTournaments = useMemo(() => {
    const s = normalizeStr(sport);

    const bySport =
      s === "all" ? tournaments : tournaments.filter((t) => normalizeStr(t.sport) === s);

    let byLocation = bySport;
    if (locationFilter) {
      const center = { lat: locationFilter.lat, lng: locationFilter.lng };
      byLocation = bySport.filter((t) => {
        const c = parseCoords(t);
        return c && distanceMeters(center, c) <= distanceKm * 1000;
      });
    }

    let byBall = byLocation;
    if (s === "cricket" && ballType !== "all") {
      byBall = byLocation.filter(
        (t) => normalizeStr(t?.ballType) === normalizeStr(ballType)
      );
    }

    let byGame = byBall;
    if (s === "esport" && esportGame !== "all") {
      byGame = byBall.filter(
        (t) => normalizeStr(t?.esportGame) === normalizeStr(esportGame)
      );
    }

    // always hide cancelled on sports pages
    const noCancelled = byGame.filter((t) => getTournamentStatus(t) !== "cancelled");

    let byStatus = noCancelled;
    if (status === "completed") {
      byStatus = noCancelled.filter((t) => getTournamentStatus(t) === "completed");
    } else if (status === "upcoming" || status === "ongoing") {
      byStatus = noCancelled.filter((t) => getTournamentStatus(t) === status);
    } else {
      // default view: upcoming + ongoing
      byStatus = noCancelled.filter((t) => {
        const st = getTournamentStatus(t);
        return st === "upcoming" || st === "ongoing";
      });
    }

    const byAge =
      s === "esport" ? byStatus : byStatus.filter((t) => ageGroupMatches(t.ageGroup, ageGroup));

    const sorted = [...byAge];

    if (locationFilter && sortEntryFee === "none" && sortPrizeMoney === "none") {
      const center = { lat: locationFilter.lat, lng: locationFilter.lng };
      sorted.sort((a, b) => {
        const da = parseCoords(a)
          ? distanceMeters(center, parseCoords(a))
          : Infinity;
        const db = parseCoords(b)
          ? distanceMeters(center, parseCoords(b))
          : Infinity;
        return da - db;
      });
    } else if (sortEntryFee !== "none") {
      sorted.sort((a, b) =>
        sortEntryFee === "asc"
          ? toNumber(a.entryFee) - toNumber(b.entryFee)
          : toNumber(b.entryFee) - toNumber(a.entryFee)
      );
    } else if (sortPrizeMoney !== "none") {
      sorted.sort((a, b) =>
        sortPrizeMoney === "asc"
          ? toNumber(a.prizeMoney) - toNumber(b.prizeMoney)
          : toNumber(b.prizeMoney) - toNumber(a.prizeMoney)
      );
    }

    return sorted;
  }, [
    tournaments,
    sport,
    locationFilter,
    distanceKm,
    ballType,
    esportGame,
    status,
    ageGroup,
    sortEntryFee,
    sortPrizeMoney,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    sport,
    locationFilter,
    distanceKm,
    ballType,
    esportGame,
    status,
    ageGroup,
    sortEntryFee,
    sortPrizeMoney,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTournaments.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedTournaments = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredTournaments.slice(start, start + PAGE_SIZE);
  }, [filteredTournaments, page]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 1) return [];
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
    return pages;
  }, [page, totalPages]);


  if (loading) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap');
          
          .sport-page * {
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          
          .sport-page h1, .sport-page h2, .sport-page h3 {
            font-family: 'Sora', sans-serif;
          }
        `}</style>
         <div className="sport-page min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950">
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
              <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin" />
            </div>
            <p className="text-gray-300 text-lg font-medium">Loading tournaments...</p>
          </div>
        </div>
      </>
    );
  }

  if (err) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
          
          .sport-page * {
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
        `}</style>
        <div className="sport-page min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 px-4">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
              <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-red-400 text-lg mb-6">{err}</p>
            <button
              onClick={refetch}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap');
        
        .sport-page * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        
        .sport-page h1, .sport-page h2, .sport-page h3 {
          font-family: 'Sora', sans-serif;
        }

        body {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
        }
      `}</style>

      <section className="sport-page w-full min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Page Header */}
        {sport !== "all" && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4">
              {sport.toUpperCase()}{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                TOURNAMENTS
              </span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Discover and join the best {sport} tournaments in your area
            </p>
          </motion.div>
        )}

        {/* Location Filter Alert */}
        {locationFilter && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto mb-8"
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm sm:text-base">
                      📍 {locationFilter.label}
                    </p>
                    <p className="text-gray-400 text-xs sm:text-sm">
                      Showing tournaments within <span className="font-bold text-cyan-400">{distanceKm} km</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={clearLocationFilter}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all border border-white/10 flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear Location
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Mobile Filters Button */}
        <div className="lg:hidden mb-6 max-w-7xl mx-auto">
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            {showMobileFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>

        {/* Main Content: Filters + Tournament Grid */}
        <div className="max-w-[1800px] mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Desktop Filters Sidebar - Hidden on mobile */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="hidden lg:block w-full lg:w-80 xl:w-96 flex-shrink-0"
            >
              <FiltersSidebar
                sport={sport}
                sortEntryFee={sortEntryFee}
                setSortEntryFee={setSortEntryFee}
                sortPrizeMoney={sortPrizeMoney}
                setSortPrizeMoney={setSortPrizeMoney}
                showDistance={!!locationFilter}
                distanceKm={distanceKm}
                setDistanceKm={setDistanceKm}
                ballType={ballType}
                setBallType={setBallType}
                esportGame={esportGame}
                setEsportGame={setEsportGame}
                status={status}
                setStatus={setStatus}
                ageGroup={ageGroup}
                setAgeGroup={setAgeGroup}
              />
            </motion.div>

            {/* Mobile Filters Modal/Overlay */}
            <AnimatePresence>
              {showMobileFilters && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 lg:hidden"
                  onClick={() => setShowMobileFilters(false)}
                >
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25 }}
                    className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-gradient-to-br from-slate-900 to-indigo-950 rounded-t-3xl border-t border-white/10 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur-sm px-4 py-3 flex justify-between items-center border-b border-white/10">
                      <h3 className="text-xl font-bold text-white">Filters</h3>
                      <button
                        onClick={() => setShowMobileFilters(false)}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                      >
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-4">
                      <FiltersSidebar
                        sport={sport}
                        sortEntryFee={sortEntryFee}
                        setSortEntryFee={setSortEntryFee}
                        sortPrizeMoney={sortPrizeMoney}
                        setSortPrizeMoney={setSortPrizeMoney}
                        showDistance={!!locationFilter}
                        distanceKm={distanceKm}
                        setDistanceKm={setDistanceKm}
                        ballType={ballType}
                        setBallType={setBallType}
                        esportGame={esportGame}
                        setEsportGame={setEsportGame}
                        status={status}
                        setStatus={setStatus}
                        ageGroup={ageGroup}
                        setAgeGroup={setAgeGroup}
                        isMobile={true}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tournament Cards Grid - Optimized */}
            <div className="flex-1 min-w-0" id="tournaments-grid">
              {filteredTournaments.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6"
                >
                  {pagedTournaments.map((t, index) => (
                    <motion.div
                      key={t._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <TournamentCard
                        tournament={t}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-20 px-4"
                >
                  <div className="w-32 h-32 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <svg className="w-16 h-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No Tournaments Found</h3>
                  <p className="text-gray-400 text-center max-w-md mb-6">
                    We couldn't find any tournaments matching your filters. Try adjusting your search criteria.
                  </p>
                  <button
                    onClick={() => {
                      setSortEntryFee("none");
                      setSortPrizeMoney("none");
                      setDistanceKm(30);
                      setBallType("all");
                      setEsportGame("all");
                      setStatus("all");
                      setAgeGroup("all");
                    }}
                    className="px-8 py-3 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    Reset Filters
                  </button>
                </motion.div>
              )}

              {filteredTournaments.length > PAGE_SIZE && (
                <div className="mt-10 flex flex-col items-center gap-4">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white text-sm font-semibold hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Prev
                    </button>
                    {pageNumbers.map((p, i) =>
                      p === "..." ? (
                        <span key={`dots-${i}`} className="px-2 text-gray-400">
                          ...
                        </span>
                      ) : (
                        <button
                          key={`page-${p}`}
                          onClick={() => setPage(p)}
                          className={`px-4 py-2 rounded-xl border text-sm font-semibold transition ${
                            p === page
                              ? "bg-gradient-to-r from-indigo-600 to-purple-600 border-transparent text-white"
                              : "bg-white/10 border-white/10 text-white hover:bg-white/20"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white text-sm font-semibold hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                  <div className="text-sm text-gray-400">
                    Page <span className="text-white font-semibold">{page}</span> of{" "}
                    <span className="text-white font-semibold">{totalPages}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
