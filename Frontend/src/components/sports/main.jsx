import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTournaments } from "../../context/TournamentsContext";
import { API_BASE } from "../../api";
import { tournamentPath } from "../../seo";
import { setMetaTags, setJsonLd } from "../../seo";

const STORAGE_KEY = "__tournaments_event__";
const JOIN_EVENT = "tournaments:joined"; // ✅ same-tab fallback


const DEFAULT_POSTER = "/images/1.png";

function computeStatusFromDates(startDate, endDate) {
  const now = new Date();
  const s = startDate ? new Date(startDate) : null;
  const e = endDate ? new Date(endDate) : null;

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

function toNumberPrize(x) {
  if (x == null) return 0;
  if (typeof x === "number" && Number.isFinite(x)) return x;
  const s = String(x);
  const n = Number(s.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function normalizeSport(sport) {
  const s = String(sport || "").trim().toLowerCase();
  if (!s) return "";
  if (s.includes("cric")) return "cricket";
  if (s.includes("foot")) return "football";
  if (s.includes("kabad")) return "kabaddi";
  if (s.includes("esport")) return "esport";
  if (s.includes("e-sport")) return "esport";
  if (s.includes("e sport")) return "esport";
  if (s.includes("gaming")) return "esport";
  return s;
}

/** ✅ Pick 1 tournament with highest prize from EACH sport */
function pickBestPerSport(tournaments) {
  const list = Array.isArray(tournaments) ? tournaments : [];
  const best = new Map(); // sport -> { t, prize }

  for (const t of list) {
    const sportKey = normalizeSport(t?.sport);
    if (!sportKey) continue;

    const prize = toNumberPrize(t?.prizeMoney ?? t?.prize);
    const prev = best.get(sportKey);
    if (!prev || prize > prev.prize) {
      best.set(sportKey, { t, prize });
    }
  }

  // keep consistent order: Cricket, Football, Kabaddi, Esports
  const order = ["cricket", "football", "kabaddi", "esport"];
  return order.map((k) => best.get(k)?.t).filter(Boolean);
}

const Main = () => {
  const { tournaments } = useTournaments();
  const [featuredTournaments, setFeaturedTournaments] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);

  useEffect(() => {
    // Show skeleton until tournaments arrives
    if (!tournaments || tournaments.length === 0) {
      setFeaturedLoading(true);
      setFeaturedTournaments([]);
      return;
    }

    // ✅ Highest prize: 1 from each sport
    const topEachSport = pickBestPerSport(tournaments);
    setFeaturedTournaments(topEachSport);
    setFeaturedLoading(false);
  }, [tournaments]);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/` : undefined;
    setMetaTags({
      title: "KHEL - Make Your Own Way",
      description: "KHEL - India's premier sports tournaments platform.",
      url,
      type: "website",
    });
    if (url) {
      setJsonLd("home", {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "KHEL - Make Your Own Way",
        url,
      });
    }
  }, []);

  const skeletonCount = 4;

  return (
    <>
      {/* 🎨 GLOBAL THEME */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Sora:wght@300;400;500;600;700;800&display=swap');

        :root {
          --primary: #6366f1;
          --primary-light: #818cf8;
          --primary-dark: #4f46e5;
          --secondary: #ec4899;
          --secondary-light: #f472b6;
          --accent: #10b981;
          --dark: #0f172a;
          --dark-light: #1e293b;
          --gray: #64748b;
          --light: #f8fafc;
        }

        * {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        h1, h2, h3, h4, h5, h6 {
          font-family: 'Sora', sans-serif;
        }

        body {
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
          transform: translateY(-8px);
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.3);
        }

        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .floating {
          animation: floating 3s ease-in-out infinite;
        }

        @keyframes floating {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        .shimmer {
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.1) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        .btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          padding: 1rem 2.5rem;
          border-radius: 9999px;
          font-weight: 600;
          transition: all 0.3s ease;
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
        }

        .btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 40px rgba(99, 102, 241, 0.6);
        }
      `}</style>

      {/* 🌟 HERO SECTION */}
      <section className="relative overflow-hidden min-h-screen flex items-center">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(236,72,153,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(16,185,129,0.1),transparent_50%)]" />
        </div>

        {/* Floating Orbs */}
        <div
          className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl floating"
          style={{ animationDelay: "0s" }}
        />
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl floating"
          style={{ animationDelay: "1s" }}
        />

        <div className="relative max-w-7xl mx-auto px-6 py-10 text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-block mb-6 px-6 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/20">
              <span className="text-primary-light font-semibold">
                🏆 India's Premier Tournament Platform
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-tight mb-8">
              Where <span className="gradient-text">Champions</span>
              <br />
              <span className="gradient-text">Compete</span> & Rise
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Discover verified tournaments across Cricket, Football, Kabaddi & Esports.
              <br />
              <span className="text-primary-light font-semibold">
                Sort by prize, distance, and compete with the best.
              </span>
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-10">
              <Link to="/allSports">
                <button className="btn-primary">🚀 Explore Tournaments</button>
              </Link>
              {/* <button className="px-10 py-4 rounded-full bg-white/5 backdrop-blur-xl border border-white/20 text-white font-semibold hover:bg-white/10 transition-all">
                📺 Watch Demo
              </button> */}
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { icon: "✓", text: "Verified Events" },
                { icon: "📍", text: "Location Based" },
                { icon: "⚡", text: "Live Updates" },
                { icon: "🎯", text: "Smart Filters" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 + 0.5 }}
                  className="glass-card px-6 py-3 rounded-full"
                >
                  <span className="text-white font-medium">
                    {item.icon} {item.text}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        {/* <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2"
          >
            <div className="w-1.5 h-3 bg-white/50 rounded-full" />
          </motion.div>
        </div> */}
      </section>

      {/* 🎮 SPORT CATEGORIES */}
      <section className="relative py-20 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Choose Your <span className="gradient-text">Arena</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Select your sport and dominate the competition
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Cricket", icon: "🏏", path: "/cricket", color: "from-blue-500 to-cyan-500" },
              { name: "Football", icon: "⚽", path: "/football", color: "from-green-500 to-emerald-500" },
              { name: "Kabaddi", icon: "🤼", path: "/kabaddi", color: "from-orange-500 to-red-500" },
              { name: "Esports", icon: "🎮", path: "/esport", color: "from-purple-500 to-pink-500" },
            ].map((sport, i) => (
              <motion.div
                key={sport.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={sport.path}>
                  <div className="glass-card p-8 text-center rounded-3xl cursor-pointer group relative overflow-hidden">
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${sport.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                    />
                    <div className="relative">
                      <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                        {sport.icon}
                      </div>
                      <p className="font-bold text-xl text-white">{sport.name}</p>
                      <p className="text-gray-400 text-sm mt-2">Explore Tournaments</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 📊 TRUST STATS */}
      <section className="relative py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="glass-card p-12 rounded-3xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { value: "1,200+", label: "Tournaments", icon: "🏆" },
                { value: "35K+", label: "Active Players", icon: "👥" },
                { value: "120+", label: "Cities Covered", icon: "🌍" },
                { value: "100%", label: "Verified Events", icon: "✓" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative"
                >
                  <div className="text-5xl mb-3">{stat.icon}</div>
                  <p className="text-4xl md:text-5xl font-black gradient-text mb-2">
                    {stat.value}
                  </p>
                  <p className="text-gray-400 font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 🏆 FEATURED TOURNAMENTS */}
      <section className="relative py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Featured <span className="gradient-text">Tournaments</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Highest prize tournament from <span className="text-primary-light font-semibold">each sport</span>
            </p>
          </motion.div>

          {/* ✅ Responsive grid for 1/2/2/4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 justify-items-center">
            {featuredLoading ? (
              Array.from({ length: skeletonCount }).map((_, i) => (
                <motion.div
                  key={`sk-${i}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="
                    w-full max-w-[340px]
                    rounded-3xl overflow-hidden
                    bg-white/5 backdrop-blur-xl
                    border border-white/10
                    shadow-[0_16px_50px_rgba(0,0,0,0.45)]
                  "
                >
                  {/* IMAGE SKELETON */}
                  <div className="relative w-full h-[200px] bg-black/30 overflow-hidden">
                    <div className="absolute inset-0 shimmer" />
                    <div className="absolute top-3 right-3 h-6 w-20 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-full shimmer" />
                    </div>
                    <div className="absolute bottom-3 left-3 h-5 w-16 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-full shimmer" />
                    </div>
                  </div>

                  {/* CONTENT SKELETON */}
                  <div className="px-4 pt-4 pb-4 flex flex-col gap-3">
                    <div className="h-10 rounded-xl bg-white/10 overflow-hidden">
                      <div className="h-full w-full shimmer" />
                    </div>

                    <div className="space-y-2">
                      <div className="h-4 rounded-lg bg-white/10 overflow-hidden">
                        <div className="h-full w-full shimmer" />
                      </div>
                      <div className="h-4 rounded-lg bg-white/10 overflow-hidden">
                        <div className="h-full w-full shimmer" />
                      </div>
                      <div className="h-4 rounded-lg bg-white/10 overflow-hidden">
                        <div className="h-full w-full shimmer" />
                      </div>
                      <div className="h-4 rounded-lg bg-white/10 overflow-hidden">
                        <div className="h-full w-full shimmer" />
                      </div>
                      <div className="h-4 rounded-lg bg-white/10 overflow-hidden">
                        <div className="h-full w-full shimmer" />
                      </div>
                    </div>

                    <div className="mt-2 h-10 rounded-xl bg-white/10 overflow-hidden">
                      <div className="h-full w-full shimmer" />
                    </div>
                  </div>
                </motion.div>
              ))
            ) : featuredTournaments.length > 0 ? (
              featuredTournaments.map((tournament, i) => {
                const posterSrc = tournament?.poster
                  ? String(tournament.poster).startsWith("http")
                    ? tournament.poster
                    : `${API_BASE}/${tournament.poster}`
                  : DEFAULT_POSTER;

                const effectiveStatus = (() => {
                  const st = String(tournament?.status || "").trim().toLowerCase();
                  if (st === "cancelled") return "cancelled";
                  if (st === "upcoming" || st === "ongoing" || st === "completed") return st;
                  return computeStatusFromDates(tournament?.startDate, tournament?.endDate);
                })();

                const locationLabel = (() => {
                  const locName =
                    typeof tournament.locationName === "string"
                      ? tournament.locationName.trim()
                      : "";
                  if (locName) return locName;

                  const locObjLabel =
                    tournament?.location && typeof tournament.location === "object"
                      ? String(tournament.location?.label || "").trim()
                      : "";
                  if (locObjLabel) return locObjLabel;

                  const loc =
                    typeof tournament.location === "string"
                      ? tournament.location.trim()
                      : "";
                  if (loc && !loc.includes(",")) return loc;

                  return "-";
                })();

                const prizeValue = toNumberPrize(tournament?.prizeMoney ?? tournament?.prize);

                return (
                  <motion.div
                    key={tournament._id || i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.12 }}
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
                    <Link to={tournamentPath(tournament)} className="block">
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
                        <div
                          className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white
                          bg-gradient-to-r from-indigo-500 to-pink-500"
                        >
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
                              ₹{Number(prizeValue || 0).toLocaleString("en-IN")}
                            </span>
                          </Row>

                          <Row label="Entry">
                            {tournament.entryFee ? `₹${tournament.entryFee}` : "Free"}
                          </Row>

                          <Row label="End">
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
                    </Link>
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-400 text-lg">No tournaments found.</p>
              </div>
            )}
          </div>

          <div className="text-center mt-12">
            <Link to="/allSports">
              <button className="btn-primary">View All Tournaments →</button>
            </Link>
          </div>
        </div>
      </section>

      {/* 💬 TESTIMONIALS */}
      <section className="relative py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              What <span className="gradient-text">Players Say</span>
            </h2>
            <p className="text-gray-400 text-lg">Loved by thousands of athletes across India</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Rahul Sharma",
                location: "Delhi",
                image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
                rating: 5,
                text: "Found my perfect cricket tournament in seconds! The distance filter and prize sorting made it so easy. Registered and won my first tournament through this platform!",
              },
              {
                name: "Aman Verma",
                location: "Jaipur",
                image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aman",
                rating: 5,
                text: "Best platform for local football tournaments. The verification system ensures all events are legit. Love the real-time updates and the clean interface!",
              },
              {
                name: "Sneha Patel",
                location: "Ahmedabad",
                image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha",
                rating: 5,
                text: "As an esports player, finding quality tournaments was tough. This platform changed everything! The filters are incredible and the competition is top-notch. 🔥",
              },
            ].map((testimonial, i) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card p-8 rounded-3xl"
              >
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full ring-4 ring-primary/30"
                  />
                  <div>
                    <h4 className="text-white font-bold text-lg">{testimonial.name}</h4>
                    <p className="text-gray-400 text-sm">📍 {testimonial.location}</p>
                  </div>
                </div>

                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-yellow-400 text-xl">
                      ★
                    </span>
                  ))}
                </div>

                <p className="text-gray-300 leading-relaxed italic">"{testimonial.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 🎯 HOW IT WORKS */}
      <section className="relative py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-gray-400 text-lg">Get started in three simple steps</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Search & Filter",
                description:
                  "Browse tournaments by sport, location, prize money, and distance. Our smart filters help you find the perfect match.",
                icon: "🔍",
              },
              {
                step: "02",
                title: "Register Instantly",
                description:
                  "Quick registration process with verified event details. Get confirmation and updates in real-time.",
                icon: "✓",
              },
              {
                step: "03",
                title: "Compete & Win",
                description:
                  "Show up, compete with passion, and track your progress. Winners get instant prize distribution.",
                icon: "🏆",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative"
              >
                <div className="glass-card p-8 rounded-3xl text-center">
                  <div className="text-6xl mb-6">{item.icon}</div>
                  <div className="text-primary-light font-black text-4xl mb-4">{item.step}</div>
                  <h3 className="text-2xl font-bold text-white mb-4">{item.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{item.description}</p>
                </div>

                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-primary-light text-4xl z-10">
                    →
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 🚀 CTA SECTION */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent opacity-10" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative max-w-4xl mx-auto px-6 text-center"
        >
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
            Ready to <span className="gradient-text">Compete?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-12">
            Join thousands of athletes already competing on India's best tournament platform.
            <br />
            Your next victory starts here.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/allSports">
              <button className="btn-primary text-lg">🚀 Start Exploring</button>
            </Link>
            <button className="px-10 py-4 rounded-full bg-white/5 backdrop-blur-xl border border-white/20 text-white text-lg font-semibold hover:bg-white/10 transition-all">
              📞 Contact Us
            </button>
          </div>
        </motion.div>
      </section>
    </>
  );
};

export default Main;

function Row({ label, children }) {
  return (
    <div className="flex justify-between">
      <span className="font-medium">{label}:</span>
      <span className="ml-4 text-right">{children}</span>
    </div>
  );
}
