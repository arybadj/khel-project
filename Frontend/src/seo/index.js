export function setMetaTags({
  title,
  description,
  image,
  url,
  type = "website",
}) {
  if (typeof document === "undefined") return;

  if (title) document.title = title;

  const upsert = (selector, attr, value) => {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement("meta");
      if (selector.includes('property="')) {
        el.setAttribute("property", selector.split('property="')[1].split('"')[0]);
      } else if (selector.includes('name="')) {
        el.setAttribute("name", selector.split('name="')[1].split('"')[0]);
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
  };

  if (description) {
    upsert('meta[name="description"]', "content", description);
    upsert('meta[property="og:description"]', "content", description);
    upsert('meta[name="twitter:description"]', "content", description);
  }

  if (title) {
    upsert('meta[property="og:title"]', "content", title);
    upsert('meta[name="twitter:title"]', "content", title);
  }

  if (url) {
    upsert('meta[property="og:url"]', "content", url);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", url);
  }

  upsert('meta[property="og:type"]', "content", type);
  upsert('meta[name="twitter:card"]', "content", image ? "summary_large_image" : "summary");

  if (image) {
    upsert('meta[property="og:image"]', "content", image);
    upsert('meta[name="twitter:image"]', "content", image);
  }
}

export function setJsonLd(id, data) {
  if (typeof document === "undefined") return;
  const scriptId = `jsonld-${id}`;
  let script = document.getElementById(scriptId);
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = scriptId;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function slugify(value, fallback = "tournament") {
  const raw = String(value ?? "").trim().toLowerCase();
  const normalized = raw.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const slug = normalized
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
  return slug || fallback;
}

export function tournamentSlug(tournament, fallback = "tournament") {
  if (!tournament) return slugify("", fallback);
  if (typeof tournament === "string") return slugify(tournament, fallback);
  const name =
    tournament?.name ||
    tournament?.title ||
    tournament?.tournamentName ||
    tournament?.tournamentTitle ||
    "";
  return slugify(name, fallback);
}

export function tournamentPath(tournament, nameOverride) {
  let id = "";
  let name = nameOverride;

  if (tournament && typeof tournament === "object") {
    id = tournament._id || tournament.id || "";
    if (name == null) {
      name =
        tournament.name ||
        tournament.title ||
        tournament.tournamentName ||
        tournament.tournamentTitle ||
        "";
    }
  } else {
    id = tournament || "";
  }

  if (!id) return "/tournament";
  const slug = slugify(name, "tournament");
  return `/tournament/${id}/${slug}`;
}
