// 3D "parts" models: a model is a list of simple shapes with a finish. MOD writes them as data (no GPU, no image
// model, seconds) and the game renders them with physical materials, so every generated car or prop gets the same
// lighting, reflections and bloom as the built-in ones. Everything is validated and clamped before it reaches three.js.
import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export const SHAPES = ["box", "cylinder", "sphere", "cone", "capsule", "torus", "wedge"] as const;
export const FINISHES = ["paint", "metal", "matte", "glass", "glow"] as const;
export type Part = { shape: (typeof SHAPES)[number]; size: [number, number, number]; pos: [number, number, number]; rot: [number, number, number]; color: string; finish: (typeof FINISHES)[number] };

const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const vec = (v: unknown, lo: number, hi: number, d: number): [number, number, number] => { const a = Array.isArray(v) ? v : []; return [num(a[0], lo, hi, d), num(a[1], lo, hi, d), num(a[2], lo, hi, d)]; };

/** Untrusted spec → safe parts (whitelisted shapes/finishes, clamped numbers, hex colours only, capped count). */
export function sanitizeParts(input: unknown, max = 60, reach = 12): Part[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, max).flatMap((raw) => {
    const p = raw as Record<string, unknown>;
    const shape = SHAPES.find((s) => s === p?.shape);
    const color = typeof p?.color === "string" && /^#[0-9a-fA-F]{6}$/.test(p.color) ? p.color : null;
    if (!shape || !color) return [];
    return [{ shape, color, size: vec(p.size, 0.02, reach * 2, 0.5), pos: vec(p.pos, -reach, reach, 0), rot: vec(p.rot, -360, 360, 0), finish: FINISHES.find((f) => f === p.finish) ?? "paint" }];
  });
}

const wedgeGeometry = (() => {
  // Triangular prism in a unit box: full height at the back (-Z), sloping down to the front (+Z).
  const g = new THREE.BufferGeometry();
  const v = [-0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5];
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setIndex([0, 2, 1, 0, 3, 2, 0, 1, 5, 0, 5, 4, 3, 4, 5, 3, 5, 2, 0, 4, 3, 1, 2, 5]);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
})();

function Material({ color, finish }: { color: string; finish: Part["finish"] }) {
  if (finish === "glow") return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.6} toneMapped={false} />;
  if (finish === "glass") return <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.05} transparent opacity={0.78} clearcoat={1} envMapIntensity={1.6} />;
  if (finish === "metal") return <meshStandardMaterial color={color} metalness={1} roughness={0.22} envMapIntensity={1.4} />;
  if (finish === "matte") return <meshStandardMaterial color={color} metalness={0} roughness={0.9} />;
  return <meshPhysicalMaterial color={color} metalness={0.35} roughness={0.32} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={1.3} />;
}

export function PartsModel({ parts, castShadow = true }: { parts: Part[]; castShadow?: boolean }) {
  const deg = Math.PI / 180;
  const nodes = useMemo(() => parts.map((p, i) => {
    const [sx, sy, sz] = p.size;
    const common = { position: p.pos, rotation: [p.rot[0] * deg, p.rot[1] * deg, p.rot[2] * deg] as [number, number, number], castShadow };
    const mat = <Material color={p.color} finish={p.finish} />;
    if (p.shape === "box") return <RoundedBox key={i} args={[sx, sy, sz]} radius={Math.min(0.12, sx / 4, sy / 4, sz / 4)} smoothness={3} {...common}>{mat}</RoundedBox>;
    if (p.shape === "wedge") return <mesh key={i} geometry={wedgeGeometry} scale={[sx, sy, sz]} {...common}>{mat}</mesh>;
    if (p.shape === "sphere") return <mesh key={i} scale={[sx, sy, sz]} {...common}><sphereGeometry args={[0.5, 28, 20]} />{mat}</mesh>;
    if (p.shape === "cone") return <mesh key={i} scale={[sx, sy, sz]} {...common}><coneGeometry args={[0.5, 1, 28]} />{mat}</mesh>;
    if (p.shape === "torus") return <mesh key={i} {...common} rotation={[common.rotation[0] + Math.PI / 2, common.rotation[1], common.rotation[2]]}><torusGeometry args={[Math.max(0.02, sx / 2 - sy / 2), Math.max(0.01, sy / 2), 14, 36]} />{mat}</mesh>;
    if (p.shape === "capsule") return <mesh key={i} {...common}><capsuleGeometry args={[sx / 2, Math.max(0.01, sy - sx), 8, 20]} />{mat}</mesh>;
    return <mesh key={i} scale={[sx, sy, sz]} {...common}><cylinderGeometry args={[0.5, 0.5, 1, 28]} />{mat}</mesh>;
  }), [parts, castShadow]); // eslint-disable-line react-hooks/exhaustive-deps
  return <group>{nodes}</group>;
}

/** The shared part vocabulary, as MOD reads it. */
export const PARTS_SPEC = [
  "A model is a list of PARTS. Units are metres. Axes: +Y up, +Z forward, +X right. Each part: { shape, size:[x,y,z], pos:[x,y,z] (its centre), rot:[x,y,z] in degrees (optional), color:'#rrggbb', finish }.",
  "Shapes: box (size = width x, height y, length z; edges are softly rounded) · sphere (size = diameters, so unequal values make an ellipsoid/egg) · cylinder (size = [diameter, height, diameter], axis along Y; rot [90,0,0] lays it along Z, rot [0,0,90] along X) · capsule (pill, same sizing as cylinder) · cone (size = [diameter, height, diameter], tip up) · torus (ring lying flat: size = [outer diameter, tube thickness, outer diameter]; rot [90,0,0] stands it up facing Z) · wedge (ramp filling its box: full height at the back -Z, sloping to nothing at the front +Z; rot [0,180,0] flips it).",
  "Finishes: paint (glossy clear-coated colour) · metal (chrome/steel) · matte (rubber, plastic, fabric, wood) · glass (dark tinted windows, visors) · glow (emissive light that blooms: headlights, tail lights, neon, LEDs, flames).",
  "Craft: block out the big recognisable silhouette first with a few large parts, then add medium forms, then small details. Overlap parts slightly so there are no gaps. Keep it symmetric in X unless the subject isn't. Use 2-4 colours that work together plus small glow accents. 14-45 parts; more parts = more detail.",
].join(" ");
