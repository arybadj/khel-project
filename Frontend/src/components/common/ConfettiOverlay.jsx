import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const COLORS = [
  "#ff4d4f",
  "#ff9f1a",
  "#2dffb1",
  "#2ec5ff",
  "#9b5cff",
  "#ff5ac8",
  "#00f5ff",
  "#ffd000",
  "#39ff14",
  "#ff6b6b",
];

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function loadConfettiScript(setReady) {
  if (typeof window === "undefined") return () => {};
  if (window.confetti) {
    setReady(true);
    return () => {};
  }

  const existing = document.getElementById("khel-confetti-script");
  if (existing) {
    existing.addEventListener("load", () => setReady(true), { once: true });
    return () => {};
  }

  const script = document.createElement("script");
  script.id = "khel-confetti-script";
  script.src = "https://cdn.jsdelivr.net/npm/canvas-confetti@1.4.0/dist/confetti.browser.min.js";
  script.async = true;
  script.onload = () => setReady(true);
  document.body.appendChild(script);

  return () => {};
}

function getOriginFromEl(el) {
  if (!el || typeof window === "undefined") return { x: 0.5, y: 0.5 };
  const rect = el.getBoundingClientRect();
  const x = (rect.left + rect.width / 2) / window.innerWidth;
  const y = (rect.top + rect.height / 2) / window.innerHeight;
  return {
    x: Number.isFinite(x) ? x : 0.5,
    y: Number.isFinite(y) ? y : 0.5,
  };
}

export default function ConfettiOverlay({
  open,
  message,
  onClose,
  duration = 3600,
  subtext = "Tap anywhere to continue",
}) {
  const [scriptReady, setScriptReady] = useState(false);
  const firedRef = useRef(false);
  const messageRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    if (!onClose) return undefined;
    const t = setTimeout(() => onClose(), duration);
    return () => clearTimeout(t);
  }, [open, onClose, duration]);

  useEffect(() => {
    if (!open) return undefined;
    return loadConfettiScript(setScriptReady);
  }, [open]);

  useEffect(() => {
    if (!open || !scriptReady || firedRef.current) return;
    if (prefersReducedMotion()) return;
    if (typeof window === "undefined" || !window.confetti) return;

    firedRef.current = true;
    const origin = getOriginFromEl(messageRef.current);

    const base = {
      colors: COLORS,
      origin,
      zIndex: 9998,
      disableForReducedMotion: true,
    };

    // Primary burst: fires from behind the message, shoots up, then falls.
    window.confetti({
      ...base,
      particleCount: 160,
      spread: 90,
      startVelocity: 68,
      gravity: 0.9,
      decay: 0.9,
      ticks: 300,
      scalar: 1.15,
      shapes: ["circle", "square"],
      angle: 90,
    });

    // Wide burst: spreads sparkles across the screen.
    window.confetti({
      ...base,
      particleCount: 130,
      spread: 150,
      startVelocity: 48,
      gravity: 0.95,
      decay: 0.92,
      ticks: 330,
      scalar: 1.05,
      shapes: ["circle"],
      angle: 90,
    });

    // Soft tail: keeps particles falling from top to bottom.
    const tailTimer = setTimeout(() => {
      if (!window.confetti) return;
      window.confetti({
        ...base,
        particleCount: 90,
        spread: 170,
        startVelocity: 30,
        gravity: 1.05,
        decay: 0.9,
        ticks: 360,
        scalar: 1,
        shapes: ["circle"],
        angle: 90,
      });
    }, 160);

    return () => clearTimeout(tailTimer);
  }, [open, scriptReady]);

  useEffect(() => {
    if (!open) firedRef.current = false;
  }, [open]);

  if (!open) return null;

  const overlay = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45 backdrop-blur-[1px]"
      onClick={onClose}
      role="status"
      aria-live="polite"
    >
      <div
        className="relative z-10 max-w-lg w-[92%] md:w-full rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 border border-white/10 shadow-2xl px-8 py-7 text-center"
        onClick={(e) => e.stopPropagation()}
        ref={messageRef}
      >
        <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-emerald-500/15 flex items-center justify-center">
          <div className="h-5 w-5 rounded-full bg-emerald-400" />
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-white">{message}</h3>
        <p className="mt-3 text-sm text-gray-300">{subtext}</p>
      </div>
    </div>
  );

  const target = typeof document !== "undefined" ? document.body : null;
  return target ? createPortal(overlay, target) : overlay;
}
