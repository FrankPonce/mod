// MOD demo video scene. Deterministic: window.renderAt(t) draws the frame at time t (seconds).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ---------- timeline (beat starts in seconds; overridable by timeline.json) ----------
let BEATS = { hook: 0, problem: 5, title: 10, invent: 15, inherit: 33, anything: 51, how: 60, economy: 76, claim: 104, close: 111, end: 120 };
try { const r = await fetch("./timeline.json", { cache: "no-store" }); if (r.ok) BEATS = { ...BEATS, ...(await r.json()) }; } catch {}
const ORDER = ["hook", "problem", "title", "invent", "inherit", "anything", "how", "economy", "claim", "close", "end"];
const B = {};
ORDER.slice(0, -1).forEach((k, i) => { B[k] = { s: BEATS[k], d: BEATS[ORDER[i + 1]] - BEATS[k] }; });
B.end = { s: BEATS.end, d: 1 };
const at = (beat, f) => B[beat].s + f * B[beat].d;
window.DURATION = BEATS.end;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const outExpo = (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, x) => a + (b - a) * x;

// keyframe interpolation: keys = [[time, {x,y,z,rx,ry,rz,s}], ...]
function kf(t, keys, ease = io) {
  if (t <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t < t1) { const x = (keys[i + 1][2] || ease)(seg(t, t0, t1)); const o = {}; for (const k in b) o[k] = lerp(a[k] ?? b[k], b[k], x); return o; }
  }
  return { ...keys[keys.length - 1][1] };
}

// ---------- three ----------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(30, 1920 / 1080, 0.1, 100);
camera.position.set(0, 0, 6.2);
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
const rimP = new THREE.PointLight(0xff7ad9, 30, 20); rimP.position.set(-4, 1, -1); scene.add(rimP);
const rimC = new THREE.PointLight(0x7cf7ff, 30, 20); rimC.position.set(4, -1, -1); scene.add(rimC);

// textures
const loader = new THREE.TextureLoader();
const TEX = {};
const names = ["leo-chat", "leo-ask", "leo-quote", "leo-tray", "leo-sent", "mia-chat", "mia-gift", "mia-sticker", "sam-home", "sam-speaking", "leo-palabra-home", "leo-palabra-ask", "leo-palabra-quote", "bus", "market", "pet-pirate-quote", "pet-wardrobe", "pet-mole-play", "dark-on"];
const building = []; for (let i = 0; i < 14; i++) building.push("leo-building-" + String(i).padStart(2, "0"));
await Promise.all([...names, ...building].map((n) => new Promise((res) => loader.load(`../capture/${n}.png`, (tx) => {
  tx.colorSpace = THREE.NoColorSpace; tx.anisotropy = 8; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; TEX[n] = tx; res();
}, undefined, () => { console.warn("missing", n); res(); }))));

