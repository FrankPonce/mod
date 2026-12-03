// Runs a generated module in a sandboxed, opaque-origin iframe and answers its `window.mod` calls.
// The host is the gatekeeper: capabilities and data scope come from the module's manifest, never from the module.
import { useEffect, useMemo, useRef, useState } from "react";
import { icons, Sparkles, type LucideProps } from "lucide-react";
import type { ModManifest } from "@mod/contract";
import { moduleDocument, type BridgeMethod } from "@mod/kit/runtime";
import { ROLE_VARS } from "@mod/sdk/theme";

/** Host data provider: answers mod.data.get for a contract, filtered by the install's collection scope. */
export type DataProvider = (contract: string, scope: Record<string, string[]>) => unknown;
/** Host action handler: performs an action the app declared in its card, on behalf of a mod. */
export type ActionHandler = (action: string, args: Record<string, unknown>, from: { digest: string; manifest: ModManifest }) => Promise<unknown> | unknown;

type Msg = { mod: 1; id?: number; method?: BridgeMethod; params?: Record<string, unknown>; crash?: string };

export function ModIcon({ name, ...p }: { name: string } & LucideProps) {
  const key = name.replace(/(^|[-_ ])(\w)/g, (_, __, c: string) => c.toUpperCase()) as keyof typeof icons;
  const I = icons[key] ?? Sparkles;
  return <I {...p} />;
}

const readTokens = () => {
  const cs = getComputedStyle(document.documentElement);
  return Object.fromEntries((Object.values(ROLE_VARS) as string[]).map((v) => [v, cs.getPropertyValue(v).trim()]));
};

