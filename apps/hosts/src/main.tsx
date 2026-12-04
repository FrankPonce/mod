import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { DemoShell } from "./demo/DemoShell.tsx";
import { Market } from "./market/Market.tsx";
import { Purr } from "./purr/Purr.tsx";
import { Palabra } from "./palabra/Palabra.tsx";
import { ModProvider } from "./mod/ModLayer.tsx";
import { purrCard, purrData } from "./purr/host.ts";
import { palabraCard, palabraData } from "./palabra/host.ts";
import { Pet } from "./pet/Pet.tsx";
import { petCard, petData } from "./pet/host.ts";
import { raceCard } from "./race/host.ts";

// The 3D game (three.js) loads only on /race, so the other apps stay small.
const Race = lazy(() => import("./race/Race.tsx"));
const raceData = (actor: string) => (contract: string) => { if (contract !== "race.v1") throw new Error(`unknown contract ${contract}`); try { const s = JSON.parse(localStorage.getItem(`mod.race.${actor}`) ?? "{}") as { best?: number; coins?: number; laps?: number; car?: string }; return { bestLapSeconds: s.best ?? null, coins: s.coins ?? 0, laps: s.laps ?? 0, car: s.car ?? "stock" }; } catch { return { bestLapSeconds: null, coins: 0, laps: 0, car: "stock" }; } };

// Tiny path router: /demo (shell), /purr?as=leo, /palabra?as=sam, /pet?as=sam
const path = window.location.pathname.replace(/\/$/, "");
const actor = new URLSearchParams(window.location.search).get("as") ?? "leo";
const host = path === "/purr" ? "purr" : path === "/palabra" ? "palabra" : path === "/pet" ? "pet" : path === "/race" ? "race" : null;
// Host brand tokens live on <html data-host> so the theme engine reads this app's light palette.
if (host) document.documentElement.dataset.host = host;

// CREEM redirected back inside the in-app checkout sheet: tell the app and show a tiny confirmation.
const embeddedReturn = new URLSearchParams(window.location.search).get("embedded") === "1" && window.parent !== window;
if (embeddedReturn) window.parent.postMessage({ mod: "topup-done" }, window.location.origin);

function App() {
  if (embeddedReturn) return <div className="grid h-full place-items-center bg-bg p-8 text-center text-sm text-muted">Payment complete ✓ Returning to the app…</div>;
  if (host === "purr") return <ModProvider actor={actor} card={purrCard} data={purrData}><Purr actor={actor} /></ModProvider>;
  if (host === "palabra") return <ModProvider actor={actor} card={palabraCard} data={palabraData}><Palabra actor={actor} /></ModProvider>;
  if (host === "pet") return <ModProvider actor={actor} card={petCard} data={petData(actor)}><Pet actor={actor} /></ModProvider>;
  if (host === "race") return <ModProvider actor={actor} card={raceCard} data={raceData(actor)}><Suspense fallback={<div className="grid h-full place-items-center bg-bg text-sm text-muted">Loading Drift…</div>}><Race actor={actor} /></Suspense></ModProvider>;
  if (path === "/market") return <Market />;
  return <DemoShell />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
