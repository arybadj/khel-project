import React from "react";

const ESPORT_GAMES = ["PUBG", "Free Fire", "Call of Duty", "Modern Strike"];
const BALL_TYPES = ["Leather", "Tennis"];

function normalizeStr(x) {
  return String(x ?? "").trim().toLowerCase();
}

export default function FiltersSidebar({
  sport,
  sortEntryFee,
  setSortEntryFee,
  sortPrizeMoney,
  setSortPrizeMoney,
  showDistance,
  distanceKm,
  setDistanceKm,
  ballType,
  setBallType,
  esportGame,
  setEsportGame,
  status,
  setStatus,
  ageGroup,
  setAgeGroup,
}) {
  const s = normalizeStr(sport);

  const setEntrySort = (v) => {
    setSortEntryFee(v);
    if (v !== "none") setSortPrizeMoney("none");
  };

  const setPrizeSort = (v) => {
    setSortPrizeMoney(v);
    if (v !== "none") setSortEntryFee("none");
  };

  const clearAll = () => {
    setSortEntryFee("none");
    setSortPrizeMoney("none");
    setDistanceKm(30);
    setBallType("all");
    setEsportGame("all");
    setStatus("all");
    setAgeGroup("all");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        .filters-sidebar * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .filter-option {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .filter-option:hover {
          transform: translateX(4px);
        }
      `}</style>

      <aside className="filters-sidebar w-full">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 lg:sticky lg:top-6 border border-gray-100">
          {/* Header */}
          <div className="flex items-center justify-between mb-8 pb-6 border-b-2 border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Filters</h3>
            </div>
            <button
              onClick={clearAll}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 text-sm font-bold transition-all shadow-sm hover:shadow"
              type="button"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto pr-2 custom-scrollbar">

           {/* Distance Filter */}
            {showDistance && (
              <div className="pb-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p className="text-base font-bold text-gray-900">Distance Range</p>
                </div>
                <div className="space-y-2">
                  {[30, 20, 10].map((km) => (
                    <label key={km} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 cursor-pointer group border border-transparent hover:border-cyan-200">
                      <input
                        type="radio"
                        name="distanceKm"
                        checked={Number(distanceKm) === km}
                        onChange={() => setDistanceKm(km)}
                        className="w-5 h-5 text-cyan-600 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-cyan-700">Within {km} km 📍</span>
                    </label>
                  ))}
                </div>
              </div>
            )}  



            {/* Esport Game Filter */}
            {s === "esport" && (
              <div className="pb-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-base font-bold text-gray-900">Game Type</p>
                </div>
                <div className="space-y-2">
                  <label className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 cursor-pointer group border border-transparent hover:border-purple-200">
                    <input
                      type="radio"
                      name="esportGame"
                      checked={esportGame === "all"}
                      onChange={() => setEsportGame("all")}
                      className="w-5 h-5 text-purple-600 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                    />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-purple-700">All Games</span>
                  </label>

                  {ESPORT_GAMES.map((g) => (
                    <label key={g} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 cursor-pointer group border border-transparent hover:border-purple-200">
                      <input
                        type="radio"
                        name="esportGame"
                        checked={normalizeStr(esportGame) === normalizeStr(g)}
                        onChange={() => setEsportGame(g)}
                        className="w-5 h-5 text-purple-600 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-purple-700">{g}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Entry Fee Sort */}
            <div className="pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-base font-bold text-gray-900">Entry Fee</p>
              </div>
              <div className="space-y-2">
                {[
                  { value: "none", label: "No Sorting" },
                  { value: "asc", label: "Low to High 📈" },
                  { value: "desc", label: "High to Low 📉" }
                ].map(({ value, label }) => (
                  <label key={value} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-emerald-50 hover:to-green-50 cursor-pointer group border border-transparent hover:border-emerald-200">
                    <input
                      type="radio"
                      name="entryFeeSort"
                      checked={sortEntryFee === value}
                      onChange={() => setEntrySort(value)}
                      className="w-5 h-5 text-emerald-600 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                    />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-emerald-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Prize Money Sort */}
            <div className="pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-base font-bold text-gray-900">Prize Money</p>
              </div>
              <div className="space-y-2">
                {[
                  { value: "none", label: "No Sorting" },
                  { value: "asc", label: "Low to High 📈" },
                  { value: "desc", label: "High to Low 📉" }
                ].map(({ value, label }) => (
                  <label key={value} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-amber-50 hover:to-orange-50 cursor-pointer group border border-transparent hover:border-amber-200">
                    <input
                      type="radio"
                      name="prizeSort"
                      checked={sortPrizeMoney === value}
                      onChange={() => setPrizeSort(value)}
                      className="w-5 h-5 text-amber-600 focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                    />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-amber-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Cricket Ball Type */}
            {s === "cricket" && (
              <div className="pb-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="text-base font-bold text-gray-900">Ball Type</p>
                </div>
                <div className="space-y-2">
                  <label className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 cursor-pointer group border border-transparent hover:border-red-200">
                    <input
                      type="radio"
                      name="ballType"
                      checked={ballType === "all"}
                      onChange={() => setBallType("all")}
                      className="w-5 h-5 text-red-600 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-red-700">All Types</span>
                  </label>

                  {BALL_TYPES.map((b) => (
                    <label key={b} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 cursor-pointer group border border-transparent hover:border-red-200">
                      <input
                        type="radio"
                        name="ballType"
                        checked={normalizeStr(ballType) === normalizeStr(b)}
                        onChange={() => setBallType(b)}
                        className="w-5 h-5 text-red-600 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-red-700">{b} 🏏</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Status Filter */}
            <div className="pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-base font-bold text-gray-900">Status</p>
              </div>
              <div className="space-y-2">
                {[
                  { value: "upcoming", label: "Upcoming", icon: (
                    <svg className="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8 7h8M8 11h8M8 15h5" />
                      <rect x="4" y="3" width="16" height="18" rx="2" />
                      <path d="M8 3v4M16 3v4" />
                    </svg>
                  ) },
                  { value: "ongoing", label: "Ongoing", icon: (
                    <svg className="w-4 h-4 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
                    </svg>
                  ) },
                  { value: "completed", label: "Completed", icon: (
                    <svg className="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  ) }
                ].map(({ value, label, icon }) => (
                  <label key={value} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 cursor-pointer group border border-transparent hover:border-indigo-200">
                    <input
                      type="radio"
                      name="status"
                      checked={status === value}
                      onChange={() => setStatus(value)}
                      className="w-5 h-5 text-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    />
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-indigo-700 flex items-center gap-2">
                      {icon} {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Age Group Filter */}
            {s !== "esport" && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <p className="text-base font-bold text-gray-900">Age Group</p>
                </div>
                <div className="space-y-2">
                  {[
                    { value: "all", label: "All Ages", icon: "👥" },
                    { value: "under18", label: "Under 18", icon: "🧒" },
                    { value: "open", label: "Open for All", icon: "🌟" }
                  ].map(({ value, label, icon }) => (
                    <label key={value} className="filter-option flex items-center gap-3 p-3.5 rounded-xl hover:bg-gradient-to-r hover:from-teal-50 hover:to-cyan-50 cursor-pointer group border border-transparent hover:border-teal-200">
                      <input
                        type="radio"
                        name="ageGroup"
                        checked={ageGroup === value}
                        onChange={() => setAgeGroup(value)}
                        className="w-5 h-5 text-teal-600 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                      />
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-teal-700">{icon} {label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #6366f1, #8b5cf6);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #4f46e5, #7c3aed);
        }
      `}</style>
    </>
  );
}
