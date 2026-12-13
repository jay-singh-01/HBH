import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  define: {
    // The canonical address for links, previews and the sitemap: SITE_URL, else
    // the host's own production address (Netlify: URL; Vercel:
    // VERCEL_PROJECT_PRODUCTION_URL, a bare host name).
    "import.meta.env.SITE_URL": JSON.stringify(
      (
        process.env.SITE_URL ||
        process.env.URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
          `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
        "http://localhost:5173"
      ).replace(/\/$/, ""),
    ),
  },
  resolve: {
    alias: {
      "~": path.resolve(import.meta.dirname, "app"),
      "@content": path.resolve(import.meta.dirname, "content"),
    },
  },
  build: { assetsInlineLimit: 0 },
});
