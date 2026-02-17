// ✅ Cookies.jsx (Enhanced UI + animations + responsive + SAME home-page theme)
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

export default function Cookies() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/privacy` : undefined;
    setMetaTags({
      title: "KHEL - Privacy",
      description: "Privacy Policy for KHEL.",
      url,
      type: "website",
    });
  }, []);

  return (
    <ResourceLayout
      eyebrow="Cookies"
      title={
        <>
          Cookie <span className="gradient-text">Policy</span>
        </>
      }
      subtitle="We use cookies to keep the platform reliable and improve your experience."
    >
      {/* ✅ Top highlight bar */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="glass-card rounded-3xl p-6 sm:p-8 overflow-hidden relative"
      >
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-primary/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-secondary/10 rounded-full blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-start gap-4">
            <IconBadge>🍪</IconBadge>
            <div>
              <h3 className="text-white font-black text-xl sm:text-2xl leading-tight">
                Cookies keep Khel smooth
              </h3>
              <p className="text-gray-300 text-sm sm:text-base mt-2 max-w-2xl">
                We use cookies and similar technologies to remember preferences, keep sessions secure,
                and understand usage so we can improve performance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <InfoPill icon="🔒" text="Secure Sessions" />
            <InfoPill icon="⚡" text="Faster Loading" />
            <InfoPill icon="🎯" text="Better Filters" />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="h-full"
        >
          <SectionCard title="What Are Cookies?" icon={<IconBadge>📘</IconBadge>}>
            Cookies are small text files stored on your device to remember preferences and help us
            understand how the platform is used.
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-4">
                <p className="text-white font-bold text-sm mb-1">Preference cookies</p>
                <p className="text-gray-300 text-sm">
                  Save your choices like filters, language and basic UI settings.
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-white font-bold text-sm mb-1">Essential cookies</p>
                <p className="text-gray-300 text-sm">
                  Required for login, security, and core platform functionality.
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
          className="h-full"
        >
          <SectionCard title="How We Use Cookies" icon={<IconBadge>🛠️</IconBadge>}>
            <ul className="list-disc list-inside space-y-2">
              <li>Maintain login sessions and security settings.</li>
              <li>Remember preferences like language and filters.</li>
              <li>Measure performance and improve usability.</li>
            </ul>

            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-indigo-500/15 to-pink-500/10 border border-white/10">
              <p className="text-white font-bold mb-1">Note</p>
              <p className="text-gray-300 text-sm">
                We do not sell your personal data. Cookies are used only to operate and improve Khel.
              </p>
            </div>
          </SectionCard>
        </motion.div>
      </div>

      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
        <SectionCard title="Managing Cookies" icon={<IconBadge>⚙️</IconBadge>}>
          You can control or delete cookies through your browser settings. Disabling cookies may
          affect some features of Khel.
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: "🧹", title: "Clear cookies", body: "Delete cookies anytime from browser settings." },
              { icon: "🚫", title: "Disable cookies", body: "Some features may not work as expected." },
              { icon: "✅", title: "Allow essential", body: "Best option for secure logins + stability." },
            ].map((x) => (
              <div key={x.title} className="glass-card rounded-2xl p-5">
                <div className="text-2xl mb-2">{x.icon}</div>
                <p className="text-white font-bold">{x.title}</p>
                <p className="text-gray-300 text-sm mt-1">{x.body}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </motion.div>
    </ResourceLayout>
  );
}
