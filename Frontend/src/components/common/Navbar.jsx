// import React, { useEffect, useRef, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Link, useNavigate } from "react-router-dom";
// import CreateTournamentForm from "../sports/CreateTournamentForm";
// import { useTournaments } from "../../context/TournamentsContext";

// const GOOGLE_KEY =
//   (import.meta?.env && import.meta.env.REACT_APP_GOOGLE_MAPS_API_KEY) ||
//   process.env.REACT_APP_GOOGLE_MAPS_API_KEY ||
//   "";

// const PLACES_AUTOCOMPLETE_URL = "https://places.googleapis.com/v1/places:autocomplete";
// const PLACES_GET_BASE = "https://places.googleapis.com/v1/places/";

// const JAIPUR_CENTER = { lat: 26.9124, lng: 75.7873 };
// const JAIPUR_RADIUS_METERS = 30000;

// function makeSessionToken() {
//   if (typeof window !== "undefined" && window.crypto && window.crypto.randomUUID) {
//     return window.crypto.randomUUID();
//   }
//   return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
// }

// async function safeJson(res) {
//   const text = await res.text();
//   try {
//     return text ? JSON.parse(text) : {};
//   } catch {
//     return { message: text || "" };
//   }
// }

// function Navbar({ isLoggedIn, handleLogout }) {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [showForm, setShowForm] = useState(false);
//   const [profileOpen, setProfileOpen] = useState(false);
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [suggestions, setSuggestions] = useState([]);
//   const [highlight, setHighlight] = useState(-1);
//   const [searchErr, setSearchErr] = useState("");

//   const profileRef = useRef(null);
//   const searchBoxRef = useRef(null);
//   const mobileSearchBoxRef = useRef(null);
//   const selectingRef = useRef(false);
//   const blurTimerRef = useRef(null);
//   const abortRef = useRef(null);
//   const cacheRef = useRef(new Map());
//   const reqSeqRef = useRef(0);
//   const sessionTokenRef = useRef(makeSessionToken());
//   const inputRef = useRef(null);
//   const mobileSearchInputRef = useRef(null);

//   const navigate = useNavigate();
//   const { addTournament, setLocationFilter30km, clearLocationFilter } = useTournaments();

//   const handleCreateTournament = () => {
//     if (isLoggedIn) setShowForm(true);
//     else navigate("/login");
//   };

//   const goToDashboard = () => {
//     if (isLoggedIn) navigate("/dashboard");
//     else navigate("/login");
//     setProfileOpen(false);
//   };

//   useEffect(() => {
//     function onClickOutside(e) {
//       // Close profile if clicked outside
//       if (profileRef.current && !profileRef.current.contains(e.target)) {
//         setProfileOpen(false);
//       }
      
//       // Close search if clicked outside (desktop)
//       if (searchBoxRef.current && 
//           !searchBoxRef.current.contains(e.target) && 
//           searchOpen && 
//           window.innerWidth >= 1024) {
//         setSearchOpen(false);
//       }
      
//       // Close search if clicked outside (mobile)
//       if (mobileSearchBoxRef.current && 
//           !mobileSearchBoxRef.current.contains(e.target) && 
//           searchOpen && 
//           window.innerWidth < 1024) {
//         setSearchOpen(false);
//       }
//     }
    
//     function onKey(e) {
//       if (e.key === "Escape") {
//         setProfileOpen(false);
//         setSearchOpen(false);
//       }
//     }
    
//     document.addEventListener("mousedown", onClickOutside);
//     document.addEventListener("keydown", onKey);
    
//     return () => {
//       document.removeEventListener("mousedown", onClickOutside);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [searchOpen]);

//   useEffect(() => {
//     if (searchOpen) {
//       const t = setTimeout(() => {
//         if (window.innerWidth >= 1024) {
//           inputRef.current?.focus?.();
//         } else {
//           mobileSearchInputRef.current?.focus?.();
//         }
//       }, 80);
//       return () => clearTimeout(t);
//     }
//   }, [searchOpen]);

//   const fetchAutocomplete = async (input, signal) => {
//     const body = {
//       input,
//       locationRestriction: {
//         circle: {
//           center: { latitude: JAIPUR_CENTER.lat, longitude: JAIPUR_CENTER.lng },
//           radius: JAIPUR_RADIUS_METERS,
//         },
//       },
//       includedRegionCodes: ["in"],
//       languageCode: "en",
//       regionCode: "IN",
//       sessionToken: sessionTokenRef.current,
//     };

