// Asset library (SPEC §16): licensed packs matched by tags. Packs are content-addressed and embedded in manifests
// as data URIs, so modules never handle URLs. App-agnostic: any request whose words match a pack's tags can use it.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { digestOf } from "./registry.ts";

export type Pack = {
  id: string; title: string; description: string; tags: string[];
  license: { id: string; author: string; source: string };
  stickers: { id: string; label: string; tags: string[]; file: string }[];
};

const dir = resolve(dirname(fileURLToPath(import.meta.url)), "../assets/packs");
const packs: Pack[] = existsSync(dir)
  ? readdirSync(dir).filter((d) => existsSync(resolve(dir, d, "pack.json"))).map((d) => JSON.parse(readFileSync(resolve(dir, d, "pack.json"), "utf8")) as Pack)
  : [];

const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 2);

/** Best pack for a request (needs a tag hit on a distinctive word). */
export function matchPack(text: string): Pack | null {
  const ws = new Set(words(text).flatMap((w) => [w, w.replace(/s$/, "")]));
  let best: { p: Pack; score: number } | null = null;
  for (const p of packs) {
    const score = p.tags.filter((t) => ws.has(t) && !["stickers", "cute"].includes(t)).length;
    if (score > 0 && (!best || score > best.score)) best = { p, score };
  }
  return best?.p ?? null;
}

export const getPack = (id: string) => packs.find((p) => p.id === id) ?? null;
export const assetPath = (pack: string, file: string) => {
  const p = getPack(pack);
  if (!p || !p.stickers.some((s) => s.file === file)) return null;
  return resolve(dir, pack, file);
};

/** Embedded form for manifests: data URIs + a digest over the bytes. */
export function embedPack(p: Pack) {
  const assets = p.stickers.map((s) => {
    const svg = readFileSync(resolve(dir, p.id, s.file), "utf8");
    return { id: s.id, label: s.label, tags: s.tags, url: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, src: `/api/packs/${p.id}/${s.file}` };
  });
  return { packId: p.id, title: p.title, license: p.license, assets, packDigest: digestOf(assets.map((a) => a.url)) };
}

export const LICENSE_PAGES: Record<string, string> = {
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
};
