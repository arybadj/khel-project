// ✅ Terms.jsx (Enhanced UI + animations + responsive + SAME home-page theme)
import React, { useEffect } from "react";
import { motion } from "framer-motion";
import ResourceLayout, { SectionCard, IconBadge, InfoPill } from "./ResourceLayout";
import { setMetaTags } from "../../seo";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut", delay: i * 0.08 },
  }),
};

export default function Terms() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/terms` : undefined;
    setMetaTags({
      title: "KHEL - Terms",
      description: "Terms of Service for KHEL.",
      url,
      type: "website",
    });
  }, []);

  return (
    <ResourceLayout
      eyebrow="Terms"
      title={
        <>
          Terms of <span className="gradient-text">Service</span>
        </>
      }
      subtitle="Please review these terms before using Khel."
    >
      {/* ✅ Terms highlight */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden"
      >
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-primary/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-secondary/10 rounded-full blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-start gap-4">
            <IconBadge>📜</IconBadge>
            <div>
              <h3 className="text-white font-black text-xl sm:text-2xl leading-tight">
                Clear rules for fair play
              </h3>
              <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-2xl">
                These terms help keep Khel safe and reliable for both players and organizers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <InfoPill icon="⚖️" text="Fair usage" />
            <InfoPill icon="🧑‍🤝‍🧑" text="Respect rules" />
            <InfoPill icon="🔧" text="Platform updates" />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <SectionCard title="Acceptance of Terms" icon={<IconBadge>✅</IconBadge>}>
            By accessing or using Khel, you agree to follow these terms and all applicable laws. If
            you do not agree, please do not use the platform.
          </SectionCard>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          custom={1}
        >
          <SectionCard title="Platform Changes" icon={<IconBadge>🔁</IconBadge>}>
            We may update or modify features to improve the experience. Material changes to these
            terms will be communicated through the platform.
          </SectionCard>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <SectionCard title="User Responsibilities" icon={<IconBadge>🙋</IconBadge>}>
            <ul className="list-disc list-inside space-y-2">
              <li>Provide accurate information when registering or creating events.</li>
              <li>Respect tournament rules and organizer guidelines.</li>
              <li>Keep your account secure and report unauthorized activity.</li>
            </ul>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-5">
                <p className="text-white font-bold mb-1">Be accurate</p>
                <p className="text-gray-300 text-sm">
                  Keep your profile and team details updated to avoid issues.
                </p>
              </div>
              <div className="glass-card rounded-2xl p-5">
                <p className="text-white font-bold mb-1">Stay secure</p>
                <p className="text-gray-300 text-sm">
                  Use a strong password and don’t share your login details.
                </p>
              </div>
            </div>
          </SectionCard>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          custom={1}
        >
          <SectionCard title="Organizer Responsibilities" icon={<IconBadge>🏟️</IconBadge>}>
            Organizers are responsible for event accuracy, schedules, and communications with
            participants. Khel provides tools but does not manage the event itself.
            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-indigo-500/15 to-pink-500/10 border border-white/10">
              <p className="text-white font-bold mb-1">Tip for organizers</p>
              <p className="text-gray-300 text-sm">
                Keep prize, venue, and dates up-to-date so teams trust and join faster.
              </p>
            </div>
          </SectionCard>
        </motion.div>
      </div>
    </ResourceLayout>
  );
}