//     const res = await fetch(PLACES_AUTOCOMPLETE_URL, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "X-Goog-Api-Key": GOOGLE_KEY,
//         "X-Goog-FieldMask":
//           "suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat",
//       },
//       body: JSON.stringify(body),
//       signal,
//     });

//     const data = await safeJson(res);
//     if (!res.ok) {
//       const msg =
//         data?.error?.message ||
//         data?.message ||
//         `Places autocomplete failed (${res.status})`;
//       throw new Error(msg);
//     }

//     const list = Array.isArray(data?.suggestions) ? data.suggestions : [];
//     return list
//       .map((s) => s?.placePrediction)
//       .filter(Boolean)
//       .map((p) => {
//         const label =
//           p?.text?.text ||
//           [p?.structuredFormat?.mainText?.text, p?.structuredFormat?.secondaryText?.text]
//             .filter(Boolean)
//             .join(", ") ||
//           "";
//         return { placeId: p.placeId, label };
//       })
//       .filter((x) => x.placeId && x.label)
//       .slice(0, 10);
//   };

//   const fetchPlaceDetails = async (placeId) => {
//     const res = await fetch(`${PLACES_GET_BASE}${encodeURIComponent(placeId)}`, {
//       method: "GET",
//       headers: {
//         "X-Goog-Api-Key": GOOGLE_KEY,
//         "X-Goog-FieldMask": "location,formattedAddress,displayName",
//       },
//     });

//     const data = await safeJson(res);
//     if (!res.ok) {
//       const msg = data?.error?.message || data?.message || `Place details failed (${res.status})`;
//       throw new Error(msg);
//     }

//     const lat = data?.location?.latitude;
//     const lng = data?.location?.longitude;
//     const label = data?.formattedAddress || data?.displayName?.text || data?.displayName || "";

//     if (typeof lat !== "number" || typeof lng !== "number") {
//       throw new Error("Place details missing coordinates.");
//     }
//     return { lat, lng, label };
//   };

//   useEffect(() => {
//     if (!searchOpen) return;

//     const q = (searchQuery || "").trim();
//     if (!q) {
//       setSuggestions([]);
//       setHighlight(-1);
//       setSearchErr("");
//       return;
//     }

//     if (!GOOGLE_KEY) {
//       setSearchErr("Missing Google Maps key (REACT_APP_GOOGLE_MAPS_API_KEY).");
//       return;
//     }

//     const cacheKey = q.toLowerCase();
//     const cached = cacheRef.current.get(cacheKey);
//     if (cached) {
//       setSuggestions(Array.isArray(cached) ? cached : []);
//       setHighlight(-1);
//       setSearchErr("");
//       return;
//     }

//     const t = setTimeout(async () => {
//       try {
//         if (abortRef.current) abortRef.current.abort();
//         const controller = new AbortController();
//         abortRef.current = controller;

//         const seq = ++reqSeqRef.current;
//         const results = await fetchAutocomplete(q, controller.signal);
//         if (seq !== reqSeqRef.current) return;

//         cacheRef.current.set(cacheKey, results);
//         setSuggestions(results);
//         setHighlight(-1);
//         setSearchErr("");
//       } catch (e) {
//         if (e?.name === "AbortError") return;
//         setSuggestions([]);
//         setHighlight(-1);
//         setSearchErr(e?.message || "Failed to fetch suggestions");
//       }
//     }, 180);

//     return () => clearTimeout(t);
//   }, [searchQuery, searchOpen]);

//   const chooseSuggestion = async (item) => {
//     try {
//       const { lat, lng, label } = await fetchPlaceDetails(item.placeId);
//       setLocationFilter30km({ lat, lng, label });
//       setSearchQuery(label || "");
//       setSearchOpen(false);
//       setSuggestions([]);
//       setHighlight(-1);
//       setSearchErr("");
//       sessionTokenRef.current = makeSessionToken();
//     } catch (e) {
//       setSearchErr(e?.message || "Failed to select location");
//     }
//   };

//   const clearSearchAll = () => {
//     setSearchQuery("");
//     setSuggestions([]);
//     setHighlight(-1);
//     setSearchErr("");
//     clearLocationFilter();
//   };

//   const handleSearchToggle = () => {
//     if (searchOpen) {
//       setSearchOpen(false);
//     } else {
//       setSearchOpen(true);
//     }
//   };

//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
//         nav * {
//           font-family: 'Plus Jakarta Sans', sans-serif;
//         }
//       `}</style>

//       <nav className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-xl">
//         <div className="max-w-7.5xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex items-center justify-between h-20">
//             {/* Logo */}
//             <Link to="/" className="flex-shrink-0">
//               <AnimatedLogo />
//             </Link>

