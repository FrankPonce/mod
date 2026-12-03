/// <reference types="vite/client" />
// Small shared pieces for the slides: phone frame, sparkle, QR, icons.
import qrcode from "qrcode-generator";
import type { CSSProperties, ReactNode } from "react";

export const shot = (name: string) => `${import.meta.env.BASE_URL}shots/${name}`;

export function Phone({ src, alt, width = 330, style }: { src: string; alt: string; width?: number; style?: CSSProperties }) {
  return (
    <div className="phone" style={{ width, ...style }}>
      <img src={shot(src)} alt={alt} draggable={false} />
    </div>
  );
}

export function Sparkle({ size = 40, className = "", style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={style} aria-hidden>
      <path d="M12 0c.8 6.2 5.8 11.2 12 12-6.2.8-11.2 5.8-12 12-.8-6.2-5.8-11.2-12-12C6.2 11.2 11.2 6.2 12 0z" fill="currentColor" />
    </svg>
  );
}

export function Eyebrow({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <div className="eyebrow">
      {n && <span className="text-cyan">{n} · </span>}
      {children}
    </div>
  );
}

/** QR code drawn as SVG rects (ink on paper so phones scan it from across a room). */
export function QR({ text, size = 300 }: { text: string; size?: number }) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const q = 3; // quiet zone
  const rects: ReactNode[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) rects.push(<rect key={`${r}-${c}`} x={c + q} y={r + q} width={1.02} height={1.02} />);
  return (
    <svg viewBox={`0 0 ${n + 2 * q} ${n + 2 * q}`} width={size} height={size} role="img" aria-label={`QR code: ${text}`} style={{ borderRadius: 22, background: "var(--mod-paper)", display: "block" }}>
      <g fill="var(--mod-ink)">{rects}</g>
    </svg>
  );
}

type IconName = "brain" | "search" | "shield" | "coin" | "check" | "heart" | "bus" | "menu" | "expand" | "sticker";
const PATHS: Record<IconName, ReactNode> = {
  brain: <><path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3z" /><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h0a3 3 0 0 1-3-3" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m9 12 2 2 4-4" /></>,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.3 0-2.4-.5-3-1.5M12 6v2M12 16v2" /></>,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  bus: <><rect x="5" y="3" width="14" height="15" rx="3" /><path d="M5 11h14M8 21v-3M16 21v-3" /><circle cx="8.5" cy="14.5" r=".8" /><circle cx="15.5" cy="14.5" r=".8" /></>,
  menu: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m4 16 5-5 4 4 2-2 5 5" /><circle cx="15" cy="9" r="1.5" /></>,
  expand: <><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></>,
  sticker: <><path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7l8-8V6a3 3 0 0 0-3-3z" /><path d="M13 21v-5a3 3 0 0 1 3-3h5" /></>,
};
export function Icon({ name, size = 40, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
