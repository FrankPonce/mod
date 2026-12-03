// Design + HCI knowledge for MOD's planner and codegen. This is education (context for the models), not routing:
// the planner reads it with the app's own anatomy and chooses; codegen designs with it. Nothing names a specific app.

/** Component library, written like a design system's documentation. `ref` is researched with Keenable at build time. */
export const COMPONENTS = [
  { id: "card", name: "Card", what: "A contained surface showing one subject at a glance (a status, a forecast, an item) with at most 1–2 actions.", use: "glanceable info, live data, a summary that links to more", avoid: "long forms, many actions, navigation", place: "inline in a list/feed, or in a sheet opened from a header button", ref: "https://m3.material.io/components/cards/guidelines" },
  { id: "menu", name: "Menu", what: "A temporary list of choices that appears from a trigger (button/icon) and closes after a choice.", use: "choosing one option among several quickly (sort by, switch theme, pick a background)", avoid: "more than ~8 options (use a sheet or gallery), permanent content", place: "anchored to its trigger, usually a header icon button", ref: "https://m3.material.io/components/menus/guidelines" },
  { id: "bottom-sheet", name: "Bottom sheet", what: "A surface sliding up from the bottom with secondary content or controls, dismissible by swipe/close.", use: "pickers, galleries, settings for the current screen on mobile", avoid: "primary navigation", place: "opened from a header or composer button; within thumb reach", ref: "https://m3.material.io/components/bottom-sheets/guidelines" },
  { id: "dialog", name: "Dialog", what: "A modal that interrupts to ask for a decision or confirmation.", use: "destructive or important confirmations", avoid: "anything the user does often", place: "centered, modal", ref: "https://m3.material.io/components/dialogs/guidelines" },
  { id: "tab", name: "Tab / navigation destination", what: "A top-level destination in the app's navigation bar.", use: "a whole new area the user returns to (practice mode, dashboard)", avoid: "one-off tools or settings", place: "the navigation bar (3–5 destinations max)", ref: "https://m3.material.io/components/navigation-bar/guidelines" },
  { id: "gallery", name: "Image gallery / grid", what: "A grid of large tappable thumbnails; tapping selects or applies.", use: "choosing visuals: backgrounds, stickers, photos", avoid: "text-heavy choices", place: "inside a sheet, tray or screen", ref: "https://m3.material.io/components/lists/overview" },
  { id: "chips", name: "Chips", what: "Compact selectable tokens in a row.", use: "filters, quick replies, short option sets", avoid: "long labels, primary actions", place: "near the content they affect (e.g. above the composer)", ref: "https://m3.material.io/components/chips/guidelines" },
  { id: "list", name: "List", what: "Rows of items with consistent structure (leading icon, title, supporting text, trailing action).", use: "collections, settings, results", avoid: "visual-first content (use a gallery)", place: "a screen or sheet", ref: "https://m3.material.io/components/lists/guidelines" },
  { id: "toggle", name: "Switch / toggle", what: "An on/off control with immediate effect.", use: "binary settings (dark mode, formatting on/off)", avoid: "actions that need confirmation", place: "settings, or as an icon button in the header for frequent toggles", ref: "https://m3.material.io/components/switch/guidelines" },
  { id: "tray", name: "Composer tray", what: "A panel above the keyboard/message box with insertable content.", use: "stickers, emoji, GIFs, quick replies, attachments", avoid: "anything unrelated to composing", place: "above the composer, opened by a composer button", ref: "https://m3.material.io/components/bottom-sheets/overview" },
  { id: "form", name: "Form", what: "Labelled inputs with validation and one primary submit.", use: "collecting several inputs", avoid: "a single input (use inline input)", place: "a screen or sheet", ref: "https://m3.material.io/components/text-fields/guidelines" },
] as const;
export type ComponentId = (typeof COMPONENTS)[number]["id"];

export const HCI_PRINCIPLES = `HCI PRINCIPLES (apply them; they are how users judge quality)
- Nielsen: visibility of system status (show loading, success, last updated); match the real world (the user's words); user control (undo, close, reset); consistency with the host app; error prevention; recognition over recall (show options, don't make users type); flexibility (sensible defaults); minimalist design (one primary action); help users recover from errors (say what happened and what to do); help where needed.
- Fitts's law + thumb zone: primary actions large (≥ 44×44 px targets) and within the bottom half on mobile; destructive actions away from frequent ones.
- Gestalt: group related things (proximity, common region in a card), align to a grid, consistent spacing (8 px scale).
- Hierarchy: one clear title, then content, then actions; ≤ 2 type sizes per surface plus one emphasis; most important information first.
- Progressive disclosure: show the essential first; details on demand (expand, sheet, "more").
- Feedback within 100 ms for taps; animate state changes briefly (≤ 300 ms) and respect reduced motion.
- Accessibility: WCAG AA contrast, labels on icon buttons, focus order follows reading order, never colour alone to convey meaning.`;

