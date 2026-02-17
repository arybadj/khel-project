// ✅ Faq.jsx (enhanced UI + accordion + animations + responsive + home-page theme)
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import ResourceLayout, { SectionCard, IconBadge } from "./ResourceLayout";
import { setMetaTags } from "../../seo";

const FAQS = [
  {
    question: "How do I join a tournament?",
    answer:
      "Open the tournament details page, review the requirements, and complete the registration steps provided by the organizer.",
  },
  {
    question: "Can I create a tournament on Khel?",
    answer:
      "Yes. Organizers can create tournaments from the dashboard and manage teams, dates, and entry information.",
  },
  {
    question: "Do I need an account?",
    answer:
      "You will need an account to join tournaments, track your registrations, or manage events.",
  },
  {
    question: "How are locations handled?",
    answer:
      "Tournaments can include location details and optional map data so teams can find venues easily.",
  },
  {
    question: "Who should I contact for support?",
    answer:
      "Use the Contact page to reach our support team or email us directly at info@Khel.com.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut", delay: i * 0.08 },
  }),
};

export default function Faq() {
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}/faq` : undefined;
    setMetaTags({
      title: "KHEL - FAQ",
      description: "Frequently asked questions about KHEL.",
      url,
      type: "website",
    });
  }, []);

  const [openIdx, setOpenIdx] = useState(0);

  return (
    <ResourceLayout
      eyebrow="FAQ"
      title={
        <>
          Frequently Asked <span className="gradient-text">Questions</span>
        </>
      }
      subtitle="Quick answers to common questions about tournaments, registrations, and organizers."
    >
      {/* ✅ Intro card */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-3">
            <IconBadge>💬</IconBadge>
            <div>
              <p className="text-white font-black text-xl">Need help fast?</p>
              <p className="text-gray-300 text-sm">
                Expand a question below or visit the Contact page for support.
              </p>
            </div>
          </div>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center px-5 py-3 rounded-full font-semibold text-white
                      bg-gradient-to-r from-indigo-500 to-violet-600 hover:shadow-[0_0_24px_rgba(99,102,241,0.55)] transition"
                  >
                    Contact Support →
                  </Link>
        </div>
      </motion.div>

      {/* ✅ Accordion */}
      <div className="space-y-4">
        {FAQS.map((item, i) => {
          const open = openIdx === i;
          return (
            <motion.div
              key={item.question}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={i}
              className="glass-card rounded-3xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? -1 : i)}
                className="w-full text-left px-6 sm:px-8 py-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-lg">
                    ?
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-white">
                    {item.question}
                  </h2>
                </div>

                <span
                  className={[
                    "h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-200 transition",
                    open ? "rotate-180" : "",
                  ].join(" ")}
                >
                  ⌄
                </span>
              </button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                  >
                    <div className="px-6 sm:px-8 pb-6 text-gray-300 text-sm sm:text-base leading-relaxed">
                      <div className="h-[1px] w-full bg-white/10 mb-4" />
                      {item.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* ✅ Extra help section */}
      <SectionCard title="Still stuck?" icon={<IconBadge>🧠</IconBadge>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass-card rounded-2xl p-5">
            <p className="text-white font-bold mb-1">Players</p>
            <p className="text-gray-300 text-sm">
              If you can’t join, check tournament status, dates, entry fee, and requirements.
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="text-white font-bold mb-1">Organizers</p>
            <p className="text-gray-300 text-sm">
              Ensure venue + schedule are updated so teams see correct location & timings.
            </p>
          </div>
        </div>
      </SectionCard>
    </ResourceLayout>
  );
}
