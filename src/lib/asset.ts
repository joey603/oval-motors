/** Astro BASE_URL (e.g. `/` or `/oval-motors/`). */
function baseUrl() {
  const raw =
    (typeof import.meta !== "undefined" && import.meta.env?.BASE_URL) || "/";
  return raw.endsWith("/") ? raw : `${raw}/`;
}

/** Prefix site paths for GitHub Pages base. `/stock/` → `/oval-motors/stock/` */
export function withBase(href: string) {
  if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("http")) {
    return href;
  }
  const base = baseUrl();
  if (href === "/") return base;
  return `${base}${href.replace(/^\//, "")}`;
}

/** Prefix public asset paths with Astro BASE_URL (GitHub Pages). */
export function asset(path: string) {
  return withBase(path);
}