//             {/* Desktop Navigation */}
//             <div className="hidden lg:flex items-center justify-center flex-1 px-8">
//               <div className="flex items-center space-x-2">
//                 <NavLink to="/">Home</NavLink>
//                 <NavLink to="/allSports">All Sports</NavLink>
//                 <NavLink to="/cricket">Cricket</NavLink>
//                 <NavLink to="/football">Football</NavLink>
//                 <NavLink to="/kabaddi">Kabaddi</NavLink>
//                 <NavLink to="/esport">Esports</NavLink>
//               </div>
//             </div>

//             {/* Desktop Actions */}
//             <div className="hidden lg:flex items-center gap-3">
//               {/* Search */}
//               <div className="relative" ref={searchBoxRef}>
//                 <motion.div
//                   className="flex items-center bg-white/95 text-indigo-700 shadow-md overflow-hidden"
//                   style={{ borderRadius: 9999 }}
//                   animate={{ width: searchOpen ? 320 : 44 }}
//                   transition={{ type: "spring", stiffness: 400, damping: 30 }}
//                 >
//                   <button
//                     onClick={handleSearchToggle}
//                     className="p-2.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
//                     title="Search location"
//                   >
//                     <SearchIcon />
//                   </button>

//                   <AnimatePresence initial={false}>
//                     {searchOpen && (
//                       <motion.div
//                         className="flex items-center flex-1 pr-2"
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         exit={{ opacity: 0 }}
//                         transition={{ duration: 0.15 }}
//                       >
//                         <input
//                           ref={inputRef}
//                           value={searchQuery}
//                           onChange={(e) => setSearchQuery(e.target.value)}
//                           onKeyDown={(e) => {
//                             if (!suggestions.length) return;
//                             if (e.key === "ArrowDown") {
//                               e.preventDefault();
//                               setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
//                             } else if (e.key === "ArrowUp") {
//                               e.preventDefault();
//                               setHighlight((h) => Math.max(h - 1, 0));
//                             } else if (e.key === "Enter" && highlight >= 0) {
//                               e.preventDefault();
//                               chooseSuggestion(suggestions[highlight]);
//                             }
//                           }}
//                           placeholder="Search location..."
//                           className="flex-1 bg-transparent outline-none text-sm px-2"
//                           onClick={(e) => e.stopPropagation()}
//                         />
//                         <button
//                           onClick={clearSearchAll}
//                           className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-medium transition-colors"
//                         >
//                           Clear
//                         </button>
//                       </motion.div>
//                     )}
//                   </AnimatePresence>
//                 </motion.div>

//                 <AnimatePresence>
//                   {searchOpen && (searchErr || suggestions.length > 0) && (
//                     <motion.div
//                       initial={{ opacity: 0, y: -8 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -8 }}
//                       className="absolute right-0 top-14 w-96 rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden z-50"
//                     >
//                       <div className="p-4">
//                         {searchErr && (
//                           <div className="text-sm text-red-600 mb-3 p-2 bg-red-50 rounded-lg">
//                             {searchErr}
//                           </div>
//                         )}

//                         {suggestions.length > 0 && (
//                           <ul className="max-h-64 overflow-auto space-y-1">
//                             {suggestions.map((p, i) => (
//                               <li
//                                 key={`${p.placeId}-${i}`}
//                                 className={`px-3 py-2.5 cursor-pointer text-sm rounded-lg transition-colors ${
//                                   i === highlight
//                                     ? "bg-indigo-50 text-indigo-700"
//                                     : "hover:bg-gray-50"
//                                 }`}
//                                 onClick={() => chooseSuggestion(p)}
//                               >
//                                 <div className="flex items-center gap-2">
//                                   <span className="text-gray-400">📍</span>
//                                   <span>{p.label}</span>
//                                 </div>
//                               </li>
//                             ))}
//                           </ul>
//                         )}

//                         <div className="mt-3 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
//                           💡 Select a location to filter tournaments within <b>30 km</b>
//                         </div>
//                       </div>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>

//               {/* Create Tournament Button */}
//               <button
//                 onClick={handleCreateTournament}
//                 className="px-5 py-2.5 rounded-full bg-white text-indigo-600 hover:bg-gray-50 font-semibold text-sm shadow-md hover:shadow-lg transition-all"
//               >
//                 + Create Tournament
//               </button>