function listen(lang: string): Promise<{ transcript: string; confidence: number; alternatives: string[] }> {
  type SR = { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return Promise.reject(new Error("Speech recognition isn't available in this browser"));
  return new Promise((resolve, reject) => {
    const r = new Ctor();
    let done = false;
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = (e) => {
      done = true;
      const alts = Array.from(e.results[0] ?? []);
      resolve({ transcript: alts[0]?.transcript ?? "", confidence: alts[0]?.confidence ?? 0, alternatives: alts.map((a) => a.transcript) });
    };
    r.onerror = (e) => { if (!done) { done = true; reject(new Error(e.error)); } };
    r.onend = () => { if (!done) { done = true; reject(new Error("no-speech")); } };
    r.start();
    setTimeout(() => { try { r.stop(); } catch { /* already stopped */ } }, 8000);
  });
}

function say(text: string, lang: string) {
  return new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}

export function ModFrame({ manifest, digest, actor, locale, data, act, theme, onToast, fill }: {
  manifest: ModManifest; digest: string; actor: string; locale: string; data: DataProvider; act?: ActionHandler; theme: string;
  onToast: (t: string) => void; fill?: boolean;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [crash, setCrash] = useState<string | null>(null);
  const cfg = manifest.config as { html: string; dataScope?: Record<string, string[]>; assets?: { id: string; label: string; url: string }[] };
  const srcDoc = useMemo(() => moduleDocument(cfg.html, location.origin), [cfg.html]);
  const caps = useMemo(() => new Set(manifest.requires.capabilities.map((c) => c.id)), [manifest]);
  const lang = manifest.requires.capabilities.find((c) => c.lang)?.lang ?? locale;
  const stateKey = (k: string) => `mod.state.${actor}.${digest.slice(0, 16)}.${k}`;

  const post = (m: unknown) => ref.current?.contentWindow?.postMessage(m, "*");
  const pushTokens = () => post({ mod: 1, event: "tokens", vars: readTokens(), theme });

  useEffect(() => {
    const onMsg = async (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return; // only our iframe
      const m = e.data as Msg;
      if (!m || m.mod !== 1) return;
      if (m.crash) { setCrash(m.crash); return; }
      if (!m.id || !m.method) return;
      const p = m.params ?? {};
      try {
        let result: unknown = null;
        switch (m.method) {
          case "data.get":
            if (!manifest.requires.dataScopes.includes(String(p.contract)) && !(String(p.contract) in (cfg.dataScope ?? {}))) throw new Error(`no access to ${String(p.contract)}`);
            result = data(String(p.contract), cfg.dataScope ?? {});
            break;
          case "net.get": {
            const host = (() => { try { return new URL(String(p.url)).hostname; } catch { return ""; } })();
            const allowed = manifest.requires.net ?? [];
            if (!allowed.some((a) => host === a || host.endsWith(`.${a}`))) throw new Error(`${host || "that URL"} is not an allowed source for this mod`);
            const r = await fetch("/api/net", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ digest, url: p.url }) });
            const body = (await r.json()) as { error?: string };
            if (body.error) throw new Error(body.error);
            result = body;
            break;
          }
          case "assets.list":
            // Same-origin asset paths become absolute so the sandboxed document can load them.
            result = (cfg.assets ?? []).map(({ id, label, url }) => ({ id, label, url: url.startsWith("/") ? `${location.origin}${url}` : url }));
            break;
          case "host.act":
            if (!act || !(manifest.requires.actions ?? []).includes(String(p.action))) throw new Error(`action ${String(p.action)} not granted`);
            result = await act(String(p.action), (p.args ?? {}) as Record<string, unknown>, { digest, manifest });
            break;
          case "geo.get":
            if (!caps.has("geo.location")) throw new Error("geo.location not granted");
            result = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(
              (p) => resolve({ lat: Math.round(p.coords.latitude * 1e5) / 1e5, lon: Math.round(p.coords.longitude * 1e5) / 1e5, accuracy: Math.round(p.coords.accuracy) }),
              (e) => reject(new Error(e.message || "location unavailable")), { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }));
            break;
          case "speech.say":
            if (!caps.has("speech.speak")) throw new Error("speech.speak not granted");
            await say(String(p.text ?? ""), String(p.lang ?? lang));
            break;
          case "speech.listen":
            if (!caps.has("speech.recognize")) throw new Error("speech.recognize not granted");
            result = await listen(String(p.lang ?? lang));
            break;
          case "state.get": { const v = localStorage.getItem(stateKey(String(p.key))); result = v ? JSON.parse(v) : null; break; }
          case "state.set": localStorage.setItem(stateKey(String(p.key)), JSON.stringify(p.value ?? null).slice(0, 20_000)); break;
          case "ui.toast": onToast(String(p.text ?? "").slice(0, 120)); break;
          case "ui.resize": setHeight(Math.max(80, Math.min(900, Number(p.height) || 0))); break;
          default: throw new Error("unknown method");
        }
        post({ mod: 1, id: m.id, result });
      } catch (err) {
        post({ mod: 1, id: m.id, error: (err as Error).message });
      }
    };
    addEventListener("message", onMsg);
    return () => removeEventListener("message", onMsg);
  }); // re-bind each render so handlers see current props

  // Theme changes: the host palette effect runs after ours, so read tokens on the next frame.
  useEffect(() => { const id = requestAnimationFrame(pushTokens); return () => cancelAnimationFrame(id); }, [theme]); // eslint-disable-line react-hooks/exhaustive-deps

  if (crash) return <div role="alert" className="m-4 rounded-mod border border-line bg-surface p-4 text-sm text-muted">This mod stopped: {crash}</div>;
  return (
    <iframe
      ref={ref}
      title={manifest.title}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      allow="autoplay"
      onLoad={() => { pushTokens(); post({ mod: 1, event: "ctx", ctx: { actor, locale } }); }}
      className={fill ? "block h-full w-full flex-1 border-0 bg-bg" : "block w-full border-0 bg-bg"}
      style={fill ? undefined : { height: height ?? (manifest.contributions.find((c) => c.template === "frame") as { heightHint?: number } | undefined)?.heightHint ?? 320 }}
    />
  );
}

