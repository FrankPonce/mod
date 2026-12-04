// Drift: a 3D arcade racer (three.js via react-three-fiber) that is also a MOD host. Cars and trackside scenery are
// "parts" models MOD writes on request; the world's mood is a setting; the HUD uses token roles, so themes restyle it.
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Stars } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { Car, Coins, Flag, Gauge, Sparkles, Store, Trees, X } from "lucide-react";
import { HeaderActions, StageBar, inheritMod, useContent, useMod, useSettingValue } from "../mod/ModLayer.tsx";
import defaults from "./defaults.json";
import { PartsModel, sanitizeParts, type Part } from "./parts.tsx";

const HALF = 8; // half road width (m)
const N = 800; // track samples
const MAX = 62; // top speed (m/s)
const hexOk = (x: unknown): x is string => typeof x === "string" && /^#[0-9a-fA-F]{6}$/.test(x);
type Mood = typeof defaults.mood;

// ---------- track ----------
type Track = { p: Float32Array; t: Float32Array; n: Float32Array; len: number };
function buildTrack(): Track {
  const ctrl = [[0, 0], [120, -20], [200, 40], [210, 140], [140, 190], [60, 150], [0, 200], [-90, 230], [-170, 170], [-150, 70], [-200, -10], [-140, -90], [-50, -70]];
  const curve = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => new THREE.Vector3(x!, 0, z!)), true, "catmullrom", 0.5);
  const pts = curve.getSpacedPoints(N).slice(0, N);
  const p = new Float32Array(N * 2), t = new Float32Array(N * 2), n = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const a = pts[(i - 1 + N) % N]!, b = pts[(i + 1) % N]!;
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    p[i * 2] = pts[i]!.x; p[i * 2 + 1] = pts[i]!.z;
    t[i * 2] = dx / l; t[i * 2 + 1] = dz / l;
    n[i * 2] = dz / l; n[i * 2 + 1] = -dx / l; // left of travel
  }
  return { p, t, n, len: curve.getLength() };
}
function ribbon(tr: Track, inner: number, outer: number, y0: number, y1: number, repeat = 0) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i % N;
    pos.push(tr.p[k * 2]! + tr.n[k * 2]! * inner, y0, tr.p[k * 2 + 1]! + tr.n[k * 2 + 1]! * inner, tr.p[k * 2]! + tr.n[k * 2]! * outer, y1, tr.p[k * 2 + 1]! + tr.n[k * 2 + 1]! * outer);
    uv.push(0, (i / N) * repeat, 1, (i / N) * repeat);
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------- game state (mutable, read by the HUD at 10 Hz) ----------
type Game = { x: number; z: number; h: number; va: number; speed: number; ti: number; lap: number; lapStart: number; lapTime: number; best: number | null; coins: number; half: boolean; started: boolean; steer: number; drift: boolean; taken: Set<number> };
const save = (actor: string, g: Game, car: string | null, off: string[]) => localStorage.setItem(`mod.race.${actor}`, JSON.stringify({ best: g.best, coins: g.coins, laps: g.lap, car, off }));
const load = (actor: string): { best: number | null; coins: number; laps: number; car: string | null; off: string[] } => {
  try { return { best: null, coins: 0, laps: 0, car: null, off: [], ...(JSON.parse(localStorage.getItem(`mod.race.${actor}`) ?? "{}") as object) }; } catch { return { best: null, coins: 0, laps: 0, car: null, off: [] }; }
};
const COINS = Array.from({ length: 48 }, (_, k) => ({ i: Math.floor((k / 48) * N) + 6, lat: Math.sin(k * 1.7) * (HALF - 2.4) }));

// ---------- scene pieces ----------
function Sky({ mood }: { mood: Mood }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(mood.skyTop) }, bottom: { value: new THREE.Color(mood.skyBottom) } },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y * 1.6 + 0.08, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.6)), 1.0); }",
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { mat.uniforms.top!.value.set(mood.skyTop); mat.uniforms.bottom!.value.set(mood.skyBottom); }, [mat, mood.skyTop, mood.skyBottom]);
  return <mesh material={mat} scale={900}><sphereGeometry args={[1, 32, 16]} /></mesh>;
}

