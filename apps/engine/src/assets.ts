// Asset library (SPEC §16): packs are data, not code. Two sources:
//   seed packs     apps/engine/assets/packs/<id>/   (shipped with the repo)
//   generated packs data/packs/<id>/                (drawn by MOD on demand, persisted on the data volume)
// Packs are matched by tags, content-addressed, and embedded in manifests as data URIs so modules never handle URLs.
import { readdirSync, readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./env.ts";
import { digestOf } from "./registry.ts";

export type Pack = {
  id: string; title: string; description: string; tags: string[];
  license: { id: string; author: string; source: string };
  stickers: { id: string; label: string; tags: string[]; file: string }[];
  origin?: "seed" | "generated";
};

const seedDir = resolve(dirname(fileURLToPath(import.meta.url)), "../assets/packs");
const genDir = resolve(env.dataDir, "packs");
const dirOf = new Map<string, string>();

function load(dir: string, origin: Pack["origin"]): Pack[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((d) => existsSync(resolve(dir, d, "pack.json"))).map((d) => {
    const p = { ...(JSON.parse(readFileSync(resolve(dir, d, "pack.json"), "utf8")) as Pack), origin };
    dirOf.set(p.id, resolve(dir, d));
    return p;
  });
}
const packs: Pack[] = [...load(seedDir, "seed"), ...load(genDir, "generated")];

const STOP = new Set(["stickers", "sticker", "cute", "pack", "emoji", "emojis", "funny", "original"]);
export const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 2);
const stem = (w: string) => w.replace(/(ies)$/, "y").replace(/(es|s)$/, "");

/** Best pack for a request: needs a hit on a distinctive tag (singular/plural tolerant). */
export function matchPack(text: string): Pack | null {
  const ws = new Set(words(text).map(stem));
  let best: { p: Pack; score: number } | null = null;
  for (const p of packs) {
    const score = new Set(p.tags.map((t) => stem(t.toLowerCase())).filter((t) => !STOP.has(t) && ws.has(t))).size;
    if (score > 0 && (!best || score > best.score)) best = { p, score };
  }
  return best?.p ?? null;
}

export const listPacks = () => packs.map(({ id, title, tags, origin, stickers }) => ({ id, title, tags, origin, count: stickers.length }));
export const getPack = (id: string) => packs.find((p) => p.id === id) ?? null;
export const assetPath = (pack: string, file: string) => {
  const p = getPack(pack);
  const dir = dirOf.get(pack);
  if (!p || !dir || !p.stickers.some((s) => s.file === file)) return null;
  return resolve(dir, file);
};

/** Persist a newly generated pack and make it matchable immediately. */
export function savePack(p: Pack, files: Record<string, string | Buffer>) {
  const dir = resolve(genDir, p.id);
  mkdirSync(dir, { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(resolve(dir, name), body);
  writeFileSync(resolve(dir, "pack.json"), JSON.stringify(p, null, 2));
  dirOf.set(p.id, dir);
  packs.push({ ...p, origin: "generated" });
}

/** Embedded form for manifests: data URIs + a digest over the bytes. */
export function embedPack(p: Pack) {
  const dir = dirOf.get(p.id)!;
  const assets = p.stickers.map((s) => {
    const src = `/api/packs/${p.id}/${s.file}`;
    // Small artwork is inlined (content-addressed); photos are served by URL (they're large).
    if (/\.(jpg|jpeg)$/.test(s.file)) return { id: s.id, label: s.label, tags: s.tags, url: src, src };
    const bytes = readFileSync(resolve(dir, s.file));
    return { id: s.id, label: s.label, tags: s.tags, url: `data:${mimeOf(s.file)};base64,${bytes.toString("base64")}`, src };
  });
  return { packId: p.id, title: p.title, license: p.license, assets, packDigest: digestOf(assets.map((a) => a.url)) };
}

export const mimeOf = (file: string) => (file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : file.endsWith(".jpg") ? "image/jpeg" : "image/svg+xml");

export const LICENSE_PAGES: Record<string, string> = {
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
};
