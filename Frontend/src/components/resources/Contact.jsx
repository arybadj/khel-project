// ✅ Contact.jsx (enhanced UI + animations + responsive + home-page theme)
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ResourceLayout, { SectionCard, IconBadge } from "./ResourceLayout";
import { setMetaTags } from "../../seo";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut", delay: i * 0.08 },
  }),
};

export default function Contact() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/contact` : undefined;
    setMetaTags({
      title: "KHEL - Contact",
      description: "Contact KHEL support and get help fast.",
      url,
      type: "website",
    });
  }, []);

  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    // keep your current behavior (no backend yet)
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <ResourceLayout
      eyebrow="Contact"
      title={
        <>
          Get In <span className="gradient-text">Touch</span>
        </>
      }
      subtitle="Questions about tournaments or the platform? We are here to help."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <SectionCard title="Contact Details" icon={<IconBadge>📍</IconBadge>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-indigo-300 mb-2">Email</p>
                <a href="mailto:info@Khel.com" className="text-white hover:text-indigo-200 transition">
                  info@Khel.com
                </a>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-indigo-300 mb-2">Phone</p>
                <a href="tel:+919079956406" className="text-white hover:text-indigo-200 transition">
                  +91 907 995 6406
                </a>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-indigo-300 mb-2">Location</p>
                <p className="text-gray-200">Jaipur, Rajasthan, India</p>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-indigo-300 mb-2">
                  Support Hours
                </p>
                <p className="text-gray-200">Mon - Fri, 10:00 AM to 7:00 PM IST</p>
              </div>
            </div>

            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-indigo-500/15 to-pink-500/10 border border-white/10">
              <p className="text-white font-bold mb-1">Faster replies</p>
              <p className="text-gray-300 text-sm">
                Include your tournament name + city and we’ll help you quicker.
              </p>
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
          <SectionCard title="Send a Message" icon={<IconBadge>✉️</IconBadge>}>
            {sent && (
              <div className="mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 p-4 text-sm text-emerald-200">
                ✅ Message captured (demo). Connect backend later to actually send it.
              </div>
            )}

            <form className="space-y-4" onSubmit={onSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Your name"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <input
                type="email"
                name="email"
                placeholder="Your email"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <textarea
                name="message"
                rows="4"
                placeholder="Tell us how we can help"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none"
              />
              <motion.button
                whileTap={{ scale: 0.98 }}
                whileHover={{ y: -2 }}
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600
                  hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Send Message →
              </motion.button>
            </form>

            {/* <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-4">
                <p className="text-white font-bold text-sm mb-1">Organizer Support</p>
                <p className="text-gray-300 text-sm">
                  Creating tournaments, managing teams, schedules, exports.
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-white font-bold text-sm mb-1">Player Help</p>
                <p className="text-gray-300 text-sm">
                  Joining events, eligibility, fees, location and timing.
                </p>
              </div>
            </div> */}
          </SectionCard>
        </motion.div>
      </div>
    </ResourceLayout>
  );
}
