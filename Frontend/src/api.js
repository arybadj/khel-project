const DEFAULT_LOCAL_BASE = "http://localhost:8080";

function normalizeBaseUrl(value) {
  if (!value) return "";
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  const withoutTrailing = trimmed.replace(/\/+$/, "");
  return withoutTrailing.replace(/\/api\/v1$/i, "");
}

const envBase =
  normalizeBaseUrl(process.env.REACT_APP_API_BASE_URL) ||
  normalizeBaseUrl(process.env.REACT_APP_API_URL) ||
  normalizeBaseUrl(process.env.REACT_APP_BASE_URL);

const isPlaceholder =
  /your-app-name\.up\.railway\.app|<your-|your-railway-domain/i.test(envBase);

export const API_BASE = (!envBase || isPlaceholder ? DEFAULT_LOCAL_BASE : envBase).replace(
  /\/+$/,
  ""
);

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    // only needed if you use cookies:
    // credentials: "include",
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
