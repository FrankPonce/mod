import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Static landing page for MOD. No API, no proxy: it links to the live demo.
export default defineConfig({
  // Served by the engine at "/" with its files under /site/ (the app keeps /assets, /demo, /market…).
  base: "/site/",
  plugins: [react(), tailwindcss()],
  server: { port: 5180, strictPort: true },
  preview: { port: 5180 },
});
