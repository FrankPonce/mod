// Dry run of module codegen (no CREEM, no publish): writes data/try/<name>.html to open in a browser.
// Usage: npx tsx scripts/try-codegen.ts "add a speaking practice section" palabra
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import "../apps/engine/src/env.ts";
import { ask } from "../apps/engine/src/pipeline.ts";
import { getHost } from "../apps/engine/src/hosts.ts";
import { manufactureFragment } from "../apps/engine/src/manufacture.ts";
import { moduleDocument } from "../packages/kit/src/runtime.ts";
import { getPack, embedPack } from "../apps/engine/src/assets.ts";

const [text = "add a speaking practice section", host = "palabra", thread] = process.argv.slice(2);
const r = await ask("leo", host, text, thread ?? null);
const d = r.decision;
console.log(d.decision, d.kind, d.capabilityKey, d.scope.capabilities);
const packId = d.knowns.find((k) => k.name === "assetPack")?.value;
const assets = packId ? embedPack(getPack(packId)!).assets : [];
console.log("pack", packId ?? "none", d.audience, "seats", d.scope.seats, "quote", r.quote.inventCredits);
const t0 = Date.now();
const out = await manufactureFragment(d, getHost(host), host, d.scope.capabilities, "", undefined, assets.map(({ id, label }) => ({ id, label })), (s, l) => console.log(`[${s}] ${l}`));
console.log(`${Date.now() - t0} ms · ${out.provider} · problems: ${out.problems.join("; ") || "none"}`);
mkdirSync(resolve("data/try"), { recursive: true });
const f = resolve("data/try", `${d.capabilityKey}.html`);
// Dry-run preview: stub the bridge so the page renders standalone.
const stub = `<script>{const A=${JSON.stringify(assets)};window.mod.assets.list=async()=>A;window.mod.host.act=async(a,x)=>console.log("act",a,x);window.mod.data.get=async()=>[];window.mod.state.get=async()=>null;window.mod.state.set=async()=>{};}</script>`;
writeFileSync(f, moduleDocument(stub + out.fragment));
writeFileSync(f.replace(/\.html$/, ".fragment.html"), out.fragment);
console.log(f);
