// @ts-check
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const site = (process.env.SITE_URL ?? "https://ridgeview-demo.pages.dev").replace(/\/$/, "");

/**
 * Normalize BASE_PATH so Astro always receives either "/" or a leading-slash
 * path with no trailing slash. Cloudflare Pages serves this demo at the
 * domain root, so the default is "/".
 *
 * Parameters:
 *   value (string | undefined): Raw BASE_PATH from the environment.
 *
 * Returns:
 *   string: A normalized Astro `base` value.
 */
function normalizeBase(value) {
  if (!value || value === "/") return "/";
  const withLead = value.startsWith("/") ? value : `/${value}`;
  return withLead.endsWith("/") ? withLead.slice(0, -1) : withLead;
}

const base = normalizeBase(process.env.BASE_PATH ?? "/");

/**
 * Astro config for the Ridgeview Remodeling demo.
 *
 * Production lives on Cloudflare Pages at the domain root. SITE_URL and
 * BASE_PATH can override the defaults if a later build needs a different
 * origin or a subpath.
 */
export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  integrations: [
    tailwind({
      // We inject Tailwind's base stylesheet ourselves in global.css so our
      // own base layer can sit alongside it rather than fight it.
      applyBaseStyles: false,
    }),
    sitemap({
      // The thank-you page is a post-conversion destination, not a landing
      // page. It carries noindex, so keep it out of the sitemap too.
      filter: (page) => !page.includes("/thanks"),
    }),
  ],
  vite: {
    resolve: {
      alias: {
        "@components": path.resolve(__dirname, "./src/components"),
        "@layouts": path.resolve(__dirname, "./src/layouts"),
        "@assets": path.resolve(__dirname, "./src/assets"),
      },
    },
  },
});
