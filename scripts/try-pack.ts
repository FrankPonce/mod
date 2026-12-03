// Dry run of artwork on demand: npx tsx scripts/try-pack.ts "<subject>" [locale]
// Finds openly licensed art with Keenable or draws a pack; saves it to data/packs (no charge, no module).
import "../apps/engine/src/env.ts";
import { makePack } from "../apps/engine/src/artwork.ts";

const [subject = "dogs", locale = "en"] = process.argv.slice(2);
const t0 = Date.now();
const r = await makePack(subject, locale, `stickers of ${subject}`, `try-${Date.now()}`, (l) => console.log(`  ${((Date.now() - t0) / 1000).toFixed(1)}s ${l}`));
console.log(`${r.source}: ${r.pack.id} · ${r.pack.stickers.length} images · ${r.pack.license.id} · tags ${r.pack.tags.join(", ")}`);
console.log(r.pack.stickers.map((s) => `${s.file} [${s.label}]`).join("\n"));
