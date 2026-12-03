// Pet state: needs decay over time (computed from the last save, so it keeps "living" while the app is closed).
export type Stats = { hunger: number; energy: number; fun: number; clean: number };
export type Slot = "back" | "body" | "feet" | "neck" | "face" | "head";
export const SLOTS: Slot[] = ["head", "face", "neck", "body", "feet", "back"];
export type PetState = { name: string; coins: number; stats: Stats; asleep: boolean; owned: string[]; outfit: Partial<Record<Slot, string>>; at: number };

const key = (actor: string) => `mod.pet.${actor}`;
const fresh = (): PetState => ({ name: "Mochi", coins: 120, stats: { hunger: 70, energy: 80, fun: 60, clean: 75 }, asleep: false, owned: [], outfit: {}, at: Date.now() });
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Per minute: awake pets get hungry, tired, bored and dirty; sleeping pets recharge energy. */
export function tick(p: PetState, now = Date.now()): PetState {
  const min = Math.max(0, (now - p.at) / 60_000);
  if (min < 0.05) return p;
  const s = p.stats;
  const stats = p.asleep
    ? { hunger: clamp(s.hunger - min * 0.6), energy: clamp(s.energy + min * 6), fun: clamp(s.fun - min * 0.3), clean: clamp(s.clean - min * 0.2) }
    : { hunger: clamp(s.hunger - min * 1.5), energy: clamp(s.energy - min * 1), fun: clamp(s.fun - min * 1.8), clean: clamp(s.clean - min * 0.8) };
  return { ...p, stats, at: now };
}

export function loadPet(actor: string): PetState {
  try {
    const raw = localStorage.getItem(key(actor));
    return tick(raw ? { ...fresh(), ...(JSON.parse(raw) as Partial<PetState>) } : fresh());
  } catch { return fresh(); }
}
export const savePet = (actor: string, p: PetState) => localStorage.setItem(key(actor), JSON.stringify(p));
export const resetPet = (actor: string) => localStorage.removeItem(key(actor));

export const mood = (s: Stats) => {
  const low = Math.min(s.hunger, s.energy, s.fun, s.clean);
  return low < 20 ? "sad" : low < 45 ? "meh" : "happy";
};
export const bump = (s: Stats, k: keyof Stats, d: number): Stats => ({ ...s, [k]: clamp(s[k] + d) });
