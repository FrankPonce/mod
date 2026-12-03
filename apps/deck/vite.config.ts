import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// MOD pitch deck: a static, animated web presentation. Served by the engine at /deck.
export default defineConfig({
  base: "/deck/",
  plugins: [react(), tailwindcss()],
  server: { port: 5182, strictPort: true },
  preview: { port: 5182 },
});
