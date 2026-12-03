// Generates the original "Gatos" sticker pack (SVG, CC0, authored for MOD). Run: node scripts/make-cat-pack.mjs
// Output: apps/engine/assets/packs/gatos-v1/{*.svg, pack.json}
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../apps/engine/assets/packs/gatos-v1");
mkdirSync(out, { recursive: true });

const INK = "#3b2a24";
const FURS = { tabby: ["#f4a55a", "#e08a3c"], grey: ["#b9bfc9", "#8f97a3"], cream: ["#f6e3c4", "#e2c7a0"], black: ["#4a4250", "#2f2934"] };

const eyes = {
  open: `<circle cx="80" cy="108" r="9" fill="${INK}"/><circle cx="120" cy="108" r="9" fill="${INK}"/><circle cx="83" cy="105" r="3" fill="#fff"/><circle cx="123" cy="105" r="3" fill="#fff"/>`,
  happy: `<path d="M70 110 q10 -12 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M110 110 q10 -12 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  closed: `<path d="M70 108 q10 8 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M110 108 q10 8 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  hearts: `<path d="M80 116 l-10 -10 a6 6 0 0 1 10 -7 a6 6 0 0 1 10 7z" fill="#e8436b"/><path d="M120 116 l-10 -10 a6 6 0 0 1 10 -7 a6 6 0 0 1 10 7z" fill="#e8436b"/>`,
  wide: `<circle cx="80" cy="106" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="120" cy="106" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="80" cy="108" r="5" fill="${INK}"/><circle cx="120" cy="108" r="5" fill="${INK}"/>`,
};
const mouths = {
  smile: `<path d="M92 130 q8 8 16 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  open: `<path d="M88 128 q12 20 24 0 z" fill="#c2414e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  o: `<ellipse cx="100" cy="134" rx="6" ry="8" fill="#c2414e" stroke="${INK}" stroke-width="4"/>`,
  tongue: `<path d="M92 129 q8 7 16 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M96 132 q4 14 9 0" fill="#ef7f8e" stroke="${INK}" stroke-width="3"/>`,
  flat: `<path d="M93 132 h14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
};

function cat({ fur, eye, mouth, blush = false, extra = "", label = "", tilt = 0 }) {
  const [f, f2] = FURS[fur];
  const face = `
  <g transform="rotate(${tilt} 100 110)">
    <path d="M52 78 L60 30 L92 62 Z" fill="${f}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M148 78 L140 30 L108 62 Z" fill="${f}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M62 66 L64 44 L80 60 Z" fill="#f3a7b3"/><path d="M138 66 L136 44 L120 60 Z" fill="#f3a7b3"/>
    <ellipse cx="100" cy="112" rx="62" ry="54" fill="${f}" stroke="${INK}" stroke-width="5"/>
    <path d="M100 60 v14 M86 62 l3 12 M114 62 l-3 12" stroke="${f2}" stroke-width="5" stroke-linecap="round"/>
    ${blush ? `<ellipse cx="66" cy="126" rx="10" ry="6" fill="#f08a9b" opacity=".7"/><ellipse cx="134" cy="126" rx="10" ry="6" fill="#f08a9b" opacity=".7"/>` : ""}
    ${eyes[eye]}
    <path d="M95 120 h10 l-5 6 z" fill="#e0707f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    ${mouths[mouth]}
    <path d="M46 118 h-22 M46 128 l-20 6 M154 118 h22 M154 128 l20 6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </g>`;
  const fs = label.length > 10 ? 15 : 19;
  const w = Math.min(192, Math.round(label.length * fs * 0.66) + 26);
  const text = label
    ? `<g><rect x="${100 - w / 2}" y="170" width="${w}" height="30" rx="15" fill="#fff" stroke="${INK}" stroke-width="4"/>
       <text x="100" y="${fs > 15 ? 192 : 190}" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="${fs}" font-weight="800" fill="${INK}">${label}</text></g>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" width="200" height="210">
  <ellipse cx="100" cy="112" rx="80" ry="72" fill="#fff" opacity=".95"/>${face}${extra}${text}</svg>`;
}

