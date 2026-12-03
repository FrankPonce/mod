// Palabra's self-description for MOD. Collections come from the live decks, not a hardcoded list.
import type { HostCard } from "@mod/contract";
import { DECKS } from "./decks.ts";

export const palabraCard: HostCard = {
  hostId: "palabra",
  name: "Palabra",
  summary: "Spanish flashcards (Spanish ↔ English) with text-to-speech, for learners preparing real conversations.",
  locale: "es-ES",
  slots: ["header.actions", "nav.tab", "screen", "settings.section", "card.actions", "theme.tokens"],
  dataContracts: ["decks.v1", "cards.v1", "progress.v1"],
  deviceCapabilities: ["speech.speak", "speech.recognize", "audio.level"],
  collections: [{ dataContract: "decks.v1", noun: "decks", itemNoun: "cards", items: DECKS.map((d) => ({ id: d.id, label: d.title, count: d.cards.length })) }],
};
