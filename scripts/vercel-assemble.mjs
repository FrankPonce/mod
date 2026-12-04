// Assemble one static output for Vercel: landing site at /, pitch deck at /deck, the apps (demo console, Messages,
// Flashcards, Mochi, Drift, market) as a single-page app served from /app.html. /api/* is proxied to the engine
// (see vercel.json), so the browser still sees one origin.
import { cpSync, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
const out = "vercel-out";
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync("apps/hosts/dist", out, { recursive: true });
renameSync(`${out}/index.html`, `${out}/app.html`);
cpSync("apps/site/dist", `${out}/site`, { recursive: true });
cpSync("apps/site/dist/index.html", `${out}/index.html`);
if (existsSync("apps/deck/dist")) cpSync("apps/deck/dist", `${out}/deck`, { recursive: true });
console.log("vercel-out ready");
