// Mochi's self-description for MOD: a virtual-pet game. Clothes are app content (wardrobe.add): MOD draws them in
// the pet's frame (the guide below) and the app layers them on the pet. Mini-games are module tabs that can reward coins.
import type { HostCard } from "@mod/contract";
import { loadPet } from "./state.ts";

export const PET_FRAME_GUIDE = [
  "Pet frame: SVG viewBox 0 0 200 200, the pet faces the viewer. Body = round blob, ellipse centre (100,118) rx 72 ry 66 (head top y=52, sides x=28..172, bottom y=184).",
  "Ears: rounded nubs centred (64,58) and (136,58), ~30px tall, tilted outwards. Eyes: centres (78,105) and (122,105), each ~26 wide x 30 tall. Mouth y=128. Cheeks (62,128),(138,128).",
  "Neck line (scarves, bow ties, collars, necklaces): y=146-156 across x=40..160, following the body curve. Torso (shirts, sweaters, dresses): y=140..184, x=34..166, clip to the body ellipse shape.",
  "Feet (shoes, boots): two ellipses centred (75,182) and (125,182), rx 17 ry 9. Head items (hats, crowns, bows, headphones): sit on y≈52 centred x=100, may cover the ears; a bow sits near (136,60).",
  "Face items (glasses, masks, monocles): over the eyes at y≈105. Back items (wings, capes, backpacks, tails): drawn BEHIND the body, may extend to x=0..200.",
  "Draw ONLY SVG shape elements: g, path, circle, ellipse, rect, polygon, polyline, line, and defs with linearGradient/radialGradient/stop. No text, image, use, style, script, foreignObject, event attributes or external URLs.",
  "Style: cute flat cartoon, bright fills with a darker outline of the same hue (stroke-width 2.5-3.5, stroke-linejoin round, stroke-linecap round), one small white highlight. 4-30 elements per item, coordinates in the frame above so it fits the pet exactly.",
].join(" ");

export const petCard: HostCard = {
  hostId: "pet",
  name: "Mochi",
  summary: "A virtual-pet game: look after Mochi, a round fluffy creature (feed, play, wash, sleep), earn coins in mini-games and dress it up from the wardrobe.",
  anatomy: "Header with the pet's name, a coin counter and icon buttons (header.actions). Home screen: the pet standing in its room, four need meters (hunger, energy, fun, clean) and an action bar (Feed, Play, Wash, Sleep). Wardrobe screen: a grid of clothing items by slot (head, face, neck, body, feet, back); tap to wear. Games screen: mini-games that earn coins. Bottom navigation bar with tabs (nav.tab): Home, Wardrobe, Games, plus mod tabs (more mini-games). In this app 'clothes', 'outfits', 'hats', 'accessories' or 'skins' are WARDROBE ITEMS added with the wardrobe.add content action; a new game is a module tab.",
  locale: "en-US",
  slots: ["header.actions", "nav.tab", "screen", "inline.card", "settings.section", "theme.tokens"],
  actions: [
    {
      id: "wardrobe.add", content: true,
      description: "Add clothing items for the pet to the wardrobe (drawn as SVG in the pet's frame), e.g. a hat, sunglasses, a scarf, a hoodie, sneakers, wings.",
      args: '{ items: { name: string; slot: "head"|"face"|"neck"|"body"|"feet"|"back"; svg: string /* SVG shape elements only, no <svg> wrapper, in the pet frame */ }[] /* 1-4 items; a themed set when asked for an outfit */ }',
      guide: PET_FRAME_GUIDE,
    },
    { id: "pet.reward", description: "Give the player coins for a mini-game result (max 25 per call).", args: "{ coins: number; reason: string }" },
    { id: "pet.feed", description: "Feed the pet a snack (raises hunger by 15).", args: "{ food: string /* one emoji */ }" },
  ],
  settings: [{ id: "pet.furColor", description: "Change the pet's fur colour.", params: "{ hex: string /* fur colour, e.g. a pastel */ }" }],
  regions: [{ id: "home.meters", description: "The four need meters on the home screen", hideable: true }],
  dataContracts: ["pet.v1"],
  deviceCapabilities: ["speech.speak"],
  dataShapes: { "pet.v1": "{ name: string; coins: number; stats: { hunger: number; energy: number; fun: number; clean: number } /* 0-100 */; asleep: boolean; wearing: string[] /* worn item ids */ }" },
  collections: [],
};

/** Answers mod.data.get for this player's pet (live state from storage). */
export const petData = (actor: string) => (contract: string) => {
  if (contract !== "pet.v1") throw new Error(`unknown contract ${contract}`);
  const p = loadPet(actor);
  return { name: p.name, coins: p.coins, stats: p.stats, asleep: p.asleep, wearing: Object.values(p.outfit).filter(Boolean) };
};
