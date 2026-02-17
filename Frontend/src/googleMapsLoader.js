import { Loader } from "@googlemaps/js-api-loader";

const GOOGLE_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || "";

// ✅ IMPORTANT: keep these options constant forever
const OPTIONS = {
  apiKey: GOOGLE_KEY,
  version: "weekly",
  id: "script-loader",
  language: "en",
  region: "IN",
  libraries: [], // (add "places" ONLY if you really need it everywhere)
};

let loaderPromise = null;

export function loadGoogleMaps() {
  if (!GOOGLE_KEY) {
    return Promise.reject(new Error("Missing Google Maps API Key"));
  }
  if (!loaderPromise) {
    const loader = new Loader(OPTIONS);
    loaderPromise = loader.load();
  }
  return loaderPromise;
}

// ✅ call this after website is visible (idle)
export function preloadGoogleMapsAfterAppLoad() {
  const start = () => loadGoogleMaps().catch(() => {});
  if (typeof window === "undefined") return;

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 2500 });
  } else {
    setTimeout(start, 900);
  }
}