function World({ tr, mood }: { tr: Track; mood: Mood }) {
  const road = useMemo(() => ribbon(tr, -HALF, HALF, 0.02, 0.02, 120), [tr]);
  const edges = useMemo(() => [ribbon(tr, HALF, HALF + 0.5, 0.06, 0.06), ribbon(tr, -HALF - 0.5, -HALF, 0.06, 0.06)], [tr]);
  const walls = useMemo(() => [ribbon(tr, HALF + 0.5, HALF + 0.5, 0, 0.8), ribbon(tr, -HALF - 0.5, -HALF - 0.5, 0.8, 0)], [tr]);
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = defaults.road.asphalt; g.fillRect(0, 0, 64, 256);
    g.fillStyle = defaults.road.dash; g.globalAlpha = 0.85; g.fillRect(31, 40, 2, 120);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  // Scenery placed away from the road (deterministic).
  const { trees, peaks } = useMemo(() => {
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const far = (x: number, z: number) => { let m = 1e9; for (let i = 0; i < N; i += 4) m = Math.min(m, Math.hypot(tr.p[i * 2]! - x, tr.p[i * 2 + 1]! - z)); return m; };
    const trees: [number, number, number][] = [];
    while (trees.length < 420) { const x = -320 + rnd() * 640, z = -220 + rnd() * 600; const d = far(x, z); if (d > HALF + 7 && d < 150) trees.push([x, z, 0.7 + rnd() * 1.3]); }
    const peaks = Array.from({ length: 44 }, (_, k) => { const a = (k / 44) * Math.PI * 2 + rnd(); const r = 430 + rnd() * 160; return [Math.cos(a) * r, Math.sin(a) * r + 60, 50 + rnd() * 110] as [number, number, number]; });
    return { trees, peaks };
  }, [tr]);
  const treeRef = useRef<THREE.InstancedMesh>(null), trunkRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    trees.forEach(([x, z, sc], i) => {
      m.compose(new THREE.Vector3(x, 3.6 * sc, z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc)); treeRef.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, 0.8 * sc, z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc)); trunkRef.current?.setMatrixAt(i, m);
    });
    if (treeRef.current) treeRef.current.instanceMatrix.needsUpdate = true;
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
  }, [trees]);
  const gates = useMemo(() => Array.from({ length: 10 }, (_, k) => { const i = Math.floor((k / 10) * N); return { x: tr.p[i * 2]!, z: tr.p[i * 2 + 1]!, r: Math.atan2(tr.t[i * 2]!, tr.t[i * 2 + 1]!), start: k === 0 }; }), [tr]);
  return (
    <>
      <Sky mood={mood} />
      {mood.stars && <Stars radius={500} depth={80} count={2600} factor={6} fade speed={0.4} />}
      <mesh position={[-260, 70, 620]}><sphereGeometry args={[58, 32, 16]} /><meshBasicMaterial color={mood.sun} toneMapped={false} fog={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[900, 48]} /><meshStandardMaterial color={mood.ground} roughness={1} /></mesh>
      <mesh geometry={road}><meshStandardMaterial map={tex} roughness={0.55} metalness={0.1} /></mesh>
      {edges.map((g, i) => <mesh key={i} geometry={g}><meshBasicMaterial color={mood.neon} toneMapped={false} /></mesh>)}
      {walls.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color={mood.ground} emissive={mood.neon} emissiveIntensity={0.35} side={THREE.DoubleSide} /></mesh>)}
      <instancedMesh ref={treeRef} args={[undefined, undefined, trees.length]}><coneGeometry args={[2.2, 6, 7]} /><meshStandardMaterial color={defaults.road.tree} roughness={0.9} flatShading /></instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]}><cylinderGeometry args={[0.35, 0.45, 1.6, 6]} /><meshStandardMaterial color={defaults.road.trunk} roughness={1} /></instancedMesh>
      {peaks.map(([x, z, h], i) => <mesh key={i} position={[x, h / 2 - 2, z]}><coneGeometry args={[h * 0.9, h, 5]} /><meshStandardMaterial color={defaults.road.mountain} roughness={1} flatShading /></mesh>)}
      {gates.map((g, i) => (
        <group key={i} position={[g.x, 0, g.z]} rotation-y={g.r}>
          {[-1, 1].map((s) => <mesh key={s} position={[s * (HALF + 1.4), 4, 0]}><boxGeometry args={[0.5, 8, 0.5]} /><meshStandardMaterial color={defaults.road.asphalt} metalness={0.6} roughness={0.4} /></mesh>)}
          <mesh position={[0, 8.1, 0]}><boxGeometry args={[HALF * 2 + 3.4, 0.45, 0.45]} /><meshBasicMaterial color={g.start ? defaults.road.dash : mood.neon} toneMapped={false} /></mesh>
        </group>
      ))}
    </>
  );
}