const SW = 0.92, SH = SW * 844 / 390, PW = SW + 0.075, PH = SH + 0.085;
const screenMat = () => new THREE.ShaderMaterial({
  uniforms: { a: { value: null }, b: { value: null }, m: { value: 0 }, glare: { value: 0 }, dim: { value: 1 } },
  transparent: true,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform sampler2D a; uniform sampler2D b; uniform float m; uniform float glare; uniform float dim; varying vec2 vUv;
    float rbox(vec2 p, vec2 h, float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
    void main(){
      vec2 P = (vUv-.5)*vec2(${PW.toFixed(4)},${PH.toFixed(4)});
      float outer = rbox(P, vec2(${(PW / 2).toFixed(4)},${(PH / 2).toFixed(4)}), .135);
      if (outer > 0.) discard;
      float inner = rbox(P, vec2(${(SW / 2).toFixed(4)},${(SH / 2).toFixed(4)}), .1);
      vec3 col = vec3(.008,.008,.012);
      if (inner < 0.) {
        vec2 uv = P/vec2(${SW.toFixed(4)},${SH.toFixed(4)})+.5;
        vec3 ca = texture2D(a, uv).rgb; vec3 cb = texture2D(b, uv).rgb;
        col = mix(ca, cb, m) * dim;
        float d = (uv.x + (1.-uv.y)*.55) - glare*2.2 + .3;
        col += vec3(1.)*.22*smoothstep(.12,.0,abs(d)) ;
        col += vec3(1.)*.05*(1.-uv.y);
        float isl = rbox(P - vec2(0., ${(SH / 2 - 0.052).toFixed(4)}), vec2(.1,.029), .029);
        if (isl < 0.) col = vec3(.006);
      }
      gl_FragColor = vec4(col, 1.);
    }`,
});

function makePhone(tint = 0xe6e8ff) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(PW + 0.028, PH + 0.028, 0.085, 8, 0.15),
    new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0.9, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), screenMat());
  scr.position.z = 0.0435;
  const back = new THREE.Mesh(new THREE.CircleGeometry(0.16, 48), new THREE.MeshPhysicalMaterial({ color: 0x0c0c10, metalness: 0.6, roughness: 0.08, clearcoat: 1 }));
  back.position.set(-0.22, 0.78, -0.044); back.rotation.y = Math.PI;
  g.add(body, scr, back);
  g.userData.scr = scr;
  scene.add(g);
  return g;
}
const MW = 3.3, MH = MW * 1800 / 2880;
const panel = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.ShaderMaterial({
  uniforms: { a: { value: null }, glare: { value: 0 }, op: { value: 1 } }, transparent: true,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D a; uniform float glare; uniform float op; varying vec2 vUv;
    float rbox(vec2 p, vec2 h, float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
    void main(){ vec2 P=(vUv-.5)*vec2(${MW.toFixed(3)},${MH.toFixed(3)}); float d=rbox(P, vec2(${(MW / 2).toFixed(3)},${(MH / 2).toFixed(3)}), .09);
      if(d>0.) discard; vec3 c=texture2D(a,vUv).rgb; float e=smoothstep(-.025,0.,d); c=mix(c, vec3(1.,.8,1.), e*.9);
      float g=(vUv.x+(1.-vUv.y)*.5)-glare*2.2+.3; c+=.18*smoothstep(.1,0.,abs(g)); gl_FragColor=vec4(c,op); }`,
}));
scene.add(panel);
const leo = makePhone(0x2b2e37), mia = makePhone(0x4a2b40), sam = makePhone(0x233a40);

// screen schedules: [time, textureName, crossfadeSeconds]
const SCHED = {
  leo: [
    [0, "leo-chat"], [at("problem", 0.45), "leo-ask", 0.4], [at("invent", 0), "leo-quote", 0.3],
    ...building.map((n, i) => [at("invent", 0.16) + i * (at("invent", 0.5) - at("invent", 0.16)) / building.length, n, 0.12]),
    [at("invent", 0.5), "leo-tray", 0.3], [at("invent", 0.82), "leo-sent", 0.3],
    [at("inherit", 0.06), "leo-palabra-ask", 0.05], [at("inherit", 0.2), "leo-palabra-quote", 0.35],
    [at("anything", 0.06), "bus", 0.05], [at("how", 0.0), "leo-sent", 0.3], [at("claim", 0), "leo-sent", 0.1],
  ],
  mia: [[0, "mia-chat"], [at("invent", 0.5), "mia-gift", 0.1], [at("invent", 0.84), "mia-sticker", 0.3], [at("anything", 0.3), "pet-pirate-quote", 0.05], [at("anything", 0.47), "pet-wardrobe", 0.35], [at("anything", 0.7), "pet-mole-play", 0.05], [at("claim", 0.0), "dark-on", 0.05]],
  sam: [[0, "sam-home"], [at("inherit", 0.5), "sam-speaking", 0.1]],
};
function screenAt(name, t) {
  const s = SCHED[name]; let i = 0;
  while (i + 1 < s.length && s[i + 1][0] <= t) i++;
  const cur = s[i], prev = s[Math.max(0, i - 1)];
  const m = i === 0 ? 1 : seg(t, cur[0], cur[0] + (cur[2] ?? 0.3));
  return [TEX[prev[1]] || TEX[cur[1]], TEX[cur[1]], m];
}

