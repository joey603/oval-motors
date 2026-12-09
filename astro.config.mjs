import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.PUBLIC_BASE_PATH || "";

export default defineConfig({
  site: "https://joey603.github.io",
  base: base || undefined,
  trailingSlash: "always",
  outDir: "dist",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": path.join(root, "src"),
      },
    },
  },
});
