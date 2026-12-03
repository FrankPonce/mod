import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { DemoShell } from "./demo/DemoShell.tsx";
import { Purr } from "./purr/Purr.tsx";
import { Palabra } from "./palabra/Palabra.tsx";

// Tiny path router: /demo (shell), /purr?as=leo, /palabra?as=sam
function App() {
  const path = window.location.pathname.replace(/\/$/, "");
  const actor = new URLSearchParams(window.location.search).get("as") ?? "leo";
  if (path === "/purr") return <Purr actor={actor} />;
  if (path === "/palabra") return <Palabra actor={actor} />;
  return <DemoShell />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
