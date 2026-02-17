import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { setMetaTags } from "../../seo";

export default function NotFound() {
  const navigate = useNavigate();
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = origin ? `${origin}${window.location?.pathname || ""}` : undefined;
    setMetaTags({
      title: online ? "KHEL - 404" : "KHEL - Offline",
      description: online ? "Page not found." : "You are offline.",
      url,
      type: "website",
    });
  }, [online]);

  const path = useMemo(() => {
    if (typeof window === "undefined") return "";
    return window.location?.pathname || "";
  }, []);

  const title = online ? "404 - Page Not Found" : "You're Offline";
  const subtitle = online
    ? "This page doesn't exist. The link may be broken or the page may have moved."
    : "Check your internet connection and try again.";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 px-6 py-16 flex items-center justify-center relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-[480px] h-[480px] rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[520px] h-[520px] rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.15),transparent_45%)]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl text-center relative"
      >
        <div className="mx-auto mb-8 w-28 h-28 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shadow-[0_0_40px_rgba(99,102,241,0.25)]">
          {online ? (
            <svg
              className="w-12 h-12 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 21h18" />
              <path d="M5 21V7l7-4 7 4v14" />
              <path d="M9 21v-6h6v6" />
              <path d="M7 11h10" />
            </svg>
          ) : (
            <svg
              className="w-12 h-12 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 4l16 16" />
              <path d="M2 12a10 10 0 0 1 4-8" />
              <path d="M8.5 8.5A5 5 0 0 1 12 7a5 5 0 0 1 5 5" />
              <path d="M12 17h.01" />
              <path d="M5 19a10 10 0 0 1-3-7" />
            </svg>
          )}
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white mb-4">
          <span className="bg-gradient-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
            {title}
          </span>
        </h1>
        <p className="text-gray-300 text-base sm:text-lg mb-6">{subtitle}</p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all border border-white/10"
          >
            Go Back
          </button>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Home
          </button>
          {!online && (
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 font-semibold transition-all border border-emerald-400/30"
            >
              Retry
            </button>
          )}
        </div>

        {online && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {[
              { title: "Explore Tournaments", action: "View sports & filters" },
              { title: "Join as Organizer", action: "Create and manage events" },
              { title: "Read the Blog", action: "Insights and stories" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-sm"
              >
                <div className="text-white font-semibold mb-1">{item.title}</div>
                <div className="text-sm text-gray-400">{item.action}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