// phone motion keyframes
const HIDE = { x: 0, y: -4.5, z: 0, rx: 0.3, ry: 0, rz: 0, s: 1 };
const LEO = [
  [at("problem", -0.25), { x: 0.2, y: 4.2, z: 0, rx: -0.5, ry: -6.6, rz: 0.2, s: 1 }],
  [at("problem", 0.25), { x: 0.9, y: 0, z: 0, rx: 0.05, ry: -0.28, rz: 0, s: 1 }, outExpo],
  [at("problem", 1), { x: 0.9, y: 0, z: 0.3, rx: 0.03, ry: -0.22, rz: 0, s: 1 }],
  [at("title", 0.3), { x: 3.4, y: -0.2, z: -1.5, rx: 0, ry: -1.1, rz: 0.1, s: 1 }],
  [at("title", 0.85), { x: 3.4, y: -0.2, z: -1.5, rx: 0, ry: -1.1, rz: 0.1, s: 1 }],
  [at("invent", 0.05), { x: 0.85, y: 0, z: 0.4, rx: 0.02, ry: -0.2, rz: 0, s: 1 }, outExpo],
  [at("invent", 0.48), { x: 0.75, y: 0, z: 0.55, rx: 0.02, ry: -0.16, rz: 0, s: 1 }],
  [at("invent", 0.56), { x: -0.05, y: 0, z: 0.1, rx: 0.02, ry: 0.22, rz: 0, s: 1 }],
  [at("invent", 1), { x: -0.05, y: 0, z: 0.1, rx: 0.02, ry: 0.18, rz: 0, s: 1 }],
  [at("inherit", 0.0), { x: 0.0, y: 0, z: 0.2, rx: 0, ry: 0, rz: 0, s: 1 }],
  [at("inherit", 0.12), { x: 0.0, y: 0, z: 0.35, rx: 0, ry: Math.PI * 2, rz: 0, s: 1 }],
  [at("inherit", 0.45), { x: 0.0, y: 0, z: 0.5, rx: 0.02, ry: Math.PI * 2 - 0.1, rz: 0, s: 1 }],
  [at("inherit", 0.55), { x: -0.7, y: 0, z: 0.2, rx: 0.02, ry: Math.PI * 2 + 0.2, rz: 0, s: 1 }],
  [at("inherit", 1), { x: -0.7, y: 0, z: 0.25, rx: 0.02, ry: Math.PI * 2 + 0.16, rz: 0, s: 1 }],
  [at("anything", 0.0), { x: -0.2, y: 0, z: 0.3, rx: 0, ry: Math.PI * 4, rz: 0, s: 1 }],
  [at("anything", 0.08), { x: -0.9, y: 0, z: 0.2, rx: 0.02, ry: Math.PI * 4 + 0.25, rz: 0, s: 1 }, outExpo],
  [at("anything", 0.28), { x: -0.9, y: 0, z: 0.2, rx: 0.02, ry: Math.PI * 4 + 0.2, rz: 0, s: 1 }],
  [at("anything", 0.36), { x: -0.9, y: -4.7, z: 0.2, rx: 0.3, ry: Math.PI * 4 + 0.2, rz: 0, s: 1 }],
  [at("how", 0.08), { x: 0, y: -4.7, z: -2, rx: 0.4, ry: Math.PI * 4, rz: 0, s: 1 }],
  [at("claim", 0.0), { x: 0, y: -4.7, z: -2, rx: 0.4, ry: Math.PI * 4, rz: 0, s: 1 }],
  [at("claim", 0.25), { x: -1.65, y: -0.45, z: -0.4, rx: 0.05, ry: Math.PI * 4 + 0.35, rz: 0, s: 1 }, outExpo],
  [at("close", 0.0), { x: -1.65, y: -0.45, z: -0.4, rx: 0.05, ry: Math.PI * 4 + 0.35, rz: 0, s: 1 }],
  [at("close", 0.18), { x: -1.65, y: -4.8, z: -0.4, rx: 0.3, ry: Math.PI * 4 + 0.35, rz: 0, s: 1 }],
];
const OFFR = { x: 4.5, y: 0, z: -0.5, rx: 0, ry: -1.2, rz: 0, s: 1 };
const MIA = [
  [0, OFFR], [at("invent", 0.5), { x: 4.5, y: 0, z: -0.5, rx: 0, ry: -1.2, rz: 0, s: 1 }],
  [at("invent", 0.58), { x: 1.35, y: 0, z: 0.1, rx: 0.02, ry: -0.24, rz: 0, s: 1 }, outExpo],
  [at("invent", 1), { x: 1.35, y: 0, z: 0.1, rx: 0.02, ry: -0.2, rz: 0, s: 1 }],
  [at("inherit", 0.06), { x: 4.5, y: 0, z: -0.5, rx: 0, ry: -1.2, rz: 0, s: 1 }],
  [at("anything", 0.28), { x: 4.5, y: 0, z: -0.5, rx: 0, ry: -1.2, rz: 0, s: 1 }],
  [at("anything", 0.38), { x: -0.6, y: 0, z: 0.3, rx: 0.02, ry: 0.22, rz: 0, s: 1 }, outExpo],
  [at("anything", 0.66), { x: -0.6, y: 0, z: 0.35, rx: 0.02, ry: 0.18, rz: 0, s: 1 }],
  [at("anything", 0.73), { x: -0.6, y: 0, z: 0.35, rx: 0.02, ry: 0.18 + Math.PI * 2, rz: 0, s: 1 }],
  [at("anything", 1), { x: -0.6, y: 0, z: 0.35, rx: 0.02, ry: 0.22 + Math.PI * 2, rz: 0, s: 1 }],
  [at("how", 0.08), { x: -0.6, y: -4.7, z: -2, rx: 0.4, ry: Math.PI * 2, rz: 0, s: 1 }],
  [at("claim", 0.05), { x: 0, y: -4.7, z: -2, rx: 0.4, ry: 0, rz: 0, s: 1 }],
  [at("claim", 0.3), { x: 0, y: -0.45, z: -0.2, rx: 0.05, ry: 0, rz: 0, s: 1 }, outExpo],
  [at("close", 0.03), { x: 0, y: -0.45, z: -0.2, rx: 0.05, ry: 0, rz: 0, s: 1 }],
  [at("close", 0.2), { x: 0, y: -4.8, z: -0.2, rx: 0.3, ry: 0, rz: 0, s: 1 }],
];
const SAM = [
  [0, OFFR], [at("inherit", 0.48), { x: 4.5, y: 0, z: -0.5, rx: 0, ry: -1.2, rz: 0, s: 1 }],
  [at("inherit", 0.56), { x: 0.75, y: 0, z: 0.25, rx: 0.02, ry: -0.24, rz: 0, s: 1 }, outExpo],
  [at("inherit", 1), { x: 0.75, y: 0, z: 0.25, rx: 0.02, ry: -0.2, rz: 0, s: 1 }],
  [at("anything", 0.08), { x: 4.5, y: 0, z: -0.5, rx: 0, ry: -1.2, rz: 0, s: 1 }],
  [at("claim", 0.0), OFFR], [at("claim", 0.001), { x: 1.65, y: -4.7, z: -0.4, rx: 0.3, ry: -0.35, rz: 0, s: 1 }],
  [at("claim", 0.1), { x: 0, y: -4.7, z: -2, rx: 0.4, ry: 0, rz: 0, s: 1 }],
  [at("claim", 0.35), { x: 1.65, y: -0.45, z: -0.4, rx: 0.05, ry: -0.35, rz: 0, s: 1 }, outExpo],
  [at("close", 0.06), { x: 1.65, y: -0.45, z: -0.4, rx: 0.05, ry: -0.35, rz: 0, s: 1 }],
  [at("close", 0.22), { x: 1.65, y: -4.8, z: -0.4, rx: 0.3, ry: -0.35, rz: 0, s: 1 }],
];
const SAM_CLAIM_TEX = "sam-speaking";
const PANEL = [
  [0, { x: 5, y: 0.2, z: -1, rx: 0, ry: -0.9, rz: 0, s: 1 }],
  [at("economy", 0.0), { x: 5, y: 0.2, z: -1, rx: 0, ry: -0.9, rz: 0, s: 1 }],
  [at("economy", 0.06), { x: -0.95, y: -0.12, z: 0, rx: 0.06, ry: 0.32, rz: 0, s: 1 }, outExpo],
  [at("economy", 0.6), { x: -1.0, y: -0.12, z: 0.15, rx: 0.04, ry: 0.26, rz: 0, s: 1 }],
  [at("economy", 0.68), { x: -1.0, y: -4.2, z: -1, rx: 0.5, ry: 0.26, rz: 0, s: 1 }],
];

