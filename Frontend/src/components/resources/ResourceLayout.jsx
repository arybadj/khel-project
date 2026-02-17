// ✅ ResourceLayout.jsx (home-page theme + reusable animations + responsive)
import React from "react";
import { motion } from "framer-motion";

export default function ResourceLayout({ title, subtitle, eyebrow, children }) {
  return (
    <>
      {/* ✅ SAME HOME THEME */}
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

        * { font-family: 'Plus Jakarta Sans', sans-serif; }
        h1, h2, h3, h4, h5, h6 { font-family: 'Sora', sans-serif; }

        body {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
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
          box-shadow: 0 20px 60px rgba(99, 102, 241, 0.22);
        }

        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .floating { animation: floating 3s ease-in-out infinite; }
        @keyframes floating {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-16px); }
        }
      `}</style>

      <div className="relative min-h-screen text-white overflow-hidden">
        {/* Ambient background (same vibe as home) */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(236,72,153,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(16,185,129,0.1),transparent_50%)]" />
        </div>

        {/* Floating orbs */}
        <div className="absolute top-20 left-8 w-64 h-64 bg-primary/20 rounded-full blur-3xl floating" />
        <div
          className="absolute bottom-20 right-8 w-80 h-80 bg-secondary/20 rounded-full blur-3xl floating"
          style={{ animationDelay: "1s" }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="text-center mb-10 sm:mb-14"
          >
            {eyebrow && (
              <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-indigo-300 mb-3">
                {eyebrow}
              </p>
            )}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4">
              {title}
            </h1>
            {subtitle && (
              <p className="text-gray-300 text-base sm:text-lg max-w-3xl mx-auto">
                {subtitle}
              </p>
            )}
          </motion.div>

          {/* Content */}
          <div className="space-y-8">{children}</div>
        </div>
      </div>
    </>
  );
}

export function SectionCard({ title, children, icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl"
    >
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h2 className="text-xl sm:text-2xl font-bold text-white">{title}</h2>
      </div>
      <div className="text-gray-300 leading-relaxed text-sm sm:text-base">
        {children}
      </div>
    </motion.div>
  );
}

export function IconBadge({ children }) {
  return (
    <span className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl">
      {children}
    </span>
  );
}

export function StatPill({ label, value }) {
  return (
    <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
      <p className="text-xs uppercase tracking-[0.25em] text-indigo-300 font-semibold">
        {label}
      </p>
      <p className="text-white font-black text-lg">{value}</p>
    </div>
  );
}

export function InfoPill({ icon, text }) {
  return (
    <span className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white/5 border border-white/10 text-gray-200 hover:bg-white/10 transition">
      {icon} {text}
    </span>
  );
}

