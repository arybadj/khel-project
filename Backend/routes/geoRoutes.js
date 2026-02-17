import express from "express";

const router = express.Router();

// Rajasthan bbox (lon,lat): left,bottom,right,top
const RAJ_BBOX = { left: 69.0, bottom: 23.0, right: 78.8, top: 30.7 };

const photonSearch = (q) =>
  `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=10&lang=en&bbox=${RAJ_BBOX.left},${RAJ_BBOX.bottom},${RAJ_BBOX.right},${RAJ_BBOX.top}`;

const photonReverse = (lat, lon) =>
  `https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`;

const nominatimReverse = (lat, lon) =>
  `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=16&addressdetails=1`;

// label helper (same as frontend)
function labelFromPhoton(f) {
  const p = f?.properties || {};
  const parts = [
    p.name,
    p.city || p.town || p.village || p.suburb || p.county,
    p.state,
    p.country,
    p.postcode,
  ].filter(Boolean);
  return parts.join(", ");
}

// GET /api/v1/geo/search?q=jaipur
router.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (q.length < 2) return res.json({ features: [] });

    const r = await fetch(photonSearch(q));
    const j = await r.json();

    const list = Array.isArray(j?.features) ? j.features : [];
    const filtered = list.filter((f) => /rajasthan/i.test(f?.properties?.state || ""));
    return res.json({ features: filtered.slice(0, 10) });
  } catch (e) {
    return res.status(200).json({ features: [] }); // keep frontend smooth
  }
});

// GET /api/v1/geo/reverse?lat=26.9&lon=75.7
router.get("/reverse", async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return res.json({ label: "" });

    // Try Photon first
    try {
      const r = await fetch(photonReverse(lat, lon));
      const j = await r.json();
      const f = j?.features?.[0];
      const lbl = f ? labelFromPhoton(f) : "";
      if (lbl) return res.json({ label: lbl });
    } catch {}

    // Fallback Nominatim (set UA!)
    const r2 = await fetch(nominatimReverse(lat, lon), {
      headers: {
        "Accept-Language": "en",
        "User-Agent": "YourAppName/1.0 (contact: youremail@example.com)",
      },
    });
    const j2 = await r2.json();
    return res.json({ label: j2?.display_name || "" });
  } catch (e) {
    return res.json({ label: "" });
  }
});

export default router;