function place(ph, p, t, phase) {
  ph.position.set(p.x, p.y + 0.035 * Math.sin(t * 1.4 + phase), p.z);
  ph.rotation.set(p.rx + 0.02 * Math.sin(t * 0.9 + phase), p.ry + 0.03 * Math.sin(t * 0.6 + phase), p.rz);
  ph.scale.setScalar(p.s);
  ph.visible = p.y > -4.4 && p.x < 4.3;
}
function setScreen(ph, tri, glare) {
  const u = ph.userData.scr.material.uniforms; u.a.value = tri[0]; u.b.value = tri[1]; u.m.value = tri[2]; u.glare.value = glare;
}

// ---------- overlays ----------
const $ = (id) => document.getElementById(id);
function show(el, t, a, b, { fin = 0.35, fout = 0.3, from = 1.25, dy = 0, dx = 0 } = {}) {
  const pin = outBack(seg(t, a, a + fin)), pout = io(seg(t, b - fout, b));
  const vis = t >= a && t <= b;
  const op = vis ? Math.min(seg(t, a, a + fin * 0.6), 1 - pout) : 0;
  const sc = lerp(from, 1, pin) * lerp(1, 0.94, pout);
  el.style.opacity = op;
  el.style.transform = `translate(${dx * (1 - pin)}px, ${dy * (1 - pin) - 20 * pout}px) scale(${sc})`;
  return vis;
}
// sparkles
const SPARK_SVG = `<svg viewBox="0 0 100 100"><path d="M50 0 C54 38 62 46 100 50 C62 54 54 62 50 100 C46 62 38 54 0 50 C38 46 46 38 50 0Z" fill="white"/></svg>`;
const sparkHost = $("sparks");
const SPARKS = []; // [time, x, y, size]
function addSpark(time, x, y, size = 1) { const el = document.createElement("div"); el.className = "spark"; el.innerHTML = SPARK_SVG; sparkHost.appendChild(el); SPARKS.push({ time, x, y, size, el }); }
function burst(time, cx, cy, r = 260, n = 4, seed = 1) {
  for (let i = 0; i < n; i++) { const a = seed * 2.4 + i * (Math.PI * 2 / n); const rr = r * (0.6 + ((i * 37 + seed * 11) % 10) / 20); addSpark(time + i * 0.07, cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr, 0.5 + ((i + seed) % 3) * 0.3); }
}
burst(at("hook", 0.02), 960, 470, 300, 5, 1);
burst(at("title", 0.12), 960, 470, 330, 6, 2);
burst(at("invent", 0.5), 300, 380, 160, 3, 3);
burst(at("invent", 0.84), 1400, 520, 200, 3, 4);
burst(at("inherit", 0.22), 330, 420, 180, 4, 5);
burst(at("inherit", 0.62), 1500, 400, 160, 3, 6);
burst(at("anything", 0.5), 1400, 380, 260, 4, 7);
burst(at("anything", 0.74), 1300, 720, 200, 3, 10);
burst(at("claim", 0.05), 960, 200, 360, 5, 8);
burst(at("close", 0.3), 960, 420, 380, 6, 9);
function drawSparks(t) {
  for (const s of SPARKS) {
    const x = seg(t, s.time, s.time + 0.9);
    const on = t >= s.time && x < 1;
    const k = Math.sin(Math.PI * x);
    s.el.style.opacity = on ? k : 0;
    s.el.style.transform = `translate(${s.x - 45}px, ${s.y - 45}px) scale(${s.size * k * 1.2}) rotate(${x * 90}deg)`;
  }
}

