import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { DemoShell } from "./demo/DemoShell.tsx";
import { Market } from "./market/Market.tsx";
import { Purr } from "./purr/Purr.tsx";
import { Palabra } from "./palabra/Palabra.tsx";
import { ModProvider } from "./mod/ModLayer.tsx";
import { purrCard, purrData } from "./purr/host.ts";
import { palabraCard, palabraData } from "./palabra/host.ts";

// Tiny path router: /demo (shell), /purr?as=leo, /palabra?as=sam
const path = window.location.pathname.replace(/\/$/, "");
const actor = new URLSearchParams(window.location.search).get("as") ?? "leo";
const host = path === "/purr" ? "purr" : path === "/palabra" ? "palabra" : null;
// Host brand tokens live on <html data-host> so the theme engine reads this app's light palette.
if (host) document.documentElement.dataset.host = host;

function App() {
  if (host === "purr") return <ModProvider actor={actor} card={purrCard} data={purrData}><Purr actor={actor} /></ModProvider>;
  if (host === "palabra") return <ModProvider actor={actor} card={palabraCard} data={palabraData}><Palabra actor={actor} /></ModProvider>;
  if (path === "/market") return <Market />;
  return <DemoShell />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
