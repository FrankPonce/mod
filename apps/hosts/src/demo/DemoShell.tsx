import { useEffect, useState } from "react";
import type { ModEvent } from "@mod/contract";
import qrcode from "qrcode-generator";
import { startShellStream } from "../events.ts";

type Phone = { actor: string; name: string; host: "purr" | "palabra" | "pet" };
const INITIAL: Phone[] = [
  { actor: "leo", name: "Leo", host: "purr" },
  { actor: "mia", name: "Mia", host: "purr" },
  { actor: "sam", name: "Sam", host: "palabra" },
];

const NEXT = { purr: "palabra", palabra: "pet", pet: "purr" } as const;
const LABEL = { purr: "Messages", palabra: "Flashcards", pet: "Mochi" } as const;

// QR codes open a phone's app full screen on a real phone (phone mode). Local dev points at the live deploy.
const PUBLIC_ORIGIN = /^(localhost|127\.|\[::1\])/.test(location.hostname) ? "https://modengine-production.up.railway.app" : location.origin;
export const phoneUrl = (host: string, actor: string) => `${PUBLIC_ORIGIN}/${host}?as=${actor}&qr=1`;
function Qr({ url, label }: { url: string; label: string }) {
  const q = qrcode(0, "M");
  q.addData(url);
  q.make();
  return (
    <a href={url} target="_blank" rel="noopener" className="flex flex-col items-center gap-1 rounded-mod bg-surface p-2 text-[11px] text-muted shadow-lg" aria-label={`Open ${label} on your phone`}>
      <span className="block h-36 w-36 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) }} />
      {label}
    </a>
  );
}

type Health = { ok: boolean; epoch: number; ai: boolean; keys: Record<string, boolean> };

export function DemoShell() {
  const [phones, setPhones] = useState(INITIAL);
  const [events, setEvents] = useState<ModEvent[]>([]);
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => startShellStream([...INITIAL.map((p) => p.actor), "console"], (ev) =>
    setEvents((e) => [ev, ...e].slice(0, 50)),
  ), []);
  useEffect(() => {
    fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => setHealth(null));
  }, []);

  const toggleHost = (actor: string) =>
    setPhones((ps) => ps.map((p) => (p.actor === actor ? { ...p, host: NEXT[p.host] } : p)));

  // Phones scale to fit the window (projectors, laptops), keeping their real 352×760 layout inside.
  const [zoom, setZoom] = useState(1);
  const [qrFor, setQrFor] = useState<string | null>(null);
  useEffect(() => {
    const fit = () => setZoom(Math.max(0.55, Math.min(1, (innerHeight - 90) / 780, (innerWidth - (innerWidth >= 1100 ? 480 : 60)) / (phones.length * 400))));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [phones.length]);

  return (
    <div className="flex h-full gap-6 overflow-auto bg-surface2 p-6">
      <div className="flex flex-1 items-start justify-center gap-6">
        {phones.map((p) => (
          <div key={p.actor} className="relative flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">{p.name}</span>
              <button onClick={() => toggleHost(p.actor)} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-muted">
                {LABEL[p.host]} ⇄
              </button>
              <button onClick={() => setQrFor((a) => (a === p.actor ? null : p.actor))} aria-expanded={qrFor === p.actor} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-muted">📱 QR</button>
            </div>
            {qrFor === p.actor && <div className="mod-pop absolute z-10 mt-8"><Qr url={phoneUrl(p.host, p.actor)} label={`${p.name} · ${LABEL[p.host]}`} /></div>}
            <div className="overflow-hidden rounded-[44px] border-[10px] border-ink bg-ink shadow-xl" style={{ zoom }}>
              {/* same-origin phone iframe; mic delegated for speaking practice (§37 R5) */}
              <iframe
                title={`${p.name} · ${p.host}`}
                src={`/${p.host}?as=${p.actor}&shell=1`}
                allow="microphone; geolocation; autoplay; on-device-speech-recognition"
                className="block h-[760px] w-[352px] bg-bg"
              />
            </div>
          </div>
        ))}
      </div>

      <aside className="hidden w-[380px] shrink-0 flex-col min-[1100px]:flex rounded-mod border border-line bg-surface">
        <div className="border-b border-line px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">MOD Console <a href="/market" target="_blank" rel="noopener" className="text-[11px] font-normal text-accent underline-offset-2 hover:underline">Marketplace ↗</a></div>
            <button type="button" className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted hover:text-ink"
              onClick={async () => {
                if (!confirm("Reset the whole marketplace? Everyone's mods are removed and credits go back to the start.")) return;
                let token = localStorage.getItem("mod.adminToken");
                if (!token) { token = prompt("Admin token (from .env.local)") ?? ""; if (!token) return; }
                const r = await fetch("/api/admin/reset", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-token": token }, body: "{}" });
                if (r.status === 403) { localStorage.removeItem("mod.adminToken"); alert("Wrong admin token"); return; }
                localStorage.setItem("mod.adminToken", token);
                location.reload();
              }}>
              Reset marketplace
            </button>
          </div>
          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-muted">
            <span>epoch {health?.epoch ?? "?"}</span>
            <span>· AI {health?.ai === false ? "OFF" : "on"}</span>
            {health && Object.entries(health.keys).map(([k, v]) => (
              <span key={k} className={v ? "text-success" : "text-danger"}>· {k} {v ? "✓" : "missing"}</span>
            ))}
            {!health && <span className="text-danger">· engine not reachable</span>}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[11px] leading-relaxed text-muted">
          {events.length === 0 ? "Waiting for events…" : events.map((e, i) => <div key={i}>{e.type} {JSON.stringify(e).slice(0, 80)}</div>)}
        </div>
      </aside>
    </div>
  );
}
