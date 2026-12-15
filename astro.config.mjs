// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Astro config for the Ridgeview Remodeling demo.
 *
 * `site` and `base` both matter for GitHub Pages. Deploying to
 * <user>.github.io/<repo> means every internal link and asset URL has to
 * carry the repo name, or it 404s in production while working fine locally.
 * If this ever moves to a custom domain, set `site` to the apex and delete
 * `base`.
 */
export default defineConfig({
  site: "https://igorcsis.github.io",
  base: "/ridgeview-remodeling-demo",
  integrations: [
    sitemap({
      // The thank-you page is a post-conversion destination, not a landing
      // page. It carries noindex, so keep it out of the sitemap too.
      filter: (page) => !page.includes("/thanks"),
    }),
  ],
  vite: {
    build: {
      // Keep min-width media queries. Without this, the CSS minifier in Astro 7
      // rewrites them as (width>=...) range syntax, which Safari before 16.4
      // ignores, so older iPhones would get the mobile layout at every width.
      cssTarget: ["chrome87", "edge88", "firefox78", "safari14"],
    },
    resolve: {
      alias: {
        "@components": path.resolve(__dirname, "./src/components"),
        "@layouts": path.resolve(__dirname, "./src/layouts"),
        "@assets": path.resolve(__dirname, "./src/assets"),
      },
    },
  },
});
