// ✅ HowItWorks.jsx (enhanced UI + animations + home-page theme)
import React, { useEffect } from "react";
import { motion } from "framer-motion";
import ResourceLayout, { SectionCard, IconBadge } from "./ResourceLayout";
import { setMetaTags } from "../../seo";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut", delay: i * 0.08 },
  }),
};

const steps = [
  {
    step: "01",
    title: "Discover",
    body: "Browse by sport, filter by location, and compare details like entry fees, prize money, and dates.",
    icon: "🔍",
  },
  {
    step: "02",
    title: "Join or Create",
    body: "Join tournaments in seconds or create your own event with clear settings and verified details.",
    icon: "📝",
  },
  {
    step: "03",
    title: "Track Progress",
    body: "Get updates, view teams, and manage schedules effortlessly from one place.",
    icon: "📡",
  },
];

export default function HowItWorks() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/how-it-works` : undefined;
    setMetaTags({
      title: "KHEL - How It Works",
      description: "How KHEL helps players and organizers find tournaments fast.",
      url,
      type: "website",
    });
  }, []);

  return (
    <ResourceLayout
      eyebrow="How It Works"
      title={
        <>
          From Discovery to <span className="gradient-text">Kickoff</span>
        </>
      }
      subtitle="Find the right tournament, register your team, and stay updated — all in one place."
    >
      {/* ✅ Step cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {steps.map((item, i) => (
          <motion.div
            key={item.step}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            custom={i}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.25 }}
            className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/15 rounded-full blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl">
                    {item.icon}
                  </div>
                  <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-indigo-300 font-semibold">
                    Step {item.step}
                  </p>
                </div>

                <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-200">
                  →
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white mb-3">
                {item.title}
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                {item.body}
              </p>

              <div className="mt-6 h-[2px] w-full bg-gradient-to-r from-primary/60 via-secondary/40 to-transparent" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* ✅ Two columns */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <SectionCard title="For Organizers" icon={<IconBadge>🧑‍💼</IconBadge>}>
            Publish tournaments, manage registrations, and track teams in one dashboard.
            Export team lists, announce schedules, and keep everything organized without extra tools.
          </SectionCard>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          custom={1}
        >
          <SectionCard title="For Players" icon={<IconBadge>🏃‍♂️</IconBadge>}>
            Search and join tournaments quickly, keep your team informed, and follow updates from organizers
            in one place — with a clean and mobile-first experience.
          </SectionCard>
        </motion.div>
      </div>

      {/* ✅ Mini FAQ */}
      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
        <SectionCard title="Quick Answers" icon={<IconBadge>💡</IconBadge>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-white font-bold mb-1">Is every tournament verified?</p>
              <p className="text-gray-300 text-sm">
                We encourage verified listings and clear organizer details to keep the platform trustworthy.
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-white font-bold mb-1">Can I host tournaments?</p>
              <p className="text-gray-300 text-sm">
                Yes — organizers can create events, manage teams, and update schedules from the dashboard.
              </p>
            </div>
          </div>
        </SectionCard>
      </motion.div>
    </ResourceLayout>
  );
}