//               {/* Profile */}
//               <div className="relative" ref={profileRef}>
//                 <button
//                   onClick={() => setProfileOpen((s) => !s)}
//                   className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/95 hover:bg-white shadow-md transition-all"
//                 >
//                   <Avatar />
//                 </button>

//                 <AnimatePresence>
//                   {profileOpen && (
//                     <motion.div
//                       initial={{ opacity: 0, y: -8 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -8 }}
//                       className="absolute right-0 mt-2 w-48 rounded-xl bg-white shadow-2xl border border-gray-100 overflow-hidden z-50"
//                     >
//                       {isLoggedIn ? (
//                         <div className="py-2">
//                           <button
//                             className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
//                             onClick={goToDashboard}
//                           >
//                             📊 Dashboard
//                           </button>
//                           <div className="my-1 h-px bg-gray-100" />
//                           <button
//                             className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
//                             onClick={() => {
//                               setProfileOpen(false);
//                               handleLogout();
//                             }}
//                           >
//                             🚪 Log Out
//                           </button>
//                         </div>
//                       ) : (
//                         <div className="py-2">
//                           <button
//                             className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
//                             onClick={() => {
//                               setProfileOpen(false);
//                               navigate("/login");
//                             }}
//                           >
//                             🔐 Login
//                           </button>
//                         </div>
//                       )}
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>
//             </div>

//             {/* Mobile Menu Button */}
//             <div className="lg:hidden flex items-center gap-3">
//               <button
//                 onClick={handleSearchToggle}
//                 className="p-2 bg-white/90 text-indigo-600 rounded-full shadow-md"
//               >
//                 <SearchIcon />
//               </button>

//               <button
//                 onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//                 className="p-2 rounded-full text-white hover:bg-white/10 transition-colors"
//               >
//                 {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Mobile Search */}
//         <AnimatePresence>
//           {searchOpen && (
//             <motion.div
//               ref={mobileSearchBoxRef}
//               initial={{ height: 0, opacity: 0 }}
//               animate={{ height: "auto", opacity: 1 }}
//               exit={{ height: 0, opacity: 0 }}
//               className="lg:hidden overflow-hidden"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}>
//                 <div className="bg-white rounded-2xl shadow-lg p-4" onClick={(e) => e.stopPropagation()}>
//                   <div className="flex gap-2 mb-3" onClick={(e) => e.stopPropagation()}>
//                     <input
//                       ref={mobileSearchInputRef}
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       placeholder="Search location..."
//                       className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         e.preventDefault();
//                       }}
//                       onFocus={(e) => e.stopPropagation()}
//                     />
//                     <button
//                       onClick={clearSearchAll}
//                       className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-medium transition-colors"
//                     >
//                       Clear
//                     </button>
//                   </div>

//                   {searchErr && (
//                     <div className="text-xs text-red-600 mb-2 p-2 bg-red-50 rounded-lg">
//                       {searchErr}
//                     </div>
//                   )}

//                   {suggestions.length > 0 && (
//                     <ul className="space-y-1 max-h-48 overflow-auto">
//                       {suggestions.map((p, i) => (
//                         <li
//                           key={`${p.placeId}-${i}`}
//                           className="px-3 py-2.5 cursor-pointer text-sm hover:bg-gray-50 rounded-lg transition-colors"
//                           onClick={() => chooseSuggestion(p)}
//                         >
//                           <div className="flex items-center gap-2">
//                             <span>📍</span>
//                             <span>{p.label}</span>
//                           </div>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </div>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* Mobile Menu */}
//         <AnimatePresence>
//           {isMobileMenuOpen && (
//             <motion.div
//               initial={{ height: 0, opacity: 0 }}
//               animate={{ height: "auto", opacity: 1 }}
//               exit={{ height: 0, opacity: 0 }}
//               className="lg:hidden overflow-hidden"
//             >
//               <div className="px-4 pt-2 pb-4 space-y-2">
//                 <MobileNavLink to="/" onClick={() => setIsMobileMenuOpen(false)}>
//                   🏠 Home
//                 </MobileNavLink>
//                 <MobileNavLink to="/allSports" onClick={() => setIsMobileMenuOpen(false)}>
//                   ⚡ All Sports
//                 </MobileNavLink>
//                 <MobileNavLink to="/cricket" onClick={() => setIsMobileMenuOpen(false)}>
//                   🏏 Cricket
//                 </MobileNavLink>
//                 <MobileNavLink to="/football" onClick={() => setIsMobileMenuOpen(false)}>
//                   ⚽ Football
//                 </MobileNavLink>
//                 <MobileNavLink to="/kabaddi" onClick={() => setIsMobileMenuOpen(false)}>
//                   🤼 Kabaddi
//                 </MobileNavLink>
//                 <MobileNavLink to="/esport" onClick={() => setIsMobileMenuOpen(false)}>
//                   🎮 Esports
//                 </MobileNavLink>