function overlays(t) {
  // hook: words slam in one by one
  const h = B.hook;
  $("hook").style.opacity = t < h.s + h.d ? 1 : 0;
  [["h1", 0.05], ["h2", 0.25], ["h3", 0.45]].forEach(([id, f]) => {
    const a = at("hook", f), p = seg(t, a, a + 0.22);
    const out = seg(t, at("hook", 0.88), at("hook", 1));
    $(id).style.opacity = t < a ? 0 : (1 - out);
    $(id).style.transform = `scale(${lerp(2.2, 1, outExpo(p)) * (1 + out * 0.4)})`;
  });
  $("hook").style.transform = `translateX(${(Math.random() - 0.5) * 0})px`;
  // flash on hook word hits and title
  const hits = [at("hook", 0.05), at("hook", 0.25), at("hook", 0.45), at("title", 0.1), at("close", 0.25)];
  $("flash").style.opacity = Math.max(0, ...hits.map((x) => (t >= x ? 0.28 * (1 - seg(t, x, x + 0.25)) : 0)));
  show($("probl"), t, at("problem", 0.3), at("problem", 1), { dx: -80 });
  show($("title"), t, at("title", 0.1), at("title", 1), { from: 1.8 });
  $("sub").style.backgroundPosition = `${lerp(100, 0, seg(t, at("title", 0.1), at("title", 1)))}% 0`;
  // invent
  show($("inventTag"), t, at("invent", 0.02), at("invent", 0.5), { dx: -60 });
  const tb0 = at("invent", 0.16), tb1 = at("invent", 0.5);
  if (show($("timer"), t, at("invent", 0.12), at("invent", 0.52), { dx: -60 })) {
    $("timerNum").textContent = (11.2 * seg(t, tb0, tb1)).toFixed(1) + "s";
  }
  show($("gift"), t, at("invent", 0.6), at("invent", 1), { dx: 60 });
  // inherit
  show($("inheritTag"), t, at("inherit", 0.2), at("inherit", 0.5), { dx: -60 });
  show($("price"), t, at("inherit", 0.24), at("inherit", 0.5), { dx: -60 });
  $("strike").style.transform = `scaleX(${io(seg(t, at("inherit", 0.3), at("inherit", 0.34)))})`;
  show($("zeroAI"), t, at("inherit", 0.3), at("inherit", 0.5), { dx: 60 });
  show($("paid"), t, at("inherit", 0.66), at("inherit", 1), { dx: 60 });
  // anything
  show($("liveTag"), t, at("anything", 0.06), at("anything", 0.3), { dx: -60 });
  show($("petT"), t, at("anything", 0.36), at("anything", 1), { dx: 80 });
  show($("petDraw"), t, at("anything", 0.48), at("anything", 1), { from: 1.6 });
  show($("petTab"), t, at("anything", 0.72), at("anything", 1), { from: 1.6 });
  show($("petEarn"), t, at("anything", 0.84), at("anything", 1), { from: 1.6 });
  // how
  show($("howT"), t, at("how", 0.08), at("how", 1), { dy: -40 });
  ["c1", "c2", "c3", "c4"].forEach((id, i) => show($(id), t, at("how", 0.14 + i * 0.18), at("how", 1), { dy: 80, from: 0.8 }));
  show($("line"), t, at("how", 0.14), at("how", 1), { from: 1 });
  $("line").style.transformOrigin = "left"; $("line").style.transform = `scaleX(${io(seg(t, at("how", 0.14), at("how", 0.78)))})`;
  const dp = seg(t, at("how", 0.14), at("how", 0.9));
  $("dot").style.opacity = t > at("how", 0.14) && t < at("how", 1) ? 1 : 0;
  $("dot").style.left = `${lerp(240, 1680 - 36, io(dp))}px`;
  ["c1", "c2", "c3", "c4"].forEach((id, i) => { const near = 1 - clamp(Math.abs(io(dp) - i / 3) * 5); $(id).style.borderColor = `rgba(255,255,255,${0.45 + 0.55 * near})`; $(id).style.boxShadow = `inset 0 1px 0 rgba(255,255,255,.7), 0 20px 60px rgba(0,0,0,.45), 0 0 ${60 * near}px rgba(240,171,252,${0.7 * near})`; });
  // economy
  show($("ecoT"), t, at("economy", 0.04), at("economy", 0.64), { dy: -40 });
  show($("split"), t, at("economy", 0.16), at("economy", 0.64), { dx: 60 });
  const sp = seg(t, at("economy", 0.2), at("economy", 0.36));
  $("s1").style.width = `${20 * io(seg(sp, 0, 0.4))}%`; $("s2").style.width = `${10 * io(seg(sp, 0.3, 0.6))}%`; $("s3").style.width = `${70 * io(seg(sp, 0.5, 1))}%`;
  show($("margin"), t, at("economy", 0.4), at("economy", 0.64), { dx: 60 });
  show($("users"), t, at("economy", 0.52), at("economy", 0.64), { dx: 60 });
  show($("net"), t, at("economy", 0.68), at("economy", 1), { from: 0.7 });
  show($("netT"), t, at("economy", 0.74), at("economy", 1), { dy: 40 });
  document.querySelectorAll(".nn").forEach((el, i) => { const a = at("economy", 0.7 + i * 0.03); const k = Math.max(0.001, outBack(seg(t, a, a + 0.4))); el.style.opacity = seg(t, a, a + 0.15); el.setAttribute("transform", `translate(${el.dataset.x} ${el.dataset.y}) scale(${k})`); });
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  document.querySelectorAll(".nl").forEach((el, i) => { const a = at("economy", 0.7 + (i % 8) * 0.03); el.style.strokeDashoffset = 400 * (1 - io(seg(t, a, a + 0.5))); el.style.opacity = t > at("economy", 0.85) ? 0.55 + 0.45 * pulse : 0.6; });
  $("netCount").textContent = Math.round(8 + 9992 * Math.pow(seg(t, at("economy", 0.78), at("economy", 0.97)), 2.2)).toLocaleString("en-US");
  show($("refund"), t, at("how", 0.86), at("how", 1), { from: 1.6 });
  show($("hostcard"), t, at("how", 0.8), at("how", 1), { from: 1.6 });
  for (const [id, a0] of [["tile1", at("title", 0.3)], ["tile2", at("close", 0.42)]]) {
    const k = outBack(seg(t, a0, a0 + 0.45));
    $(id).setAttribute("transform", `translate(${(1 - k) * 22} ${(1 - k) * -22}) rotate(${(1 - k) * 35} 78.5 12.5)`);
  }
  show($("aioff"), t, at("claim", 0.35), at("claim", 1), { from: 1.6 });
  // claim + close
  show($("claim"), t, at("claim", 0.1), at("claim", 1), { from: 1.4 });
  show($("close"), t, at("close", 0.25), at("end", 0) + 1, { from: 1.6, fout: 0.01 });
  drawSparks(t);
}

