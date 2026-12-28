/**
 * Production lives at the Cloudflare Pages root. BASE_URL already ends with
 * a slash in both dev and production, so these helpers keep every internal
 * href, asset, and canonical on that base without a double slash.
 */

export function withBase(path = ""): string {
  const base = import.meta.env.BASE_URL.endsWith("/")
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const clean = path.replace(/^\//, "");
  return clean ? `${base}${clean}` : base;
}

export function homeHash(hash: string): string {
  return `${withBase()}#${hash.replace(/^#/, "")}`;
}

export function canonicalHref(pathname: string, site: URL | string | undefined): string {
  const origin = typeof site === "string" ? site : site?.href ?? "https://ridgeview-demo.pages.dev";
  const url = new URL(pathname, origin);
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url.href;
}
