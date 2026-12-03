import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Deck } from "./deck";
import { SLIDES } from "./slides";
import "./styles.css";

createRoot(document.getElementById("root")!).render(<StrictMode><Deck slides={SLIDES} /></StrictMode>);
