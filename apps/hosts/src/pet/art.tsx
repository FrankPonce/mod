// Mochi, drawn in a 200×200 frame (the same frame MOD's wardrobe guide describes). Colours are token roles from
// styles.css (--pet-*), so a theme or the fur-colour setting can repaint it.
import type { ReactNode } from "react";
import type { Slot } from "./wardrobe.ts";

const c = (v: string) => ({ fill: `var(--pet-${v})` });
const line = { stroke: "var(--pet-line)", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type Worn = { slot: Slot; node: ReactNode; key: string };

export function PetSvg({ mood, asleep, eating, worn, className, onClick, skin, species }: {
  mood: "happy" | "meh" | "sad"; asleep: boolean; eating: boolean; worn: Worn[]; className?: string; onClick?: () => void;
  /** A generated body (pet.skin) replaces the default blob; the face is still drawn by the app on top. */
  skin?: ReactNode; species?: string;
}) {
  const layer = (s: Slot) => worn.filter((w) => w.slot === s).map((w) => <g key={w.key}>{w.node}</g>);
  const mouth = eating ? <ellipse cx="100" cy="132" rx="11" ry="9" style={c("mouth")} {...line} />
    : asleep ? <path d="M93 131 Q100 135 107 131" fill="none" {...line} />
    : mood === "happy" ? <path d="M86 126 Q100 142 114 126 Q100 134 86 126 Z" style={c("mouth")} {...line} />
    : mood === "meh" ? <path d="M90 131 L110 131" fill="none" {...line} />
    : <path d="M88 136 Q100 124 112 136" fill="none" {...line} />;
  const eye = (x: number) => asleep
    ? <path key={x} d={`M${x - 11} 106 Q${x} 114 ${x + 11} 106`} fill="none" {...line} />
    : (
      <g key={x} className="pet-blink" style={{ transformOrigin: `${x}px 105px` }}>
        <ellipse cx={x} cy="105" rx="13" ry="15" style={c("eye")} {...line} />
        <circle cx={x + 2} cy="108" r="7.5" style={c("pupil")} />
        <circle cx={x + 5} cy="104" r="2.6" style={c("eye")} />
      </g>
    );
  return (
    <svg viewBox="0 0 200 200" className={className} onClick={onClick} role="img" aria-label={`Your ${species ?? "pet"} looks ${asleep ? "asleep" : mood}`}>
      <ellipse cx="100" cy="192" rx="56" ry="7" style={c("shadow")} />
      {layer("back")}
      {skin ?? (
        <g>
        <ellipse cx="64" cy="58" rx="14" ry="22" transform="rotate(-24 64 58)" style={c("fur")} {...line} />
        <ellipse cx="136" cy="58" rx="14" ry="22" transform="rotate(24 136 58)" style={c("fur")} {...line} />
        <ellipse cx="64" cy="60" rx="6" ry="12" transform="rotate(-24 64 60)" style={c("blush")} />
        <ellipse cx="136" cy="60" rx="6" ry="12" transform="rotate(24 136 60)" style={c("blush")} />
        <ellipse cx="75" cy="182" rx="17" ry="9" style={c("fur-dark")} {...line} />
        <ellipse cx="125" cy="182" rx="17" ry="9" style={c("fur-dark")} {...line} />
        <ellipse cx="100" cy="118" rx="72" ry="66" style={c("fur")} {...line} />
        <ellipse cx="100" cy="146" rx="42" ry="32" style={c("belly")} />
        <ellipse cx="76" cy="74" rx="16" ry="8" transform="rotate(-20 76 74)" style={{ ...c("eye"), opacity: 0.45 }} />
        </g>
      )}
      {layer("pattern")}
      {layer("body")}
      {layer("feet")}
      {[78, 122].map(eye)}
      <ellipse cx="62" cy="128" rx="9" ry="5.5" style={{ ...c("blush"), opacity: 0.8 }} />
      <ellipse cx="138" cy="128" rx="9" ry="5.5" style={{ ...c("blush"), opacity: 0.8 }} />
      {mouth}
      {layer("neck")}
      {layer("ears")}
      {layer("face")}
      {layer("head")}
      {layer("held")}
    </svg>
  );
}

/** Starter wardrobe (bought with coins). Mod-made items arrive through wardrobe.add and are owned by whoever built them. */
export const STARTER: { id: string; name: string; slot: Slot; price: number; node: ReactNode }[] = [
  { id: "starter-party-hat", name: "Party hat", slot: "head", price: 40, node: (
    <g {...line}><path d="M78 58 L100 8 L122 58 Z" style={c("item-a")} /><path d="M86 40 L114 40" style={{ stroke: "var(--pet-item-b)", strokeWidth: 5 }} /><circle cx="100" cy="8" r="7" style={c("item-b")} /></g>
  ) },
  { id: "starter-round-glasses", name: "Round glasses", slot: "face", price: 35, node: (
    <g {...line} fill="none"><circle cx="78" cy="105" r="17" /><circle cx="122" cy="105" r="17" /><path d="M95 103 Q100 98 105 103" /><path d="M61 102 L34 96" /><path d="M139 102 L166 96" /></g>
  ) },
  { id: "starter-scarf", name: "Cosy scarf", slot: "neck", price: 50, node: (
    <g {...line}><path d="M38 144 Q100 168 162 144 L160 158 Q100 182 40 158 Z" style={c("item-b")} /><path d="M126 158 L134 188 L118 190 L114 162 Z" style={c("item-b")} /></g>
  ) },
  { id: "starter-sneakers", name: "Sneakers", slot: "feet", price: 45, node: (
    <g {...line}><path d="M56 182 Q56 168 76 170 Q94 172 94 184 Q94 192 75 192 Q56 192 56 182 Z" style={c("item-a")} /><path d="M106 184 Q106 172 124 170 Q144 168 144 182 Q144 192 125 192 Q106 192 106 184 Z" style={c("item-a")} /><path d="M58 186 L92 186 M108 186 L142 186" style={{ stroke: "var(--pet-eye)", strokeWidth: 3 }} /></g>
  ) },
];
