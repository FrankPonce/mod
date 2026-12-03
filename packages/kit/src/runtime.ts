// MOD module runtime (SPEC §15 fallback runtime): generated modules are HTML fragments that run in a
// sandboxed, opaque-origin iframe with a no-network CSP. They talk to the host only through `window.mod`
// (postMessage RPC). The host decides what each call may do (scopes, capabilities). App-agnostic.

export const BRIDGE_VERSION = "mod.bridge.v1";

/** Methods a module may call. The host checks each against the module's manifest. */
export const BRIDGE_METHODS = ["data.get", "net.get", "geo.get", "assets.list", "host.act", "speech.say", "speech.listen", "state.get", "state.set", "ui.toast", "ui.resize"] as const;
export type BridgeMethod = (typeof BRIDGE_METHODS)[number];

/** CSP for module documents: inline code only, no network of any kind. */
export const MODULE_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'";

/** Kit styles: every colour comes from token variables the host pushes in. */
export const KIT_CSS = `
:root{color-scheme:light dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
html,body{margin:0;padding:0;background:var(--mod-bg);color:var(--mod-text);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
body{padding:16px}
.stack{display:flex;flex-direction:column;gap:12px}.row{display:flex;align-items:center;gap:8px}.center{display:grid;place-items:center;text-align:center}
.card{background:var(--mod-surface);border:1px solid var(--mod-border);border-radius:18px;padding:16px}
.muted{color:var(--mod-text-muted)}.small{font-size:12px}.big{font-size:30px;font-weight:650;letter-spacing:-.01em}.title{font-size:18px;font-weight:650}
.btn{appearance:none;border:1px solid var(--mod-border);background:var(--mod-surface2);color:var(--mod-text);border-radius:999px;padding:10px 16px;font:inherit;font-weight:550;cursor:pointer;transition:transform .12s}
.btn:active{transform:scale(.97)}.btn:disabled{opacity:.5;cursor:default}
.btn-primary{background:var(--mod-accent);color:var(--mod-accent-text);border-color:transparent}
.btn-round{width:64px;height:64px;padding:0;display:grid;place-items:center;font-size:24px}
.chip{display:inline-block;border-radius:999px;padding:4px 10px;font-size:12px;background:var(--mod-surface2);color:var(--mod-text-muted)}
.good{color:var(--mod-success)}.bad{color:var(--mod-danger)}
.bar{height:8px;border-radius:999px;background:var(--mod-surface2);overflow:hidden}.bar>i{display:block;height:100%;background:var(--mod-accent);transition:width .3s}
input,textarea{font:inherit;color:var(--mod-text);background:var(--mod-bg);border:1px solid var(--mod-border);border-radius:12px;padding:10px 12px;width:100%}
.grid{display:grid;gap:10px}.tile{appearance:none;border:0;background:transparent;padding:4px;border-radius:14px;cursor:pointer;transition:transform .12s}.tile:hover{background:var(--mod-surface2)}.tile:active{transform:scale(.9)}.tile img{width:100%;display:block}
.pulse{animation:modpulse 1.2s ease-in-out infinite}@keyframes modpulse{50%{transform:scale(1.08);opacity:.8}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

/** Bridge client injected before module code. Plain ES2020, no dependencies. */
export const KIT_JS = `
(()=>{let n=0;const wait=new Map();
const call=(method,params)=>new Promise((res,rej)=>{const id=++n;wait.set(id,{res,rej});parent.postMessage({mod:1,id,method,params},"*")});
addEventListener("message",(e)=>{if(e.source!==parent)return;const m=e.data;if(!m||m.mod!==1)return;
 if(m.event==="tokens"){for(const[k,v]of Object.entries(m.vars))document.documentElement.style.setProperty(k,v);document.documentElement.dataset.theme=m.theme;return}
 if(m.event==="ctx"){mod.ctx=m.ctx;return}
 const w=wait.get(m.id);if(!w)return;wait.delete(m.id);m.error?w.rej(new Error(m.error)):w.res(m.result)});
const norm=(s)=>String(s).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\\s+/g," ").trim();
const lev=(a,b)=>{const d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
window.mod={ctx:{},
 data:{get:(contract)=>call("data.get",{contract})},
 assets:{list:()=>call("assets.list",{})},
 net:{get:(url,opts={})=>call("net.get",{url,...opts})},
 host:{act:(action,args={})=>call("host.act",{action,args})},
 geo:{get:()=>call("geo.get",{})},
 speech:{say:(text,opts={})=>call("speech.say",{text,...opts}),listen:(opts={})=>call("speech.listen",opts)},
 state:{get:(key)=>call("state.get",{key}),set:(key,value)=>call("state.set",{key,value})},
 ui:{toast:(text)=>call("ui.toast",{text}),resize:(height)=>call("ui.resize",{height})},
 text:{normalize:norm,similarity:(a,b)=>{a=norm(a);b=norm(b);if(!a&&!b)return 1;return 1-lev(a,b)/Math.max(a.length,b.length)}}};
addEventListener("error",(e)=>parent.postMessage({mod:1,crash:String(e.message).slice(0,200)},"*"));
})();
`;

/** Full document for an iframe srcdoc. Module code is placed after the kit; the CSP meta comes first. */
export function moduleDocument(fragment: string, imageOrigin?: string): string {
  // The host's own origin may serve images (asset packs); scripts still have no network (connect-src 'none').
  const csp = imageOrigin && /^https?:\/\/[a-z0-9.:-]+$/i.test(imageOrigin) ? MODULE_CSP.replace("img-src data: blob: https:", `img-src data: blob: https: ${imageOrigin}`) : MODULE_CSP;
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${KIT_CSS}</style><script>${KIT_JS}</script></head><body>${fragment}</body></html>`;
}

/** Static verification of a generated fragment (engine side). Returns problems; empty = pass. */
export function staticCheck(fragment: string): string[] {
  const p: string[] = [];
  if (fragment.length > 40_000) p.push(`too large (${fragment.length} chars, max 40000)`);
  const banned: [RegExp, string][] = [
    [/\bfetch\s*\(/, "fetch() (no network)"], [/XMLHttpRequest|WebSocket|EventSource|navigator\.sendBeacon/, "network API"],
    [/<script[^>]*\bsrc\s*=/i, "external script"], [/<link[^>]*\bhref\s*=\s*["']?https?:/i, "external stylesheet"],
    [/@import/i, "@import"], [/\beval\s*\(|new\s+Function\s*\(/, "eval/new Function"], [/\bimport\s*\(/, "dynamic import"],
    [/\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/, "browser storage (use mod.state)"],
    [/window\.(top|parent)\.(location|document)|parent\.document/, "parent access"],
    [/<(script|link|iframe|embed|object)[^>]*(src|href)\s*=\s*["']https?:/i, "remote script/frame"], [/<(html|head|body)[\s>]/i, "full document tags (fragment only)"],
    [/webkitSpeechRecognition|SpeechRecognition\b|speechSynthesis|getUserMedia/, "direct device API (use mod.speech)"],
  ];
  for (const [re, label] of banned) if (re.test(fragment)) p.push(`uses ${label}`);
  if (!/<script>[\s\S]*<\/script>/i.test(fragment) && !/<script\b/i.test(fragment)) p.push("no <script> block");
  return p;
}

/** Inline script bodies, for a parse-only syntax check. */
export const scriptsOf = (fragment: string) => [...fragment.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1] ?? "");