//                 <div className="pt-3 border-t border-white/20">
//                   <button
//                     onClick={() => {
//                       setIsMobileMenuOpen(false);
//                       handleCreateTournament();
//                     }}
//                     className="w-full px-4 py-3 rounded-xl bg-white text-indigo-600 font-semibold text-center shadow-md"
//                   >
//                     + Create Tournament
//                   </button>
//                 </div>

//                 <div className="pt-3 space-y-2">
//                   {isLoggedIn ? (
//                     <>
//                       <button
//                         onClick={() => {
//                           setIsMobileMenuOpen(false);
//                           goToDashboard();
//                         }}
//                         className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
//                       >
//                         📊 Dashboard
//                       </button>
//                       <button
//                         onClick={() => {
//                           setIsMobileMenuOpen(false);
//                           handleLogout();
//                         }}
//                         className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
//                       >
//                         🚪 Log Out
//                       </button>
//                     </>
//                   ) : (
//                     <button
//                       onClick={() => {
//                         setIsMobileMenuOpen(false);
//                         navigate("/login");
//                       }}
//                       className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
//                     >
//                       🔐 Login
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </nav>

//       {isLoggedIn && (
//         <CreateTournamentForm
//           showForm={showForm}
//           setShowForm={setShowForm}
//           onCreated={(createdTournament) => {
//             addTournament(createdTournament);
//           }}
//         />
//       )}
//     </>
//   );
// }

// function AnimatedLogo() {
//   return (
//     <motion.div
//       className="flex items-center gap-2"
//       animate={{ 
//         scale: [1, 1.15, 1],
//         rotate: [0, 5, -5, 0]
//       }}
//       transition={{ 
//         repeat: Infinity, 
//         duration: 2.5,
//         ease: "easeInOut"
//       }}
//     >
//       <img 
//         src="/images/logo1.png" 
//         alt="Logo" 
//         className="h-12 w-12 md:h-24 md:w-24 drop-shadow-lg" 
//       />
//     </motion.div>
//   );
// }

// function NavLink({ to, children }) {
//   return (
//     <Link
//       to={to}
//       className="px-8 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-semibold transition-all hover:scale-105"
//     >
//       {children}
//     </Link>
//   );
// }

// function MobileNavLink({ to, children, onClick }) {
//   return (
//     <Link
//       to={to}
//       onClick={onClick}
//       className="block px-4 py-3 text-white hover:bg-white/10 rounded-xl text-base font-medium transition-colors"
//     >
//       {children}
//     </Link>
//   );
// }

// function Avatar() {
//   return (
//     <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg">
//       <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
//         <path d="M10 10a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 1114 0H3z" />
//       </svg>
//     </div>
//   );
// }

// function SearchIcon() {
//   return (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
//       <circle cx="11" cy="11" r="7" />
//       <path d="M20 20l-3.5-3.5" />
//     </svg>
//   );
// }

// function MenuIcon() {
//   return (
//     <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
//       <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
//     </svg>
//   );
// }

// function CloseIcon() {
//   return (
//     <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
//       <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
//     </svg>
//   );
// }

// export default Navbar;

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { isAdminToken } from "../../auth";
import CreateTournamentForm from "../sports/CreateTournamentForm";
import { useTournaments } from "../../context/TournamentsContext";

const GOOGLE_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "";

const PLACES_AUTOCOMPLETE_URL = "https://places.googleapis.com/v1/places:autocomplete";
const PLACES_GET_BASE = "https://places.googleapis.com/v1/places/";

const JAIPUR_CENTER = { lat: 26.9124, lng: 75.7873 };
const JAIPUR_RADIUS_METERS = 30000;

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