export const DESIGN_GLOSSARY = `UI VOCABULARY → MOD surfaces
Appearance layer (route "appearance", no code; per user; works in light AND dark mode):
- background / bg / wallpaper / backdrop / "behind the chat" = the picture behind the app's content → appearance.backgroundQuery (MOD finds a photo).
- accent / highlight / primary / brand colour / tint / "make the buttons X" / "X bubbles" = accent colour of primary buttons, my bubbles, selected tabs, links → appearance.accentHex (a real hex colour).
- dark mode / night mode / light mode = colour scheme → appearance.mode, only if the user mentions it. A background or accent change alone must NOT switch the mode.
- text size / bigger or smaller text / readability / zoom = type scale → appearance.fontScale (1.15 = a bit bigger, 1.3 = much bigger, 0.9 = smaller).
- font / typeface / handwritten / serif / monospace / "like Comic Sans" = font family → appearance.fontFamily: a real Google Fonts family that fits (handwritten → "Caveat", rounded → "Nunito", serif → "Lora", mono → "JetBrains Mono", playful → "Baloo 2").
- rounded / round corners / pill / square / sharp corners = shape → appearance.radiusPx (0 sharp … 28 very round; default ~18).
- hide / remove / declutter / "I don't want to see X" = visibility → appearance.hide with region ids from <regions> (only hideable ones; if the part isn't listed, say it's unsupported).
- A colour for a specific element ("make the send button green", "my bubbles purple") = the accent, which colours primary buttons and my bubbles.
- theme / skin / look = a combination of the above.
App settings (route "setting"): native behaviours the app declares in <settings> (e.g. rich-text formatting). Pick by meaning.
App nouns come first: read <anatomy>. Words like card, deck, note, playlist, list or post may be the app's own content objects (in a flashcards app a "card" is a flashcard, not a UI card). If the app has a content action for it, use route "content".
Generated modules (route "module"): pick the right COMPONENT for the job, then the slot. A UI card is never a tab. Examples:
- "a menu / picker / chooser / switcher / let me choose" = an interactive control (menu, bottom sheet or gallery) — when it changes the look it calls the appearance actions. A "background menu" is a module (gallery in a sheet), never a one-off background change.
- "a card with X" = a card; "a tab / section / page for X" = a tab; "a button that…" = an icon button in the header; stickers/emoji/GIFs = a tray gallery.
- live info (buses, weather, prices, scores, news, any public data) = module with net.connector.
- "send X" / "share X" in a chat (location, a poll, a photo, a sticker) = a composer button whose result is SENT INTO the conversation via the app's send action, never a separate chat. Location needs geo.location.
Unsupported: login, payments/money transfers, other people's private data, changing the app outside its declared surfaces.`;

export const PLAN_RULES = `Choose exactly one route:
- "appearance": the user wants the app to LOOK different now (background, accent, mode). Fill appearance.* with only what they asked for (others null).
- "setting": the request matches one of the app's declared <settings> by meaning (including gestures/interactions on the app's own UI, e.g. "double tap to heart" a message). Put its id in settingId and fill settingParams from the request when the setting has params (e.g. { "emoji": "❤️" }).
- "content": the user wants new items of the app's OWN content (e.g. in a flashcards app "a card/deck for vehicles" = new flashcards about vehicles) and the app declares an action with content: true for it. Put that action id in contentAction and a one-line brief in contentBrief (subject, size, language).
- "module": anything else the app can host. Choose component (from the COMPONENT LIBRARY) and patternId (from <patterns>, or null), and the slot for its entry point (slot, one of the app's offered slots), and explain placement in one sentence (placementReason) using the principles. assetSubject = what pictures/stickers should depict when artwork is needed (else null).
- FIRST check <installed_mods>: if the request changes, extends, removes from or refers back to something the user already has ("that deck", "it", "my stickers", "add more X to the Y deck", "make it bigger"), the route is ALWAYS "refine" — even for content (adding cards to an existing deck is a refine of that deck, not a new deck).
- "refine": the user wants to CHANGE one of their <installed_mods> ("make it bigger", "use beach photos instead", "add a reset button to it", "the stickers should be purple"). Put its id in refineId and the change in refineChange. Prefer this over building something new whenever the request refers to an existing mod (it, that, the stickers, the card…).
- "unsupported": see the vocabulary.`;

export const COMPONENT_LIBRARY = `COMPONENT LIBRARY
${COMPONENTS.map((c) => `- ${c.id} — ${c.name}: ${c.what} Use for: ${c.use}. Avoid for: ${c.avoid}. Placement: ${c.place}.`).join("\n")}`;
