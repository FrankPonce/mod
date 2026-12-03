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
- "appearance": the user wants the app to LOOK different now (background, accent, mode). Fill appearance.* with only what they asked for (others null). "Make it look like <another app/brand/style>" (Instagram DMs, WhatsApp, iMessage, Discord, Spotify, Windows 95, cyberpunk…) → appearance.reference = that name (the engine researches its exact colours, gradients, shapes and font); leave mode/accent null unless the user also said them.
- "setting": the request matches one of the app's declared <settings> by meaning (including gestures/interactions on the app's own UI, e.g. "double tap to heart" a message). Put its id in settingId and fill settingParams from the request when the setting has params (e.g. { "emoji": "❤️" }).
- "content": the user wants new items of the app's OWN content (e.g. in a flashcards app "a card/deck for vehicles" = new flashcards about vehicles) and the app declares an action with content: true for it. Put that action id in contentAction and a one-line brief in contentBrief (subject, size, language).
- "module": anything else the app can host. Choose component (from the COMPONENT LIBRARY) and patternId (from <patterns>, or null), and the slot for its entry point (slot, one of the app's offered slots), and explain placement in one sentence (placementReason) using the principles. assetSubject = what pictures/stickers should depict when artwork is needed (else null).
- FIRST check <installed_mods>: if the request changes, extends, removes from or refers back to something the user already has ("that deck", "it", "my stickers", "add more X to the Y deck", "make it bigger"), the route is ALWAYS "refine" — even for content (adding cards to an existing deck is a refine of that deck, not a new deck).
- "refine": the user wants to CHANGE one of their <installed_mods> ("make it bigger", "use beach photos instead", "add a reset button to it", "the stickers should be purple"). Put its id in refineId and the change in refineChange. Prefer this over building something new whenever the request refers to an existing mod (it, that, the stickers, the card…).
- "unsupported": see the vocabulary.
- READ <anatomy> FIRST and use the app's own vocabulary: it names the app's parts (its main character, what "background" means there, what a "card" is) and which action/setting changes each one. Map the user's words onto THOSE parts; the app's meaning beats the generic one.
- Change the main subject ITSELF when the user asks to turn it into something ("make it a cat", "turn the pet into a dragon"): use the app's action/setting for that subject, never an add-on item ABOUT the subject (a cat costume is not a cat).
- "it", "her", "him" usually mean the app's main subject or what is on screen; route to "refine" only when the request clearly targets one of <installed_mods>.
- SCOPE: change exactly what was asked and nothing else. Leave every unmentioned field null (no extra accent, mode, font, layout or content), and don't bundle extra features. Several things listed → handle all of them, but only those.`;

export const COMPONENT_LIBRARY = `COMPONENT LIBRARY
${COMPONENTS.map((c) => `- ${c.id} — ${c.name}: ${c.what} Use for: ${c.use}. Avoid for: ${c.avoid}. Placement: ${c.place}.`).join("\n")}`;

/** Interaction archetypes: what KIND of thing a feature is decides where it lives (slot preference order).
 *  The planner names the archetype; the engine derives the slot from the app's offered slots. */
export const ARCHETYPES = {
  // ---- Modes & preferences ----
  toggle: { what: "an on/off mode or quick binary switch used often (dark mode, mute, focus mode, compact view, show/hide something)", slots: ["header.actions", "settings.section"], why: "frequent + binary: one tap, visible state in the top bar (visibility of system status)" },
  "mode-selector": { what: "choosing ONE of several modes/themes/views (theme picker, view switcher list/grid, language)", slots: ["header.actions", "settings.section"], why: "3+ options outgrow a toggle: a menu/segmented control from one trigger (recognition over recall)" },
  preference: { what: "a set-and-forget setting (notification sounds, default deck, units, reminder time)", slots: ["settings.section", "header.actions"], why: "rarely changed: keep it in settings, out of the main flow (minimalist design)" },
  accessibility: { what: "readability/accessibility adjustments (bigger text, high contrast, reduced motion, dyslexia-friendly font)", slots: ["settings.section", "header.actions"], why: "personal + persistent; prefer the appearance layer when it's purely visual" },
  // ---- Composing (messaging) ----
  attachment: { what: "something you ADD TO A MESSAGE you are composing: location, stickers, emoji, GIFs, photos, files, polls, contacts, voice notes", slots: ["composer.actions", "composer.tray"], why: "proximity to the input; content flows into the conversation via the app's send action" },
  "input-assist": { what: "help while typing: quick replies, templates, snippets, translate-as-you-type, autocomplete, tone rewrite, formatting toolbar", slots: ["composer.tray", "composer.actions"], why: "assist at the point of input without leaving the keyboard (flexibility and efficiency)" },
  capture: { what: "capturing input from the device to send or use: camera, scan, dictation/voice-to-text, drawing", slots: ["composer.actions", "header.actions"], why: "capture belongs where its output goes; ask permission only on tap" },
  // ---- Acting on content ----
  "message-action": { what: "something you do to ONE existing message or item: react, pin, translate this, copy, reply, star, report", slots: ["card.actions", "header.actions"], why: "act on the object itself (direct manipulation); a gesture or inline action, never a separate screen" },
  "bulk-action": { what: "acting on many items at once: select all, mark all read, export, clear history", slots: ["header.actions", "settings.section"], why: "infrequent and consequential: behind a menu with confirmation (error prevention)" },
  "create-new": { what: "creating a new item in the app (new deck, new note, new chat, new event)", slots: ["header.actions", "screen"], why: "primary creation action: prominent but out of the content's way" },
  "undo-history": { what: "undo, version history, recently deleted, activity log", slots: ["header.actions", "settings.section"], why: "user control and freedom: always reachable, rarely in the way" },
  // ---- Finding & organising ----
  search: { what: "searching the app's content (find a message, find a word)", slots: ["header.actions", "screen"], why: "search lives top-right and expands into its own focused view" },
  "filter-sort": { what: "narrowing or ordering a list (filter decks, sort by date, show unread)", slots: ["header.actions", "inline.card"], why: "controls sit next to the list they affect, state visible as chips" },
  organize: { what: "folders, tags, labels, favourites, collections", slots: ["header.actions", "screen", "nav.tab"], why: "organisation is a destination when large, a tool when small" },
  // ---- Destinations ----
  destination: { what: "a whole new area you navigate to and return to: a practice mode, a section, a library", slots: ["nav.tab", "screen"], why: "top-level destinations belong in navigation (3-5 tabs max)" },
  dashboard: { what: "stats, progress, insights, streaks, analytics", slots: ["nav.tab", "screen", "inline.card"], why: "overview first, details on demand (progressive disclosure)" },
  "game-practice": { what: "an interactive learning/game loop: quiz, drills, flashcard game, challenge", slots: ["nav.tab", "screen"], why: "focused full-screen flow with clear start, progress and summary" },
  feed: { what: "a stream of items (news, activity feed, inspiration)", slots: ["nav.tab", "screen"], why: "scannable destination; infinite content doesn't fit in a panel" },
  "map-location": { what: "a map or location-based view (nearby places, a route)", slots: ["screen", "nav.tab", "header.actions"], why: "maps need room: full screen or a sheet" },
  calendar: { what: "schedules, calendars, plans, agendas", slots: ["screen", "nav.tab", "header.actions"], why: "time views need width and a stable place to return to" },
  // ---- Tools & utilities ----
  tool: { what: "an occasional utility you open, use and close: timer, converter, calculator, dictionary, notes", slots: ["header.actions", "screen"], why: "out of the way until needed, one tap to open a sheet, returns you where you were" },
  "picker-gallery": { what: "choosing a visual from many (background menu, wallpaper picker, avatar picker, sticker browser outside a chat)", slots: ["header.actions", "screen"], why: "a gallery in a sheet from one trigger; apply immediately with undo" },
  "share-export": { what: "sharing or exporting outside the item (share card, export deck, invite a friend)", slots: ["card.actions", "header.actions"], why: "share sits on the thing being shared" },
  "help-onboarding": { what: "help, tips, tutorials, what's new, guided tours", slots: ["header.actions", "settings.section"], why: "available but non-intrusive; contextual when possible" },
  // ---- Information in place ----
  display: { what: "glanceable live or summary information shown in place: weather, bus arrivals, countdown, scores, a quote of the day", slots: ["inline.card", "header.actions", "screen"], why: "glanceable info near related content; one headline value" },
  "status-indicator": { what: "a small persistent status: online/offline, streak flame, sync state, unread count", slots: ["header.actions", "inline.card"], why: "peripheral awareness without interrupting (visibility of system status)" },
  "media-player": { what: "playing audio/video/music (pronunciation player, music, podcasts)", slots: ["inline.card", "screen", "nav.tab"], why: "playback controls stay reachable while the user keeps working" },
  "summary-digest": { what: "summaries of content: chat summary, daily digest, recap", slots: ["inline.card", "header.actions", "screen"], why: "insert where the content is, collapsible" },
  // ---- Notifications ----
  "notification-rule": { what: "when and how the app alerts you (notify me when X, reminders, quiet hours)", slots: ["settings.section", "header.actions"], why: "configuration of interruptions belongs with preferences; respect user control" },
} as const;
export type Archetype = keyof typeof ARCHETYPES;

export const ARCHETYPE_GUIDE = `INTERACTION ARCHETYPES (decide this FIRST for every module; it decides placement):
${Object.entries(ARCHETYPES).map(([k, v]) => `- ${k}: ${v.what} → ${v.slots.join(" > ")} (${v.why})`).join("\n")}
Rules of thumb: not everything is a toggle (only binary modes are); 3+ choices = a selector, not a toggle. Things you attach to a chat message go next to the message box, never in the header. Actions on one item live on that item. New areas are tabs; occasional tools open from a header button into a sheet. Set-and-forget preferences go to settings. Gestures on the app's own UI are app settings, not modules.`;
