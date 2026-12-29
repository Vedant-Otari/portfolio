import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { pageMeta } from "./scripts/page-meta.js";

export default defineConfig({
  base: "/portfolio/",
  plugins: [react(), tailwindcss(), pageMeta()],
  server: { port: 3000 },
  build: { outDir: "build", assetsInlineLimit: 0 },
});
