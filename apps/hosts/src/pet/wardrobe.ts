// Mochi's clothing taxonomy: every wearable belongs to one SLOT (where it attaches, what it layers over), and has a
// CATEGORY (what it is). The slot table is the single source for drawing order, the wardrobe filters and the
// placement guide MOD receives, so a new kind of clothing only needs a row here.
export type Slot = "back" | "pattern" | "body" | "feet" | "neck" | "ears" | "face" | "head" | "held";

type SlotSpec = { label: string; icon: string; categories: string[]; anchor: string };

/** Listed in DRAW ORDER (first = furthest back). One item per slot is worn at a time. */
export const SLOT_SPECS: Record<Slot, SlotSpec> = {
  back: { label: "Back", icon: "🪽", categories: ["wings", "cape", "backpack", "tail", "shell", "jetpack", "halo ring behind"],
    anchor: "BEHIND the body: attach at the shoulders/sides (x 20..180, y 70..175); wings spread out to x 0..200, a cape hangs from the neck line to y≈188, a backpack peeks out at both sides x 24..40 and 160..176, a tail comes out at the lower right (x 150..198, y 140..185)." },
  pattern: { label: "Fur", icon: "🐾", categories: ["spots", "stripes", "patches", "freckles", "glitter", "face paint", "tattoo"],
    anchor: "PAINTED ON the fur, under clothes: stay strictly inside the body ellipse (centre 100,118, rx 70, ry 64) and avoid eyes, cheeks and mouth (y 88..140, x 60..140); semi-opaque fills (opacity 0.35-0.7), no outline." },
  body: { label: "Tops", icon: "👕", categories: ["t-shirt", "hoodie", "sweater", "dress", "jacket", "overalls", "vest", "armor", "costume", "swimsuit", "apron", "tutu"],
    anchor: "ON the lower body: from the neck line y≈146 down to y≈184, x 34..166, the outer edge must follow the body ellipse (x = 100 ± 72·sqrt(1-((y-118)/66)²)) so nothing sticks out; dresses/tutus may flare out to x 26..174 at y 170..186. Keep the belly area's centre for logos/details." },
  feet: { label: "Shoes", icon: "👟", categories: ["sneakers", "boots", "sandals", "socks", "slippers", "skates", "flippers"],
    anchor: "Two shoes over the feet ellipses centred (75,182) and (125,182), rx 17 ry 9 → draw each about x 56..94 / 106..144, y 168..194." },
  neck: { label: "Neck", icon: "🧣", categories: ["scarf", "bow tie", "tie", "collar", "necklace", "bandana", "medal", "lei", "bib"],
    anchor: "ON the neck line: a band that follows the body curve from (40,146) through (100,158) to (160,146), 8-16 px thick; pendants/ties/medals hang from (100,158) down to y≤185." },
  ears: { label: "Ears", icon: "🎧", categories: ["earrings", "ear muffs", "ear bows", "ear piercings", "flowers on ears"],
    anchor: "ON the ears: ear nubs centred (64,58) tilted -24° and (136,58) tilted +24°, each ~28 wide x 44 tall; earrings hang from the ear bases (60,74) and (140,74); muffs cover both nubs joined by a band over y≈46." },
  face: { label: "Face", icon: "🕶️", categories: ["glasses", "sunglasses", "goggles", "monocle", "eyepatch", "mask", "mustache", "beard", "nose", "blush stickers"],
    anchor: "ON the face: eyes centred (78,105) and (122,105), each 26 wide x 30 tall; lenses ~r 17 around them, bridge at (100,102), temples to the body edge at (32,96)/(168,96); mustaches/beards sit just above/below the mouth at y≈122..150; never cover both eyes with opaque fills except masks/goggles." },
  head: { label: "Hats", icon: "🎩", categories: ["hat", "cap", "beanie", "crown", "tiara", "headband", "hair bow", "helmet", "hood", "horns", "antlers", "flower crown", "headphones", "hair"],
    anchor: "ON the head top: the head curve peaks at (100,52); a hat brim sits on y≈50..62 between x 52..148 (wider brims to x 30..170) with the crown rising up to y≥2; beanies/hoods hug the head from y≈38 down to y≈80 and may cover the ears; side accessories (bows, flowers) sit near (136,60) or (64,60); headphones arc over y≈40 with cups on the sides at (30,105)/(170,105)." },
  held: { label: "Held", icon: "🎈", categories: ["balloon", "wand", "sword", "umbrella", "flag", "toy", "ice cream", "flower", "phone", "lantern"],
    anchor: "HELD at the pet's right side (viewer's right): the paw/grip point is (166,140); the object extends up/out within x 140..198, y 0..190 (balloons float up on a string to y≈10); small overlap with the body edge is fine." },
};
export const SLOTS = Object.keys(SLOT_SPECS) as Slot[];
export const slotOf = (s: unknown): Slot | null => (SLOTS as string[]).includes(String(s)) ? (s as Slot) : null;

