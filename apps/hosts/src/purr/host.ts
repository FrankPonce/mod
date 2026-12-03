// Purr's self-description for MOD.
import type { HostCard } from "@mod/contract";

export const purrCard: HostCard = {
  hostId: "purr",
  name: "Messages",
  summary: "A small messaging app for one-to-one chats.",
  anatomy: "One chat screen. Header: the other person's avatar and name, then icon buttons on the right (header.actions). Message list: my messages are accent-coloured bubbles on the right, theirs are neutral bubbles on the left, over the app background. Composer at the bottom: icon buttons on the left (composer.actions), a rounded text field, and an accent send button; a tray can slide up above it (composer.tray). Full screens open as sheets (screen). No navigation bar.",
  regions: [
    { id: "header.avatar", description: "the other person's round avatar in the header", hideable: true },
    { id: "header.subtitle", description: "the small app name under the person's name", hideable: true },
    { id: "message.timestamp", description: "the time shown inside each message bubble", hideable: true },
  ],
  settings: [
    { id: "messages.doubleTapReaction", description: "Double-tap (or double-click) a message bubble to react to it with an emoji; tap again to remove it.", params: "{ emoji: string /* one emoji, e.g. ❤️ */ }" },
    { id: "messages.formatting", description: "Rich-text formatting in messages: **bold**, _italic_, `code` and ~~strikethrough~~ (markdown-style)." },
  ],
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
