// Register a host card with an engine without opening the app (e.g. after editing a card): npx tsx scripts/register-host.mts pet http://localhost:4000
import { petCard } from "../apps/hosts/src/pet/host.ts";
import { purrCard } from "../apps/hosts/src/purr/host.ts";
import { palabraCard } from "../apps/hosts/src/palabra/host.ts";
const cards = { pet: petCard, purr: purrCard, palabra: palabraCard } as const;
const [id = "pet", base = "http://localhost:4000"] = process.argv.slice(2);
const r = await fetch(`${base}/api/hosts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cards[id as keyof typeof cards]) });
console.log("register", id, r.status);
