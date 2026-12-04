// Drift's self-description for MOD: a 3D arcade racer whose cars, trackside scenery, world mood and HUD are all
// moddable. 3D content is written by MOD as "parts" (see parts.tsx) in the frames described below.
import type { HostCard } from "@mod/contract";
import { PARTS_SPEC } from "./parts.tsx";

const CAR_GUIDE = [
  PARTS_SPEC,
  "CAR FRAME: the vehicle faces +Z. The game supplies four wheels (radius 0.38) centred at x=±0.92, y=0.38, z=±1.32: do NOT draw wheels or tyres, and keep the body clear of them (leave wheel arches or sit the body above y=0.45 near them).",
  "Body envelope: x -0.95..0.95, z -2.25..2.25, y 0.25..1.6 (novelty vehicles may rise to y 2.6). Typical car: floor pan/lower body y≈0.45, bonnet sloping to the front (wedge), a glass cabin around z -0.9..0.5 with a roof on top, boot at the back, optional spoiler at z≈-2.",
  "Always add glow headlights at the front face (z≈+2.15, y≈0.6, white or warm) and glow tail lights at the back (z≈-2.15, red).",
  "For a novelty vehicle (a rubber duck, a hot dog, a shoe, a shark, a sofa…), build THAT object at car size from ellipsoids, capsules and boxes so it is instantly recognisable, then add lights. Racing styles: F1 = low and long with front/rear wings; muscle = long bonnet, short boot; truck = tall cab and flat bed; hover/cyber = sharp wedges and neon strips.",
].join("\n");

const PROP_GUIDE = [
  PARTS_SPEC,
  "PROP FRAME: one piece of trackside scenery standing on the ground. Origin = centre of its base on the ground (y=0), +Y up. Keep it within x,z -3..3 and y 0..9; make it tall and readable from a moving car (3-8 m). The game places `count` copies along the track on the chosen side(s), facing the road.",
  "side 'over' = a gate/arch the cars drive THROUGH: the road is 16 m wide, so build two supports at x=±9.5 and a span between them above y=6 (parts may reach x -11..11 and y 0..10 for arches).",
  "Use glow parts for anything that should light up at night (signs, lanterns, neon, flames, eyes).",
].join("\n");

export const raceCard: HostCard = {
  hostId: "race",
  name: "Drift",
  summary: "A 3D arcade racing game in the browser: drive and drift a car around a neon circuit, collect coins, beat your best lap, and mod everything — cars, scenery, the world and the HUD.",
  anatomy: [
    "PARTS (use these words): THE CAR / vehicle / ride = what the player drives; a new car, vehicle or anything to drive ('a hot dog car', 'an F1 car', 'a rubber duck') = garage.addCar (it appears in the Garage and is driven straight away).",
    "TRACKSIDE SCENERY / props / decorations / things along or over the track (palm trees, billboards, statues, lanterns, arches, gates) = track.addProps.",
    "THE WORLD = sky, sun, fog, ground and neon colours of the scene; 'night', 'sunset', 'snowy', 'cyberpunk', 'make it look like Tokyo at night' = the world.mood setting (pick fitting colours).",
    "THE HUD = the on-screen interface (speedometer, lap panel, minimap, coin counter, buttons): its colours, accent, font, corner radius and 'look like <app/game>' = appearance.",
    "A new GAME MODE or tool (leaderboard, radio, challenge) = a module in header.actions or screen.",
    "Layout: full-screen 3D view; HUD panels on top: lap/time (top left), coins + buttons (top right, header.actions), minimap (bottom left), speedometer (bottom right); a Mods drawer with Garage and Market.",
  ].join(" "),
  locale: "en-US",
  slots: ["header.actions", "screen", "theme.tokens"],
  actions: [
    { id: "garage.addCar", content: true, description: "Add a new drivable vehicle to the garage, built from 3D parts in the car frame: any car style or novelty vehicle.",
      args: '{ name: string; parts: { shape: "box"|"cylinder"|"sphere"|"cone"|"capsule"|"torus"|"wedge"; size: [x,y,z]; pos: [x,y,z]; rot?: [x,y,z]; color: "#rrggbb"; finish?: "paint"|"metal"|"matte"|"glass"|"glow" }[] }', guide: CAR_GUIDE },
    { id: "track.addProps", content: true, description: "Add trackside scenery: one 3D prop (built from parts) repeated along the track, on a side or as arches over the road.",
      args: '{ name: string; count: number /* 6-40 */; side: "left"|"right"|"both"|"over"; parts: Part[] /* same Part as cars: shape,size,pos,rot,color,finish */ }', guide: PROP_GUIDE },
  ],
  settings: [
    { id: "world.mood", description: "Change the world's look: sky gradient, fog, sun, ground and neon colours, stars on/off.",
      params: '{ skyTop: hex; skyBottom: hex; fog: hex; sun: hex; ground: hex; neon: hex; stars: boolean } /* all hex as "#rrggbb" */' },
  ],
  regions: [{ id: "hud.minimap", description: "The minimap", hideable: true }, { id: "hud.speed", description: "The speedometer", hideable: true }],
  dataContracts: ["race.v1"],
  deviceCapabilities: [],
  dataShapes: { "race.v1": "{ bestLapSeconds: number | null; coins: number; laps: number; car: string /* name of the current car */ }" },
  collections: [],
};
