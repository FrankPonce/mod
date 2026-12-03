// Purr's self-description for MOD.
import type { HostCard } from "@mod/contract";

export const purrCard: HostCard = {
  hostId: "purr",
  name: "Purr",
  summary: "A small messaging app for one-to-one chats.",
  locale: "en",
  slots: ["header.actions", "screen", "composer.actions", "composer.tray", "message.renderer:mod.sticker", "settings.section", "theme.tokens"],
  dataContracts: ["threads.v1", "messages.v1"],
  deviceCapabilities: [],
  collections: [],
  actions: [
    { id: "chat.send", description: "Send a message into the open chat as the user.", args: '{ type: "text" | "mod.sticker"; text: string /* fallback caption */; asset?: string /* id from mod.assets.list() */ }' },
  ],
  dataShapes: { "messages.v1": "Array<{ id: string; from: string; text: string; at: string }> (current thread, newest last)" },
};

/** Answers mod.data.get for Purr (thread data is wired with real messaging). */
export const purrData = (contract: string) => {
  if (contract === "messages.v1") return [];
  throw new Error(`unknown contract ${contract}`);
};