/** Redrawing the pet itself (species / body). The app keeps drawing the face (eyes, cheeks, mouth) on top at fixed
 *  anchors, so expressions, blinking, sleep and every wardrobe item keep working on any body. */
export const SKIN_GUIDE = [
  "Draw the pet's BODY as the requested creature, in the SVG frame viewBox 0 0 200 200, facing the viewer, cute chibi proportions: one big round head-body.",
  "Keep the silhouette inside x 26..174, y 30..192 and keep these anchors so clothes still fit: main body mass ≈ ellipse centre (100,118) rx 70 ry 64 (head top near y 52); two feet/paws near (75,182) and (125,182); ears/horns/antennae sit on top around (64,58) and (136,58) (cat ears pointy, dog ears floppy, bunny ears tall, dragon horns, etc.); a tail may come out at the lower right (150..196, 140..186).",
  "DO NOT draw eyes, pupils, cheeks or a mouth: the app draws them at (78,105), (122,105), cheeks (62,128),(138,128), mouth (100,128). Leave that face area a plain, light, even fill (a lighter face/muzzle patch is good) so the face reads well. Whiskers, nose and freckles may go on the face only outside x 66..134 × y 90..138, except a small nose at (100,118).",
  "Draw ONLY SVG shapes: g, path, circle, ellipse, rect, polygon, polyline, line, defs/linearGradient/radialGradient/stop. No text, image, use, style, script or URLs.",
  "Style: cute flat cartoon matching a mobile pet game; soft fills, a darker outline of the body colour (stroke-width 3, round joins/caps), a lighter belly/muzzle, one soft white highlight on the head; species details (stripes, spots, scales, fluff) drawn simply. 8-40 elements.",
].join("\n");

export const WARDROBE_GUIDE = [
  "Pet frame: SVG viewBox 0 0 200 200, the pet faces the viewer; it is a round blob, ellipse centre (100,118) rx 72 ry 66 (head top y=52, sides x 28..172, bottom y 184); it has no arms, mouth at (100,128), cheeks (62,128),(138,128).",
  "Pick the slot from what the item IS, then place it exactly at that slot's anchor:",
  ...SLOTS.map((s) => `${s} (${SLOT_SPECS[s].categories.join(", ")}): ${SLOT_SPECS[s].anchor}`),
  "Layering is automatic (back → fur → tops → shoes → neck → ears → face → hats → held), so draw each item alone. For an outfit/costume, split it into one item per slot (a pirate = hat + eyepatch + striped top + held sword).",
  "Draw ONLY SVG shapes: g, path, circle, ellipse, rect, polygon, polyline, line, defs/linearGradient/radialGradient/stop/clipPath. No text, image, use, style, script or URLs.",
  "Style: cute flat cartoon, bright fills, darker outline of the same hue (stroke-width 2.5-3.5, round joins/caps), one small white highlight, 4-30 elements per item.",
].join("\n");
