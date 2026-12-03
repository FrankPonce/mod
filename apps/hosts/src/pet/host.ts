// Mochi's self-description for MOD: a virtual-pet game. Clothes are app content (wardrobe.add): MOD draws them in
// the pet's frame (the guide below) and the app layers them on the pet. Mini-games are module tabs that can reward coins.
import type { HostCard } from "@mod/contract";
import { loadPet } from "./state.ts";
import { SLOTS, SLOT_SPECS, WARDROBE_GUIDE } from "./wardrobe.ts";


export const petCard: HostCard = {
  hostId: "pet",
  name: "Mochi",
  summary: "A virtual-pet game: look after Mochi, a round fluffy creature (feed, play, wash, sleep), earn coins in mini-games and dress it up from the wardrobe.",
  anatomy: `Header with the pet's name, a coin counter and icon buttons (header.actions). Home screen: the pet standing in its room, four need meters (hunger, energy, fun, clean) and an action bar (Feed, Play, Wash, Sleep). Wardrobe screen: category chips and a grid of wearables by slot (${SLOTS.map((x) => SLOT_SPECS[x].label.toLowerCase()).join(', ')}); tap to wear, one per slot. Games screen: mini-games that earn coins. Bottom navigation bar with tabs (nav.tab): Home, Wardrobe, Games, plus mod tabs (more mini-games). In this app 'clothes', 'outfits', 'costumes', 'hats', 'accessories', 'fur patterns', 'skins' or things to hold are WARDROBE ITEMS added with the wardrobe.add content action; a new game is a module tab.`,
  locale: "en-US",
  slots: ["header.actions", "nav.tab", "screen", "inline.card", "settings.section", "theme.tokens"],
  actions: [
    {
      id: "wardrobe.add", content: true,
      description: "Add wearables for the pet to the wardrobe (drawn as SVG in the pet's frame): clothes, accessories, fur patterns, held items, whole outfits.",
      args: `{ items: { name: string; slot: ${SLOTS.map((x) => `"${x}"`).join("|")}; category: string; svg: string /* shapes only, no <svg> wrapper */ }[] /* 1-5; outfit = one per slot */ }`,
      guide: WARDROBE_GUIDE,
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