const STICKERS = [
  { id: "hola", label: "¡Hola!", tags: ["hello", "wave", "greeting"], svg: cat({ fur: "tabby", eye: "open", mouth: "smile", label: "¡Hola!",
    extra: `<g transform="rotate(-20 168 70)"><ellipse cx="168" cy="72" rx="16" ry="20" fill="${FURS.tabby[0]}" stroke="${INK}" stroke-width="5"/><path d="M160 58 v8 M168 55 v9 M176 58 v8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>` }) },
  { id: "te-quiero", label: "Te quiero", tags: ["love", "heart", "kiss"], svg: cat({ fur: "cream", eye: "hearts", mouth: "smile", blush: true, label: "Te quiero",
    extra: `<path d="M166 52 l-12 -12 a7 7 0 0 1 12 -9 a7 7 0 0 1 12 9z" fill="#e8436b" stroke="${INK}" stroke-width="3"/><path d="M36 60 l-8 -8 a5 5 0 0 1 8 -6 a5 5 0 0 1 8 6z" fill="#e8436b" stroke="${INK}" stroke-width="3"/>` }) },
  { id: "jaja", label: "¡Jajaja!", tags: ["laugh", "lol", "funny"], svg: cat({ fur: "grey", eye: "happy", mouth: "open", tilt: -8, label: "¡Jajaja!",
    extra: `<path d="M58 120 q-6 10 0 14 q6 -4 0 -14z" fill="#7cc4f0" stroke="${INK}" stroke-width="2.5"/><path d="M142 120 q-6 10 0 14 q6 -4 0 -14z" fill="#7cc4f0" stroke="${INK}" stroke-width="2.5"/>` }) },
  { id: "buenas-noches", label: "Buenas noches", tags: ["sleep", "night", "tired"], svg: cat({ fur: "black", eye: "closed", mouth: "flat", label: "Buenas noches",
    extra: `<text x="150" y="58" font-family="system-ui,Arial" font-size="22" font-weight="800" fill="${INK}">z</text><text x="166" y="40" font-family="system-ui,Arial" font-size="16" font-weight="800" fill="${INK}">z</text><path d="M30 40 a14 14 0 1 0 14 20 a11 11 0 1 1 -14 -20z" fill="#ffd45e" stroke="${INK}" stroke-width="3"/>` }) },
  { id: "nam", label: "¡Ñam!", tags: ["food", "hungry", "dinner", "yum"], svg: cat({ fur: "tabby", eye: "happy", mouth: "tongue", blush: true, label: "¡Ñam!",
    extra: `<g transform="rotate(25 165 70)"><rect x="161" y="48" width="8" height="44" rx="4" fill="#cfd5dd" stroke="${INK}" stroke-width="3"/><path d="M157 34 v18 M165 34 v18 M173 34 v18 M157 50 h16" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>` }) },
  { id: "que", label: "¿¡Qué!?", tags: ["shock", "surprise", "what", "omg"], svg: cat({ fur: "cream", eye: "wide", mouth: "o", label: "¿¡Qué!?",
    extra: `<path d="M30 70 l10 6 M26 88 l12 0 M170 70 l-10 6 M174 88 l-12 0" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` }) },
  { id: "fiesta", label: "¡Fiesta!", tags: ["party", "celebrate", "yay", "birthday"], svg: cat({ fur: "grey", eye: "happy", mouth: "open", label: "¡Fiesta!",
    extra: `<path d="M84 50 L100 6 L116 50 Z" fill="#7c5cff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="6" r="6" fill="#ffd45e" stroke="${INK}" stroke-width="3"/><rect x="30" y="40" width="8" height="8" fill="#ffd45e" transform="rotate(20 34 44)"/><rect x="160" y="30" width="8" height="8" fill="#3cc6a0" transform="rotate(-15 164 34)"/><circle cx="170" cy="70" r="4" fill="#e8436b"/><circle cx="26" cy="80" r="4" fill="#7c5cff"/>` }) },
  { id: "gracias", label: "¡Gracias!", tags: ["thanks", "thank you", "grateful"], svg: cat({ fur: "black", eye: "happy", mouth: "smile", blush: true, label: "¡Gracias!",
    extra: `<path d="M160 52 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" fill="#ffd45e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` }) },
];

for (const s of STICKERS) writeFileSync(resolve(out, `${s.id}.svg`), s.svg);
writeFileSync(resolve(out, "pack.json"), JSON.stringify({
  id: "gatos-v1", title: "Gatos", description: "Eight original cat stickers with Spanish captions.",
  tags: ["cat", "cats", "kitten", "gato", "stickers", "cute", "spanish"],
  license: { id: "CC0-1.0", author: "The MOD team", source: "authored for MOD (scripts/make-cat-pack.mjs)" },
  stickers: STICKERS.map(({ id, label, tags }) => ({ id, label, tags, file: `${id}.svg` })),
}, null, 2));
console.log(`wrote ${STICKERS.length} stickers to ${out}`);