function Navbar({ isLoggedIn, handleLogout }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sportsOpen, setSportsOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [highlight, setHighlight] = useState(-1);
  const [searchErr, setSearchErr] = useState("");

  const profileRef = useRef(null);
  const searchBoxRef = useRef(null);
  const mobileSearchBoxRef = useRef(null);
  const sportsRef = useRef(null);

  const selectingRef = useRef(false);
  const blurTimerRef = useRef(null);
  const abortRef = useRef(null);
  const cacheRef = useRef(new Map());
  const reqSeqRef = useRef(0);
  const sessionTokenRef = useRef(makeSessionToken());
  const inputRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  const navigate = useNavigate();
  const isAdmin =
    typeof window !== "undefined" && isAdminToken(localStorage.getItem("token") || "");
  const location = useLocation();
  const { addTournament, setLocationFilter30km, clearLocationFilter } = useTournaments();

  const handleCreateTournament = () => {
    if (isLoggedIn) setShowForm(true);
    else navigate("/login");
  };

  const goToDashboard = () => {
    if (isLoggedIn) navigate("/dashboard");
    else navigate("/login");
    setProfileOpen(false);
  };

  useEffect(() => {
    function onClickOutside(e) {
      // Close profile if clicked outside
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }

      // Close sports dropdown if clicked outside
      if (sportsRef.current && !sportsRef.current.contains(e.target)) {
        setSportsOpen(false);
      }

      // Close search if clicked outside (desktop)
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target) &&
        searchOpen &&
        window.innerWidth >= 1024
      ) {
        setSearchOpen(false);
      }

      // Close search if clicked outside (mobile)
      if (
        mobileSearchBoxRef.current &&
        !mobileSearchBoxRef.current.contains(e.target) &&
        searchOpen &&
        window.innerWidth < 1024
      ) {
        setSearchOpen(false);
      }
    }

    function onKey(e) {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setSearchOpen(false);
        setSportsOpen(false);
      }
    }

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => {
        if (window.innerWidth >= 1024) {
          inputRef.current?.focus?.();
        } else {
          mobileSearchInputRef.current?.focus?.();
        }
      }, 80);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  const fetchAutocomplete = async (input, signal) => {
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
      const msg =
        data?.error?.message || data?.message || `Places autocomplete failed (${res.status})`;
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
    if (!searchOpen) return;

    const q = (searchQuery || "").trim();
    if (!q) {
      setSuggestions([]);
      setHighlight(-1);
      setSearchErr("");
      return;
    }

    if (!GOOGLE_KEY) {
      setSearchErr("Missing Google Maps key (REACT_APP_GOOGLE_MAPS_API_KEY).");
      return;
    }

    const cacheKey = q.toLowerCase();
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setSuggestions(Array.isArray(cached) ? cached : []);
      setHighlight(-1);
      setSearchErr("");
      return;
    }

    const t = setTimeout(async () => {
      try {
        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const seq = ++reqSeqRef.current;
        const results = await fetchAutocomplete(q, controller.signal);
        if (seq !== reqSeqRef.current) return;

        cacheRef.current.set(cacheKey, results);
        setSuggestions(results);
        setHighlight(-1);
        setSearchErr("");
      } catch (e) {
        if (e?.name === "AbortError") return;
        setSuggestions([]);
        setHighlight(-1);
        setSearchErr(e?.message || "Failed to fetch suggestions");
      }
    }, 180);

    return () => clearTimeout(t);
  }, [searchQuery, searchOpen]);

  const chooseSuggestion = async (item) => {
    try {
      const { lat, lng, label } = await fetchPlaceDetails(item.placeId);
      setLocationFilter30km({ lat, lng, label });
      setSearchQuery(label || "");
      setSearchOpen(false);
      setSuggestions([]);
      setHighlight(-1);
      setSearchErr("");
      sessionTokenRef.current = makeSessionToken();
    } catch (e) {
      setSearchErr(e?.message || "Failed to select location");
    }
  };

  const clearSearchAll = () => {
    setSearchQuery("");
    setSuggestions([]);
    setHighlight(-1);
    setSearchErr("");
    clearLocationFilter();
  };

  const SPORTS_ROUTES = ["/allSports", "/cricket", "/football", "/kabaddi", "/esport"];
  const isOnSportsPage = SPORTS_ROUTES.some(
    (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  const handleSearchToggle = () => {
    if (searchOpen) {
      setSearchOpen(false);
      return;
    }

    setSearchOpen(true);
    if (!isOnSportsPage) navigate("/allSports");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        nav * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
      `}</style>

      <nav className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-xl">
        <div className="max-w-7.5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0">
              <AnimatedLogo />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center justify-center flex-1 px-8">
              <div className="flex items-center space-x-5">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/allSports">All Sports</NavLink>
                <div
                  className="relative"
                  ref={sportsRef}
                  onMouseEnter={() => setSportsOpen(true)}
                  onMouseLeave={() => setSportsOpen(false)}
                >
                  <button
                    onClick={() => setSportsOpen((s) => !s)} // click fallback
                    className="px-8 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-semibold transition-all hover:scale-105 flex items-center gap-2"
                    type="button"
                  >
                   Sports Categories
                    <motion.span
                      className="opacity-80 inline-flex items-center justify-center"
                      animate={{ rotate: sportsOpen ? 180 : 0, scale: sportsOpen ? 1.08 : 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </motion.span>
                  </button>

                  <AnimatePresence>
                    {sportsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute left-0 mt-2 w-48 rounded-xl bg-white shadow-2xl border border-gray-100 overflow-hidden z-50"
                      >
                        <div className="py-2">
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                            onClick={() => {
                              setSportsOpen(false);
                              navigate("/cricket");
                            }}
                          >
                            🏏 Cricket
                          </button>
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                            onClick={() => {
                              setSportsOpen(false);
                              navigate("/football");
                            }}
                          >
                            ⚽ Football
                          </button>
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                            onClick={() => {
                              setSportsOpen(false);
                              navigate("/kabaddi");
                            }}
                          >
                            🤼 Kabaddi
                          </button>
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                            onClick={() => {
                              setSportsOpen(false);
                              navigate("/esport");
                            }}
                          >
                            🎮 Esports
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Search */}
              <div className="relative" ref={searchBoxRef}>
                <motion.div
                  className="flex items-center bg-white/95 text-indigo-700 shadow-md overflow-hidden"
                  style={{ borderRadius: 9999 }}
                  animate={{ width: searchOpen ? 320 : 44 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                >
                  <button
                    onClick={handleSearchToggle}
                    className="p-2.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                    title="Search location"
                  >
                    <SearchIcon />
                  </button>

                  <AnimatePresence initial={false}>
                    {searchOpen && (
                      <motion.div
                        className="flex items-center flex-1 pr-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <input
                          ref={inputRef}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (!suggestions.length) return;
                            if (e.key === "ArrowDown") {
                              e.preventDefault();
                              setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
                            } else if (e.key === "ArrowUp") {
                              e.preventDefault();
                              setHighlight((h) => Math.max(h - 1, 0));
                            } else if (e.key === "Enter" && highlight >= 0) {
                              e.preventDefault();
                              chooseSuggestion(suggestions[highlight]);
                            }
                          }}
                          placeholder="Search location..."
                          className="flex-1 bg-transparent outline-none text-sm px-2"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <button
                          onClick={clearSearchAll}
                          className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-medium transition-colors"
                        >
                          Clear
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                <AnimatePresence>
                  {searchOpen && (searchErr || suggestions.length > 0) && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute right-0 top-14 w-96 rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden z-50"
                    >
                      <div className="p-4">
                        {searchErr && (
                          <div className="text-sm text-red-600 mb-3 p-2 bg-red-50 rounded-lg">
                            {searchErr}
                          </div>
                        )}

                        {suggestions.length > 0 && (
                          <ul className="max-h-64 overflow-auto space-y-1">
                            {suggestions.map((p, i) => (
                              <li
                                key={`${p.placeId}-${i}`}
                                className={`px-3 py-2.5 cursor-pointer text-sm rounded-lg transition-colors ${
                                  i === highlight
                                    ? "bg-indigo-50 text-indigo-700"
                                    : "hover:bg-gray-50"
                                }`}
                                onClick={() => chooseSuggestion(p)}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-400">📍</span>
                                  <span>{p.label}</span>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-3 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                          💡 Select a location to filter tournaments within <b>30 km</b>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Create Tournament Button */}
              <button
                onClick={handleCreateTournament}
                className="px-5 py-2.5 rounded-full bg-white text-indigo-600 hover:bg-gray-50 font-semibold text-sm shadow-md hover:shadow-lg transition-all"
              >
                + Create Tournament
              </button>

              {/* Profile */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((s) => !s)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/95 hover:bg-white shadow-md transition-all"
                >
                  <Avatar />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl bg-white shadow-2xl border border-gray-100 overflow-hidden z-50"
                    >
                      {Boolean(isLoggedIn) ? (
                        <div className="py-2">
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                            onClick={goToDashboard}
                          >
                            📊 Dashboard
                          </button>
                          {isAdmin && (
                            <button
                              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                              onClick={() => {
                                setProfileOpen(false);
                                navigate("/admin");
                              }}
                            >
                              🛡️ Admin Dashboard
                            </button>
                          )}
                          <div className="my-1 h-px bg-gray-100" />
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                            onClick={() => {
                              setProfileOpen(false);
                              handleLogout();
                            }}
                          >
                            🚪 Log Out
                          </button>
                        </div>
                      ) : (
                        <div className="py-2">
                          <button
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors font-medium"
                            onClick={() => {
                              setProfileOpen(false);
                              navigate("/login");
                            }}
                          >
                            🔐 Login
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex items-center gap-3">
              <button
                onClick={handleSearchToggle}
                className="p-2 bg-white/90 text-indigo-600 rounded-full shadow-md"
              >
                <SearchIcon />
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-full text-white hover:bg-white/10 transition-colors"
              >
                {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              ref={mobileSearchBoxRef}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}>
                <div
                  className="bg-white rounded-2xl shadow-lg p-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex gap-2 mb-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      ref={mobileSearchInputRef}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search location..."
                      className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                      }}
                      onFocus={(e) => e.stopPropagation()}
                    />
                    <button
                      onClick={clearSearchAll}
                      className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-medium transition-colors"
                    >
                      Clear
                    </button>
                  </div>

                  {searchErr && (
                    <div className="text-xs text-red-600 mb-2 p-2 bg-red-50 rounded-lg">
                      {searchErr}
                    </div>
                  )}

                  {suggestions.length > 0 && (
                    <ul className="space-y-1 max-h-48 overflow-auto">
                      {suggestions.map((p, i) => (
                        <li
                          key={`${p.placeId}-${i}`}
                          className="px-3 py-2.5 cursor-pointer text-sm hover:bg-gray-50 rounded-lg transition-colors"
                          onClick={() => chooseSuggestion(p)}
                        >
                          <div className="flex items-center gap-2">
                            <span>📍</span>
                            <span>{p.label}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden"
            >
              <div className="px-4 pt-2 pb-4 space-y-2">
                <MobileNavLink to="/" onClick={() => setIsMobileMenuOpen(false)}>
                  🏠 Home
                </MobileNavLink>
                <MobileNavLink to="/allSports" onClick={() => setIsMobileMenuOpen(false)}>
                  ⚡ All Sports
                </MobileNavLink>

                {/* Sports Category (Dropdown-like section) */}
                <div className="mt-2 rounded-xl bg-white/10 overflow-hidden">
                  <div className="px-4 py-3 text-white font-semibold flex items-center gap-2">
                    Sports Categories
                  </div>
                  <div className="px-2 pb-2 space-y-1">
                    <MobileNavLink to="/cricket" onClick={() => setIsMobileMenuOpen(false)}>
                      🏏 Cricket
                    </MobileNavLink>
                    <MobileNavLink to="/football" onClick={() => setIsMobileMenuOpen(false)}>
                      ⚽ Football
                    </MobileNavLink>
                    <MobileNavLink to="/kabaddi" onClick={() => setIsMobileMenuOpen(false)}>
                      🤼 Kabaddi
                    </MobileNavLink>
                    <MobileNavLink to="/esport" onClick={() => setIsMobileMenuOpen(false)}>
                      🎮 Esports
                    </MobileNavLink>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/20">
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleCreateTournament();
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-white text-indigo-600 font-semibold text-center shadow-md"
                  >
                    + Create Tournament
                  </button>
                </div>

                <div className="pt-3 space-y-2">
                  {Boolean(isLoggedIn) ? (
                    <>
                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          goToDashboard();
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
                      >
                        📊 Dashboard
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            navigate("/admin");
                          }}
                          className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
                        >
                          🛡️ Admin Dashboard
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          handleLogout();
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
                      >
                        🚪 Log Out
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/login");
                      }}
                      className="w-full text-left px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
                    >
                      🔐 Login
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {isLoggedIn && (
        <CreateTournamentForm
          showForm={showForm}
          setShowForm={setShowForm}
          onCreated={(createdTournament) => {
            addTournament(createdTournament);
          }}
        />
      )}
    </>
  );
}

function AnimatedLogo() {
  return (
    <motion.div
      className="flex items-center gap-2"
      animate={{
        scale: [1, 1.15, 1],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        repeat: Infinity,
        duration: 2.5,
        ease: "easeInOut",
      }}
    >
      <img
        src="/images/logo1.png"
        alt="Logo"
        className="h-12 w-12 md:h-24 md:w-24 drop-shadow-lg"
      />
    </motion.div>
  );
}

function NavLink({ to, children }) {
  return (
    <Link
      to={to}
      className="px-8 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-semibold transition-all hover:scale-105"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ to, children, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="block px-4 py-3 text-white hover:bg-white/10 rounded-xl text-base font-medium transition-colors"
    >
      {children}
    </Link>
  );
}

function Avatar() {
  return (
    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg">
      <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
        <path d="M10 10a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 1114 0H3z" />
      </svg>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export default Navbar;
