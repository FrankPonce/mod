// Mochi's self-description for MOD: a virtual-pet game. Clothes are app content (wardrobe.add): MOD draws them in
// the pet's frame (the guide below) and the app layers them on the pet. Mini-games are module tabs that can reward coins.
import type { HostCard } from "@mod/contract";
import { loadPet } from "./state.ts";
import { SKIN_GUIDE, SLOTS, SLOT_SPECS, WARDROBE_GUIDE } from "./wardrobe.ts";

export const petCard: HostCard = {
  hostId: "pet",
  name: "Mochi",
  summary: "A virtual-pet game: look after your pet (default Mochi, a round fluffy creature): feed, play, wash, sleep, earn coins in mini-games, dress it up, and even turn it into another creature.",
  anatomy: [
    "PARTS (use these words): THE PET = the creature itself (default: Mochi, a round fluffy blob). Changing what it IS (a cat, dog, dragon, robot…) = pet.skin; only its fur colour = pet.furColor; its name = pet.name.",
    "WARDROBE ITEMS = things the pet WEARS or HOLDS (hats, glasses, shirts, shoes, wings, fur patterns, balloons) = wardrobe.add. A costume is clothing; becoming an animal is pet.skin.",
    "THE ROOM = the scene behind the pet on Home; in this app 'background', 'wallpaper', 'room', 'scenery' all mean the ROOM, set as the appearance background (a photo/art).",
    "APP CHROME = header, meters, buttons, tab bar: accent colour, dark mode, font = appearance.",
    "GAMES = mini-games that earn coins: each new game is a module tab (nav.tab).",
    `Layout: header (name, coins, header.actions); Home = room + pet, need meters (home.meters), action bar Feed/Play/Wash/Sleep (home.actions); Wardrobe = chips + grid by slot (${SLOTS.map((x) => SLOT_SPECS[x].label.toLowerCase()).join(", ")}) and Looks (pet bodies); Games list; bottom tabs Home, Wardrobe, Games + mod tabs.`,
  ].join(" "),
  locale: "en-US",
  slots: ["header.actions", "nav.tab", "screen", "inline.card", "settings.section", "theme.tokens"],
  actions: [
    {
      id: "wardrobe.add", content: true,
      description: "Add wearables for the pet to the wardrobe (drawn as SVG in the pet's frame): clothes, accessories, fur patterns, held items, whole outfits.",
      args: `{ items: { name: string; slot: ${SLOTS.map((x) => `"${x}"`).join("|")}; category: string; svg: string /* shapes only, no <svg> wrapper */ }[] /* 1-5; outfit = one per slot */ }`,
      guide: WARDROBE_GUIDE,
    },
    {
      id: "pet.skin", content: true,
      description: "Change what the pet IS: redraw its body as another creature or look (a cat, a puppy, a dragon, a robot, a ghost…). The app keeps the face, clothes and animations.",
      args: "{ name: string /* e.g. 'Cat Mochi' */; species: string; svg: string /* body shapes only, no face, no <svg> wrapper */ }",
      guide: SKIN_GUIDE,
    },
    { id: "pet.reward", description: "Give the player coins for a mini-game result (max 25 per call).", args: "{ coins: number; reason: string }" },
    { id: "pet.feed", description: "Feed the pet a snack (raises hunger by 15).", args: "{ food: string /* one emoji */ }" },
  ],
  settings: [
    { id: "pet.furColor", description: "Change only the pet's fur colour (not its species).", params: "{ hex: string /* fur colour, e.g. a pastel */ }" },
    { id: "pet.name", description: "Rename the pet.", params: "{ name: string }" },
  ],
  regions: [
    { id: "home.meters", description: "The four need meters on the home screen", hideable: true },
    { id: "home.actions", description: "The Feed/Play/Wash/Sleep action bar", hideable: false },
    { id: "home.room", description: "The room/background scene behind the pet", hideable: false },
  ],
  dataContracts: ["pet.v1"],
  deviceCapabilities: ["speech.speak"],
  dataShapes: { "pet.v1": "{ name: string; species: string; coins: number; stats: { hunger: number; energy: number; fun: number; clean: number } /* 0-100 */; asleep: boolean; wearing: string[] /* worn item ids */ }" },
  collections: [],
};

/** Answers mod.data.get for this player's pet (live state from storage). */
export const petData = (actor: string) => (contract: string) => {
  if (contract !== "pet.v1") throw new Error(`unknown contract ${contract}`);
  const p = loadPet(actor);
  return { name: p.name, species: p.species ?? "mochi", coins: p.coins, stats: p.stats, asleep: p.asleep, wearing: Object.values(p.outfit).filter(Boolean) };
};
