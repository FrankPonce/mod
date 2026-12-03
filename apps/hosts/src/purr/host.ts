// Purr's self-description for MOD.
import type { HostCard } from "@mod/contract";

export const purrCard: HostCard = {
  hostId: "purr",
  name: "Purr",
  summary: "A small messaging app for one-to-one chats.",
  locale: "en",
  slots: ["header.actions", "composer.actions", "composer.tray", "message.renderer:mod.sticker", "settings.section", "theme.tokens"],
  dataContracts: ["threads.v1", "messages.v1"],
  deviceCapabilities: [],
  collections: [],
};
