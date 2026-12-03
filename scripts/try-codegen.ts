// Dry run of module codegen (no CREEM, no publish): writes data/try/<name>.html to open in a browser.
// Usage: npx tsx scripts/try-codegen.ts "add a speaking practice section" palabra
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import "../apps/engine/src/env.ts";
import { ask } from "../apps/engine/src/pipeline.ts";
import { getHost } from "../apps/engine/src/hosts.ts";
import { manufactureFragment } from "../apps/engine/src/manufacture.ts";
import { moduleDocument } from "../packages/kit/src/runtime.ts";

const [text = "add a speaking practice section", host = "palabra"] = process.argv.slice(2);
const r = await ask("leo", host, text);
const d = r.decision;
console.log(d.decision, d.kind, d.capabilityKey, d.scope.capabilities);
const t0 = Date.now();
const out = await manufactureFragment(d, getHost(host), host, d.scope.capabilities, "", undefined, (s, l) => console.log(`[${s}] ${l}`));
console.log(`${Date.now() - t0} ms · ${out.provider} · problems: ${out.problems.join("; ") || "none"}`);
mkdirSync(resolve("data/try"), { recursive: true });
const f = resolve("data/try", `${d.capabilityKey}.html`);
writeFileSync(f, moduleDocument(out.fragment));
writeFileSync(f.replace(/\.html$/, ".fragment.html"), out.fragment);
console.log(f);