type PropSet = { id: string; name: string; count: number; side: string; parts: Part[] };
function Props({ tr, sets }: { tr: Track; sets: PropSet[] }) {
  return <>{sets.flatMap((s, si) => {
    const over = s.side === "over";
    const sides = over ? [0] : s.side === "left" ? [1] : s.side === "right" ? [-1] : [1, -1];
    const budget = Math.max(2, Math.floor(700 / Math.max(1, s.parts.length) / sides.length));
    const count = Math.max(1, Math.min(over ? 10 : 40, s.count, budget));
    return Array.from({ length: count }, (_, k) => sides.map((side) => {
      const i = (Math.floor(((k + 0.5) / count) * N) + si * 23) % N;
      const off = over ? 0 : side * (HALF + 5.5);
      const x = tr.p[i * 2]! + tr.n[i * 2]! * off, z = tr.p[i * 2 + 1]! + tr.n[i * 2 + 1]! * off;
      const r = over ? Math.atan2(tr.t[i * 2]!, tr.t[i * 2 + 1]!) : Math.atan2(-tr.n[i * 2]! * side, -tr.n[i * 2 + 1]! * side);
      return <group key={`${s.id}-${k}-${side}`} position={[x, 0, z]} rotation-y={r}><PartsModel parts={s.parts} castShadow={false} /></group>;
    }));
  })}</>;
}

function CoinField({ tr, game }: { tr: Track; game: React.RefObject<Game> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((st) => refs.current.forEach((m, k) => { if (m) { m.visible = !game.current.taken.has(k); m.rotation.y = st.clock.elapsedTime * 3 + k; } }));
  return <>{COINS.map((c, k) => (
    <mesh key={k} ref={(m) => { refs.current[k] = m; }} position={[tr.p[c.i * 2]! + tr.n[c.i * 2]! * c.lat, 1.1, tr.p[c.i * 2 + 1]! + tr.n[c.i * 2 + 1]! * c.lat]} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[0.7, 0.7, 0.16, 20]} /><meshStandardMaterial color={defaults.road.coin} emissive={defaults.road.coin} emissiveIntensity={1.4} metalness={1} roughness={0.25} toneMapped={false} />
    </mesh>
  ))}</>;
}

function Wheel({ x, z, front, game }: { x: number; z: number; front: boolean; game: React.RefObject<Game> }) {
  const steer = useRef<THREE.Group>(null), spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.x += (game.current.speed * dt) / 0.38; if (front && steer.current) steer.current.rotation.y = game.current.steer * 0.42; });
  return (
    <group ref={steer} position={[x, 0.38, z]}><group ref={spin}>
      <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.38, 0.38, 0.3, 22]} /><meshStandardMaterial color={defaults.road.tyre} roughness={0.85} /></mesh>
      <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.22, 0.22, 0.32, 8]} /><meshStandardMaterial color={defaults.road.rim} metalness={1} roughness={0.25} /></mesh>
    </group></group>
  );
}