function background(t) {
  $("b1").style.transform = `translate(${-200 + 260 * Math.sin(t * 0.21)}px, ${-300 + 160 * Math.cos(t * 0.17)}px)`;
  $("b2").style.transform = `translate(${1100 + 220 * Math.cos(t * 0.19)}px, ${200 + 200 * Math.sin(t * 0.23)}px)`;
  $("b3").style.transform = `translate(${500 + 300 * Math.sin(t * 0.13 + 1)}px, ${500 + 150 * Math.cos(t * 0.29)}px)`;
  $("grid").style.backgroundPosition = `0 ${(t * 60) % 90}px`;
  $("grid").style.opacity = t < at("problem", 0) ? seg(t, 1, at("problem", 0)) * 0.6 : 0.6;
}

window.renderAt = (t) => {
  background(t);
  place(leo, kf(t, LEO), t, 0);
  place(mia, kf(t, MIA), t, 1.7);
  place(sam, kf(t, SAM), t, 3.1);
  if (t < at("problem", -0.25) || t > at("end", 0)) leo.visible = false;
  setScreen(leo, screenAt("leo", t), seg(t % 7, 0, 7));
  setScreen(mia, screenAt("mia", t), seg((t + 2.3) % 7, 0, 7));
  const samTri = t >= at("claim", 0) ? [TEX[SAM_CLAIM_TEX], TEX[SAM_CLAIM_TEX], 1] : screenAt("sam", t);
  setScreen(sam, samTri, seg((t + 4.6) % 7, 0, 7));
  { const p = kf(t, PANEL); panel.position.set(p.x, p.y + 0.03 * Math.sin(t * 1.1), p.z); panel.rotation.set(p.rx, p.ry + 0.03 * Math.sin(t * 0.5), p.rz);
    panel.visible = p.x < 4.9 && p.y > -4.1; const u = panel.material.uniforms; u.a.value = TEX["market"]; u.glare.value = seg(t, at("economy", 0.1), at("economy", 0.35)); }
  // camera: gentle drift + push-ins
  camera.position.x = 0.12 * Math.sin(t * 0.3);
  camera.position.y = 0.06 * Math.cos(t * 0.27);
  camera.position.z = 6.2 - 0.5 * io(seg(t, at("inherit", 0.0), at("inherit", 0.2))) + 0.5 * io(seg(t, at("inherit", 0.45), at("inherit", 0.55)));
  camera.lookAt(0, 0, 0);
  overlays(t);
  renderer.render(scene, camera);
};
await document.fonts.load('800 40px "Unbounded"'); await document.fonts.load('700 40px "Unbounded"'); await document.fonts.ready;
window.ready = true;
window.renderAt(0);
