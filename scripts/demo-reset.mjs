// npm run demo:reset [-- --live] [-- --keep-registry]
// New epoch: Leo/Mia/Sam back to starting credits, demo-made mods archived, phones reload.
// --live targets the Railway deployment (or set MOD_URL). ADMIN_TOKEN comes from the env or .env.local (never printed).
import { existsSync, readFileSync } from "node:fs";

const live = process.argv.includes("--live");
const keepRegistry = process.argv.includes("--keep-registry");
const base = process.env.MOD_URL ?? (live ? "https://modengine-production.up.railway.app" : `http://localhost:${process.env.ENGINE_PORT ?? 4000}`);
const token = process.env.ADMIN_TOKEN ?? (existsSync(".env.local") ? readFileSync(".env.local", "utf8").match(/^ADMIN_TOKEN=(.*)$/m)?.[1]?.trim() : undefined);

const r = await fetch(`${base}/api/admin/reset`, {
  method: "POST",
  headers: { "Content-Type": "application/json", ...(token ? { "x-admin-token": token } : {}) },
  body: JSON.stringify({ keepRegistry }),
});
console.log(base, r.status, await r.text());