function Driver({ tr, game, keys, parts, showroom, ca }: { tr: Track; game: React.RefObject<Game>; keys: React.RefObject<Record<string, boolean>>; parts: Part[]; showroom: boolean; ca: THREE.Vector2 }) {
  const car = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const look = useRef(new THREE.Vector3());
  useFrame((st, rawDt) => {
    const g = game.current, k = keys.current, dt = Math.min(rawDt, 0.05);
    const fwd = showroom ? 0 : (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0);
    const steer = showroom ? 0 : (k.a || k.arrowleft ? 1 : 0) - (k.d || k.arrowright ? 1 : 0);
    g.drift = !showroom && Boolean(k[" "]) && Math.abs(g.speed) > 12;
    if (fwd > 0 && !g.started) { g.started = true; g.lapStart = st.clock.elapsedTime; }
    g.speed += (fwd > 0 ? 30 : fwd < 0 ? (g.speed > 0 ? -55 : -14) : 0) * dt;
    g.speed -= g.speed * (g.drift ? 0.55 : 0.32) * dt;
    g.steer += (steer - g.steer) * Math.min(1, 9 * dt);
    g.h += g.steer * (g.drift ? 2.5 : 1.75) * Math.min(1, Math.abs(g.speed) / 16) * Math.sign(g.speed || 1) * dt;
    let d = g.h - g.va; d = Math.atan2(Math.sin(d), Math.cos(d));
    g.va += d * Math.min(1, (g.drift ? 1.9 : 7.5) * dt);
    // nearest track sample (local search), lateral offset, walls
    let best = 1e9, bi = g.ti;
    for (let o = -14; o <= 14; o++) { const i = (g.ti + o + N) % N; const dd = (tr.p[i * 2]! - g.x) ** 2 + (tr.p[i * 2 + 1]! - g.z) ** 2; if (dd < best) { best = dd; bi = i; } }
    g.ti = bi;
    const lat = (g.x - tr.p[bi * 2]!) * tr.n[bi * 2]! + (g.z - tr.p[bi * 2 + 1]!) * tr.n[bi * 2 + 1]!;
    const limit = HALF - 0.6;
    if (Math.abs(lat) > limit) { const push = (Math.abs(lat) - limit) * Math.sign(lat); g.x -= tr.n[bi * 2]! * push; g.z -= tr.n[bi * 2 + 1]! * push; g.speed *= 1 - Math.min(0.9, 2.2 * dt); }
    g.speed = Math.max(-14, Math.min(MAX, g.speed));
    g.x += Math.sin(g.va) * g.speed * dt; g.z += Math.cos(g.va) * g.speed * dt;
    // laps + coins
    const prog = bi / N;
    if (prog > 0.45 && prog < 0.6) g.half = true;
    if (g.half && prog < 0.05 && g.started) { g.half = false; g.lap += 1; const t = st.clock.elapsedTime - g.lapStart; g.best = g.best == null ? t : Math.min(g.best, t); g.lapStart = st.clock.elapsedTime; g.taken.clear(); g.coins += 10; }
    g.lapTime = g.started ? st.clock.elapsedTime - g.lapStart : 0;
    COINS.forEach((c, ci) => { if (g.taken.has(ci) || Math.abs(((c.i - bi + N + N / 2) % N) - N / 2) > 3) return; if (Math.abs(lat - c.lat) < 2.2) { g.taken.add(ci); g.coins += 1; } });
    // car visuals
    if (car.current) { car.current.position.set(g.x, 0, g.z); car.current.rotation.y = g.h; }
    if (body.current) { body.current.rotation.z = -g.steer * 0.05 * Math.min(1, g.speed / 30); body.current.position.y = Math.sin(st.clock.elapsedTime * 30) * 0.004 * (g.speed / MAX); }
    // camera: chase, or orbit in the showroom
    const sp = Math.max(0, g.speed) / MAX;
    if (showroom) {
      const a = st.clock.elapsedTime * 0.35;
      cam.position.lerp(new THREE.Vector3(g.x + Math.sin(a) * 7.5, 2.7, g.z + Math.cos(a) * 7.5), Math.min(1, 3 * dt));
      look.current.lerp(new THREE.Vector3(g.x, 0.9, g.z), Math.min(1, 5 * dt));
    } else {
      const back = g.va * 0.75 + g.h * 0.25;
      cam.position.lerp(new THREE.Vector3(g.x - Math.sin(back) * (8.5 + sp * 2.5), 3.4 + sp * 0.6, g.z - Math.cos(back) * (8.5 + sp * 2.5)), Math.min(1, 6 * dt));
      look.current.lerp(new THREE.Vector3(g.x + Math.sin(g.h) * 5, 1.2, g.z + Math.cos(g.h) * 5), Math.min(1, 10 * dt));
    }
    cam.lookAt(look.current);
    cam.fov += (58 + sp * 26 - cam.fov) * Math.min(1, 4 * dt); cam.updateProjectionMatrix();
    ca.set(0.0004 + sp * sp * 0.0022, 0.0004 + sp * sp * 0.0016);
  });
  return (
    <group ref={car}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} scale={[1.25, 2.5, 1]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color="black" transparent opacity={0.32} depthWrite={false} /></mesh>
      <group ref={body}><PartsModel parts={parts} castShadow={false} /></group>
      {[[0.92, 1.32], [-0.92, 1.32], [0.92, -1.32], [-0.92, -1.32]].map(([x, z]) => <Wheel key={`${x}${z}`} x={x!} z={z!} front={z! > 0} game={game} />)}
    </group>
  );
}

