import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    // Same-origin API + SSE via proxy, so phone iframes, shell and API share one origin (§37 R1, R5).
    proxy: { "/api": { target: "http://localhost:4000", changeOrigin: false } },
  },
});
