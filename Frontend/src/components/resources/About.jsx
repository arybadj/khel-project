// ✅ About.jsx (same UI) + ✅ Organize Tournament behaves like Navbar Create Tournament
// - If NOT logged in -> navigate("/login")
// - If logged in -> opens <CreateTournamentForm /> (same as navbar)
// ✅ No other UI/layout changes done.

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import CreateTournamentForm from "../sports/CreateTournamentForm";
import { useTournaments } from "../../context/TournamentsContext";
import ResourceLayout, { SectionCard, StatPill, IconBadge } from "./ResourceLayout";
import { setMetaTags } from "../../seo";

const CREATE_TOURNAMENT_PATH = "/create-tournament"; // kept as-is (unused now, but not removed)

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut", delay: i * 0.08 },
  }),
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const cardIn = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function About() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/about` : undefined;
    setMetaTags({
      title: "KHEL - About",
      description: "Learn about KHEL and our mission to power sports tournaments.",
      url,
      type: "website",
    });
  }, []);

  const navigate = useNavigate();

  // ✅ Same pattern as Navbar: local state controls CreateTournamentForm modal
  const [showForm, setShowForm] = useState(false);

  // ✅ Determine logged-in status like your app (token-based)
  const isLoggedIn =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem("token") || localStorage.getItem("accessToken"));

  // ✅ Same as Navbar: add tournament on created
  const { addTournament } = useTournaments();

  const handleOrganizeTournament = () => {
    if (isLoggedIn) setShowForm(true);
    else navigate("/login");
  };

  // ✅ 4 team members (replace images with your own)
  const TEAM = useMemo(
    () => [
      {
        name: "Utsav Singh",
        role: "Founder • Frontend Developer",
        city: "Jaipur",
        sport: "Cricket",
        img: "/images/utsav.jpg",
        bio: "Builds Khel’s vision, partnerships, and growth. Obsessed with clean UX + real users.",
        skills: ["Product", "Growth", "Strategy"],
        socials: {
          linkedin: "https://www.linkedin.com/in/utsavsingh265/",
          instagram: "#",
          github: "https://github.com/utsav370singh",
        },
      },
      {
        name: "Suman Goswami",
        role: "Co-Founder • Backend Developer",
        city: "Jaipur",
        sport: "Esports",
        img: "/images/suman.jpg",
        bio: "Turns complex flows into smooth features. Owns APIs, dashboards and performance.",
        skills: ["React", "Node", "DB"],
        socials: {
          linkedin: "#",
          instagram: "#",
          github: "#",
        },
      },
      {
        name: "Aryash",
        role: "CEO • AI-ML Enthusiast",
        city: "Jaipur",
        sport: "Kabaddi",
        img: "/images/team/sneha.jpg",
        bio: "Designs interfaces that feel premium and simple. Makes the brand look alive.",
        skills: ["UX", "UI", "Brand"],
        socials: {
          linkedin: "#",
          instagram: "#",
          dribbble: "#",
        },
      },
      {
        name: "Rishi",
        role: "CPO • Cloud Engineer",
        city: "Jaipur",
        sport: "Esports",
        img: "/images/team/rahul.jpg",
        bio: "Works with organizers and players. Ensures tournaments stay verified and updated.",
        skills: ["Community", "Ops", "Support"],
        socials: {
          linkedin: "#",
          instagram: "#",
          twitter: "#",
        },
      },
    ],
    []
  );

  const [activeMember, setActiveMember] = useState(TEAM[0]);

  return (
    <>
      <ResourceLayout
        title={
          <>
            About <span className="gradient-text">Khel</span>
          </>
        }
        subtitle="We make it easy to discover, organize, and join tournaments across India — so players can focus on the game."
      >
        {/* ✅ Top highlight strip */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="glass-card rounded-3xl p-6 sm:p-8 overflow-hidden relative"
        >
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-10 -left-10 w-44 h-44 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -right-10 w-44 h-44 bg-secondary/20 rounded-full blur-3xl" />
          </div>

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-primary-light font-semibold text-sm mb-2">
                Built for grassroots sports
              </p>
              <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                One place to <span className="gradient-text">find</span>,{" "}
                <span className="gradient-text">join</span> &{" "}
                <span className="gradient-text">host</span> tournaments.
              </h3>
              <p className="text-gray-300 mt-3 max-w-2xl">
                Khel connects athletes, organizers, and communities with verified events,
                clear details, and real-time updates — all in a fast, mobile-first experience.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <StatPill label="Verified events" value="100%" />
              <StatPill label="Sports supported" value="4+" />
              <StatPill label="Fast discovery" value="Seconds" />
            </div>
          </div>
        </motion.div>

        {/* ✅ “What is Khel” large story block */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <SectionCard title="Our Story" icon={<IconBadge>📖</IconBadge>}>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="text-gray-300 leading-relaxed">
                <p>
                  We started Khel with one simple problem:{" "}
                  <span className="text-white font-semibold">
                    tournaments are everywhere, but information is scattered
                  </span>
                  . Players miss deadlines, organizers struggle to fill teams, and everyone wastes
                  time on WhatsApp forwards.
                </p>
                <p className="mt-4">
                  Khel fixes that by creating a single platform where tournaments are listed with{" "}
                  <span className="text-white font-semibold">
                    clear entry fees, prize money, dates, location and live status
                  </span>
                  . Whether you’re a player looking for the right event or an organizer trying to
                  run a clean tournament — Khel helps you move faster.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    { k: "Clarity", v: "Structured tournament details" },
                    { k: "Speed", v: "Smart filters & quick join" },
                    { k: "Trust", v: "Verified events & updates" },
                    { k: "Community", v: "Built for local sports" },
                  ].map((x) => (
                    <div key={x.k} className="glass-card rounded-2xl p-4">
                      <p className="text-white font-bold">{x.k}</p>
                      <p className="text-gray-300 text-sm mt-1">{x.v}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="glass-card rounded-3xl p-6 sm:p-8 overflow-hidden">
                  <div className="absolute -top-12 -right-12 w-44 h-44 bg-indigo-500/15 rounded-full blur-3xl" />
                  <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-pink-500/10 rounded-full blur-3xl" />

                  <div className="relative">
                    <p className="text-indigo-300 text-xs uppercase tracking-[0.25em]">
                      The Khel Promise
                    </p>
                    <h4 className="text-white font-black text-2xl mt-3">
                      Every tournament page should answer:
                    </h4>

                    <div className="mt-6 space-y-3">
                      {[
                        { q: "What’s the prize?", a: "Prize money is visible & sortable." },
                        { q: "Where is it?", a: "Venue/location shown clearly." },
                        { q: "When does it end?", a: "Dates & status are easy to scan." },
                      ].map((x) => (
                        <div
                          key={x.q}
                          className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
                        >
                          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/60 to-violet-600/60 flex items-center justify-center text-white font-bold">
                            ✓
                          </div>
                          <div>
                            <p className="text-white font-bold">{x.q}</p>
                            <p className="text-gray-300 text-sm mt-1">{x.a}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-7 flex flex-wrap gap-3">
                      <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-200 text-sm">
                        📍 Location Based
                      </span>
                      <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-200 text-sm">
                        🏆 Prizes
                      </span>
                      <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-200 text-sm">
                        ⚡ Live Updates
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>
        </motion.div>

        {/* ✅ Main cards */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <SectionCard title="Our Mission" icon={<IconBadge>🎯</IconBadge>}>
              Khel exists to keep grassroots sports vibrant by making tournaments easier to launch
              and easier to join. We focus on speed, clarity, and trust — so players spend less time
              searching and more time competing.
            </SectionCard>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            custom={1}
          >
            <SectionCard title="What We Do" icon={<IconBadge>⚡</IconBadge>}>
              <ul className="list-disc list-inside space-y-2">
                <li>Help players discover tournaments by sport, location, and timing.</li>
                <li>Give organizers tools to publish events, manage teams, and track entries.</li>
                <li>Keep teams informed with clear status, schedules, and updates.</li>
                <li>Highlight top prize tournaments and verified listings for confidence.</li>
              </ul>
            </SectionCard>
          </motion.div>
        </div>

        {/* ✅ Values / trust section */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid gap-6 lg:grid-cols-3"
        >
          {[
            {
              title: "Trust First",
              desc: "Clear, structured tournament information and verified listings you can rely on.",
              icon: "🛡️",
            },
            {
              title: "Built for Speed",
              desc: "Fast search, smart filters, and a smooth UI that feels instant on mobile.",
              icon: "🚀",
            },
            {
              title: "Community Driven",
              desc: "We help organizers and athletes connect and grow local sports ecosystems.",
              icon: "🤝",
            },
          ].map((v) => (
            <motion.div
              key={v.title}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.25 }}
              className="glass-card rounded-3xl p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl">
                  {v.icon}
                </div>
                <h3 className="text-xl font-bold text-white">{v.title}</h3>
              </div>
              <p className="text-gray-300 leading-relaxed">{v.desc}</p>
              <div className="mt-5 h-[2px] w-full bg-gradient-to-r from-primary/60 via-secondary/40 to-transparent" />
            </motion.div>
          ))}
        </motion.div>

        {/* ✅ NEW: Team section (Interactive + amazing) */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <SectionCard title="Meet The Team" icon={<IconBadge>👥</IconBadge>}>
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Team list */}
              <motion.div
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="lg:col-span-5 grid gap-4"
              >
                {TEAM.map((m) => {
                  const isActive = activeMember?.name === m.name;
                  return (
                    <motion.button
                      key={m.name}
                      variants={cardIn}
                      type="button"
                      onClick={() => setActiveMember(m)}
                      className={`
                        text-left w-full rounded-3xl p-4 sm:p-5 border transition-all
                        ${
                          isActive
                            ? "bg-white/10 border-indigo-400/40"
                            : "bg-white/5 border-white/10 hover:bg-white/10"
                        }
                      `}
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img
                            src={m.img}
                            alt={m.name}
                            className="h-14 w-14 rounded-2xl object-cover border border-white/10"
                            onError={(e) => {
                              e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                                m.name
                              )}`;
                            }}
                          />
                          <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center text-sm">
                            {m.sport === "Cricket"
                              ? "🏏"
                              : m.sport === "Football"
                              ? "⚽"
                              : m.sport === "Kabaddi"
                              ? "🤼"
                              : "🎮"}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <p className="text-white font-extrabold text-base sm:text-lg truncate">
                            {m.name}
                          </p>
                          <p className="text-gray-300 text-sm">{m.role}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-gray-200">
                              📍 {m.city}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-gray-200">
                              {m.sport}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>

              {/* Right: Active member profile */}
              <div className="lg:col-span-7">
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                  <div className="absolute -top-16 -right-16 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
                  <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl" />

                  <div className="relative p-6 sm:p-8">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeMember?.name}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="grid gap-6 md:grid-cols-12 items-start"
                      >
                        <div className="md:col-span-4">
                          <div className="rounded-3xl overflow-hidden border border-white/10 bg-black/20">
                            <img
                              src={activeMember?.img}
                              alt={activeMember?.name}
                              className="w-full h-52 md:h-56 object-cover"
                              onError={(e) => {
                                e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                                  activeMember?.name || "Khel"
                                )}`;
                              }}
                            />
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {(activeMember?.skills || []).map((s) => (
                              <span
                                key={s}
                                className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-gray-200"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="md:col-span-8">
                          <p className="text-indigo-300 text-xs uppercase tracking-[0.25em]">
                            Team Member
                          </p>
                          <h3 className="text-2xl sm:text-3xl font-black text-white mt-2">
                            {activeMember?.name}
                          </h3>
                          <p className="text-gray-300 font-semibold mt-1">
                            {activeMember?.role}
                          </p>

                          <p className="text-gray-300 leading-relaxed mt-4">
                            {activeMember?.bio}
                          </p>

                          <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                              <p className="text-white font-bold">Favorite Sport</p>
                              <p className="text-gray-300 text-sm mt-1">
                                {activeMember?.sport}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                              <p className="text-white font-bold">Based In</p>
                              <p className="text-gray-300 text-sm mt-1">
                                {activeMember?.city}
                              </p>
                            </div>
                          </div>

                          {/* socials */}
                          <div className="mt-6 flex flex-wrap gap-3">
                            {activeMember?.socials?.linkedin && (
                              <a
                                href={activeMember.socials.linkedin}
                                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition"
                              >
                                LinkedIn
                              </a>
                            )}
                            {activeMember?.socials?.instagram && (
                              <a
                                href={activeMember.socials.instagram}
                                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition"
                              >
                                Instagram
                              </a>
                            )}
                            {activeMember?.socials?.github && (
                              <a
                                href={activeMember.socials.github}
                                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition"
                              >
                                GitHub
                              </a>
                            )}
                            {activeMember?.socials?.dribbble && (
                              <a
                                href={activeMember.socials.dribbble}
                                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition"
                              >
                                Dribbble
                              </a>
                            )}
                            {activeMember?.socials?.twitter && (
                              <a
                                href={activeMember.socials.twitter}
                                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition"
                              >
                                X
                              </a>
                            )}
                          </div>

                          {/* little interactive “swap” hint */}
                          <div className="mt-6 rounded-2xl bg-gradient-to-r from-indigo-500/15 to-pink-500/10 border border-white/10 p-4">
                            <p className="text-white font-bold">Tip</p>
                            <p className="text-gray-300 text-sm mt-1">
                              Click on any team member on the left to reveal their profile — smooth
                              & instant ✨
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>
        </motion.div>

        {/* ✅ NEW: How Khel works (more content) */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <SectionCard title="How Khel Works (in 60 seconds)" icon={<IconBadge>⏱️</IconBadge>}>
            <div className="grid gap-6 lg:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Discover",
                  text: "Browse by sport. Filter by city, dates, prize, entry fee.",
                },
                {
                  step: "02",
                  title: "Evaluate",
                  text: "See structured details: status, prize, venue, organizer steps.",
                },
                {
                  step: "03",
                  title: "Join / Organize",
                  text: "Join instantly or create a tournament page for your event.",
                },
              ].map((x, i) => (
                <motion.div
                  key={x.step}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="glass-card rounded-3xl p-6 sm:p-8"
                >
                  <p className="text-indigo-300 text-xs uppercase tracking-[0.25em]">{x.step}</p>
                  <h3 className="text-white font-black text-xl mt-3">{x.title}</h3>
                  <p className="text-gray-300 mt-2 leading-relaxed">{x.text}</p>
                  <div className="mt-5 h-[2px] w-full bg-gradient-to-r from-primary/60 via-secondary/40 to-transparent" />
                  <p className="text-gray-400 text-sm mt-4">
                    {i === 0
                      ? "Search that feels instant."
                      : i === 1
                      ? "Details you can trust."
                      : "Create in minutes."}
                  </p>
                </motion.div>
              ))}
            </div>
          </SectionCard>
        </motion.div>

        {/* ✅ Why choose */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <SectionCard title="Why Teams Choose Us" icon={<IconBadge>🏆</IconBadge>}>
            <ul className="grid gap-3 sm:grid-cols-2 list-disc list-inside">
              <li>Fast, mobile-first experience for on-the-go players.</li>
              <li>Organizer dashboards that make coordination effortless.</li>
              <li>Transparent tournament info and real-time updates.</li>
              <li>Support for multiple sports and formats.</li>
              <li>Smart filters (location, dates, entry fee, prize money).</li>
              <li>Cleaner registrations and updates for teams.</li>
              <li>Featured “Top prize” tournaments for each sport.</li>
              <li>Verified listings to reduce spam/false info.</li>
            </ul>
          </SectionCard>
        </motion.div>

        {/* ✅ CTA (Organize Tournament -> Create Tournament Form) */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5"
        >
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Ready to <span className="gradient-text">compete</span> or{" "}
              <span className="gradient-text">host</span>?
            </h3>
            <p className="text-gray-300 mt-2">
              Explore tournaments across India or create your own tournament in minutes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/allSports"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold text-white
                bg-gradient-to-r from-indigo-500 to-violet-600
                hover:shadow-[0_0_24px_rgba(99,102,241,0.55)] transition"
            >
              Explore Tournaments
            </Link>

            {/* ✅ SAME behavior as Navbar's Create Tournament */}
            <button
              type="button"
              onClick={handleOrganizeTournament}
              className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold text-white
                bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              Organize Tournament
            </button>
          </div>
        </motion.div>
      </ResourceLayout>

      {/* ✅ Open CreateTournamentForm ONLY when logged in (same as Navbar) */}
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