// ---------- HUD + mods drawer ----------
const fmt = (t: number | null) => (t == null ? "--:--.-" : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`);
type MarketItem = { digest: string; kind: string; title: string; description: string; creator: { name: string }; inheritPrice: number; inherits: number };

export default function Race({ actor }: { actor: string }) {
  const tr = useMemo(buildTrack, []);
  const saved = useMemo(() => load(actor), [actor]);
  const game = useRef<Game>({ x: tr.p[0]!, z: tr.p[1]!, h: Math.atan2(tr.t[0]!, tr.t[1]!), va: Math.atan2(tr.t[0]!, tr.t[1]!), speed: 0, ti: 0, lap: saved.laps, lapStart: 0, lapTime: 0, best: saved.best, coins: saved.coins, half: false, started: false, steer: 0, drift: false, taken: new Set() });
  const keys = useRef<Record<string, boolean>>({});
  const ca = useMemo(() => new THREE.Vector2(0.0005, 0.0005), []);
  const [hud, setHud] = useState({ kmh: 0, lap: saved.laps, time: 0, best: saved.best, coins: saved.coins, x: tr.p[0]!, z: tr.p[1]!, started: false, drift: false });
  const [drawer, setDrawer] = useState<null | "garage" | "market">(null);
  const [carId, setCarId] = useState<string | null>(saved.car);
  const [off, setOff] = useState<string[]>(saved.off);
  const [market, setMarket] = useState<MarketItem[] | null>(null);
  const { host, installs, openAsk, refresh, justInstalled, clearJustInstalled, toast, balance } = useMod();

  // Mod content: cars and scenery MOD wrote for this player (validated before rendering).
  const carMods = useContent("garage.addCar");
  const propMods = useContent("track.addProps");
  const cars = useMemo(() => [{ id: null as string | null, name: defaults.car.name, parts: sanitizeParts(defaults.car.parts) },
    ...carMods.map((c) => ({ id: c.digest as string | null, name: String((c.args as { name?: string }).name ?? c.title).slice(0, 32), parts: sanitizeParts((c.args as { parts?: unknown }).parts, 60, 4) })).filter((c) => c.parts.length >= 3)], [carMods]);
  const propSets = useMemo<PropSet[]>(() => propMods.map((c) => { const a = c.args as { name?: string; count?: number; side?: string; parts?: unknown }; return { id: c.digest, name: String(a.name ?? c.title).slice(0, 32), count: Math.round(Number(a.count) || 12), side: String(a.side ?? "both"), parts: sanitizeParts(a.parts, 40, 12) }; }).filter((s) => s.parts.length), [propMods]);
  const car = cars.find((c) => c.id === carId) ?? cars[0]!;
  const moodMod = useSettingValue<Partial<Mood>>("world.mood");
  const mood = useMemo<Mood>(() => { const m = { ...defaults.mood } as Mood; for (const k of ["skyTop", "skyBottom", "fog", "sun", "ground", "neon"] as const) if (hexOk(moodMod?.[k])) m[k] = moodMod![k]!; if (typeof moodMod?.stars === "boolean") m.stars = moodMod.stars; return m; }, [moodMod]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "TEXTAREA") return; keys.current[e.key.toLowerCase()] = true; if (e.key === " " || e.key.startsWith("Arrow")) e.preventDefault(); if (e.key.toLowerCase() === "m") setDrawer((d) => (d ? null : "garage")); };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    addEventListener("keydown", down); addEventListener("keyup", up);
    const t = setInterval(() => { const g = game.current; setHud({ kmh: Math.round(Math.abs(g.speed) * 3.6), lap: g.lap, time: g.lapTime, best: g.best, coins: g.coins, x: g.x, z: g.z, started: g.started, drift: g.drift }); }, 100);
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); clearInterval(t); };
  }, []);
  useEffect(() => save(actor, game.current, carId, off), [actor, carId, off, hud.lap, hud.coins]);

  // A mod installed just now: drive the new car straight away (in the showroom); new scenery switches on.
  useEffect(() => {
    if (!justInstalled) return;
    if (carMods.some((c) => c.digest === justInstalled)) { setCarId(justInstalled); setDrawer("garage"); clearJustInstalled(); }
    else if (propMods.some((c) => c.digest === justInstalled)) { setOff((o) => o.filter((x) => x !== justInstalled)); clearJustInstalled(); }
  }, [justInstalled, carMods, propMods, clearJustInstalled]);
  useEffect(() => { if (drawer === "market") void fetch(`/api/market?app=${host}`).then((r) => r.json()).then((j: { items: MarketItem[] }) => setMarket(j.items)).catch(() => setMarket([])); }, [drawer, host, installs.length]);

  const mini = useMemo(() => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < N; i++) { x0 = Math.min(x0, tr.p[i * 2]!); x1 = Math.max(x1, tr.p[i * 2]!); z0 = Math.min(z0, tr.p[i * 2 + 1]!); z1 = Math.max(z1, tr.p[i * 2 + 1]!); } const s = 100 / Math.max(x1 - x0, z1 - z0); const map = (x: number, z: number) => [8 + (x1 - x) * s, 8 + (z1 - z) * s] as const; return { map, path: Array.from({ length: N / 4 }, (_, k) => map(tr.p[k * 8]!, tr.p[k * 8 + 1]!).join(",")).join(" ") }; }, [tr]);
  const [mx, mz] = mini.map(hud.x, hud.z);
  const panel = "pointer-events-auto rounded-mod border border-line bg-surface/85 text-ink shadow-lg backdrop-blur-md";
  const owned = new Set(installs.map((i) => i.digest));

  return (
    <div className="relative h-full w-full overflow-hidden bg-bg text-ink">
      <Canvas flat dpr={[1, 1.75]} camera={{ fov: 60, near: 0.3, far: 2000, position: [0, 6, -12] }} gl={{ antialias: false, powerPreference: "high-performance" }}>
        <fog attach="fog" args={[mood.fog, 60, 620]} />
        <hemisphereLight args={[mood.skyBottom, mood.ground, 0.9]} />
        <directionalLight position={[-120, 90, 260]} intensity={2.2} color={mood.sun} />
        <ambientLight intensity={0.25} />
        <Environment resolution={128} frames={1}>
          <color attach="background" args={[mood.skyTop]} />
          <Lightformer form="rect" intensity={5} color={mood.sun} position={[-6, 4, 10]} scale={[10, 6, 1]} />
          <Lightformer form="rect" intensity={3} color={mood.neon} position={[8, 2, -4]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={2} color={mood.skyBottom} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        </Environment>
        <World tr={tr} mood={mood} />
        <Props tr={tr} sets={propSets.filter((s) => !off.includes(s.id))} />
        <CoinField tr={tr} game={game} />
        <Driver tr={tr} game={game} keys={keys} parts={car.parts} showroom={drawer !== null} ca={ca} />
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={1.05} luminanceThreshold={0.85} luminanceSmoothing={0.25} />
          <ChromaticAberration offset={ca} radialModulation modulationOffset={0.35} />
          <Vignette eskil={false} offset={0.22} darkness={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <SMAA />
        </EffectComposer>
      </Canvas>

      {/* HUD (token roles, so MOD themes restyle it) */}
      <div className="pointer-events-none absolute inset-0 flex flex-col p-4">
        <div className="pointer-events-auto mx-auto -mt-4 w-full max-w-md empty:hidden"><StageBar /></div>
        <div className="flex items-start justify-between gap-3">
          <div className={`${panel} px-4 py-2.5`}>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted"><Flag size={13} /> Lap {hud.lap + 1}</div>
            <div className="font-mono text-2xl font-bold tabular-nums">{fmt(hud.time)}</div>
            <div className="font-mono text-xs text-muted">Best {fmt(hud.best)}</div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`${panel} flex items-center gap-1.5 px-3 py-2 text-sm font-semibold`}><Coins size={15} className="text-accent" /> {hud.coins}</div>
            <button onClick={() => setDrawer((d) => (d ? null : "garage"))} className={`${panel} flex items-center gap-1.5 px-3 py-2 text-sm font-semibold`}><Store size={15} /> Mods</button>
            <div data-slot="header.actions" className={`${panel} p-1`}><HeaderActions /></div>
          </div>
        </div>
        {!hud.started && !drawer && <div className={`${panel} mx-auto mt-3 px-5 py-3 text-center text-sm`}><b>W / ↑</b> drive · <b>A D</b> steer · <b>Space</b> drift · <b>M</b> mods<div className="mt-0.5 text-xs text-muted">Tap ✨ and ask for any car, scenery or look.</div></div>}
        <div className="flex-1" />

        <div className="flex items-end justify-between">
          <div data-region="hud.minimap" className={`${panel} p-1.5`}>
            <svg viewBox="0 0 116 116" className="h-28 w-28"><polygon points={mini.path} fill="none" stroke="var(--mod-text-muted)" strokeWidth="3" strokeLinejoin="round" /><circle cx={mx} cy={mz} r="4.5" fill="var(--mod-accent)" stroke="var(--mod-surface)" strokeWidth="1.5" /></svg>
          </div>
          <div data-region="hud.speed" className={`${panel} flex items-center gap-3 px-5 py-3`}>
            <Gauge size={26} className={hud.drift ? "text-accent" : "text-muted"} />
            <div><div className="font-mono text-4xl font-bold leading-none tabular-nums">{hud.kmh}</div><div className="text-[10px] font-semibold uppercase tracking-widest text-muted">{hud.drift ? "drifting" : "km/h"}</div></div>
            <div className="h-12 w-2 overflow-hidden rounded-full bg-surface2"><div className="w-full rounded-full bg-accent transition-[height]" style={{ height: `${Math.min(100, (hud.kmh / (MAX * 3.6)) * 100)}%`, marginTop: `${100 - Math.min(100, (hud.kmh / (MAX * 3.6)) * 100)}%` }} /></div>
          </div>
        </div>
      </div>

      {/* Mods drawer: garage (what you own) + market (what others made) + create your own */}
      {drawer && (
        <aside className={`${panel} absolute bottom-4 right-4 top-20 flex w-[340px] max-w-[calc(100%-2rem)] flex-col overflow-hidden`} aria-label="Mods">
          <div className="flex items-center gap-1 border-b border-line p-2">
            {(["garage", "market"] as const).map((t) => <button key={t} onClick={() => setDrawer(t)} aria-pressed={drawer === t} className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${drawer === t ? "bg-accent text-on-accent" : "text-muted"}`}>{t}</button>)}
            <span className="ml-auto text-xs text-muted">{balance ?? "…"} credits</span>
            <button aria-label="Close mods" onClick={() => setDrawer(null)} className="grid h-8 w-8 place-items-center rounded-full text-muted"><X size={16} /></button>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
            {drawer === "garage" ? (
              <>
                <section>
                  <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><Car size={13} /> Cars</h3>
                  <div className="space-y-1.5">{cars.map((c) => (
                    <button key={c.id ?? "default"} onClick={() => setCarId(c.id)} aria-pressed={car.id === c.id} className={`flex w-full items-center gap-2 rounded-mod border px-3 py-2 text-left text-sm ${car.id === c.id ? "border-accent ring-2 ring-accent" : "border-line"}`}>
                      <span className="flex -space-x-1">{[...new Set(c.parts.map((p) => p.color))].slice(0, 4).map((col) => <span key={col} className="h-4 w-4 rounded-full border border-line" style={{ background: col }} />)}</span>
                      <span className="flex-1 truncate font-medium">{c.name}</span>
                      <span className="text-[11px] text-muted">{car.id === c.id ? "Driving" : c.id ? "✨ mod" : "stock"}</span>
                    </button>
                  ))}</div>
                </section>
                <section>
                  <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><Trees size={13} /> Scenery</h3>
                  {propSets.length === 0 && <p className="text-xs text-muted">No scenery mods yet.</p>}
                  <div className="space-y-1.5">{propSets.map((s) => { const on = !off.includes(s.id); return (
                    <button key={s.id} onClick={() => setOff((o) => (on ? [...o, s.id] : o.filter((x) => x !== s.id)))} aria-pressed={on} className={`flex w-full items-center justify-between rounded-mod border px-3 py-2 text-left text-sm ${on ? "border-accent" : "border-line opacity-70"}`}>
                      <span className="truncate font-medium">{s.name}</span><span className="text-[11px] text-muted">{on ? "On" : "Off"}</span>
                    </button>
                  ); })}</div>
                </section>
              </>
            ) : (
              <section className="space-y-1.5">
                {market === null && <p className="text-xs text-muted">Loading the market…</p>}
                {market?.length === 0 && <p className="text-xs text-muted">Nothing here yet. Be the first to make something.</p>}
                {market?.map((m) => (
                  <div key={m.digest} className="rounded-mod border border-line px-3 py-2">
                    <div className="flex items-center gap-2"><span className="flex-1 truncate text-sm font-semibold">{m.title}</span>
                      {owned.has(m.digest) ? <span className="text-[11px] text-muted">Owned</span> : (
                        <button className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent" onClick={async () => { const r = await inheritMod(actor, host, m.digest); if (r.error) toast(r.error); else { toast(`Got "${m.title}"`); await refresh(); if (m.kind === "content") setCarId(m.digest); } }}>Get · {m.inheritPrice}</button>
                      )}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-muted">by {m.creator.name} · {m.inherits} installs · {m.description}</div>
                  </div>
                ))}
              </section>
            )}
          </div>
          <div className="border-t border-line p-3">
            <button onClick={openAsk} className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-semibold text-on-accent"><Sparkles size={15} /> Create your own</button>
            <p className="mt-1.5 text-center text-[11px] text-muted">“a rubber duck car” · “palm trees along the track” · “make it a snowy night” · “HUD like Cyberpunk”</p>
          </div>
        </aside>
      )}
    </div>
  );
}
