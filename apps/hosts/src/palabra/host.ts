// Palabra's self-description for MOD. Collections come from the live decks, not a hardcoded list.
import type { HostCard } from "@mod/contract";
import { DECKS } from "./decks.ts";

export const palabraCard: HostCard = {
  hostId: "palabra",
  name: "Flashcards",
  summary: "Spanish flashcards (Spanish ↔ English) with text-to-speech, for learners preparing real conversations.",
  anatomy: "In this app a 'card' is a FLASHCARD (Spanish word on the front, English on the back) and a 'deck' is a set of flashcards on one topic; asking for 'a card/deck for X' means new flashcards about X (use the decks.add content action). Header with the app title, word count and icon buttons (header.actions). Main area: a list of deck rows (title, card count, 'Study' link) or a flashcard view (big word, flip on tap, listen button, back/next). Bottom navigation bar with tabs (nav.tab): Cards, Settings, plus any mod tabs. Accent colour on links, buttons and the active tab. Full screens via tabs or sheets (screen).",
  locale: "es-ES",
  slots: ["header.actions", "nav.tab", "screen", "inline.card", "settings.section", "card.actions", "theme.tokens"],
  actions: [
    { id: "decks.add", content: true, description: "Add a new flashcard deck on a topic (Spanish front, English back).", args: '{ title: string /* Spanish topic name */; cards: { es: string /* Spanish, with article for nouns */; en: string }[] /* 8-20 cards */ }' },
  ],
  dataContracts: ["decks.v1", "cards.v1", "progress.v1"],
  deviceCapabilities: ["speech.speak", "speech.recognize", "audio.level"],
  dataShapes: {
    "decks.v1": "Array<{ id: string; title: string; cards: Array<{ id: string; front_es: string /* Spanish */; back_en: string /* English */ }> }> (only the decks the user allowed)",
    "cards.v1": "Array<{ id: string; deckId: string; front_es: string /* Spanish */; back_en: string /* English */ }> (cards from the allowed decks)",
  },
  collections: [{ dataContract: "decks.v1", noun: "decks", itemNoun: "cards", items: DECKS.map((d) => ({ id: d.id, label: d.title, count: d.cards.length })) }],
};

/** Answers mod.data.get. The install's deck scope is enforced here: a mod never sees decks the user didn't pick. */
export const palabraData = (contract: string, scope: Record<string, string[]>) => {
  const allowed = scope["decks.v1"] ?? ["all"];
  const decks = allowed.includes("all") ? DECKS : DECKS.filter((d) => allowed.includes(d.id));
  if (contract === "decks.v1") return decks;
  if (contract === "cards.v1") return decks.flatMap((d) => d.cards);
  throw new Error(`unknown contract ${contract}`);
};
