/* EVCar24 Turbo-Kart 3D – eigenes WebGL-Kart-Rennen (three.js, MIT-Lizenz).
   Rundkurs, Karts und alle sechs Figuren sind eigene, prozedural erzeugte Entwürfe von EVCar24 –
   keine fremden Modelle, Figuren, Grafiken oder Melodien. */
import * as THREE from "three";

const cv = document.getElementById("k"), stage = cv.parentNode;
const $ = (id) => document.getElementById(id);

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); }
catch (e) { fallback2d(); throw e; }
function fallback2d() { stage.classList.add("r2d"); const s = document.createElement("script"); s.src = "/assets/kart.js"; document.body.appendChild(s); }
window.__k3d = true;

/* ---------- Figuren (eigene Entwürfe) ---------- */
const CH = [
  { id: "kaito", veh: "bike", name: "Kaito", tag: "Blitzläufer", sp: "Donner-Sprint", spx: "Extra-Schub, rempelt alle weg", sup: "sprint", hair: "#2F7BFF", hair2: "#9CC8FF", style: "spiky", eye: "#1E4FB8", kart: "#FFD23F", suit: "#1C2733", skin: "#F6D2B5", max: 1.0, acc: 1.0, hand: 1.0 },
  { id: "mira", veh: "schuh", name: "Mira", tag: "Blütenhase", ears: "hase", sp: "Blütenwirbel", spx: "Schleudert Gegner in der Nähe", sup: "wirbel", hair: "#FF6FB5", hair2: "#FFC2E0", style: "twin", eye: "#C2185B", kart: "#F4F7FA", suit: "#FF8FC6", skin: "#F8DCC6", max: 0.97, acc: 1.1, hand: 1.06 },
  { id: "ren", veh: "kart", name: "Ren", tag: "Schwertkämpfer", sp: "Wind-Klinge", spx: "Trifft den Fahrer vor dir", sup: "klinge", hair: "#2E8B57", hair2: "#7FD1A4", style: "band", eye: "#2E7D32", kart: "#E2483D", suit: "#F4F7FA", skin: "#EFC7A4", max: 1.04, acc: 0.95, hand: 1.0 },
  { id: "yuki", veh: "glider", name: "Yuki", tag: "Schneefuchs", ears: "fuchs", sp: "Frost-Spur", spx: "Bremst alle hinter dir", sup: "frost", hair: "#E8EEF5", hair2: "#AFC4DA", style: "long", eye: "#3FA9F5", kart: "#2BB3C0", suit: "#3E7CB1", skin: "#FBE4D6", max: 1.0, acc: 1.02, hand: 1.1 },
  { id: "taro", veh: "buggy", name: "Taro", tag: "Mechaniker", sp: "Feuer-Turbo", spx: "Längster und stärkster Schub", sup: "feuer", hair: "#E2483D", hair2: "#FF9A7A", style: "goggles", eye: "#B23A1E", kart: "#33414F", suit: "#F2B33D", skin: "#E3B48E", max: 1.07, acc: 0.92, hand: 0.94 },
  { id: "hana", veh: "sushi", name: "Hana", tag: "Mondkatze", sp: "Mond-Sprung", spx: "Riesensprung mit Schwebe-Schub", sup: "mond", hair: "#8E5BD9", hair2: "#C6A8F0", style: "bob", eye: "#6A3FB5", kart: "#3DDC84", suit: "#2A2140", skin: "#F6D2B5", max: 0.98, acc: 1.06, hand: 1.05 },
  { id: "momo", veh: "wanne", name: "Momo", tag: "Pandabär", sp: "Knuddel-Kugel", spx: "Rollt als Riesen-Pandaball los – unverwundbar", sup: "kugel", hair: "#F7F7F2", hair2: "#2B2B33", style: "panda", eye: "#6B3F2A", kart: "#7ED957", suit: "#2B2B33", skin: "#FBE0CF", max: 0.99, acc: 1.08, hand: 1.04 },
  { id: "tobi", veh: "rakete", name: "Tobi", tag: "Tollpatsch-Erfinder", sp: "Raketen-Rucksack", spx: "Hebt mit Rakete ab und fliegt über alles hinweg", sup: "rakete", hair: "#E8641E", hair2: "#FFB067", style: "ahoge", eye: "#2E7D4F", kart: "#5B8DEF", suit: "#E8E2D0", skin: "#F3CFB0", max: 1.03, acc: 0.97, hand: 1.0 }
];
const QUOTE = { kaito: "Blitzschnell!", mira: "Hihi, Blütenzeit!", ren: "Mein Weg ist frei!", yuki: "Cool bleiben!", taro: "Volle Kraft voraus!", hana: "Miau-mässig!", momo: "Knuddel-Alarm!", tobi: "Das war… Absicht!" };
const SUP = { sprint: { dur: 3.2, mul: 1.5 }, wirbel: { dur: 3.0, mul: 1.3 }, klinge: { dur: 3.0, mul: 1.3 }, frost: { dur: 3.0, mul: 1.35 }, feuer: { dur: 4.0, mul: 1.55 }, mond: { dur: 3.2, mul: 1.4 }, kugel: { dur: 3.4, mul: 1.42 }, rakete: { dur: 3.0, mul: 1.5 } };
const ITEM = { turbo: { n: "Turbo", i: "🚀" }, schild: { n: "Schild", i: "🛡️" }, donner: { n: "Donnerball", i: "⚡" }, falle: { n: "Glitzerfalle", i: "✨" }, tripel: { n: "Dreifach-Turbo", i: "🍬" }, blase: { n: "Seifenblase", i: "🫧" }, magnet: { n: "Magnet", i: "🧲" } };
const chOf = (id) => CH.find((c) => c.id === id) || CH[0];
const TEAM = ["hana", "mira", "yuki", "momo"];
let save = { sel: "hana", best: {}, cups: {} };
try { const o = JSON.parse(localStorage.getItem("evc24-kart") || "null"); if (o && o.sel) save.sel = o.sel; } catch (e) {}
try { const o = JSON.parse(localStorage.getItem("evc24-kart3d") || "null"); if (o && o.sel) save = Object.assign(save, o); } catch (e) {}
if (!TEAM.includes(save.sel)) save.sel = "hana";
const store = () => { try { localStorage.setItem("evc24-kart3d", JSON.stringify(save)); } catch (e) {} };

/* ---------- Renderer, Himmel, Licht ---------- */
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 0.55;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let pixelCap = Math.min(matchMedia("(pointer:coarse)").matches && save.gfx !== "klassisch" ? 1.5 : 2, window.devicePixelRatio || 1);
renderer.setPixelRatio(pixelCap);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xe7b9b4, 260, 1500);
const camera = new THREE.PerspectiveCamera(64, 16 / 9, 0.2, 5000);
/* Anime-Himmel: Farbverlauf, Sonne, Sterne (eigener Shader) */
const sunDir = new THREE.Vector3();
const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: sunDir }, stars: { value: 0 }, kino: { value: 0 }, skyK: { value: 1 }, kPh: { value: 0 }, kSkyT: { value: null }, kSkyR: { value: 0 }, kEl: { value: 1 }, kEnv: { value: 0 }, kTint: { value: new THREE.Color(1, 1, 1) } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }",
  fragmentShader: "uniform vec3 top, mid, bot, sunCol, sunDir; uniform float stars, kino, skyK, kPh, kSkyR, kEl, kEnv; uniform vec3 kTint; uniform sampler2D kSkyT; varying vec3 vP;\n" +
    "float hh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }\n" +
    "void main(){ float y = vP.y; vec3 c = y > 0.0 ? mix(mid, top, pow(smoothstep(0.0, 0.55, y), 0.75)) : mix(mid, bot, smoothstep(0.0, -0.15, y));\n" +
    " float s = max(dot(vP, normalize(sunDir)), 0.0); c += sunCol * (smoothstep(0.9975, 0.9985, s) * 1.4 + pow(s, 24.0) * 0.28);\n" +
    " if (stars > 0.0) { vec3 q = floor(vP * 260.0); c += vec3(step(0.997, hh(q))) * stars * smoothstep(0.02, 0.3, y); }\n" +
    " if (kPh > 0.5 && stars == 0.0) { vec3 d = normalize(vP); float e = asin(clamp(d.y, -1.0, 1.0)) * 57.2958, q = e < kEl ? e * 48.0 / kEl : 48.0 + (e - kEl) * 42.0 / (90.0 - kEl); vec3 p = texture2D(kSkyT, vec2(atan(d.z, d.x) * 0.159155 + kSkyR, clamp(q / 90.0, 0.004, 0.996))).rgb; float l = dot(p, vec3(0.3, 0.6, 0.1)); p *= 1.0 + smoothstep(0.55, 1.0, l) * mix(0.35, 1.6, kEnv); p *= kTint; p = mix(p, bot, smoothstep(0.075, -0.01, d.y) * 0.8); c = d.y > 0.0 ? p : mix(p, bot, smoothstep(0.0, -0.06, d.y)); c += sunCol * (smoothstep(0.9982, 0.9992, s) * 1.6 + pow(s, 60.0) * 0.5) ; }\n" +
    " gl_FragColor = vec4(c * skyK, 1.0 - kino);\n #include <colorspace_fragment>\n }" });
const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), skyMat); sky.frustumCulled = false; scene.add(sky);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); const sky2 = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat); envScene.add(sky2);
let envTex = null;
/* ---------- Kino-Look (abschaltbar: Pause-Menü "Grafik" oder ?grafik=klassisch) ---------- */
const KQ = new URLSearchParams(location.search).get("grafik");
if (KQ === "klassisch" || KQ === "kino") { save.gfx = KQ; store(); }
const kTouch = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
const KINO = save.gfx !== "klassisch" && renderer.capabilities.isWebGL2 && !!(renderer.extensions.get("EXT_color_buffer_float") || renderer.extensions.get("EXT_color_buffer_half_float"));
/* Stimmung je Strecke: hell und bunt bleibt, nur die Neon-City ist Nacht */
const KTHEME = {
  sakura: { sun: 3.3, hemi: 0.7, exp: 1.16, wet: 0.42, puddle: 0.58, bloom: 0.5, thr: 1.05, rays: 0.17, lo: [0.95, 0.99, 1.07], hi: [1.05, 1.01, 0.95], sat: 1.3, sky: 1.0, az: 205, elev: 32, sunc: 0xffe6c4, bot: 0xb9cdf0 },
  neon: { sun: 1.0, hemi: 1.7, exp: 1.25, wet: 1, puddle: 0.42, bloom: 1.0, thr: 0.8, rays: 0, lo: [0.93, 0.98, 1.12], hi: [1.05, 1.0, 0.98], sat: 1.2, sky: 0.8 },
  glacier: { sun: 3.4, hemi: 0.8, exp: 1.12, wet: 0.5, puddle: 0.58, bloom: 0.42, thr: 1.15, rays: 0.18, lo: [0.92, 0.98, 1.1], hi: [1.05, 1.01, 0.95], sat: 1.2, sky: 1.0, elev: 28, sunc: 0xffeed2, bot: 0xc6d9f4, tint: 0xf2f8ff },
  candy: { sun: 3.0, hemi: 0.95, exp: 1.14, wet: 0.45, puddle: 0.61, bloom: 0.5, thr: 1.05, rays: 0.14, lo: [0.98, 0.97, 1.06], hi: [1.04, 1.01, 0.97], sat: 1.34, sky: 1.0, elev: 38, az: 150, sunc: 0xffecd0, bot: 0xf6d3ea, tint: 0xffeaf8 }
};
const kSoft = (m) => { // Standard-Material behalten, aber spielzeugartig abstimmen
  if (!m.userData.kino) { m.userData.kino = true; if (m.roughness === 1 && !m.metalness) m.roughness = 0.58; if (m.isMeshPhysicalMaterial) { m.metalness = 0.12; m.roughness = 0.34; }  m.envMapIntensity *= m.isMeshPhysicalMaterial ? 0.7 : 0.45; }
  return m;
};
/* Normal-Map aus einem gezeichneten Höhenbild (kachelbar) */
function kNormal(n, draw, str) {
  const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#808080"; g.fillRect(0, 0, n, n); draw(g, n);
  const d = g.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n * 4), H = (x, y) => d[(((y + n) % n) * n + (x + n) % n) * 4] / 255;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (H(x - 1, y) - H(x + 1, y)) * str, dy = (H(x, y + 1) - H(x, y - 1)) * str, l = 1 / Math.hypot(dx, dy, 1), k = (y * n + x) * 4; o[k] = (dx * l * 0.5 + 0.5) * 255; o[k + 1] = (dy * l * 0.5 + 0.5) * 255; o[k + 2] = (l * 0.5 + 0.5) * 255; o[k + 3] = 255; }
  const t = new THREE.DataTexture(o, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.userData.keep = true; return t;
}
let kSeed = 77; const krnd = () => { kSeed = (Math.imul(kSeed, 1664525) + 1013904223) | 0; return (kSeed >>> 0) / 4294967296; }; // eigener Zufall: Streckenlayout bleibt unverändert
/* Cel-Shading: Stufen-Licht und Konturlinien wie im Anime */
const toonGrad = (() => { const t = new THREE.DataTexture(new Uint8Array([95, 160, 215, 235]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const TOONK = ["color", "map", "emissive", "emissiveMap", "emissiveIntensity", "transparent", "opacity", "side", "alphaTest", "vertexColors", "depthWrite", "flatShading", "fog"];
function toon(o = {}) { const p = { gradientMap: toonGrad }; for (const k of TOONK) if (o[k] !== undefined && o[k] !== null) p[k] = o[k]; return new THREE.MeshToonMaterial(p); }
function toToon(m) { if (!m || !m.isMeshStandardMaterial || m.userData.pbr || m.userData.keep) return m; if (KINO) return kSoft(m); const t = toon(m); t.userData = m.userData; m.dispose(); return t; }
const OLV = "uniform float th; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * th * clamp(-mv.z, 1.0, 14.0); gl_Position = projectionMatrix * mv; }";
const olMats = [];
function olMat(map) {
  const m = new THREE.ShaderMaterial({ uniforms: { th: { value: KINO ? 0.0011 : 0.0030 }, col: { value: new THREE.Color(0x2a1830) }, map: { value: map || null } }, side: THREE.BackSide, vertexShader: OLV,
    fragmentShader: "uniform vec3 col; uniform sampler2D map; varying vec2 vUv; void main(){ " + (map ? "if (texture2D(map, vUv).a < 0.5) discard; " : "") + "gl_FragColor = vec4(col, 1.0);\n #include <colorspace_fragment>\n }" });
  olMats.push(m); return m;
}
const olBase = olMat(null);
function addOutline(root) {
  const list = []; root.traverse((o) => { if (o.isMesh && !o.userData.noOl && !o.userData.outline && o.geometry.attributes.normal && !(o.material.transparent && o.material.opacity < 0.9)) list.push(o); });
  list.forEach((o) => { const m = new THREE.Mesh(o.geometry, o.material.alphaTest ? olMat(o.material.map) : olBase); m.userData.outline = true; m.castShadow = false; if (KINO) m.layers.set(2); o.add(m); });
}
const sun = new THREE.DirectionalLight(0xffe2c4, 4.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 260 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xd8e4ff, 0x4a5a30, 0.5); scene.add(hemi);
const LF = 0.66;
function applyTheme(T) {
  sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - Math.max(T.elev, 4)), THREE.MathUtils.degToRad(T.az));
  skyU.top.value.set(T.sky[0]); skyU.mid.value.set(T.sky[1]); skyU.bot.value.set(T.sky[2]); skyU.sunCol.value.set(T.sky[3]); skyU.stars.value = T.stars || 0;
  const K = KINO ? kTh = KTHEME[TT] : null;
  if (K) { sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - Math.max(K.elev || T.elev, 4)), THREE.MathUtils.degToRad(K.az || T.az)); skyU.kino.value = 0; skyU.skyK.value = K.sky; }
  skyU.kEl.value = 90 - THREE.MathUtils.radToDeg(Math.acos(sunDir.y)); skyU.kSkyR.value = 0.6 - Math.atan2(sunDir.z, sunDir.x) / (2 * Math.PI); if (K) { skyU.kTint.value.set(K.tint || 0xffffff); if (K.bot) skyU.bot.value.set(K.bot); }
  if (K) eEnv(); else { if (envTex) envTex.dispose(); envTex = pmrem.fromScene(envScene, 0.02).texture; scene.environment = envTex; }
  scene.fog.color.set(K && K.bot || T.fog); scene.fog.near = T.fogN; scene.fog.far = lowered ? Math.min(1000, T.fogF) : T.fogF;
  renderer.toneMappingExposure = T.exp; sun.color.set(T.sun[0]); sun.intensity = T.sun[1] * LF;
  hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2] * LF;
  if (K) { skyU.kino.value = 1; sun.intensity = K.sun; if (K.sunc) sun.color.set(K.sunc); hemi.intensity = K.hemi; kU.uWet.value = K.wet; kU.uPud.value = K.puddle; if (!skyU.kPh.value) kShow.environment = envTex; }
}
const showLight = new THREE.PointLight(0xffffff, 0, 12, 1.4); scene.add(showLight);

/* ---------- Hilfen ---------- */
let seed = 11; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };
function hash(x, y) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += vnoise(x * f, y * f) * a; n += a; a *= 0.5; f *= 2.03; } return s / n; }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const aniso = renderer.capabilities.getMaxAnisotropy();
function canvasTex(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function glowTex(col) { return canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, col); gr.addColorStop(0.35, col.replace(/[\d.]+\)$/, "0.45)")); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); }); }
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };

/* ---------- Rundkurse ---------- */
const HW = 7, KERB = HW + 0.9, WALL = HW + 3.4, WALLIN = WALL - 0.75, LAPS = 3;
const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
const TRACKS = {
  sakura: { name: "Sakura-Küste", tag: "Kirschblüten, Sonnenuntergang und ein See", theme: "sakura", S0: 150, loop: 746,
    C: (t) => { const r = 120 + 40 * Math.sin(2 * t) + 26 * Math.cos(3 * t + 0.6); return [Math.cos(t) * r * 1.3, Math.sin(t) * r, 4 * Math.sin(2 * t + 1) + 2.5 * Math.sin(5 * t)]; },
    ramps: [100, 580], pads: [[30, 3.2], [330, -3], [620, 0], [790, 3], [960, -2.5]], boxes: [60, 380, 520, 860], gate: 470,
    chips: [[150, -3], [158, -3], [166, -3], [440, 3.5], [448, 3.5], [456, 3.5], [600, 0], [608, 0], [616, 0], [700, -2], [708, -1], [716, 0], [930, -3], [938, -3], [946, -3], [250, 2], [258, 1]] },
  neon: { name: "Neon-City", tag: "Nachtrennen zwischen Hochhäusern und Leuchtreklamen", theme: "neon", S0: 880, loop: 60,
    C: (t) => { const n1 = 46 * Math.exp(-Math.pow((t - 1.5708) / 0.32, 2)); return [200 * sp(Math.cos(t), 0.3), (130 - n1) * sp(Math.sin(t), 0.3), 3 * Math.sin(2 * t)]; },
    ramps: [640, 960], pads: [[40, -3], [340, 3], [700, 0], [1010, -3]], boxes: [140, 360, 600, 920], gate: 300,
    chips: [[200, -3], [208, -3], [216, -3], [420, 2], [428, 2], [436, 2], [680, 0], [688, 0], [696, 0], [1050, 3], [1058, 3], [1066, 3], [800, -2], [808, -2]] },
  glacier: { name: "Gletscher-Pass", tag: "Schnee, steile Hügel und ein gefrorener See", theme: "glacier", S0: 650, loop: 318,
    C: (t) => { const r = 150 + 34 * Math.sin(3 * t + 0.4) + 10 * Math.cos(5 * t + 1); return [Math.cos(t) * r * 1.15, Math.sin(t) * r, 10 * Math.sin(t + 0.5) + 3 * Math.sin(3 * t)]; },
    ramps: [640, 830], pads: [[40, 3], [300, -3], [560, 0], [720, 3], [940, -3]], boxes: [120, 400, 700, 1000], gate: 250,
    chips: [[200, 0], [208, 0], [216, 0], [460, -3], [468, -3], [476, -3], [600, 3], [608, 3], [616, 3], [900, 0], [908, 0], [916, 0], [1080, -2], [1088, -2]] },
  candy: { name: "Bonbon-Insel", tag: "Achterbahn-Hügel, Lollis und wackelnde Gelee-Monster", theme: "candy", S0: 260, loop: 754, jump: { s: 57, to: 243, side: 1 },
    C: (t) => { const dt0 = Math.atan2(Math.sin(t - 2.6), Math.cos(t - 2.6)), r = 138 + 30 * Math.sin(3 * t) + 16 * Math.cos(2 * t + 1) - 90 * Math.exp(-Math.pow(dt0 / 0.2, 2)); return [Math.cos(t) * r * 1.25, Math.sin(t) * r, 9 * Math.sin(2 * t + 0.3) + 4 * Math.sin(4 * t) + 2 * Math.sin(7 * t)]; },
    ramps: [210, 720], pads: [[30, 0], [300, 3], [520, -3], [860, 0], [1020, 3]], boxes: [90, 420, 640, 950], gate: 560,
    obst: [[150, 4.2, 1.3, 0], [175, 4.2, 1.3, 2.2], [470, 4.6, 1.0, 1], [600, 3.8, 1.6, 0.4], [790, 4.4, 1.2, 2.6], [815, 4.4, 1.2, 0.8], [1090, 4.0, 1.4, 1.7]],
    chips: [[120, 0], [128, 0], [136, 0], [340, -3], [348, -3], [356, -3], [540, 3], [548, 3], [700, 0], [708, 0], [900, -3], [908, -3], [916, -3], [1060, 2], [1068, 2]] }
};
const THEMES = {
  sakura: { elev: 30, az: 235, sky: [0x3f97ff, 0xbfe4ff, 0xfde3ee, 0xfff1c2], fog: 0xcfe6fb, fogN: 300, fogF: 1700, exp: 0.9, sun: [0xfff0dc, 2.5], hemi: [0xdcecff, 0x7a9a5a, 0.95] },
  neon: { elev: 12, az: 200, sky: [0x090522, 0x3b1c70, 0x1d1636, 0x8f9cff], stars: 1, fog: 0x2a1a50, fogN: 160, fogF: 1000, exp: 1.15, sun: [0xa9b6ff, 1.4], hemi: [0x9a80e0, 0x2a2040, 1.7] },
  candy: { elev: 40, az: 210, sky: [0x5fb8ff, 0xb8e4ff, 0xffd9ef, 0xfff2c4], fog: 0xffe6f4, fogN: 320, fogF: 1700, exp: 0.9, sun: [0xfff4e6, 2.5], hemi: [0xfff0fa, 0x9ad8b0, 1.0] },
  glacier: { elev: 34, az: 140, sky: [0x3c8fe6, 0xd6eeff, 0xf1f8ff, 0xffffff], fog: 0xdcefff, fogN: 320, fogF: 1700, exp: 0.85, sun: [0xffffff, 2.4], hemi: [0xe4f2ff, 0xa6b6c8, 1.0] }
};
let trackId = TRACKS[save.track] ? save.track : "sakura", TR = TRACKS[trackId], TT = TR.theme;
const TX = [], TY = [], TZ = [], TH = [], TK = [];
let L = 0, NS = 1, DS = 1, minX = 0, maxX = 0, minZ = 0, maxZ = 0, minY = 0, WL = 0;
function buildTrack(def) {
  const C = def.C, N = 40000, d = []; let acc = 0, prev = C(0); d.push([0, ...prev]);
  for (let i = 1; i <= N; i++) { const p = C(i / N * 2 * Math.PI); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); d.push([acc, ...p]); prev = p; }
  L = acc; const n = Math.round(L), X = [], Y = [], Z = []; let j = 0;
  for (let i = 0; i < n; i++) { const s = i * L / n; while (d[j + 1][0] < s) j++; const a = d[j], b = d[j + 1], f = (s - a[0]) / (b[0] - a[0]); X.push(a[1] + (b[1] - a[1]) * f); Z.push(a[2] + (b[2] - a[2]) * f); Y.push(a[3] + (b[3] - a[3]) * f); }
  TX.length = TY.length = TZ.length = TH.length = TK.length = 0;
  for (let i = 0; i < n; i++) { const k = (i + def.S0) % n; TX.push(X[k]); TY.push(Y[k]); TZ.push(Z[k]); }
  for (let i = 0; i < n; i++) { const a = (i + 1) % n; TH.push(Math.atan2(TX[a] - TX[i], TZ[a] - TZ[i])); }
  for (let i = 0; i < n; i++) { let dd = TH[(i + 1) % n] - TH[i]; while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI; TK.push(-dd * n / L); }
  NS = TX.length; DS = L / NS;
  minX = minZ = minY = Infinity; maxX = maxZ = -Infinity;
  for (let i = 0; i < NS; i++) { minX = Math.min(minX, TX[i]); maxX = Math.max(maxX, TX[i]); minZ = Math.min(minZ, TZ[i]); maxZ = Math.max(maxZ, TZ[i]); minY = Math.min(minY, TY[i]); }
  WL = minY - 1.4; // Seespiegel
}
const wrapS = (s) => ((s % L) + L) % L;
const dS = (a, b) => { let x = wrapS(a) - wrapS(b); if (x > L / 2) x -= L; if (x < -L / 2) x += L; return x; };
function frame(s) {
  const u = wrapS(s) / DS, i = Math.floor(u) % NS, j = (i + 1) % NS, f = u - Math.floor(u);
  let dt = TH[j] - TH[i]; if (dt > Math.PI) dt -= 2 * Math.PI; if (dt < -Math.PI) dt += 2 * Math.PI;
  return { x: TX[i] + (TX[j] - TX[i]) * f, y: TY[i] + (TY[j] - TY[i]) * f, z: TZ[i] + (TZ[j] - TZ[i]) * f, th: TH[i] + dt * f, k: TK[i] };
}
const rightOf = (th) => [-Math.cos(th), Math.sin(th)];
function worldAt(s, d, h = 0, v = new THREE.Vector3()) { const f = frame(s), r = rightOf(f.th); return v.set(f.x + r[0] * d, f.y + h, f.z + r[1] * d); }
function nearest(x, z) {
  let bi = 0, bd = Infinity;
  for (let i = 0; i < NS; i += 5) { const dx = x - TX[i], dz = z - TZ[i], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
  for (let k = -5; k <= 5; k++) { const i = (bi + k + NS) % NS, dx = x - TX[i], dz = z - TZ[i], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
  const r = rightOf(TH[bi]), sd = (x - TX[bi]) * r[0] + (z - TZ[bi]) * r[1];
  return { i: bi, d: sd, dist: Math.sqrt(bd), y: TY[bi] };
}
function groundH(x, z) {
  const n = nearest(x, z), a = Math.abs(n.d), inside = n.d > 0;
  let base, b;
  if (TT === "neon") { base = minY - 0.3; b = smooth(WALL + 0.4, 40, a); }
  else if (inside) { base = WL - 3.2; b = smooth(WALL + 0.4, 30, a); }
  else { const fx = fbm(x * 0.006 + 3.1, z * 0.006 - 1.7); base = WL + 2.6 + (fx - 0.35) * 9 + smooth(70, 300, a) * fx * (TT === "glacier" ? 110 : 70); b = smooth(WALL + 0.4, 70, a); }
  return { h: (n.y - 0.22) * (1 - b) + base * b, n };
}

/* ---------- Texturen ---------- */
const roadTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#616776"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) { const v = 75 + rnd() * 50 | 0; g.fillStyle = `rgba(${v},${v + 2},${v + 8},${0.3 + rnd() * 0.4})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  const lw = w * 0.18 / (2 * HW); g.fillStyle = "#f2f2ee"; g.fillRect(w * 0.25 / (2 * HW), 0, lw, h); g.fillRect(w - w * 0.25 / (2 * HW) - lw, 0, lw, h);
  g.fillStyle = "rgba(255,255,255,.55)"; [1 / 3, 2 / 3].forEach((u) => g.fillRect(w * u - lw / 3, 0, lw / 1.5, h * 0.3));
}, true);
const kerbTexS = canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f4f4" : "#e2483d"; g.fillRect(0, i * h / 4, w, h / 4); } }, true);
const grassTexS = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#4fc44c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? "rgba(70,140,55,.6)" : v < 0.9 ? "rgba(125,190,90,.5)" : "rgba(255,190,215,.8)"; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 3); } }, true);
const wallTexS = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f7fa" : "#2BB3C0"; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, h - 8, w, 8); }, true);
const checkTex = canvasTex(256, 32, (g, w, h) => { const c = 16; for (let x = 0; x < w / c; x++) for (let y = 0; y < h / c; y++) { g.fillStyle = (x + y) % 2 ? "#111" : "#fafafa"; g.fillRect(x * c, y * c, c, c); } });
const chevTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#ff7a1a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff2a8"; g.lineWidth = 16; g.lineCap = "round"; for (let i = 0; i < 2; i++) { const y = 60 + i * 128; g.beginPath(); g.moveTo(18, y + 40); g.lineTo(w / 2, y - 24); g.lineTo(w - 18, y + 40); g.stroke(); } }, true);
const rampTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#1C2733"; g.fillRect(0, 0, w, h); g.fillStyle = "#F2B33D"; for (let i = -2; i < 10; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 + 16 + 64, 0); g.lineTo(i * 32 + 64, 0); g.fill(); } }, true);
function textTex(w, h, bg, lines) { return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; lines.forEach(([t, y, size, col]) => { g.fillStyle = col; g.font = "800 " + size + "px system-ui, sans-serif"; g.fillText(t, w / 2, y); }); }); }
const sprGlow = glowTex("rgba(255,255,255,1)");
[roadTex, checkTex, chevTex, rampTex, sprGlow].forEach((t) => { t.userData.keep = true; });

/* ---------- Kino-Look: Texturen, nasse Strasse, Kulisse ---------- */
const kU = { uRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 0 }, uWet: { value: 0 }, uPud: { value: 0.5 }, uNoise: { value: null }, uPlane: { value: new THREE.Vector4(0, 1, 0, 0) }, uT: { value: 0 } };
const KT = {}, ET = {}; let kRoadDraw = null;
if (KINO) {
  const wrap = (g, n, x, y, r, f) => { for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) if (x + ox > -r && x + ox < n + r && y + oy > -r && y + oy < n + r) f(x + ox, y + oy); };
  const grain = (cnt, r0, r1, a) => (g, n) => { for (let i = 0; i < cnt; i++) { const x = krnd() * n, y = krnd() * n, r = r0 + krnd() * (r1 - r0), v = krnd() < 0.5 ? 20 : 235; g.fillStyle = `rgba(${v},${v},${v},${a * krnd()})`; wrap(g, n, x, y, r, (X, Y) => { g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }); } };
  KT.asphaltN = kNormal(256, grain(5200, 1, 2.6, 0.5), 1.5);
  KT.leafN = kNormal(256, (g, n) => { for (let i = 0; i < 900; i++) { const x = krnd() * n, y = krnd() * n, r = 5 + krnd() * 9, v = 60 + krnd() * 190 | 0, a = krnd() * 6; wrap(g, n, x, y, r, (X, Y) => { g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(X, Y, r, r * 0.55, a, 0, 7); g.fill(); }); } }, 2.2);
  KT.grassN = kNormal(256, (g, n) => { for (let i = 0; i < 4200; i++) { const x = krnd() * n, y = krnd() * n, v = krnd() * 255 | 0; g.strokeStyle = `rgba(${v},${v},${v},.6)`; g.lineWidth = 1.4; wrap(g, n, x, y, 12, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + (krnd() - 0.5) * 7, Y - 6 - krnd() * 5); g.stroke(); }); } }, 1.8);
  KT.snowN = kNormal(256, grain(260, 8, 34, 0.35), 2.6);
  // Rauschen für Pfützen
  { const n = 128, o = new Uint8Array(n * n * 4), P = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, s = (t) => t * t * (3 - 2 * t), h = (a, b) => hash(((a % p) + p) % p, ((b % p) + p) % p + p * 31); return (h(xi, yi) * (1 - s(u)) + h(xi + 1, yi) * s(u)) * (1 - s(v)) + (h(xi, yi + 1) * (1 - s(u)) + h(xi + 1, yi + 1) * s(u)) * s(v); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (P(x / 16, y / 16, 8) * 0.55 + P(x / 8, y / 8, 16) * 0.3 + P(x / 4, y / 4, 32) * 0.15) * 255, k = (y * n + x) * 4; o[k] = o[k + 1] = o[k + 2] = q; o[k + 3] = 255; }
    const t = new THREE.DataTexture(o, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.userData.keep = true; kU.uNoise.value = t; }
  // Asphalt mit Splitt, Flicken, Rissen und abgefahrener Markierung
  kRoadDraw = (g, w, h) => {
    g.fillStyle = "#666b78"; g.fillRect(0, 0, w, h); const ph = ET.asphalt; if (ph) { for (let i = 0; i < 4; i++) g.drawImage(ph, (i % 2) * w / 2, (i >> 1) * h / 2, w / 2, h / 2); g.fillStyle = "rgba(74,84,116,.16)"; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 90; i++) { const v = 80 + krnd() * 50 | 0, r = 40 + krnd() * 90, x = krnd() * w, y = krnd() * h; wrap(g, w, x, y, r, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(${v},${v + 3},${v + 12},.22)`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); }); }
    if (!ph) for (let i = 0; i < 42000; i++) { const v = krnd() < 0.5 ? 60 + krnd() * 30 | 0 : 130 + krnd() * 60 | 0; g.fillStyle = `rgba(${v},${v + 2},${v + 8},${0.2 + krnd() * 0.4})`; const q = 1 + krnd() * 1.8; g.fillRect(krnd() * w, krnd() * h, q, q); }
    [[0.18, 0.12, 0.16, 0.22], [0.62, 0.55, 0.2, 0.15]].forEach(([x, y, a, b]) => { g.fillStyle = "rgba(58,62,74,.55)"; g.fillRect(x * w, y * h, a * w, b * h); g.strokeStyle = "rgba(38,40,50,.7)"; g.lineWidth = 3; g.strokeRect(x * w, y * h, a * w, b * h); });
    g.strokeStyle = "rgba(38,40,50,.75)"; for (let i = 0; i < 9; i++) { let x = (0.08 + krnd() * 0.84) * w, y = krnd() * h * 0.7; g.lineWidth = 1 + krnd() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += (krnd() - 0.5) * 34; y += 6 + krnd() * 16; g.lineTo(x, y); } g.stroke(); }
    // dunkle Reifenbahnen
    [0.3, 0.7].forEach((u) => { const gr = g.createLinearGradient((u - 0.1) * w, 0, (u + 0.1) * w, 0); gr.addColorStop(0, "rgba(30,32,42,0)"); gr.addColorStop(0.5, "rgba(30,32,42,.22)"); gr.addColorStop(1, "rgba(30,32,42,0)"); g.fillStyle = gr; g.fillRect((u - 0.1) * w, 0, 0.2 * w, h); });
    const lw = w * 0.18 / (2 * HW), e = w * 0.25 / (2 * HW); g.fillStyle = "#f4f4ee"; g.fillRect(e, 0, lw, h); g.fillRect(w - e - lw, 0, lw, h);
    g.fillStyle = "rgba(255,255,255,.75)"; [1 / 3, 2 / 3].forEach((u) => g.fillRect(w * u - lw / 3, 0, lw / 1.5, h * 0.3));
    for (let i = 0; i < 1500; i++) { const u = [e + lw / 2, w - e - lw / 2, w / 3, w * 2 / 3][i % 4]; g.fillStyle = "rgba(98,103,116,.6)"; g.fillRect(u + (krnd() - 0.5) * lw * 1.3, krnd() * h, 1 + krnd() * 3, 1 + krnd() * 5); }
  }; KT.road = canvasTex(1024, 1024, kRoadDraw, true); KT.road.userData.keep = true;
  // Bodenstruktur (multipliziert die Geländefarbe)
  KT.ground = canvasTex(256, 256, (g, n) => { g.fillStyle = "#e6e6e6"; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const v = 180 + krnd() * 75 | 0; g.fillStyle = `rgba(${v},${v},${v * 0.94 | 0},.55)`; g.fillRect(krnd() * n, krnd() * n, 1 + krnd() * 1.5, 2 + krnd() * 4); } }, true); KT.ground.userData.keep = true;
  KT.asphaltN.repeat.set(4, 4);
}
/* ---------- Echt-Look: Fotos für Boden, Fels, Rinde, Beton und Himmel (Poly Haven, CC0). Liegen neben dieser Datei, werden im Menü geladen. ---------- */
const eJobs = []; let eTick = 0;
const eNew = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; };
function eTex(n, css, srgb, on) {
  const c = eNew(2), g = c.getContext("2d"); g.fillStyle = css; g.fillRect(0, 0, 2, 2);
  const t = new THREE.Texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(aniso, kTouch ? (/_n$|rock|snow|bark/.test(n) ? 1 : 3) : 8); t.needsUpdate = true; t.userData.keep = true;
  const img = new Image(); img.crossOrigin = "anonymous"; img.decoding = "async"; img.onload = () => { eJobs.push(() => { t.dispose(); t.image = img; t.needsUpdate = true; renderer.initTexture(t); if (on) on(img); }); };
  img.onerror = () => console.warn("Foto fehlt:", n); img.src = new URL("tex/" + n + ".jpg", import.meta.url).href; return t;
}
/* Jedes Bild einzeln einsetzen, im Rennen nur ganz selten: so stockt nichts */
function eFlush() { if (!eJobs.length || (state === "run" ? ++eTick % 40 : ++eTick % 2)) return; try { eJobs.shift()(); } catch (e) { console.warn(e); } }
const eGr = []; let eBeton = null;
/* Betonstruktur und Schmutz über gemalte Mauern und Randsteine legen */
function eGrime(t, k = 1) {
  if (!KINO || t.userData.grime) return t; if (!eBeton) { eGr.push([t, k]); return t; }
  const c = t.image, g = c.getContext("2d"), w = c.width, h = c.height; t.userData.grime = true; g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.85 * k;
  if (w > h) for (let x = 0; x < w; x += h * 2) g.drawImage(eBeton, 0, 0, 512, 256, x, 0, h * 2, h); else for (let y = 0; y < h; y += w) g.drawImage(eBeton, 0, y, w, w);
  g.globalAlpha = 1; const s = kSeed; for (let i = 0; i < 70; i++) { const x = krnd() * w, y = krnd() * h, r = 3 + krnd() * 16, a = 0.05 + krnd() * 0.12 * k; g.fillStyle = `rgba(70,62,52,${a})`; if (w > h) g.fillRect(x, 0, 1 + krnd() * 2.5, h * (0.3 + krnd() * 0.7)); g.beginPath(); g.ellipse(x, y, r, r * 0.4, 0, 0, 7); g.fill(); } kSeed = s;
  g.restore(); t.needsUpdate = true; return t;
}
if (KINO) {
  ET.asphalt = null; ET.asphaltN = eTex("asphalt_n", "#8080ff"); ET.asphaltN.repeat.set(2, 2);
  { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => eJobs.push(() => { ET.asphalt = i; const s = kSeed; kRoadDraw(KT.road.image.getContext("2d"), 1024, 1024); kSeed = s; KT.road.needsUpdate = true; if (eTop) eTop(i); renderer.initTexture(KT.road); }); i.src = new URL("tex/asphalt.jpg", import.meta.url).href; }
  ET.grass = eTex("grass", "#bababa", true); ET.grassN = eTex("grass_n", "#8080ff"); ET.snow = eTex("snow", "#e2e2e2", true); ET.snowN = eTex("snow_n", "#8080ff"); ET.rock = eTex("rock", "#969696", true); ET.rockN = eTex("rock_n", "#8080ff");
  ET.bark = eTex("bark", "#969696", true); ET.barkN = eTex("bark_n", "#8080ff"); ET.beton = eTex("concrete", "#cdcdcd", true, (i) => { eBeton = i; eGr.splice(0).forEach(([t, k]) => eGrime(t, k)); }); ET.betonN = eTex("concrete_n", "#8080ff");
  ET.sky = eTex("sky", "#7fb0f0", true, () => { skyU.kPh.value = 1; eEnv(); eShowSky && eShowSky(); }); ET.sky.generateMipmaps = false; ET.sky.minFilter = THREE.LinearFilter; ET.sky.wrapT = THREE.ClampToEdgeWrapping; skyU.kSkyT.value = ET.sky;
}
function eEnv() { const k = skyU.kino.value, o = envTex; skyU.kino.value = 0; skyU.kEnv.value = 1; envTex = pmrem.fromScene(envScene, 0.015).texture; skyU.kEnv.value = 0; skyU.kino.value = k; scene.environment = envTex; if (o) o.dispose(); }
/* Boden aus Fotos in Weltkoordinaten: zwei Grössen überlagert (keine Kacheln sichtbar), grosse Farbflecken, Fels an steilen Stellen, Schnee ab einer Höhe */
function eGround(m, o) {
  const u = { eS: { value: 1 / o.s }, eMean: { value: o.mean }, eGain: { value: o.gain || 1.3 }, eRock: { value: o.rock ? ET.rock : null }, eRS: { value: 1 / (o.rs || 9) }, eRC: { value: new THREE.Color(o.rc || 0xffffff) }, eSl: { value: new THREE.Vector2(...(o.sl || [0.17, 0.3])) }, eSn: { value: new THREE.Vector2(...(o.snow || [1e6, 1])) }, eMac: { value: o.mac || 0.3 }, uNoise: kU.uNoise };
  m.map = o.map; m.normalMap = o.nor; m.normalScale.setScalar(o.ns || 1); m.userData.kino = true;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); const W = (s) => s.replace(/vNormalMapUv/g, "(eW.xz * eS)");
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 eW, eN;").replace("#include <project_vertex>", "#include <project_vertex>\n { vec4 q = vec4(transformed, 1.0); vec3 nn = objectNormal;\n#ifdef USE_INSTANCING\n q = instanceMatrix * q; nn = mat3(instanceMatrix) * (nn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));\n#endif\n eW = (modelMatrix * q).xyz; eN = mat3(modelMatrix) * nn; }");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 eW, eN; uniform sampler2D uNoise" + (o.rock ? ", eRock" : "") + "; uniform float eS, eMean, eGain, eRS, eMac; uniform vec3 eRC; uniform vec2 eSl, eSn;")
      .replace("#include <map_fragment>", "vec2 eu = eW.xz * eS; float en = " + (kTouch ? "texture2D(uNoise, eW.xz * 0.0085).r;" : "texture2D(uNoise, eW.xz * 0.0043).r * 0.6 + texture2D(uNoise, eW.xz * 0.031).r * 0.4;") + "\n vec3 eg = mix(texture2D(map, eu).rgb, texture2D(map, eu.yx * 0.37 + 0.31).rgb, 0.38) / eMean; diffuseColor.rgb *= max(vec3(0.0), 1.0 + (eg - 1.0) * eGain) * (1.0 + (en - 0.5) * eMac * 2.0);")
      .replace("#include <color_fragment>", "#include <color_fragment>\n vec3 eNn = normalize(eN);" + (o.rock ? " { vec3 a = abs(eNn); " + (kTouch ? "vec3 r = texture2D(eRock, (a.x > a.z ? eW.zy : eW.xy) * eRS).rgb;" : "vec3 r = (texture2D(eRock, eW.zy * eRS).rgb * a.x + texture2D(eRock, eW.xy * eRS).rgb * a.z + texture2D(eRock, eW.xz * eRS).rgb * a.y * 0.6) / (a.x + a.z + a.y * 0.6);") + " float k = smoothstep(eSl.x, eSl.y, 1.0 - eNn.y + (en - 0.5) * 0.22); diffuseColor.rgb = mix(diffuseColor.rgb, r * eRC, k); }" : "") +
        " { float sn = smoothstep(eSn.x, eSn.x + eSn.y, eW.y + (en - 0.5) * eSn.y * 1.6) * smoothstep(0.62, 0.36, 1.0 - eNn.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 1.0), sn); }")
      .replace("#include <normal_fragment_begin>", W(THREE.ShaderChunk.normal_fragment_begin)).replace("#include <normal_fragment_maps>", W(THREE.ShaderChunk.normal_fragment_maps));
  };
  m.customProgramCacheKey = () => "eground" + !!o.rock; return m;
}
/* Berg: ein zerklüfteter Kegel mit Graten und Rinnen (für alle Berge, gedreht und skaliert) */
function eMountain() {
  const A = kTouch ? 72 : 110, R = kTouch ? 18 : 28, P = [], I = [];
  const rid = (x, z) => { let s = 0, a = 0.5, f = 2.1, w = 1; for (let o = 0; o < 5; o++) { let n = 1 - Math.abs(2 * vnoise(x * f + 31 + o * 7, z * f + 17) - 1); n *= n * w; w = clamp(n * 1.6, 0, 1); s += n * a; a *= 0.5; f *= 2.07; } return s; };
  for (let r = 0; r <= R; r++) for (let a = 0; a <= A; a++) { const q = Math.pow(r / R, 0.9), w = a / A * Math.PI * 2, x = Math.cos(w) * q, z = Math.sin(w) * q, c = 1 - q; P.push(x, Math.max(-0.05, Math.pow(c, 1.25) * 0.78 + (rid(x, z) - 0.32) * 0.62 * Math.sqrt(c) * smooth(0, 0.12, q * 0.6 + 0.05)), z); }
  for (let r = 0; r < R; r++) for (let a = 0; a < A; a++) { const i = r * (A + 1) + a, j = i + A + 1; I.push(i, i + 1, j, i + 1, j + 1, j); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const eFlat = (m, key) => { m.onBeforeCompile = (sh) => { sh.uniforms.uT = kU.uT; sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.xz += sin(uT * vec2(1.3, 1.1) + instanceMatrix[3].xz * 0.4 + position.y * 2.0) * 0.022;"); }; m.customProgramCacheKey = () => key; m.userData.kino = true; return m; };
function eMerge(L) { // [Geometrie, Farbe r,g,b] ohne Index zusammenfügen
  const P = [], N = [], U = [], C = []; for (const [g0, c] of L) { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes; for (let i = 0; i < a.position.count; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); U.push(a.uv.getX(i), a.uv.getY(i)); if (a.color) C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); else C.push(...c); } }
  const g = new THREE.BufferGeometry(); [["position", P, 3], ["normal", N, 3], ["uv", U, 2], ["color", C, 3]].forEach(([n, a, k]) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k))); return g;
}
/* Blattwerk: ausgeschnittene Zweigbilder auf Karten statt Kugeln. Ecke unten links im Bild ist deckend, für den dunklen Kern. */
function eLeafTex() {
  const t = canvasTex(512, 512, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = "#8c8c8c"; g.fillRect(0, w - 40, 40, 40);
    const cl = []; for (let i = 0; i < 15; i++) { const a = krnd() * 6.3, r = Math.sqrt(krnd()) * 158; cl.push([w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 40 + krnd() * 34]); }
    g.strokeStyle = "rgb(92,70,60)"; g.lineCap = "round"; cl.forEach(([x, y]) => { g.lineWidth = 3 + krnd() * 3; g.beginPath(); g.moveTo(w / 2, w / 2); g.quadraticCurveTo((w / 2 + x) / 2 + (krnd() - 0.5) * 40, (w / 2 + y) / 2 + (krnd() - 0.5) * 40, x, y); g.stroke(); });
    for (let p = 0; p < 3; p++) for (const [x, y, r] of cl) for (let i = 0; i < 30; i++) { const a = krnd() * 6.3, q = Math.sqrt(krnd()) * r, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, s = 6 + krnd() * 6, v = [120, 180, 228][p] + krnd() * 27 | 0; g.save(); g.translate(X, Y); g.rotate(krnd() * 6.3); g.scale(1, 0.55 + krnd() * 0.45); g.fillStyle = `rgb(${v},${v - 4},${v - 6})`;
      for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 0.4); g.beginPath(); g.ellipse(s * 0.62, 0, s * 0.62, s * 0.42, 0, 0, 7); g.fill(); } if (p === 2) { g.fillStyle = "rgba(255,238,170,.9)"; g.beginPath(); g.arc(0, 0, s * 0.2, 0, 7); g.fill(); } g.restore(); } });
  t.anisotropy = 2; return t;
}
function eCrown() {
  const L = [], n = kTouch ? 16 : 34, d = new THREE.Vector3(), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3();
  const core = new THREE.IcosahedronGeometry(kTouch ? 0.7 : 0.62, 1), cu = core.attributes.uv; for (let i = 0; i < cu.count; i++) cu.setXY(i, 0.035, 0.035); core.attributes.color = new THREE.BufferAttribute(new Float32Array(cu.count * 3).map((_, i) => 0.42 + 0.3 * core.attributes.position.getY(i / 3 | 0)), 3); L.push([core]);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; d.set(Math.cos(a) * r, y, Math.sin(a) * r); const s = 1.05 + krnd() * 0.45, g = new THREE.PlaneGeometry(s, s), gu = g.attributes.uv; for (let k = 0; k < 4; k++) gu.setXY(k, 0.09 + gu.getX(k) * 0.9, 0.09 + gu.getY(k) * 0.9); q.setFromAxisAngle(Z, krnd() * 6.3); g.applyQuaternion(q);
    v.copy(d).add(V3.set(krnd() - 0.5, krnd() - 0.5, krnd() - 0.5).multiplyScalar(1.1)).normalize(); q.setFromUnitVectors(Z, v); g.applyQuaternion(q); g.translate(d.x * 0.66, d.y * 0.6, d.z * 0.66);
    const P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(12); for (let k = 0; k < 4; k++) { v.fromBufferAttribute(P, k); const l = v.length(), f = clamp(0.68 + 0.3 * v.y + 0.22 * l, 0.5, 1.15); C[k * 3] = C[k * 3 + 1] = C[k * 3 + 2] = f; v.y += 0.35; v.normalize(); N.setXYZ(k, v.x, v.y, v.z); } g.setAttribute("color", new THREE.BufferAttribute(C, 3)); L.push([g]); }
  return eMerge(L);
}
function eTrunk() { // Stamm mit Ästen, Höhe 1
  const L = [[new THREE.CylinderGeometry(0.15, 0.32, 1.02, 9, 4).translate(0, 0.5, 0), [1, 1, 1]]]; for (let k = 0; k < 5; k++) { const a = k * 1.256 + 0.3, g = new THREE.CylinderGeometry(0.04, 0.095, 1, 6).translate(0, 0.5, 0); g.scale(1, 0.34, 1); g.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6, 0)); g.translate(0, 0.72 + (k % 3) * 0.05, 0); g.computeVertexNormals(); L.push([g, [0.85, 0.85, 0.85]]); }
  const g = eMerge(L), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), u.getY(i) * 2); return g;
}
function eFirTex() {
  const t = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#16301f"; g.fillRect(0, h - 30, 30, 30); g.lineCap = "round"; const twig = (x, y, a, l, lw, dep) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; g.strokeStyle = "#4a3524"; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      for (let i = 0; i < l * 1.1; i++) { const f = i / (l * 1.1), px = x + (ex - x) * f, py = y + (ey - y) * f; for (const s of [-1, 1]) { const b = a + s * (0.75 + krnd() * 0.5), n = 9 + krnd() * 9; g.strokeStyle = `hsl(${138 + krnd() * 26},${34 + krnd() * 18}%,${15 + krnd() * 17}%)`; g.lineWidth = 1.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * n, py + Math.sin(b) * n); g.stroke(); } }
      if (dep) for (let i = 1; i < 11; i++) { const f = i / 11, q = l * (0.30 * (1 - f) + 0.06) * 1.05; for (const s of [-1, 1]) twig(x + (ex - x) * f, y + (ey - y) * f, a + s * 0.85, q, 2, 0); } };
    twig(w / 2, 14, Math.PI / 2, h - 60, 6, 1);
    for (let i = 0; i < 85; i++) { const f = krnd(), y = 24 + f * (h - 90), ww = (1 - f) * 82 + 14, x = w / 2 + (krnd() - 0.5) * ww * 1.7, r = 8 + krnd() * 15; g.fillStyle = `rgba(${236 + krnd() * 19 | 0},${243 + krnd() * 12 | 0},255,.96)`; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (krnd() - 0.5) * r * 1.4, y + (krnd() - 0.5) * r, r * 0.5, r * 0.3, krnd() * 3, 0, 7); g.fill(); } } });
  t.anisotropy = 2; return t;
}
function eFir() { // ein Astkranz: Radius 1, von y=1.5 (Stamm) bis unter 0 hängend
  const L = [], n = kTouch ? 9 : 12, core = new THREE.ConeGeometry(0.55, 1.5, 7, 1, true).translate(0, 0.85, 0), cu = core.attributes.uv; for (let i = 0; i < cu.count; i++) cu.setXY(i, 0.05, 0.03); L.push([core, [0.8, 0.8, 0.8]]);
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + krnd() * 0.3, up = k % 2, g = new THREE.PlaneGeometry(0.86, 1, 1, 3), P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(P.count * 3), c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < P.count; i++) { g.attributes.uv.setY(i, 0.065 + g.attributes.uv.getY(i) * 0.935); const x = P.getX(i), f = 0.5 - P.getY(i), r = 0.05 + f * (1.02 + up * 0.1), y = (up ? 1.35 : 0.95) - f * 0.55 - f * f * 0.55 - Math.abs(x) * 0.22; P.setXYZ(i, c * r - s * x, y, s * r + c * x); V3.set(c * 0.6, 0.85, s * 0.6).normalize(); N.setXYZ(i, V3.x, V3.y, V3.z); C.fill(0.55 + f * 0.5, i * 3, i * 3 + 3); }
    g.setAttribute("color", new THREE.BufferAttribute(C, 3)); L.push([g]); }
  return eMerge(L);
}
/* Fassaden der Neon-City: gleich grosse Stockwerke, echte Fensterrahmen, jedes Fenster eigenes Licht */
function eFacade() {
  const n = 512, k = 4, q = n / k, N = kNormal(256, (g, m) => { g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, m, m); const p = m / 4; for (let y = 0; y < 4; y++) { g.fillStyle = "#f0f0f0"; g.fillRect(0, y * p, m, 5); for (let x = 0; x < 4; x++) { g.fillStyle = "#eee"; g.fillRect(x * p + 9, y * p + 14, p - 18, p - 24); g.fillStyle = "#3a3a3a"; g.fillRect(x * p + 13, y * p + 18, p - 26, p - 32); g.fillStyle = "#aaa"; g.fillRect(x * p + p / 2 - 1, y * p + 18, 3, p - 32); } } }, 1.6); N.userData.keep = false;
  const map = canvasTex(n, n, (g) => { g.fillStyle = "#8b8794"; g.fillRect(0, 0, n, n); for (let y = 0; y < k; y++) { g.fillStyle = "#a5a1ae"; g.fillRect(0, y * q, n, 11); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, y * q + 11, n, 5); for (let x = 0; x < k; x++) { const X = x * q, Y = y * q; g.fillStyle = "#4a4754"; g.fillRect(X + 20, Y + 30, q - 40, q - 48); g.fillStyle = "#15182a"; g.fillRect(X + 26, Y + 36, q - 52, q - 64); g.fillStyle = "#c0bcc8"; g.fillRect(X + 16, Y + q - 20, q - 32, 7); g.fillStyle = "rgba(20,18,26,.28)"; for (let i = 0; i < 5; i++) g.fillRect(X + 18 + krnd() * (q - 36), Y + q - 13, 2 + krnd() * 4, 6 + krnd() * 8); } } }, true); eGrime(map, 1);
  const em = canvasTex(n, n, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, n, n); for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const X = x * q + 26, Y = y * q + 36, w = q - 52, h = q - 64, c = g.createLinearGradient(0, Y, 0, Y + h); c.addColorStop(0, "#fff"); c.addColorStop(0.35, "#c9c9c9"); c.addColorStop(1, "#6a6a6a"); g.fillStyle = c; g.fillRect(X, Y, w, h); const r = krnd(); g.fillStyle = "rgba(20,14,20,.75)"; if (r < 0.35) { g.fillRect(X, Y, w * 0.22, h); g.fillRect(X + w * 0.78, Y, w * 0.22, h); } else if (r < 0.6) for (let i = 0; i < 9; i++) g.fillRect(X, Y + i * h / 9, w, 2); else if (r < 0.8) { g.beginPath(); g.arc(X + w * 0.35, Y + h * 0.52, 7, 0, 7); g.fill(); g.fillRect(X + w * 0.35 - 9, Y + h * 0.62, 18, h * 0.4); } g.fillStyle = "#07060c"; g.fillRect(X + w / 2 - 2, Y, 4, h); g.fillRect(X, Y + h * 0.3, w, 3); } }, true);
  const m = new THREE.MeshStandardMaterial({ map, normalMap: N, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 1.5, roughness: 0.55, metalness: 0.1, envMapIntensity: 0.6 }); m.userData.kino = true;
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 eF; varying float eTop;").replace("#include <uv_vertex>", "vec3 eI = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec2 eU = uv * max(vec2(1.0), floor(vec2(abs(normal.x) > 0.5 ? eI.z : eI.x, eI.y) / vec2(3.4, 3.2) + 0.5)); eF = vec3(eU, floor(instanceMatrix[3].x * 3.0) + dot(normal, vec3(3.0, 5.0, 7.0))); eTop = step(0.5, normal.y); vMapUv = eU * 0.25; vEmissiveMapUv = vMapUv; vNormalMapUv = vMapUv;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 eF; varying float eTop; float eH(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n { vec3 c = vec3(floor(eF.xy), floor(eF.z + 0.5)); float a = eH(c), b = eH(c + 17.0), fl = eH(vec3(0.0, c.y, c.z)); float on = step(0.52, a * 0.75 + fl * 0.35); vec3 t = b < 0.6 ? vec3(1.0, 0.72, 0.38) : b < 0.8 ? vec3(0.55, 0.85, 1.0) : b < 0.9 ? vec3(1.0, 0.5, 0.85) : vec3(1.0, 0.93, 0.8); totalEmissiveRadiance *= t * on * (0.35 + 0.9 * eH(c + 5.0)) * (1.0 - eTop); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06), eTop); }"); };
  m.customProgramCacheKey = () => "efac"; return m;
}
/* Feine Oberfläche an Fahrzeugen und Figuren: Stoff und Leder leicht rau, glatte Teile mit Schlieren im Glanz */
function eMicro(m) {
  if (!m || !m.isMeshStandardMaterial || m.userData.micro || m.transparent || m.alphaTest) return m; m.userData.micro = true; const old = m.onBeforeCompile, key = m.customProgramCacheKey, paint = m.isMeshPhysicalMaterial;
  if (paint) { m.envMapIntensity = 1.15; m.roughness = 0.3; m.metalness = 0.25; m.clearcoatRoughness = 0.04; } else if (m.metalness > 0.6) m.envMapIntensity = 1.2; else m.envMapIntensity = Math.max(m.envMapIntensity, 0.6);
  m.onBeforeCompile = (sh, r) => { if (old) old(sh, r); sh.uniforms.uNoise = kU.uNoise;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 eP, eQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\n eP = position; eQ = normal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 eP, eQ; uniform sampler2D uNoise;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n vec3 ea = abs(eQ); vec2 ev = ea.x > ea.y && ea.x > ea.z ? eP.zy : ea.y > ea.z ? eP.xz : eP.xy; float e1 = texture2D(uNoise, ev * 7.0).r, " + (kTouch ? "e2 = e1, e3 = e1, em = e1;" : "e2 = texture2D(uNoise, ev * 7.0 + vec2(0.012, 0.0)).r, e3 = texture2D(uNoise, ev * 7.0 + vec2(0.0, 0.012)).r, em = texture2D(uNoise, ev * 0.6).r;") + " roughnessFactor = clamp(roughnessFactor * (0.72 + em * 0.56), 0.03, 1.0);" + (paint ? "" : " diffuseColor.rgb *= 0.93 + 0.14 * e1;"))
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n { float k = " + (paint ? "0.0" : "smoothstep(0.35, 0.7, roughnessFactor) * 0.9") + "; if (" + (kTouch ? "false" : "k > 0.0") + ") { vec3 tx = normalize(dFdx(vViewPosition) + 1e-6), ty = normalize(cross(normal, tx)); normal = normalize(normal + (tx * (e2 - e1) + ty * (e3 - e1)) * k); } }"); };
  m.customProgramCacheKey = () => (key ? key.call(m) : "") + "mic" + paint; return m;
}
const eHairN = KINO ? kNormal(256, (g, n) => { for (let i = 0; i < 420; i++) { const x = krnd() * n, v = krnd() * 255 | 0; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = 1 + krnd() * 2.4; for (const o of [-n, 0, n]) { g.beginPath(); g.moveTo(x + o, -4); g.bezierCurveTo(x + o + 5, n * 0.3, x + o - 5, n * 0.7, x + o, n + 4); g.stroke(); } } }, 1.5) : null;
if (eHairN) eHairN.repeat.set(3, 1);
const eGrains = (n, cnt, f) => { const s = n / 128; for (let i = 0; i < cnt; i++) { const x = krnd() * n, y = krnd() * n, a = krnd() * 3.2; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) if (x + ox > -20 * s && x + ox < n + 20 * s && y + oy > -20 * s && y + oy < n + 20 * s) f(x + ox, y + oy, 7 * s, 3.1 * s, a, i / cnt); } };
let eRice = null; // Reiskörner einzeln, mit Relief
function eRiceMat(m) {
  if (!eRice) { const s0 = kSeed; kSeed = 501; const map = canvasTex(512, 512, (g, n) => { g.fillStyle = "#cfc9b6"; g.fillRect(0, 0, n, n); eGrains(n, 620, (x, y, a, b, r, q) => { g.save(); g.translate(x, y); g.rotate(r); const c = g.createLinearGradient(0, -b, 0, b), v = 236 + q * 19 | 0; c.addColorStop(0, `rgb(${v},${v},${v - 6})`); c.addColorStop(1, `rgb(${v - 34},${v - 38},${v - 54})`); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill(); g.restore(); }); }, true);
    kSeed = 501; const nor = kNormal(256, (g, n) => { g.fillStyle = "#202020"; g.fillRect(0, 0, n, n); eGrains(n, 620, (x, y, a, b, r) => { g.save(); g.translate(x, y); g.rotate(r); for (let k = 0; k < 4; k++) { const v = 90 + k * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(0, 0, a * (1 - k * 0.2), b * (1 - k * 0.22), 0, 0, 7); g.fill(); } g.restore(); }); }, 1.4); map.repeat.set(3, 4); nor.repeat.set(3, 4); map.userData.keep = true; kSeed = s0; eRice = [map, nor]; }
  m.map = eRice[0]; m.normalMap = eRice[1]; m.roughness = 0.5; m.userData.kino = true; m.envMapIntensity = 0.5; return m;
}
function eFishTex() { return canvasTex(512, 256, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, "#ff8a50"); c.addColorStop(1, "#f4602c"); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = krnd() < 0.5 ? "rgba(255,170,120,.18)" : "rgba(210,70,30,.14)"; g.fillRect(krnd() * w, krnd() * h, 2 + krnd() * 16, 1 + krnd() * 1.6); } for (let x = -256; x < 600; x += 64) for (const [lw, a] of [[20, 0.25], [11, 0.55], [4, 0.75]]) { g.strokeStyle = `rgba(255,226,206,${a})`; g.lineWidth = lw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 74, h * 0.35, x + 50, h * 0.7, x - 6, h); g.stroke(); } }); }
/* Ausstellungsraum im Menü: echte Wiese, Berge, Bäume und Fotohimmel statt flacher Farben */
let eShowSky = null;
function eShow(plat, top, ring, ground, hemiS, key) {
  const u = {}; for (const k in skyU) u[k] = { value: skyU[k].value && skyU[k].value.clone && !skyU[k].value.isTexture ? skyU[k].value.clone() : skyU[k].value }; const T = THEMES.sakura;
  key.position.set(5, 7, 6.5); const d = key.position.clone().normalize(); u.sunDir.value = d; u.top.value.set(T.sky[0]); u.mid.value.set(T.sky[1]); u.bot.value.set(0xb9cdf0); u.sunCol.value.set(T.sky[3]); u.stars.value = 0; u.kino.value = 1; u.skyK.value = 1; u.kEl.value = 40; u.kTint.value.set(0xffffff); u.kSkyT.value = ET.sky; u.kSkyR.value = 0.6 - Math.atan2(d.z, d.x) / (2 * Math.PI);
  const m = skyMat.clone(); m.uniforms = u; const s = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), m); s.frustumCulled = false; s.renderOrder = -1; kShow.add(s); kShow.background = null; kShow.fog = new THREE.Fog(0xb9cdf0, 40, 260);
  eShowSky = () => { u.kPh.value = 1; u.kino.value = 0; u.kEnv.value = 1; const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), m)); const o = kShow.environment; kShow.environment = pmrem.fromScene(es, 0.015).texture; if (o && o !== envTex) o.dispose(); u.kino.value = 1; u.kEnv.value = 0; };
  ground.geometry.dispose(); ground.geometry = new THREE.CircleGeometry(170, 64); ground.material = eGround(new THREE.MeshStandardMaterial({ color: 0x57a83c, roughness: 0.95, envMapIntensity: 0.3 }), { ...EG.grass, rock: false, s: 3.4, gain: 1.7 }); ground.receiveShadow = true;
  top.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: canvasTex(512, 512, (g, n) => { g.fillStyle = "#5b6070"; g.fillRect(0, 0, n, n); }), normalMap: ET.asphaltN, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.6 }); top.userData.map = top.material.map; top.material.normalScale.set(0.6, 0.6);
  eTop = (i) => { const c = top.material.map.image, g = c.getContext("2d"); g.drawImage(i, 0, 0, 512, 512); g.fillStyle = "rgba(74,84,116,.18)"; g.fillRect(0, 0, 512, 512); top.material.map.needsUpdate = true; };
  plat.material = new THREE.MeshStandardMaterial({ map: plat.material.map, roughness: 0.4, normalMap: ET.betonN }); eGrime(plat.material.map, 0.8); ring.material = new THREE.MeshStandardMaterial({ color: 0xf4f4ee, roughness: 0.5 });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), s0 = kSeed; kSeed = 4242;
  const mt = new THREE.InstancedMesh(eMountain(), eGround(new THREE.MeshStandardMaterial({ roughness: 0.95, envMapIntensity: 0.3 }), { ...EG.berg_sakura, s: 12, rs: 16, snow: [24, 6] }), 11); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + krnd() * 0.3, r = 105 + krnd() * 22; M.compose(new THREE.Vector3(Math.cos(a) * r, -1, Math.sin(a) * r), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), krnd() * 6), new THREE.Vector3(38 + krnd() * 14, 19 + krnd() * 17, 38 + krnd() * 14)); mt.setMatrixAt(i, M); mt.setColorAt(i, c.setHSL(0.29 + krnd() * 0.04, 0.5, 0.36)); } mt.frustumCulled = false; kShow.add(mt);
  const n = 26, tr = new THREE.InstancedMesh(eTrunk(), new THREE.MeshStandardMaterial({ map: ET.bark, normalMap: ET.barkN, vertexColors: true, color: 0x9a7460, roughness: 0.95 }), n), cr = new THREE.InstancedMesh(eCrown(), eFlat(new THREE.MeshStandardMaterial({ map: eLeafTex(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.5 }), "eleaf"), n * 3);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + krnd() * 0.2, r = 13 + krnd() * krnd() * 26, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 2.4 + krnd() * 1.4; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), krnd() * 6); M.compose(new THREE.Vector3(x, -0.35, z), q, new THREE.Vector3(1, h, 1)); tr.setMatrixAt(i, M); const pk = krnd() < 0.55; for (let k = 0; k < 3; k++) { const b = k * 2.1 + i, o = k ? 1.15 : 0; M.compose(new THREE.Vector3(x + Math.cos(b) * o, -0.35 + h + (k ? 0.3 : 1), z + Math.sin(b) * o), q, new THREE.Vector3(1, 1, 1).multiplyScalar(k ? 1.6 : 2.1)); cr.setMatrixAt(i * 3 + k, M); cr.setColorAt(i * 3 + k, eLeafCol(c, pk, i)); } } tr.frustumCulled = cr.frustumCulled = false; kShow.add(tr, cr); kSeed = s0;
  { const P = [], N = [], C = [], n = kTouch ? 1600 : 3600, s1 = kSeed; kSeed = 99; const g = new THREE.BufferGeometry(); // Grashalme rund um die Plattform
    for (let i = 0; i < n; i++) { const a = krnd() * 6.283, r = 2.85 + Math.pow(krnd(), 1.7) * 9, x = Math.cos(a) * r, z = Math.sin(a) * r, l = krnd(), b = 0.75 + krnd() * 0.5; for (let k = 0; k < 5; k++) { const w = krnd() * 6.283, h = 0.09 + krnd() * 0.17, o = 0.07, cx = Math.cos(w) * 0.011, cz = Math.sin(w) * 0.011, X = x + (krnd() - 0.5) * o * 2, Z = z + (krnd() - 0.5) * o * 2; P.push(X - cx, -0.33, Z - cz, X + cx, -0.33, Z + cz, X + Math.cos(w + 1.6) * h * 0.5, -0.33 + h, Z + Math.sin(w + 1.6) * h * 0.5); for (let j = 0; j < 3; j++) { N.push(0, 1, 0); const v = (j === 2 ? 1.05 : 0.45) * b; C.push((0.13 + l * 0.12) * v, 0.42 * v, 0.055 * v); } } }
    kSeed = s1; g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); const bl = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, envMapIntensity: 0.4 })), f = bl.material; f.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); }; f.customProgramCacheKey = () => "eblade"; bl.receiveShadow = true; kShow.add(bl); }
  hemiS.groundColor.set(0x6f9a55);
}
let eTop = null; const eLeafCol = (c, pink, i) => pink ? c.setHSL(0.925 + (i % 7) * 0.005, 1, 0.7 + (i % 5) * 0.02).multiplyScalar(1.2) : c.setHSL(0.25 + (i % 7) * 0.01, 0.75, 0.42 + (i % 5) * 0.03);
/* Nasse Fahrbahn: Pfützen aus Rauschen, Spiegelbild aus einer zweiten Kamera unter der Strasse */
function kWetRoad(m) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, kU);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 kW; varying vec4 kR; uniform mat4 uReflM;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n vec4 kwp = modelMatrix * vec4(transformed, 1.0); kW = kwp.xyz; kR = uReflM * kwp;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 kW; varying vec4 kR; uniform sampler2D uRefl, uNoise; uniform float uReflOn, uWet, uPud, uT; uniform vec4 uPlane; float kPud, kWt; vec2 kRip;")
      .replace("#include <map_fragment>", "#include <map_fragment>\n float kn = texture2D(uNoise, kW.xz * 0.021).r * 0.7 + texture2D(uNoise, kW.xz * 0.083).r * 0.3;\n kPud = smoothstep(uPud, uPud + 0.07, kn) * step(0.001, uWet); kWt = max(kPud, uWet * 0.55 * smoothstep(uPud - 0.32, uPud, kn));\n diffuseColor.rgb *= mix(1.0, 0.62, kWt);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.32, kWt); roughnessFactor = mix(roughnessFactor, 0.07, kPud);")
      .replace("#include <normal_fragment_maps>", "vec3 kN0 = normal;\n#include <normal_fragment_maps>\n kRip = texture2D(normalMap, vNormalMapUv).xy - 0.5; normal = normalize(mix(normal, kN0, kPud * 0.92));")
      .replace("#include <opaque_fragment>", "if (uReflOn > 0.0 && kR.w > 0.0) {\n vec2 ruv = kR.xy / kR.w; float off = abs(dot(uPlane.xyz, kW) - uPlane.w), fade = 1.0 - smoothstep(0.35, 1.6, off);\n" +
        " if (fade > 0.0) { ruv += kRip * mix(0.05, 0.006, kPud); float sp = mix(0.03, 0.0025, kPud); vec3 r = texture2D(uRefl, ruv).rgb * 0.3; r += texture2D(uRefl, ruv + vec2(0.0, sp)).rgb * 0.22; r += texture2D(uRefl, ruv - vec2(0.0, sp)).rgb * 0.22; r += texture2D(uRefl, ruv + vec2(sp * 0.25, sp * 2.0)).rgb * 0.13; r += texture2D(uRefl, ruv - vec2(sp * 0.25, sp * 2.0)).rgb * 0.13;\n" +
        " float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), kN0), 0.0, 1.0), 3.0); float k = fade * uReflOn * (kPud * mix(0.42, 0.85, fr) + (1.0 - kPud) * kWt * mix(0.12, 0.6, fr)); outgoingLight = mix(outgoingLight, r, clamp(k, 0.0, 0.9)); } }\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "kwet"; return m;
}
const kNoRefl = (o) => { o.layers.set(3); return o; }; // liegt in der Spiegelebene, gehört nicht ins Spiegelbild
let kSwing = null;
const EG = KINO ? { grass: { map: ET.grass, nor: ET.grassN, s: 4.5, mean: 0.49, gain: 1.6, ns: 1.2, rock: true, rs: 11, rc: 0xd8d2c8, sl: [0.2, 0.34], mac: 0.34 }, mint: { map: ET.grass, nor: ET.grassN, s: 4.5, mean: 0.49, gain: 1.0, ns: 1, mac: 0.2 }, snow: { map: ET.snow, nor: ET.snowN, s: 7, mean: 0.76, gain: 1.1, ns: 1.2, rock: true, rs: 13, rc: 0xaab4c4, sl: [0.13, 0.24], mac: 0.1 }, beton: { map: ET.beton, nor: ET.betonN, s: 6, mean: 0.61, gain: 1.4, ns: 1, mac: 0.3 },
  berg_sakura: { map: ET.grass, nor: ET.rockN, s: 70, mean: 0.49, gain: 1.7, ns: 1.2, rock: true, rs: 90, rc: 0xcfc6ba, sl: [0.3, 0.46], snow: [250, 60], mac: 0.4 }, berg_glacier: { map: ET.snow, nor: ET.rockN, s: 80, mean: 0.76, gain: 0.8, ns: 1.3, rock: true, rs: 100, rc: 0x8f9db4, sl: [0.24, 0.4], mac: 0.12 }, berg_candy: { map: ET.snow, nor: ET.snowN, s: 60, mean: 0.76, gain: 0.8, ns: 1, snow: [120, 40], mac: 0.16 } } : null;
function kScenery() {
  const add = (o) => { world.add(o); return o; }, col = new THREE.Color();
  // Grasbüschel, Blumen, Steine: je ein InstancedMesh
  const spots = []; const N = kTouch ? 2200 : 4200;
  for (let i = 0; i < N * 2 && spots.length < N && TT !== "neon"; i++) {
    const s = krnd() * L, sd = krnd() < 0.5 ? 1 : -1, far = Math.pow(krnd(), 2.2) * 26, d = sd * (WALL + 0.9 + far), p = worldAt(s, d), g = groundH(p.x, p.z);
    if (g.n.dist < WALL + 0.7 || g.h < WL + 0.5) continue; p.y = g.h; spots.push(p);
  }
  if (TT === "sakura" || TT === "glacier") {
    const blade = (() => { const P = [], C = []; for (let k = 0; k < 7; k++) { const a = k * 0.9 + krnd(), l = 0.12 + krnd() * 0.12, x = Math.cos(a) * l, z = Math.sin(a) * l, h = 0.36 + krnd() * 0.34, w = 0.05, cx = -Math.sin(a) * w, cz = Math.cos(a) * w; P.push(x * 0.4 - cx, 0, z * 0.4 - cz, x * 0.4 + cx, 0, z * 0.4 + cz, x * 2.2, h, z * 2.2); C.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.15, 1.15, 1.05); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); const n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute("normal", new THREE.BufferAttribute(n, 3)); return g; })();
    const list = TT === "glacier" ? spots.filter((_, i) => i % 5 === 0) : spots, m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.3 });
    m.onBeforeCompile = (sh) => { sh.uniforms.uT = kU.uT; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.x += sin(uT * 2.0 + instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.4) * position.y * 0.16;").replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);"); sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); };
    m.customProgramCacheKey = () => "kgrass";
    const im = new THREE.InstancedMesh(blade, m, list.length);
    list.forEach((p, i) => { const q = 0.8 + krnd() * 1.1; M4.compose(p, Q.setFromAxisAngle(UP, krnd() * 6), V1.set(q, q, q)); im.setMatrixAt(i, M4); im.setColorAt(i, TT === "glacier" ? col.setHSL(0.13 + krnd() * 0.05, 0.35, 0.55) : col.setHSL(0.27 + krnd() * 0.07, 0.62, 0.36 + krnd() * 0.12)); });
    im.receiveShadow = true; kNoRefl(add(im));
    if (TT === "sakura") { const fl = spots.filter((_, i) => i % 4 === 0), fm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 7, 5).scale(1, 0.6, 1), new THREE.MeshStandardMaterial({ roughness: 0.6 }), fl.length), fc = [0xffffff, 0xff8fc2, 0xffd84a, 0xff6a8a, 0xc79bff]; fl.forEach((p, i) => { M4.makeTranslation(p.x + 0.2, p.y + 0.42 + krnd() * 0.2, p.z); fm.setMatrixAt(i, M4); fm.setColorAt(i, col.set(fc[(krnd() * fc.length) | 0])); }); kNoRefl(add(fm)); }
  }
  if (TT === "candy") { const c = [0xff5fa8, 0xffd23f, 0x58c8ff, 0xffffff, 0xb084ff, 0xff9a3d], im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 12, 8).scale(1, 0.75, 1), new THREE.MeshStandardMaterial({ roughness: 0.22 }), spots.length >> 1); for (let i = 0; i < im.count; i++) { const q = 0.4 + krnd() * 1.1; M4.compose(spots[i], Q.identity(), V1.set(q, q, q)); im.setMatrixAt(i, M4); im.setColorAt(i, col.set(c[(krnd() * c.length) | 0])); } im.receiveShadow = true; kNoRefl(add(im)); }
  if (TT === "sakura" || TT === "glacier") {
    const rg = new THREE.IcosahedronGeometry(1, 2), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { V1.fromBufferAttribute(rp, i); const f = 0.72 + 0.5 * fbm(V1.x * 1.7 + 9, V1.y * 1.7 + V1.z * 2.3 + 9, 3); rp.setXYZ(i, V1.x * f, V1.y * f * 0.75, V1.z * f); } rg.computeVertexNormals();
    const st = spots.filter((_, i) => i % 26 === 7), im = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), st.length);
    st.forEach((p, i) => { const q = 0.35 + krnd() * krnd() * 1.6; M4.compose(p, Q.setFromAxisAngle(UP, krnd() * 6), V1.set(q * 1.2, q, q)); im.setMatrixAt(i, M4); im.setColorAt(i, col.setHSL(0.6, 0.06, TT === "glacier" ? 0.68 + krnd() * 0.15 : 0.5 + krnd() * 0.18)); }); im.castShadow = im.receiveShadow = true; add(im);
  }
  if (TT === "neon") {
    // Leuchtschilder an Masten, dicht über der Strasse, damit sie sich spiegeln
    const W = [["SUSHI", "#ff4d6d"], ["ARCADE", "#2be3f0"], ["NUDELN", "#ffd23f"], ["24 H", "#3ddc84"], ["KINO", "#ff5fe0"], ["DRIFT", "#8fb4ff"], ["EIS", "#fff1d0"], ["TURBO", "#ff8a3d"]], per = W.map(() => []);
    let i = 0; for (let s = 14; s < L - 6; s += 15, i++) { if (Math.abs(dS(s, TR.gate)) < 9 || Math.abs(dS(s, 0)) < 30 || (TR.loop != null && Math.abs(dS(s, TR.loop + 8)) < 16)) continue; const sd = i % 2 ? 1 : -1; per[(i * 3) % W.length].push([s, sd]); }
    const all = per.flat(), post = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.12, 8.6, 8).translate(0, 4.3, 0), new THREE.MeshStandardMaterial({ color: 0x20222e, metalness: 0.7, roughness: 0.4 }), all.length); all.forEach(([s, sd], k) => { M4.makeTranslation(...worldAt(s, sd * (WALL + 0.9)).toArray()); post.setMatrixAt(k, M4); }); add(post);
    W.forEach(([t, c], k) => { if (!per[k].length) return;
      const tx = canvasTex(128, 512, (g, w, h) => { g.fillStyle = "#07060f"; g.fillRect(0, 0, w, h); g.strokeStyle = c; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle"; const z = [...t.replace(" ", "")], q = Math.min(96, 440 / z.length); g.font = "900 " + q + "px system-ui, sans-serif"; z.forEach((ch, n) => g.fillText(ch, w / 2, h / 2 + (n - (z.length - 1) / 2) * q * 1.02)); });
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.25, 4.6, 0.22), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 2.6, roughness: 0.4 }), per[k].length);
      per[k].forEach(([s, sd], n) => { const p = worldAt(s, sd * (WALL + 0.15)); p.y += 6; M4.compose(p, Q.setFromAxisAngle(UP, frame(s).th + Math.PI), V1.set(1, 1, 1)); im.setMatrixAt(n, M4); }); add(im); });
    // Strassenlampen mit sichtbarem Lichtkegel
    const ls = []; for (let s = 6; s < L; s += 30) { if (Math.abs(dS(s, TR.gate)) < 8 || (TR.loop != null && Math.abs(dS(s, TR.loop + 8)) < 16)) continue; ls.push([s, (s / 30 | 0) % 2 ? 1 : -1]); }
    const n = ls.length, pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.13, 9, 8).translate(0, 4.5, 0), post.material, n), arm = new THREE.InstancedMesh(new THREE.BoxGeometry(3.2, 0.12, 0.16), post.material, n), bulb = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.1, 0.34), new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffc988, emissiveIntensity: 5 }), n);
    const cone = new THREE.InstancedMesh(kCone(0.35, 3.6, 9), kBeamMat(0xffc98a, 0.42), n), pool = new THREE.InstancedMesh(new THREE.CircleGeometry(4.4, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sprGlow, color: 0xffb869, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), n);
    ls.forEach(([s, sd], k) => { const th = frame(s).th; Q.setFromAxisAngle(UP, th); V1.set(1, 1, 1);
      const put = (im, d, y) => { const p = worldAt(s, sd * d); p.y += y; M4.compose(p, Q, V1); im.setMatrixAt(k, M4); }; put(pole, WALL + 0.8, 0); put(arm, WALL - 0.7, 8.95); put(bulb, WALL - 2.1, 8.86); put(cone, WALL - 2.1, 8.8); put(pool, HW - 1.2, 0.09); });
    pool.material.map = sprGlow; cone.frustumCulled = false; cone.renderOrder = 4; kNoRefl(cone); kNoRefl(pool); [pole, arm, bulb, cone, pool].forEach(add);
  }
}
/* Lichtkegel (additiv, zum Rand und nach unten auslaufend) */
function kCone(r0, r1, h) { return new THREE.CylinderGeometry(r0, r1, h, 28, 1, true).translate(0, -h / 2, 0); }
function kBeamMat(c, a) {
  return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(c) }, a: { value: a } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: "varying float vY; varying vec3 vN, vV; void main(){ vY = uv.y; vec4 p = vec4(position, 1.0); vec3 n = normal;\n#ifdef USE_INSTANCING\n p = instanceMatrix * p; n = mat3(instanceMatrix) * n;\n#endif\n vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 c; uniform float a; varying float vY; varying vec3 vN, vV; void main(){ float d = length(vV), e = abs(dot(normalize(vN), vV / d)); gl_FragColor = vec4(c * a * pow(e, 2.2) * vY * vY * smoothstep(1.0, 5.0, d), 1.0);\n #include <colorspace_fragment>\n }" });
}
/* Regen über der Neon-City, komplett im Vertex-Shader */
let kRain = null;
if (KINO) {
  const n = kTouch ? 420 : 900, P = new Float32Array(n * 6), E = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = krnd(), y = krnd(), z = krnd(); P.set([x, y, z, x, y, z], i * 6); E[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("e", new THREE.BufferAttribute(E, 1));
  kRain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { uT: kU.uT, uC: { value: camera.position } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float e; uniform float uT; uniform vec3 uC; varying float vA; void main(){ vec3 b = vec3(44.0, 22.0, 44.0), p = position * b; p.y -= uT * 26.0; p = mod(p - uC + b * 0.5, b) - b * 0.5 + uC; p.y += e * 0.8; p.x += e * 0.08; vA = e; vec4 mv = viewMatrix * vec4(p, 1.0); vA *= smoothstep(1.5, 5.0, -mv.z) * smoothstep(24.0, 12.0, -mv.z); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(vec3(0.55, 0.65, 0.9) * vA * 0.32, 1.0);\n #include <colorspace_fragment>\n }" }));
  kRain.frustumCulled = false; kRain.visible = false; kRain.renderOrder = 5; kRain.layers.set(3); scene.add(kRain);
}
/* Scheinwerfer: Kegel an jedem Kart in der Nacht, echtes Spotlicht nur beim eigenen */
const kBeamG = KINO ? (() => { const g = kCone(0.1, 1.5, 7.5).rotateX(-Math.PI / 2); return g; })() : null, kBeamM = KINO ? kBeamMat(0xcfe6ff, 0.45) : null;
let kSpot = null;
if (KINO) { kSpot = new THREE.SpotLight(0xdcebff, 0, 46, 0.5, 0.7, 1.1); kSpot.visible = false; scene.add(kSpot, kSpot.target); }
function kHeadlights(root) { if (!KINO) return; const b = new THREE.Mesh(kBeamG, kBeamM); b.position.set(0, 0.45, 1.05); b.rotation.x = 0.03; b.renderOrder = 4; b.layers.set(3); b.visible = TT === "neon"; b.userData.noOl = true; root.add(b); root.userData.kbeam = b; }
/* Unebene Baumkronen statt glatter Kugeln */
function kCrown() { const g = new THREE.IcosahedronGeometry(1, kTouch ? 3 : 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { V1.fromBufferAttribute(p, i); const f = 0.86 + 0.34 * fbm(V1.x * 2.6 + 7, V1.y * 2.6 + V1.z * 3.1 + 7, 3); p.setXYZ(i, V1.x * f, V1.y * f, V1.z * f); } 
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { V1.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, V1.x, V1.y, V1.z); } return g; }
/* ---------- Strassen-Geometrie ---------- */
function strip(d0, d1, h0, h1, vScale, s0 = 0, s1 = L, step = 2) {
  const pos = [], uv = [], idx = []; let n = 0;
  const full = s1 - s0 >= L - 0.01, cnt = Math.max(1, Math.round((s1 - s0) / step));
  for (let q = 0; q <= cnt; q++) {
    const s = s0 + (s1 - s0) * q / cnt, ss = full && q === cnt ? s0 : s, f = frame(ss), r = rightOf(f.th);
    const a0 = typeof h0 === "function" ? h0(s) : h0, a1 = typeof h1 === "function" ? h1(s) : h1;
    pos.push(f.x + r[0] * d0, f.y + a0, f.z + r[1] * d0, f.x + r[0] * d1, f.y + a1, f.z + r[1] * d1);
    uv.push(0, s / vScale, 1, s / vScale);
    if (n) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    n++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const boxTex = canvasTex(128, 128, (g, w) => { const gr = g.createLinearGradient(0, 0, w, w); gr.addColorStop(0, "#FF6FB5"); gr.addColorStop(0.5, "#FFD23F"); gr.addColorStop(1, "#2BB3C0"); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, w - 8); g.fillStyle = "#fff"; g.font = "900 84px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", w / 2, w / 2 + 4); });
const boxMat = new THREE.MeshStandardMaterial({ map: boxTex, emissive: 0xffffff, emissiveMap: boxTex, emissiveIntensity: 0.4, transparent: true, opacity: 0.88, roughness: 0.25 });
const boxGeo = new THREE.BoxGeometry(1.35, 1.35, 1.35);
const chipTex = canvasTex(128, 128, (g, w) => { g.fillStyle = "#0b3a42"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = "#2BE3F0"; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(72, 18); g.lineTo(38, 72); g.lineTo(60, 72); g.lineTo(52, 110); g.lineTo(90, 52); g.lineTo(68, 52); g.closePath(); g.fill(); });
const chipMat = new THREE.MeshStandardMaterial({ map: chipTex, emissive: 0x2be3f0, emissiveMap: chipTex, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 });
const chipGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.08, 22).rotateX(Math.PI / 2);
[boxTex, chipTex].forEach((t) => { t.userData.keep = true; }); [boxMat, chipMat].forEach((m) => { m.userData.keep = true; });
const padMatS = null;
let world = null, gantry = null, RAMPS = [], PADS = [], CHIPS = [], BOXES = [], OBST = [], obT = 0;
/* Looping: Kart fährt eine Trochoide (vorwärts + Kreis) und wechselt dabei die Fahrbahnhälfte */
const LOOP = { R: 6.6, Ra: 2.5, W: 7 }; LOOP.Lf = Math.PI * 2 * LOOP.Ra;
const loopRel = (s) => TR.loop == null ? -1 : dS(s, TR.loop);
function loopPoint(a, d, v = new THREE.Vector3()) {
  const s = TR.loop + LOOP.Ra * a, f = frame(s), sh = LOOP.W * (a / (Math.PI * 2));
  worldAt(s, d + sh, 0, v); v.x += Math.sin(f.th) * LOOP.R * Math.sin(a); v.z += Math.cos(f.th) * LOOP.R * Math.sin(a); v.y += LOOP.R * (1 - Math.cos(a)); return v;
}
const loopPitch = (a) => -Math.atan2(LOOP.R * Math.sin(a), LOOP.Ra + LOOP.R * Math.cos(a));
function disposeWorld() {
  if (!world) return; scene.remove(world);
  world.traverse((o) => {
    if (o.geometry && o.geometry !== boxGeo && o.geometry !== chipGeo) o.geometry.dispose();
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    ms.forEach((m) => { if (m.userData.keep) return; ["map", "emissiveMap"].forEach((k) => { if (m[k] && !m[k].userData.keep) m[k].dispose(); }); m.dispose(); });
  });
  world = null;
}
function buildWorld(id) {
  disposeWorld();
  trackId = TRACKS[id] ? id : "sakura"; TR = TRACKS[trackId]; TT = TR.theme; seed = 11;
  buildTrack(TR); applyTheme(THEMES[TT]);
  world = new THREE.Group(); scene.add(world);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: TT === "neon" ? 0.38 : 0.82, metalness: TT === "neon" ? 0.15 : 0, envMapIntensity: TT === "neon" ? 1.2 : 0.4, color: TT === "neon" ? 0xb4b8d6 : TT === "glacier" ? 0xe6edf5 : 0xffffff });
  if (KINO) { roadMat.map = KT.road; roadMat.normalMap = ET.asphaltN; roadMat.normalScale.set(0.8, 0.8); roadMat.roughness = 0.88; roadMat.metalness = 0; roadMat.envMapIntensity = 0.55; roadMat.color.set(TT === "neon" ? 0x9a9fbe : TT === "glacier" ? 0xdfe9f6 : TT === "candy" ? 0xffeaf6 : 0xffffff); roadMat.userData.kino = true; kWetRoad(roadMat); }
  const road = new THREE.Mesh(strip(-HW, HW, 0.03, 0.03, 2 * HW), roadMat); road.receiveShadow = true; world.add(road); if (KINO) kNoRefl(road);
  const kerbTex = TT === "neon" ? canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#2BE3F0" : "#FF2FD0"; g.fillRect(0, i * h / 4, w, h / 4); } }, true) : TT === "glacier" ? canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f7fa" : "#3E7CB1"; g.fillRect(0, i * h / 4, w, h / 4); } }, true) : TT === "candy" ? canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ff5fa8"; g.fillRect(0, i * h / 4, w, h / 4); } }, true) : kerbTexS;
    const kerbMat = new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.7, emissive: TT === "neon" ? 0xffffff : 0x000000, emissiveMap: TT === "neon" ? kerbTex : null, emissiveIntensity: TT === "neon" ? 1.2 : 0 }); if (KINO) { kerbMat.roughness = 0.5; kerbMat.normalMap = ET.betonN; kerbMat.normalScale.set(0.7, 0.7); if (TT !== "neon") eGrime(kerbTex, 0.8); }
  const grassTex = TT === "neon" ? canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#3a3d48"; g.fillRect(0, 0, w, h); g.fillStyle = "#4a4e5c"; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); for (let i = 0; i < 3000; i++) { const v = 50 + rnd() * 30 | 0; g.fillStyle = `rgba(${v},${v},${v + 10},.6)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, true)
      : TT === "glacier" ? canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#eef4fa"; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? "rgba(200,215,232,.6)" : "rgba(255,255,255,.9)"; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2); } }, true)
      : TT === "candy" ? canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#8ee6a6"; g.fillRect(0, 0, w, h); const sc = ["#ff6fb5", "#ffd23f", "#58c8ff", "#ffffff", "#b084ff"]; for (let i = 0; i < 1400; i++) { g.fillStyle = sc[i % 5]; g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 3); g.fillRect(-3, -1, 6, 2.2); g.restore(); } }, true) : grassTexS;
    const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: TT === "glacier" ? 0.7 : 1, envMapIntensity: 0.3 }); if (KINO) { grassMat.normalMap = TT === "glacier" ? KT.snowN : TT === "neon" ? KT.asphaltN : KT.grassN; grassMat.roughness = TT === "neon" ? 0.4 : 0.92; grassMat.userData.kino = true;
      if (TT === "sakura") { grassMat.color.set(0x5cb443); eGround(grassMat, EG.grass); } if (TT === "glacier") { grassMat.color.set(0xe8f0f8); eGround(grassMat, EG.snow); } if (TT === "neon") { grassMat.color.set(0x4a4e60); grassMat.roughness = 0.5; eGround(grassMat, EG.beton); } if (TT === "candy") { grassMat.normalMap = ET.grassN; } }
  [[-KERB, -HW, 0.0, 0.06], [HW, KERB, 0.06, 0.0]].forEach(([a, b, h0, h1]) => { const m = new THREE.Mesh(strip(a, b, h0, h1, 4), kerbMat); m.receiveShadow = true; world.add(m); if (KINO) kNoRefl(m); });
  [[-WALL - 0.4, -KERB], [KERB, WALL + 0.4]].forEach(([a, b]) => { const m = new THREE.Mesh(strip(a, b, 0.0, 0.0, 5), grassMat); m.receiveShadow = true; world.add(m); if (KINO) kNoRefl(m); });
  const wallTex = TT === "neon" ? canvasTex(512, 64, (g, w, h) => { g.fillStyle = "#15131f"; g.fillRect(0, 0, w, h); g.fillStyle = "#2BE3F0"; g.fillRect(0, 10, w, 5); g.fillStyle = "#FF2FD0"; g.fillRect(0, h - 18, w, 5); }, true)
      : TT === "glacier" ? canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f7fa" : "#3E7CB1"; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, h - 8, w, 8); }, true)
      : TT === "candy" ? canvasTex(512, 64, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4f9a"; for (let i = -2; i < 16; i++) { g.beginPath(); g.moveTo(i * 40, h); g.lineTo(i * 40 + 20, h); g.lineTo(i * 40 + 20 + 40, 0); g.lineTo(i * 40 + 40, 0); g.fill(); } g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(0, h - 8, w, 8); }, true) : wallTexS;
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.55, side: THREE.DoubleSide, emissive: TT === "neon" ? 0xffffff : 0x000000, emissiveMap: TT === "neon" ? wallTex : null, emissiveIntensity: TT === "neon" ? 1.3 : 0 });
  if (KINO) { wallMat.normalMap = ET.betonN; wallMat.roughness = 0.62; if (TT !== "neon") eGrime(wallTex); }
  [-WALL, WALL].forEach((d) => { const m = new THREE.Mesh(strip(d, d, 0, 0.85, 6), wallMat); m.castShadow = false; m.receiveShadow = true; world.add(m); });
  const capMat = new THREE.MeshStandardMaterial({ color: TT === "neon" ? 0x2a2838 : 0xf4f7fa, roughness: 0.4 });
  [-WALL, WALL].forEach((d) => { const m = new THREE.Mesh(strip(d - 0.12, d + 0.12, 0.88, 0.88, 6), capMat); world.add(m); });
  // Start/Ziel
  const finish = new THREE.Mesh(strip(-HW, HW, 0.045, 0.045, 1e9, -0.8, 0.8, 1.6), new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.6 }));
  finish.geometry.attributes.uv.array.set([0, 0, 1, 0, 0, 1, 1, 1]); world.add(finish);

  /* ---------- Gelände und See ---------- */
  (function terrain() {
    const PAD = 330, X0 = minX - PAD, Z0 = minZ - PAD, GW = maxX - minX + 2 * PAD, GD = maxZ - minZ + 2 * PAD, CELL = 5;
    const NX = Math.ceil(GW / CELL), NZ = Math.ceil(GD / CELL);
    const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), col = new Float32Array((NX + 1) * (NZ + 1) * 3), idx = [];
    const PAL = { sakura: [0x46c04a, 0x8ad85a, 0xf4df9c, 0x5fae4c], neon: [0x2b2e38, 0x383b48, 0x2b2e38, 0x2b2e38], glacier: [0xeef4fa, 0xdbe6f1, 0xcfe0ee, 0xffffff], candy: [0x86e3a0, 0xb6f2bd, 0xffe9b0, 0xffb8dc] }[TT];
    const cG = new THREE.Color(PAL[0]), cG2 = new THREE.Color(PAL[1]), cS = new THREE.Color(PAL[2]), cB = new THREE.Color(PAL[3]), c = new THREE.Color();
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = X0 + i * CELL, z = Z0 + j * CELL, gh = groundH(x, z), h = gh.h, k = (j * (NX + 1) + i) * 3;
      pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
      c.copy(cG).lerp(cG2, fbm(x * 0.03, z * 0.03, 3));
      if (h < WL + 1.0) c.lerp(cS, smooth(WL + 1.0, WL + 0.25, h));
      if (h > WL + 24) c.lerp(cB, smooth(WL + 24, WL + 60, h));
      col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
      if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.35 });
    if (KINO) { const uv = new Float32Array((NX + 1) * (NZ + 1) * 2); for (let k = 0; k < uv.length / 2; k++) { uv[k * 2] = pos[k * 3] / 7; uv[k * 2 + 1] = pos[k * 3 + 2] / 7; } g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); gm.map = KT.ground; gm.normalMap = TT === "glacier" ? KT.snowN : TT === "neon" ? KT.asphaltN : KT.grassN; gm.normalScale.set(0.8, 0.8); gm.roughness = TT === "glacier" ? 0.62 : 0.95; gm.userData.kino = true; eGround(gm, TT === "neon" ? EG.beton : TT === "glacier" ? EG.snow : TT === "candy" ? EG.mint : EG.grass); }
    const m = new THREE.Mesh(g, gm); m.receiveShadow = true; world.add(m);
    if (TT !== "neon") {
      const water = new THREE.Mesh(new THREE.PlaneGeometry(GW + 4000, GD + 4000), new THREE.MeshStandardMaterial(TT === "candy" ? { color: 0x8fd9ff, roughness: 0.15, metalness: 0.05, envMapIntensity: 0.8 } : TT === "glacier" ? { color: 0xbfe2f2, roughness: 0.12, metalness: 0.05, envMapIntensity: 0.9 } : { color: 0x2a9fd0, roughness: 0.18, metalness: 0.1, envMapIntensity: 0.8 })); water.material.userData.pbr = true;
      water.rotation.x = -Math.PI / 2; water.position.set((minX + maxX) / 2, WL, (minZ + maxZ) / 2); world.add(water);
    }
    // Berge in der Ferne
    const mg = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mi = new THREE.InstancedMesh(mg, new THREE.MeshStandardMaterial({ color: 0xffffff }), 26), M = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + rnd() * 0.2, r = 620 + rnd() * 260, hh = 110 + rnd() * 190, rr = 120 + rnd() * 120; M.compose(new THREE.Vector3(Math.cos(a) * r * 1.2, WL - 8, Math.sin(a) * r), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 3), new THREE.Vector3(rr, hh * 0.75, rr)); mi.setMatrixAt(i, M); mi.setColorAt(i, TT === "candy" ? new THREE.Color().setHSL([0.92, 0.12, 0.55, 0.78, 0.33][i % 5], 0.75, 0.78) : TT === "glacier" ? new THREE.Color().setHSL(0.56, 0.35, 0.86 + rnd() * 0.08) : new THREE.Color().setHSL(0.27 + rnd() * 0.08, 0.6, 0.42 + rnd() * 0.12)); }
    if (KINO && TT !== "neon") { mi.geometry.dispose(); mi.geometry = eMountain(); mi.material.roughness = 0.95; mi.material.envMapIntensity = 0.3; eGround(mi.material, EG["berg_" + TT]); const cc = new THREE.Color();
      for (let i = 0; i < 26; i++) { mi.getMatrixAt(i, M); M.decompose(V1, q, V2); V2.x *= 1.9; V2.z *= 1.9; V2.y *= TT === "glacier" ? 1.75 : 1.25; if (i % 9 === 4) V2.y *= 1.5; V1.x *= 1.12; V1.z *= 1.12; M.compose(V1, q, V2); mi.setMatrixAt(i, M); if (TT === "sakura") { mi.getColorAt(i, cc); mi.setColorAt(i, cc.lerp(new THREE.Color(0x3f8f3a), 0.5)); } } }
    if (TT !== "neon") world.add(mi);
    if (TT === "never") { // Schneekappen
      const cap = new THREE.InstancedMesh(mg, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xc8d8ff, emissiveIntensity: 0.3, flatShading: true }), 26), P = new THREE.Vector3(), S = new THREE.Vector3(), Qm = new THREE.Quaternion();
      for (let i = 0; i < 26; i++) { mi.getMatrixAt(i, M); M.decompose(P, Qm, S); P.y += S.y * 0.305; S.multiplyScalar(0.4); M.compose(P, Qm, S); cap.setMatrixAt(i, M); }
      world.add(cap);
    }
    // Wattewolken (Anime-Stil)
    if (TT !== "neon") {
      const puffs = [], cl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdde6ff, emissiveIntensity: 0.45, fog: false }), 30 * 7);
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2; let ci = 0;
      for (let i = 0; i < 30; i++) {
        const a = rnd() * Math.PI * 2, r = 650 + rnd() * 900, y = WL + 120 + rnd() * 260, sc = 22 + rnd() * 30;
        for (let k = 0; k < 7; k++) { M.compose(V2.set(cx + Math.cos(a) * r + (k - 3) * sc * 0.9, y + (k % 3 === 1 ? sc * 0.45 : 0) - Math.abs(k - 3) * sc * 0.12, cz + Math.sin(a) * r + (rnd() - 0.5) * sc), q.identity(), V1.set(sc * (1 - Math.abs(k - 3) * 0.13), sc * 0.75 * (1 - Math.abs(k - 3) * 0.12), sc)); cl.setMatrixAt(ci++, M); }
      }
      if (KINO) { cl.geometry.dispose(); cl.material.dispose(); } else world.add(cl);
    }
  })();

  /* ---------- Kulisse: Kirschbäume, Laternen, Tribüne, Torii, Banner ---------- */
  (function scenery() {
    const spots = [];
    for (let s = 0; s < L && TT !== "neon"; s += 6) {
      for (const side of [1, -1]) {
        if (rnd() < 0.45) continue;
        const d = side > 0 ? WALL + 4 + rnd() * 12 : -(WALL + 4 + rnd() * 34);
        const p = worldAt(s + rnd() * 5, d, 0, new THREE.Vector3()), n = nearest(p.x, p.z), gh = groundH(p.x, p.z).h;
        if (n.dist < WALL + 3 || gh < WL + 0.6 || Math.abs(dS(s, 0)) < 40 && side < 0 || Math.abs(dS(s, TR.gate)) < 8) continue;
        p.y = gh; spots.push(p);
      }
    }
    if (TT === "sakura") {
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.3, 1, 7).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x5b3a26, roughness: 0.9 }), spots.length);
    const crown = new THREE.InstancedMesh(KINO ? kCrown() : new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, envMapIntensity: 0.5, normalMap: KINO ? KT.leafN : null }), spots.length * 3); if (KINO) { crown.material.normalScale.set(1.3, 1.3); crown.receiveShadow = true; }
    const pinks = [0xff9ec8, 0xffbad8, 0xff86b8, 0x5fd35a, 0x7fe06a];
    spots.forEach((p, i) => {
      const hgt = 2.6 + rnd() * 2.2, sc = 0.8 + rnd() * 0.6;
      M4.compose(p, Q.setFromAxisAngle(UP, rnd() * 6), V1.set(sc, hgt, sc)); trunk.setMatrixAt(i, M4);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + rnd(), r = k ? 1.1 * sc : 0; M4.compose(V2.set(p.x + Math.cos(a) * r, p.y + hgt + (k ? 0.2 : 0.9) * sc, p.z + Math.sin(a) * r), Q, V1.setScalar((k ? 1.3 : 1.8) * sc * (0.85 + rnd() * 0.3))); crown.setMatrixAt(i * 3 + k, M4); crown.setColorAt(i * 3 + k, new THREE.Color(pinks[(rnd() * pinks.length) | 0])); }
    });
    if (KINO) { trunk.geometry.dispose(); trunk.geometry = eTrunk(); trunk.material = new THREE.MeshStandardMaterial({ map: ET.bark, normalMap: ET.barkN, vertexColors: true, color: 0x9a7460, roughness: 0.95, envMapIntensity: 0.3 }); trunk.material.userData.kino = true; trunk.receiveShadow = true;
      crown.geometry.dispose(); crown.geometry = eCrown(); crown.material = eFlat(new THREE.MeshStandardMaterial({ map: eLeafTex(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.45 }), "eleaf"); const X = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), hs = {};
      for (let i = 0; i < crown.count; i++) { crown.getMatrixAt(i, M4); M4.decompose(X, Q, S); S.multiplyScalar(1.22); Q.setFromAxisAngle(UP, i * 2.4); M4.compose(X, Q, S); crown.setMatrixAt(i, M4); crown.getColorAt(i - i % 3, c); c.getHSL(hs); eLeafCol(c, hs.h > 0.5, i); crown.setColorAt(i, c); } }
    trunk.castShadow = crown.castShadow = true; world.add(trunk, crown);
    } else if (TT === "candy") {
      const n = spots.length, stick = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 8).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), n);
      const pop = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.35, 28).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.translate(64, 64); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,0)" : "rgba(255,255,255,.75)"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 64, k * Math.PI / 4, (k + 1) * Math.PI / 4); g.fill(); } }), roughness: 0.35 }), n);
      const drop = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.3, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }), n);
      const cols = [0xff5fa8, 0xffd23f, 0x58c8ff, 0x7ed957, 0xb084ff, 0xff9a3d];
      spots.forEach((p, i) => {
        const sc = 0.9 + rnd() * 0.8, hgt = 3 + rnd() * 2.5, c = new THREE.Color(cols[(rnd() * cols.length) | 0]);
        if (i % 3 === 2) { M4.makeScale(0, 0, 0); stick.setMatrixAt(i, M4); pop.setMatrixAt(i, M4); M4.compose(p, Q.identity(), V1.setScalar(1.2 * sc)); drop.setMatrixAt(i, M4); drop.setColorAt(i, c); return; }
        M4.makeScale(0, 0, 0); drop.setMatrixAt(i, M4);
        M4.compose(p, Q.identity(), V1.set(sc, hgt, sc)); stick.setMatrixAt(i, M4);
        const n0 = nearest(p.x, p.z); M4.compose(V2.set(p.x, p.y + hgt + 1.3 * sc, p.z), Q.setFromAxisAngle(UP, TH[n0.i] + Math.PI / 2), V1.setScalar(1.5 * sc)); pop.setMatrixAt(i, M4); pop.setColorAt(i, c);
      });
      if (KINO) { pop.material.map.dispose(); pop.material = new THREE.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1, map: canvasTex(256, 256, (g, w) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, w); g.translate(w / 2, w / 2); for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.fillStyle = k % 2 ? "#ffffff" : "#8f8f8f"; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 30; i++) { const a = i / 30 * 2.4, r = i / 30 * w * 0.52; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let i = 30; i >= 0; i--) { const a = i / 30 * 2.4 + Math.PI / 6, r = i / 30 * w * 0.52; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } }) }); drop.material = new THREE.MeshPhysicalMaterial({ roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1 }); pop.material.userData.kino = drop.material.userData.kino = true; }
      stick.castShadow = pop.castShadow = drop.castShadow = true; world.add(stick, pop, drop);
    } else if (TT === "glacier") {
      const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.24, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.9 }), spots.length);
      const tiers = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1.6, 9).translate(0, 0.8, 0), new THREE.MeshStandardMaterial({ color: 0x1f4a35, roughness: 0.85 }), spots.length * 3);
      const snowc = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 0.7, 9).translate(0, 0.35, 0), new THREE.MeshStandardMaterial({ color: 0xf6fbff, roughness: 0.6 }), spots.length * 3);
      spots.forEach((p, i) => {
        const sc = 0.8 + rnd() * 0.7;
        M4.compose(p, Q.identity(), V1.set(sc, 1.2 * sc, sc)); trunk.setMatrixAt(i, M4);
        for (let k = 0; k < 3; k++) { const r = (2.0 - k * 0.55) * sc, y = p.y + (1.0 + k * 1.25) * sc; M4.compose(V2.set(p.x, y, p.z), Q, V1.set(r, sc * 1.1, r)); tiers.setMatrixAt(i * 3 + k, M4); M4.compose(V2.set(p.x, y + 0.95 * sc, p.z), Q, V1.set(r * 0.55, sc, r * 0.55)); snowc.setMatrixAt(i * 3 + k, M4); }
      });
      if (KINO) { tiers.geometry.dispose(); tiers.geometry = eFir(); tiers.material = eFlat(new THREE.MeshStandardMaterial({ map: eFirTex(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.35 }), "eleaf"); trunk.material.map = ET.bark; trunk.material.normalMap = ET.barkN; trunk.material.color.set(0x7a5a48); snowc.geometry.dispose();
        for (let i = 0; i < tiers.count; i++) { tiers.getMatrixAt(i, M4); M4.decompose(V1, Q, V2); Q.setFromAxisAngle(UP, i * 1.7); V2.y *= 1.25; V2.x *= 1.1; V2.z *= 1.1; M4.compose(V1, Q, V2); tiers.setMatrixAt(i, M4); tiers.setColorAt(i, new THREE.Color().setHSL(0.4, 0.1, 0.8 + (i % 5) * 0.05)); }
        trunk.castShadow = tiers.castShadow = true; world.add(trunk, tiers); } else {
      trunk.castShadow = tiers.castShadow = true; world.add(trunk, tiers, snowc); }
    } else {
      const bspots = [];
      for (let s = 0; s < L; s += 9) for (const side of [1, -1]) {
        if (rnd() < 0.3) continue;
        const half = 5 + rnd() * 7, dd = side * (WALL + 6 + half + rnd() * 40);
        const p = worldAt(s + rnd() * 6, dd, 0, new THREE.Vector3()), n = nearest(p.x, p.z);
        if (n.dist < WALL + 4 + half * 1.42 || Math.abs(dS(s, 0)) < 40 && side < 0) continue;
        p.y = minY - 0.3; bspots.push([p, half, 14 + Math.pow(rnd(), 1.6) * 70, frame(s).th]);
      }
      const winTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#0c0b16"; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 14) { const v = rnd(); g.fillStyle = v < 0.45 ? "#1a1830" : v < 0.75 ? "#ffd98a" : v < 0.9 ? "#8fe9ff" : "#ff9ae6"; g.fillRect(x, y, 8, 9); } }, true);
      winTex.repeat.set(2, 3);
      const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.9, roughness: 0.6, metalness: 0.2 }), bspots.length);
      bspots.forEach(([p, half, hgt, th], i) => { M4.compose(p, Q.setFromAxisAngle(UP, th), V1.set(half * 2, hgt, half * 2)); bm.setMatrixAt(i, M4); bm.setColorAt(i, new THREE.Color().setHSL(0.62 + rnd() * 0.25, 0.25, 0.55 + rnd() * 0.3)); });
      if (KINO) { bm.material.dispose(); winTex.dispose(); bm.material = eFacade(); } bm.castShadow = false; world.add(bm);
      const words = [["EVCar24", "#2BE3F0"], ["TURBO", "#FF2FD0"], ["VOLT", "#FFD23F"], ["E-CHARGE", "#3DDC84"], ["Ihre Marke hier?", "#ffffff"]];
      bspots.forEach(([p, half, hgt, th], i) => {
        if (i % 5 !== 0 || hgt < 24) return;
        const wd = words[(i / 5 | 0) % words.length], tx = textTex(512, 128, "#0c0b16", [[wd[0], 64, wd[0].length > 9 ? 52 : 84, wd[1]]]);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(half * 1.7, half * 0.42), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 1.4 }));
        const n = nearest(p.x, p.z), tp = new THREE.Vector3(TX[n.i], p.y + hgt * 0.7, TZ[n.i]), dir = tp.clone().sub(p).setY(0).normalize();
        m.position.copy(p).addScaledVector(dir, half + 0.15); m.position.y = p.y + hgt * 0.7; m.lookAt(tp); world.add(m);
      });
    }
    // Laternen am Innenrand
    const LN = Math.floor(L / 36), post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 1.5, 0.22).translate(0, 0.75, 0), new THREE.MeshStandardMaterial({ color: 0x9a9590, roughness: 0.9 }), LN);
    const lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 14, 10).scale(1, 1.25, 1), new THREE.MeshStandardMaterial(TT === "neon" ? { color: 0x2be3f0, emissive: 0x2be3f0, emissiveIntensity: 2.4 } : { color: 0xff6a3d, emissive: 0xff7a2a, emissiveIntensity: 1.6, roughness: 0.6 }), LN);
    for (let i = 0; i < LN; i++) { const p = worldAt(i * 36 + 18, TT === "neon" && i % 2 ? -(WALL + 1.2) : WALL + 1.2); M4.compose(p, Q.identity(), V1.set(1, 1, 1)); post.setMatrixAt(i, M4); M4.compose(V2.copy(p).add(V1.set(0, 1.85, 0)), Q, V1.set(1, 1, 1)); lamp.setMatrixAt(i, M4); }
    world.add(post, lamp);
    // Tribüne beim Start (aussen)
    const f0 = frame(0), stand = new THREE.Group(); stand.position.copy(worldAt(0, -(WALL + 2.5))); stand.rotation.y = f0.th; world.add(stand);
    const concrete = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.85 });
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55 * (k + 1), 46), concrete); b.position.set(k * 1.4 + 0.7, 0.275 * (k + 1), 0); b.receiveShadow = b.castShadow = true; stand.add(b); }
    const fans = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.17, 0.3, 3, 6), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 6 * 60); let fi = 0;
    const fanCols = [0xe2483d, 0x2bb3c0, 0xf2b33d, 0xff6fb5, 0x8e5bd9, 0x3ddc84, 0xf4f7fa, 0x1c2733];
    for (let k = 0; k < 6; k++) for (let z = 0; z < 60; z++) { if (rnd() < 0.15) { M4.makeScale(0, 0, 0); fans.setMatrixAt(fi++, M4); continue; } M4.compose(V1.set(k * 1.4 + 0.6, 0.55 * (k + 1) + 0.33, -22 + z * 0.75 + rnd() * 0.2), Q.identity(), V2.set(1, 1, 1)); fans.setMatrixAt(fi, M4); fans.setColorAt(fi++, new THREE.Color(fanCols[(rnd() * fanCols.length) | 0])); }
    stand.add(fans); stand.userData.fans = fans; if (KINO) { const hd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.135, 8, 6).translate(0, 0.42, 0), new THREE.MeshStandardMaterial({ roughness: 0.6 }), fans.count), sk = [0xf6d2b4, 0xe8b48c, 0xc98a5e, 0x8a5636, 0x3a241a, 0xe9c46a], c = new THREE.Color(); hd.instanceMatrix = fans.instanceMatrix; for (let i = 0; i < hd.count; i++) hd.setColorAt(i, c.set(sk[(krnd() * sk.length) | 0])); stand.add(hd); concrete.map = ET.beton; concrete.normalMap = ET.betonN; }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.25, 47), new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: 0.5 })); roof.position.set(4.6, 5.6, 0); roof.castShadow = true; stand.add(roof);
    [-22, 0, 22].forEach((z) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.6), concrete); p.position.set(8.6, 2.8, z); stand.add(p); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.6), new THREE.MeshStandardMaterial({ map: textTex(1024, 68, "#1C2733", [["EVCar24 · TURBO-KART · " + TR.name.toUpperCase(), 36, 40, "#2BB3C0"]]), emissive: 0xffffff, emissiveIntensity: 0.25, emissiveMap: null }));
    sign.material.emissiveMap = sign.material.map; sign.position.set(-0.2, 6.3, 0); sign.rotation.y = -Math.PI / 2; stand.add(sign);
    // Start-Portal mit Ampel
    const gant = new THREE.Group(); gant.position.copy(worldAt(0, 0)); gant.rotation.y = f0.th; world.add(gant);
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: 0.45, metalness: 0.3 });
    [-1, 1].forEach((sd) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.2, 0.5), dark); p.position.set(sd * (WALL - 0.4), 3.1, 0); p.castShadow = true; gant.add(p); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2 * WALL + 0.4, 1.3, 0.5), dark); beam.position.set(0, 6.4, 0); gant.add(beam);
    const gsign = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.1), new THREE.MeshStandardMaterial({ map: textTex(1024, 96, "#1C2733", [["START · ZIEL", 50, 64, "#ffffff"]]) }));
    gsign.position.set(0, 6.4, -0.27); gsign.rotation.y = Math.PI; gant.add(gsign);
    gant.userData.lights = [];
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), new THREE.MeshStandardMaterial({ color: 0x220a0a, emissive: 0xff2a2a, emissiveIntensity: 0 })); m.position.set(-2.4 + i * 1.6 + (i > 1 ? 0 : 0), 6.4, -0.28); m.rotation.y = Math.PI; gant.add(m); gant.userData.lights.push(m); }
    gsign.position.x = 0; gsign.scale.set(0.55, 1, 1); gsign.position.set(-WALL + 4.4, 6.4, -0.27);
    gantry = gant;
    if (TT === "sakura") {
    // Torii-Tor
    const tf = frame(TR.gate), torii = new THREE.Group(); torii.position.copy(worldAt(TR.gate, 0)); torii.rotation.y = tf.th; world.add(torii);
    const red = new THREE.MeshStandardMaterial({ color: 0xd8332b, roughness: 0.5 }), blk = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.5 });
    [-1, 1].forEach((sd) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 8.2, 16), red); p.position.set(sd * (WALL - 0.2), 4.1, 0); p.castShadow = true; torii.add(p); const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.6, 0.7, 16), blk); bs.position.set(sd * (WALL - 0.2), 0.35, 0); torii.add(bs); });
    const kas = new THREE.Mesh(new THREE.BoxGeometry(2 * WALL + 5, 0.55, 0.9), blk); kas.position.y = 8.45; kas.castShadow = true; torii.add(kas);
    const kas2 = new THREE.Mesh(new THREE.BoxGeometry(2 * WALL + 4, 0.6, 0.8), red); kas2.position.y = 7.9; torii.add(kas2);
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(2 * WALL + 1.6, 0.45, 0.5), red); nuki.position.y = 6.4; torii.add(nuki);
    } else {
      const tf = frame(TR.gate), arch = new THREE.Group(); arch.position.copy(worldAt(TR.gate, 0)); arch.rotation.y = tf.th; world.add(arch);
      const am = TT === "candy" ? new THREE.MeshStandardMaterial({ color: 0xff7ab8, roughness: 0.4 }) : TT === "neon" ? new THREE.MeshStandardMaterial({ color: 0xff2fd0, emissive: 0xff2fd0, emissiveIntensity: 2.2 }) : new THREE.MeshStandardMaterial({ color: 0xbfe8ff, emissive: 0x6fc8ff, emissiveIntensity: 0.35, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 });
      for (let k = 0; k < (TT === "neon" ? 3 : 1); k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(WALL + 0.6, TT === "neon" ? 0.18 : TT === "candy" ? 1.3 : 0.7, 14, 48, Math.PI), k === 1 ? new THREE.MeshStandardMaterial({ color: 0x2be3f0, emissive: 0x2be3f0, emissiveIntensity: 2.2 }) : am); t.position.z = (k - 1) * 2.2; arch.add(t); }
    }
    // Banner an der Aussenmauer – zwei davon als Werbefläche
    const bTex = textTex(512, 96, "#1C2733", [["EVCar24", 50, 62, "#2BB3C0"]]);
    const aTex = textTex(512, 96, "#F4F7FA", [["Ihre Marke hier?", 36, 40, "#1C2733"], ["evcar24 · Werben", 76, 24, "#007C91"]]);
    for (let s = 55, i = 0; s < L; s += 95, i++) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshStandardMaterial({ map: i % 4 === 2 ? aTex : bTex, roughness: 0.6 }));
      b.position.copy(worldAt(s, -WALL - 0.05, 1.5)); b.lookAt(worldAt(s, 0, 1.5)); world.add(b);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, 0.1), dark); leg.position.copy(worldAt(s, -WALL - 0.12, 0.92)); leg.lookAt(worldAt(s, 0, 0.92)); world.add(leg);
    }
  })();

  if (KINO) kScenery();
  /* Strecken-Elemente */
  RAMPS = TR.ramps.map((s) => ({ s, len: 7, h: 1.25 }));
  PADS = TR.pads.map(([s, d]) => ({ s, d }));
  CHIPS = TR.chips.map(([s, d]) => ({ s, d, t: 0 }));
  BOXES = [];
  const rampMat = new THREE.MeshStandardMaterial({ map: rampTex, roughness: 0.6 });
  RAMPS.forEach((r) => {
    const hf = (s) => 0.03 + r.h * clamp((s - r.s) / r.len, 0, 1);
    const top = new THREE.Mesh(strip(-HW + 0.3, HW - 0.3, hf, hf, 2.5, r.s, r.s + r.len, 0.5), rampMat); top.castShadow = top.receiveShadow = true; world.add(top);
    const a = worldAt(r.s + r.len, -HW + 0.3), b = worldAt(r.s + r.len, HW - 0.3), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([a.x, a.y, a.z, b.x, b.y, b.z, a.x, a.y + r.h + 0.03, a.z, b.x, b.y + r.h + 0.03, b.z], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 0, 2, 1, 1, 2, 3]); g.computeVertexNormals();
    world.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: 0.7, side: THREE.DoubleSide })));
    [-1, 1].forEach((sd) => { const sg = new THREE.Mesh(strip(sd * (HW - 0.3), sd * (HW - 0.3), 0.03, hf, 2.5, r.s, r.s + r.len, 0.5), new THREE.MeshStandardMaterial({ color: 0xF2B33D, side: THREE.DoubleSide })); world.add(sg); });
  });
  const padMat = padMatS || new THREE.MeshStandardMaterial({ map: chevTex, emissive: 0xff8a2a, emissiveMap: chevTex, emissiveIntensity: 1.4, roughness: 0.5 });
  PADS.forEach((p) => { const m = new THREE.Mesh(strip(p.d - 1.6, p.d + 1.6, 0.05, 0.05, 4, p.s, p.s + 4, 1), padMat); world.add(m); });
  // Item-Boxen
  TR.boxes.forEach((s) => [-4.5, -1.5, 1.5, 4.5].forEach((d) => { const m = new THREE.Mesh(boxGeo, boxMat); m.castShadow = true; world.add(m); BOXES.push({ s, d, t: 0, m }); }));
  CHIPS.forEach((c) => { c.m = new THREE.Mesh(chipGeo, chipMat); world.add(c.m); });
  if (TR.loop != null) {
    const M = 120, D0 = -HW + 0.6, D1 = -0.6, pos = [], uv = [], idx = [], P = new THREE.Vector3();
    for (let i = 0; i <= M; i++) { const a = i / M * Math.PI * 2; for (const [k, d] of [[0, D0], [1, D1]]) { loopPoint(a, d, P); const lift = 0.05 + 0.25 * Math.sin(a / 2); P.y += lift * Math.cos(a); pos.push(P.x, P.y, P.z); uv.push(k, i / M * 10); } if (i < M) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const lm = new THREE.MeshStandardMaterial({ map: roadTex, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.7 });
    const rib = new THREE.Mesh(g, lm); rib.receiveShadow = true; world.add(rib);
    const railC = TT === "neon" ? [0x2be3f0, 0xff2fd0] : TT === "candy" ? [0xff5fa8, 0xffffff] : TT === "glacier" ? [0x3e7cb1, 0xf4f7fa] : [0xe2483d, 0xf4f7fa];
    [D0 - 0.15, D1 + 0.15].forEach((d, k) => { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2; loopPoint(a, d, P); P.y += 0.45 * Math.cos(a); pts.push(P.clone()); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.18, 8), new THREE.MeshStandardMaterial({ color: railC[k], emissive: TT === "neon" ? railC[k] : 0x000000, emissiveIntensity: TT === "neon" ? 1.6 : 0 })); tube.castShadow = true; world.add(tube); });
    const sgn = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.4), new THREE.MeshStandardMaterial({ map: textTex(512, 100, "#1C2733", [["LOOPING!", 50, 70, "#FFD23F"]]), side: THREE.DoubleSide }));
    sgn.position.copy(loopPoint(Math.PI, -3.5 - 0.6)); sgn.position.y += 1.6; sgn.lookAt(worldAt(TR.loop - 30, 0, 3)); world.add(sgn);
    // Leitpfeile vor dem Looping
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(strip(-5.6, -1.4, 0.05, 0.05, 4, TR.loop - 24 + k * 7, TR.loop - 20 + k * 7, 1), padMatS || new THREE.MeshStandardMaterial({ map: chevTex, emissive: 0x58c8ff, emissiveMap: chevTex, emissiveIntensity: 1 })); world.add(m); }
  }
  if (TR.jump) {
    const J = TR.jump, sd = J.side, d0 = sd * (HW - 3.6), d1 = sd * (HW - 0.2), hf = (q) => 0.05 + 1.6 * clamp((q - J.s) / 6, 0, 1);
    const rm = new THREE.Mesh(strip(Math.min(d0, d1), Math.max(d0, d1), hf, hf, 2.5, J.s, J.s + 6, 0.5), new THREE.MeshStandardMaterial({ map: rampTex, emissive: 0xff5fa8, emissiveIntensity: 0.35 })); rm.castShadow = true; world.add(rm);
    const can = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.45, 12, 28), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa23d, emissiveIntensity: 0.6 }));
    can.position.copy(worldAt(J.s + 6.3, (d0 + d1) / 2, 2.2)); can.lookAt(worldAt(J.to, 0, 6)); world.add(can);
    const sg2 = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshStandardMaterial({ map: textTex(512, 136, "#ff4f9a", [["ABKÜRZUNG", 52, 58, "#ffffff"], ["nur mit Turbo! 🚀", 108, 34, "#FFF2A0"]]), side: THREE.DoubleSide }));
    sg2.position.copy(worldAt(J.s - 8, sd * (WALL + 0.4), 3.2)); sg2.lookAt(worldAt(J.s - 40, 0, 3)); world.add(sg2);
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(strip(Math.min(d0, d1), Math.max(d0, d1), 0.05, 0.05, 4, J.s - 16 + k * 6, J.s - 12 + k * 6, 1), padMatS || new THREE.MeshStandardMaterial({ map: chevTex, emissive: 0xff5fa8, emissiveMap: chevTex, emissiveIntensity: 1.2 })); world.add(m); }
  }
  // Gelee-Monster (Hindernisse, wackeln quer über die Strecke)
  OBST = (TR.obst || []).map(([s, amp, spd, ph], i) => {
    const col = [0x5fd3ff, 0xff6fb5, 0x8be15c, 0xffb13d][i % 4], g = new THREE.Group();
    const body = new THREE.Mesh(cg("jelly", () => new THREE.SphereGeometry(1.25, 24, 16).scale(1, 0.85, 1).translate(0, 1.0, 0)), new THREE.MeshStandardMaterial({ color: col, roughness: 0.2 })); body.castShadow = true; g.add(body);
    const hi = new THREE.Mesh(cg("jhi", () => new THREE.SphereGeometry(0.28, 10, 8).scale(1, 0.6, 1)), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 })); hi.position.set(-0.5, 1.75, -0.6); hi.userData.noOl = true; g.add(hi);
    [-1, 1].forEach((sd) => { const e = new THREE.Mesh(cg("jeye", () => new THREE.SphereGeometry(0.3, 12, 10)), new THREE.MeshStandardMaterial({ color: 0xffffff })); e.position.set(sd * 0.42, 1.25, -1.0); g.add(e); const pu = new THREE.Mesh(cg("jpu", () => new THREE.SphereGeometry(0.16, 10, 8)), new THREE.MeshStandardMaterial({ color: 0x1c1420 })); pu.position.set(sd * 0.42, 1.25, -1.24); pu.userData.noOl = true; g.add(pu); });
    const mo = new THREE.Mesh(cg("jmo", () => new THREE.TorusGeometry(0.2, 0.06, 6, 12, Math.PI)), new THREE.MeshStandardMaterial({ color: 0x1c1420 })); mo.position.set(0, 0.92, -1.12); mo.rotation.z = Math.PI; mo.userData.noOl = true; g.add(mo);
    world.add(g); return { s, amp, spd, ph, d: 0, m: g, body };
  });
  // Ballons am Start
  if (TT !== "neon" || true) {
    const bcols = [0xff5c8a, 0xffd23f, 0x4fc3ff, 0x7ed957, 0xb084ff, 0xff9a3d];
    balloons = [];
    for (let i = 0; i < 14; i++) {
      const sd = i % 2 ? 1 : -1, p = worldAt(-30 + i * 6 + rnd() * 3, sd * (WALL + 2 + rnd() * 5), 0);
      const g = new THREE.Group(), b = new THREE.Mesh(cg("balloon", () => new THREE.SphereGeometry(0.9, 18, 14).scale(1, 1.18, 1)), new THREE.MeshStandardMaterial({ color: bcols[i % bcols.length] }));
      const str = new THREE.Mesh(cg("bstr", () => new THREE.CylinderGeometry(0.015, 0.015, 4).translate(0, -2.9, 0)), new THREE.MeshStandardMaterial({ color: 0xffffff })); str.userData.noOl = true;
      g.add(b, str); g.position.copy(p); g.position.y += 5 + rnd() * 4; g.userData.ph = rnd() * 6; g.userData.y0 = g.position.y; world.add(g); balloons.push(g);
    }
  }
  const tm = new Map(); world.traverse((o) => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; let t = tm.get(o.material); if (!t) { t = toToon(o.material); tm.set(o.material, t); } o.material = t; });
  if (KINO) world.traverse((o) => { if (o.isMesh && o.material.emissiveIntensity === 0.9 && TT === "neon") o.material.emissiveIntensity = 0.75; });
  world.traverse((o) => { if (o.isMesh && o.material.isMeshToonMaterial) o.material.userData.toon = true; });
  OBST.forEach((o) => addOutline(o.m));
  addOutline(balloons.length ? { traverse: (fn) => balloons.forEach((b) => b.traverse(fn)) } : new THREE.Group());
  mapSc = 140 / Math.max(maxX - minX, maxZ - minZ);
  petalTheme();
}
let balloons = [];

/* ---------- Karts und Fahrer ---------- */
const tireMat = new THREE.MeshStandardMaterial({ color: 0x30333d, roughness: 0.9 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x3a4252, roughness: 0.5, metalness: 0.3 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.18 });
const seatMat = new THREE.MeshStandardMaterial({ color: 0x23262c, roughness: 0.7 });
const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x062a30, emissive: 0x2be3f0, emissiveIntensity: 1.8 });
const geoCache = {}, kartToon = new Map();
[tireMat, darkMat, chromeMat, seatMat].forEach((m) => { m.userData.shared = true; });
const cg = (key, mk) => geoCache[key] || (geoCache[key] = mk());
function makeWheel(r, w, rimMat, ringMat) {
  const h = new THREE.Group(), spin = new THREE.Group(); h.add(spin);
  const tire = new THREE.Mesh(cg("t" + r + w, () => { const rr = r * 0.6, p = []; p.push([rr, -w / 2]); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; p.push([r - w * 0.28 + Math.cos(a) * w * 0.28, Math.sin(a) * w / 2]); } p.push([rr, w / 2]); return new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 30).rotateZ(Math.PI / 2); }), tireMat); // Ballonreifen
  tire.castShadow = true; spin.add(tire);
  const rim = new THREE.Mesh(cg("r" + r + w, () => new THREE.CylinderGeometry(r * 0.63, r * 0.63, w * 0.86, 20).rotateZ(Math.PI / 2)), rimMat); rim.userData.noOl = true; spin.add(rim);
  const hub = new THREE.Mesh(cg("h" + r + w, () => new THREE.CylinderGeometry(r * 0.2, r * 0.2, w * 0.95, 10).rotateZ(Math.PI / 2)), chromeMat); hub.userData.noOl = true; spin.add(hub);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(cg("s" + r + w, () => new THREE.BoxGeometry(w * 0.9, r * 0.9, r * 0.12)), chromeMat); sp.rotation.x = i / 5 * Math.PI; sp.userData.noOl = true; spin.add(sp); }
  if (ringMat) for (const sd of [-1, 1]) { const ring = new THREE.Mesh(cg("wr" + r + w, () => new THREE.TorusGeometry(r * 0.74, r * 0.06, 6, 28).rotateY(Math.PI / 2)), ringMat); ring.position.x = sd * w * 0.47; ring.userData.noOl = true; spin.add(ring);
    const cap = new THREE.Mesh(cg("cap" + r, () => new THREE.SphereGeometry(r * 0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2)), ringMat); cap.position.x = sd * w * 0.46; cap.scale.x = sd; cap.userData.noOl = true; spin.add(cap); }
  h.userData.spin = spin; return h;
}
const GIRL = { twin: 1, long: 1, bob: 1, panda: 1 };
function faceTex(ch, ex = "n") {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = ch.skin; g.fillRect(0, 0, w, h);
    const cx = 128, ey = 140, ink = "#2a1418"; g.lineCap = g.lineJoin = "round";
    // Wangenröte mit Anime-Strichen
    g.fillStyle = ex === "hurt" ? "rgba(120,150,255,.25)" : "rgba(255,100,125,.42)"; ell(g, cx - 56, ey + 31, 17, 8); ell(g, cx + 56, ey + 31, 17, 8);
    g.strokeStyle = "rgba(225,70,95,.6)"; g.lineWidth = 2.2;
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = cx + sd * 56 - 8 + k * 7; g.beginPath(); g.moveTo(x + 3, ey + 26); g.lineTo(x - 2, ey + 36); g.stroke(); }
    for (const sd of [-1, 1]) {
      const x = cx + sd * 35;
      g.strokeStyle = ink;
      if (ex === "happy") { g.lineWidth = 6.5; g.beginPath(); g.arc(x, ey + 6, 15, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
      else if (ex === "blink") { g.lineWidth = 5.5; g.beginPath(); g.moveTo(x - 17, ey + 2); g.quadraticCurveTo(x, ey + 9, x + 17, ey + 2); g.stroke(); }
      else if (ex === "hurt") { g.lineWidth = 6; g.beginPath(); g.moveTo(x - sd * 15, ey - 12); g.lineTo(x + sd * 10, ey); g.lineTo(x - sd * 15, ey + 12); g.stroke(); }
      else {
        g.fillStyle = "#fff"; ell(g, x, ey, 20, 27);
        const gr = g.createLinearGradient(0, ey - 22, 0, ey + 26); gr.addColorStop(0, "#120e1e"); gr.addColorStop(0.42, ch.eye); gr.addColorStop(0.85, "#ffffff"); g.fillStyle = gr; ell(g, x + sd * 1, ey + 3, 16, 23);
        g.fillStyle = "#0b0912"; ell(g, x + sd * 1, ey + 4, 7.5, 12);
        g.fillStyle = "#fff"; ell(g, x - 6, ey - 8, 6.5, 7.5); ell(g, x + 6, ey + 12, 3, 3); if (ex === "fire") { g.fillStyle = "#ffe46a"; ell(g, x + 5, ey - 2, 2.5, 2.5); }
        g.lineWidth = 6.5; g.beginPath(); g.ellipse(x, ey + 2, 21, 27, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(x + sd * 19, ey - 10); g.lineTo(x + sd * 27, ey - 17); g.stroke();
        if (GIRL[ch.style]) { g.lineWidth = 3; g.beginPath(); g.moveTo(x + sd * 21, ey - 3); g.lineTo(x + sd * 29, ey - 8); g.stroke(); }
        g.lineWidth = 2; g.beginPath(); g.ellipse(x, ey + 3, 18, 25, 0, Math.PI * 0.3, Math.PI * 0.7); g.stroke();
      }
      // Augenbrauen
      g.strokeStyle = "#3a2018"; g.lineWidth = 4; g.beginPath();
      if (ex === "fire") { g.moveTo(x - sd * 16, ey - 40); g.lineTo(x + sd * 14, ey - 33); }
      else if (ex === "hurt") { g.moveTo(x - sd * 14, ey - 33); g.lineTo(x + sd * 14, ey - 40); }
      else { g.moveTo(x - 15, ey - 36); g.quadraticCurveTo(x, ey - 44, x + 15, ey - 37); }
      g.stroke();
    }
    g.strokeStyle = "rgba(150,80,70,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, ey + 21); g.lineTo(cx - 2, ey + 25); g.stroke();
    g.strokeStyle = ink; g.lineWidth = 3;
    if (ex === "happy") { g.fillStyle = "#7a1f2e"; g.beginPath(); g.moveTo(cx - 16, ey + 33); g.quadraticCurveTo(cx, ey + 60, cx + 16, ey + 33); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#ff8fa3"; ell(g, cx, ey + 47, 7, 4); }
    else if (ex === "fire") { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(cx - 17, ey + 34); g.lineTo(cx + 17, ey + 34); g.quadraticCurveTo(cx + 12, ey + 50, cx, ey + 50); g.quadraticCurveTo(cx - 12, ey + 50, cx - 17, ey + 34); g.fill(); g.stroke(); }
    else if (ex === "hurt") { g.beginPath(); g.moveTo(cx - 14, ey + 42); for (let k = 1; k <= 4; k++) g.lineTo(cx - 14 + k * 7, ey + 42 + (k % 2 ? -4 : 0)); g.stroke(); g.fillStyle = "#8fd3ff"; g.beginPath(); g.moveTo(cx + 66, ey - 46); g.quadraticCurveTo(cx + 76, ey - 30, cx + 66, ey - 26); g.quadraticCurveTo(cx + 56, ey - 30, cx + 66, ey - 46); g.fill(); }
    else { g.beginPath(); g.moveTo(cx - 10, ey + 38); g.quadraticCurveTo(cx - 5, ey + 44, cx, ey + 39); g.quadraticCurveTo(cx + 5, ey + 44, cx + 10, ey + 38); g.stroke(); }
  });
}
function hairTex(ch) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = ch.hair; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rnd() * w; g.strokeStyle = rnd() < 0.5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.08)"; g.lineWidth = 3 + rnd() * 5; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10, h * 0.5, x - 6 + rnd() * 12, h); g.stroke(); }
    if (KINO) for (let i = 0; i < 420; i++) { const x = krnd() * w, a = 0.05 + krnd() * 0.13; g.strokeStyle = krnd() < 0.5 ? `rgba(20,0,40,${a})` : `rgba(255,240,255,${a})`; g.lineWidth = 0.8 + krnd() * 1.4; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 7, h * 0.5, x - 4 + krnd() * 8, h); g.stroke(); }
    const x0 = 128 - 74, x1 = 128 + 74, deep = ch.style === "bob" || ch.style === "panda" ? 116 : ch.style === "long" ? 112 : 122;
    if (ch.style === "panda") { g.fillStyle = ch.hair2; g.fillRect(x0 - 4, deep - 46, x1 - x0 + 8, 60); g.fillStyle = "#3a3340"; g.fillRect(x0 + 4, deep - 40, x1 - x0 - 8, 52); }
    else { g.strokeStyle = ch.hair2; g.globalAlpha = 0.7; g.lineWidth = 10; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, 56 + ((x / 32) % 2) * 10); g.stroke(); g.globalAlpha = 1; }
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
    g.beginPath(); g.moveTo(x0, 256); g.lineTo(x0, deep + 14);
    for (let k = 0; k <= 8; k++) g.lineTo(x0 + k * (x1 - x0) / 8, k % 2 ? deep - 18 : deep + (k === 0 || k === 8 ? 14 : 2));
    g.lineTo(x1, 256); g.closePath(); g.fill();
    if (ch.style !== "long" && ch.style !== "bob" && ch.style !== "panda") { g.fillRect(0, 214, w, 42); }
  });
}
const pandaBallTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = "#f7f7f2"; g.fillRect(0, 0, w, h); g.fillStyle = "#2b2b33";
  ell(g, 128 - 40, 120, 26, 34, 0.5); ell(g, 128 + 40, 120, 26, 34, -0.5); ell(g, 128, 156, 14, 9); ell(g, 384, 128, 60, 128);
  g.fillStyle = "#fff"; ell(g, 128 - 36, 116, 9, 10); ell(g, 128 + 36, 116, 9, 10);
  g.strokeStyle = "#2b2b33"; g.lineWidth = 4; g.beginPath(); g.moveTo(118, 170); g.quadraticCurveTo(128, 180, 138, 170); g.stroke();
  g.fillStyle = "rgba(255,110,140,.5)"; ell(g, 70, 160, 14, 7); ell(g, 186, 160, 14, 7);
});
function makeDriver(ch) {
  const g = new THREE.Group(), R = 0.3;
  const suit = new THREE.MeshStandardMaterial({ color: ch.suit }), skin = new THREE.MeshStandardMaterial({ color: ch.skin });
  const hairM = new THREE.MeshStandardMaterial({ color: ch.hair, normalMap: eHairN, roughness: KINO ? 0.42 : 1 }), hair2M = new THREE.MeshStandardMaterial({ color: ch.hair2 });
  const glove = new THREE.MeshStandardMaterial({ color: 0xf4f7fa });
  const torso = new THREE.Mesh(cg("torso", () => new THREE.CapsuleGeometry(0.17, 0.2, 4, 12)), suit); torso.position.set(0, 0.64, -0.36); torso.rotation.x = -0.18; torso.castShadow = true; g.add(torso);
  const collar = new THREE.Mesh(cg("collar", () => new THREE.TorusGeometry(0.11, 0.045, 8, 16).rotateX(Math.PI / 2)), new THREE.MeshStandardMaterial({ color: ch.kart })); collar.position.set(0, 0.84, -0.37); g.add(collar);
  const arms = [];
  for (const sd of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(sd * 0.2, 0.8, -0.32); g.add(piv);
    const arm = new THREE.Mesh(cg("arm", () => new THREE.CapsuleGeometry(0.06, 0.26, 3, 8).translate(0, -0.19, 0)), suit); arm.castShadow = true; piv.add(arm);
    const hand = new THREE.Mesh(cg("hand", () => new THREE.SphereGeometry(0.075, 12, 10)), glove); hand.position.y = -0.4; piv.add(hand);
    piv.userData.sd = sd; arms.push(piv);
  }
  const head = new THREE.Group(); head.position.set(0, 1.17, -0.33); head.scale.setScalar(1.32); g.add(head);
  const faces = { n: faceTex(ch, "n"), blink: faceTex(ch, "blink"), happy: faceTex(ch, "happy"), hurt: faceTex(ch, "hurt"), fire: faceTex(ch, "fire") };
  const face = new THREE.Mesh(cg("head", () => new THREE.SphereGeometry(R, 40, 28)), new THREE.MeshStandardMaterial({ map: faces.n })); face.castShadow = true; head.add(face);
  const shellR = ch.style === "bob" || ch.style === "panda" ? R * 1.12 : R * 1.07;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(shellR, 40, 28), new THREE.MeshStandardMaterial({ map: hairTex(ch), normalMap: eHairN, roughness: KINO ? 0.42 : 1, alphaTest: 0.5, side: THREE.DoubleSide }));
  if (ch.style === "bob" || ch.style === "panda") shell.scale.set(1, 1.02, 1.04); shell.castShadow = true; head.add(shell);
  const tails = [];
  if (ch.style === "spiky" || ch.style === "ahoge") {
    const cone = cg("spike", () => new THREE.ConeGeometry(0.075, 0.34, 8).translate(0, 0.17, 0));
    const SP = ch.style === "spiky" ? [[0, 0.9, -0.2, -0.5, 0], [-0.45, 0.75, -0.35, -0.7, 0.5], [0.45, 0.75, -0.35, -0.7, -0.5], [-0.2, 0.85, -0.6, -1.2, 0.25], [0.2, 0.85, -0.6, -1.2, -0.25], [0, 0.5, -0.85, -1.7, 0], [-0.55, 0.35, -0.7, -1.5, 0.9], [0.55, 0.35, -0.7, -1.5, -0.9], [0.1, 0.98, 0.25, 0.25, -0.2]]
      : [[-0.5, 0.6, -0.5, -1.0, 0.9], [0.5, 0.6, -0.5, -1.0, -0.9], [0, 0.45, -0.9, -1.8, 0], [-0.75, 0.2, 0.1, 0.2, 1.4], [0.75, 0.2, 0.1, 0.2, -1.4]];
    SP.forEach(([x, y, z, rx, rz]) => { const m = new THREE.Mesh(cone, hairM); m.position.set(x * R, y * R, z * R); m.rotation.set(rx, 0, rz); if (ch.style === "ahoge") m.scale.set(1.2, 0.6, 1.2); m.castShadow = true; head.add(m); });
  }
  if (ch.style === "ahoge") {
    const ah = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14, Math.PI * 1.35), hairM); ah.position.set(0.02, R * 1.2, 0.02); ah.rotation.set(0, Math.PI / 2, 0.3); head.add(ah); tails.push(Object.assign(new THREE.Group(), { isFake: true }));
    const rimG = cg("glass", () => new THREE.TorusGeometry(0.105, 0.016, 8, 22)), glassM = new THREE.MeshStandardMaterial({ color: 0x1d2a44 });
    for (const sd of [-1, 1]) { const ring = new THREE.Mesh(rimG, glassM); ring.position.set(sd * R * 0.4, -R * 0.13, R * 1.0); ring.rotation.y = sd * 0.38; ring.userData.noOl = true; head.add(ring); }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), glassM); bridge.position.set(0, -R * 0.08, R * 1.05); bridge.userData.noOl = true; head.add(bridge);
    const rocket = new THREE.Group(); rocket.position.set(0, 0.78, -0.62); g.add(rocket);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 14), new THREE.MeshStandardMaterial({ color: 0xe2483d })); rocket.add(tube);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0xf4f7fa })); tip.position.y = 0.29; rocket.add(tip);
    for (const sd of [-1, 1]) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.12), new THREE.MeshStandardMaterial({ color: 0xffd23f })); fin.position.set(sd * 0.12, -0.16, 0); rocket.add(fin); }
  }
  if (ch.style === "panda") {
    for (const sd of [-1, 1]) { const ear = new THREE.Mesh(cg("pandaohr", () => new THREE.SphereGeometry(0.1, 14, 10).scale(1, 1, 0.6)), hair2M); ear.position.set(sd * R * 0.72, R * 0.95, -R * 0.05); head.add(ear); }
  }
  if (ch.style === "twin") {
    for (const sd of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sd * R * 0.95, R * 0.45, -R * 0.2); head.add(piv); const t = new THREE.Mesh(cg("twin", () => new THREE.SphereGeometry(1, 16, 12)), hairM); t.scale.set(0.11, 0.3, 0.12); t.position.set(sd * 0.08, -0.24, -0.02); t.rotation.z = sd * 0.25; t.castShadow = true; piv.add(t); const tie = new THREE.Mesh(cg("tie", () => new THREE.SphereGeometry(0.05, 10, 8)), new THREE.MeshStandardMaterial({ color: 0xffd23f })); piv.add(tie); tails.push(piv); }
  }
  if (ch.style === "band") {
    const band = new THREE.Mesh(new THREE.TorusGeometry(R * 1.075, 0.03, 6, 32).rotateX(Math.PI / 2), darkMat); band.position.y = R * 0.42; band.rotation.x = -0.15; head.add(band);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.02), chromeMat); plate.position.set(0, R * 0.47, R * 1.04); plate.rotation.x = -0.2; plate.userData.noOl = true; head.add(plate);
    for (const sd of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sd * 0.03, R * 0.42, -R * 1.05); head.add(piv); const rb = new THREE.Mesh(cg("ribbon", () => new THREE.BoxGeometry(0.05, 0.012, 0.32).translate(0, 0, -0.16)), darkMat); rb.userData.noOl = true; piv.add(rb); piv.rotation.y = sd * 0.25; tails.push(piv); }
    const pony = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 8).translate(0, -0.2, 0), hairM); pony.position.set(0, R * 0.25, -R * 0.95); pony.rotation.x = 0.5; head.add(pony);
  }
  if (ch.style === "long") {
    const back = new THREE.Mesh(cg("long", () => new THREE.SphereGeometry(1, 20, 16)), hairM); back.scale.set(R * 1.0, R * 1.55, R * 0.55); back.position.set(0, -R * 0.75, -R * 0.55); back.castShadow = true; head.add(back);
    for (const sd of [-1, 1]) { const lock = new THREE.Mesh(cg("lock", () => new THREE.CapsuleGeometry(0.06, 0.32, 3, 8)), hairM); lock.position.set(sd * R * 0.92, -R * 0.55, R * 0.25); lock.rotation.z = sd * 0.12; head.add(lock); }
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), new THREE.MeshStandardMaterial({ color: 0x9fe3ff, emissive: 0x3fa9f5, emissiveIntensity: 0.6 })); crown.position.set(R * 0.4, R * 1.0, R * 0.1); crown.rotation.z = -0.4; head.add(crown);
  }
  if (ch.style === "goggles") {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(R * 1.08, 0.035, 6, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5a3b1e })); strap.position.y = R * 0.6; strap.rotation.x = -0.35; head.add(strap);
    for (const sd of [-1, 1]) { const gl = new THREE.Mesh(cg("gogl", () => new THREE.CylinderGeometry(0.085, 0.085, 0.06, 18).rotateX(Math.PI / 2)), new THREE.MeshStandardMaterial({ color: 0x3a2a1a })); gl.position.set(sd * 0.1, R * 0.78, R * 0.78); gl.rotation.x = -0.75; head.add(gl); const lens = new THREE.Mesh(cg("lens", () => new THREE.CircleGeometry(0.065, 18)), new THREE.MeshStandardMaterial({ color: 0x8ed8f8, emissive: 0x2a6f8f, emissiveIntensity: 0.5 })); lens.position.set(sd * 0.1, R * 0.8, R * 0.81); lens.rotation.x = -0.75; lens.translateZ(0.032); lens.userData.noOl = true; head.add(lens); }
  }
  if (ch.style === "bob") {
    for (const sd of [-1, 1]) { const ear = new THREE.Mesh(cg("ear", () => new THREE.ConeGeometry(0.09, 0.17, 4)), hair2M); ear.position.set(sd * R * 0.6, R * 1.05, 0); ear.rotation.z = -sd * 0.45; head.add(ear); }
  }
  if (ch.ears === "hase") { // lange Hasenohren, eines knickt fröhlich ab
    const inM = new THREE.MeshStandardMaterial({ color: 0xffffff });
    for (const sd of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(sd * R * 0.42, R * 0.92, -R * 0.05); ear.rotation.z = -sd * 0.2; head.add(ear);
      const o = new THREE.Mesh(cg("bun", () => new THREE.SphereGeometry(1, 16, 14).scale(0.07, 0.2, 0.045).translate(0, 0.17, 0)), hairM); o.castShadow = true; ear.add(o);
      const i = new THREE.Mesh(cg("bunI", () => new THREE.SphereGeometry(1, 12, 10).scale(0.04, 0.14, 0.03).translate(0, 0.17, 0.026)), inM); i.userData.noOl = true; ear.add(i);
      if (sd > 0) { ear.rotation.z = -0.75; ear.rotation.x = 0.15; }
    }
  }
  if (ch.ears === "fuchs") { // grosse Fuchsohren mit blauen Spitzen
    const tipM = new THREE.MeshStandardMaterial({ color: 0x3fa9f5 }), inM = new THREE.MeshStandardMaterial({ color: 0xffd9e6 });
    for (const sd of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(sd * R * 0.6, R * 0.98, 0); ear.rotation.z = -sd * 0.38; head.add(ear);
      const o = new THREE.Mesh(cg("fox", () => new THREE.ConeGeometry(0.115, 0.26, 4).rotateY(Math.PI / 4).scale(1, 1, 0.6).translate(0, 0.08, 0)), hairM); o.castShadow = true; ear.add(o);
      const t = new THREE.Mesh(cg("foxT", () => new THREE.ConeGeometry(0.05, 0.11, 4).rotateY(Math.PI / 4).scale(1, 1, 0.65).translate(0, 0.165, 0)), tipM); t.userData.noOl = true; ear.add(t);
      const i = new THREE.Mesh(cg("foxI", () => new THREE.ConeGeometry(0.065, 0.14, 4).rotateY(Math.PI / 4).scale(1, 1, 0.5).translate(0, 0.04, 0.035)), inM); i.userData.noOl = true; ear.add(i);
    }
  }
  g.userData = { head, tails: tails.filter((t) => !t.isFake), face, faces, arms, ex: "n" };
  return g;
}
/* Themen-Teile: jede Figur bekommt ihr eigenes Kart */
const M_ = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45 }, o || {}));
function shapeMesh(key, pts, depth, mat) { return new THREE.Mesh(cg(key, () => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }).translate(0, 0, -depth / 2); }), mat); }
function flowerTex(petal, mid) { return canvasTex(128, 128, (g) => { g.translate(64, 64); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); g.fillStyle = petal; ell(g, 0, -30, 20, 30); g.fillStyle = "rgba(255,255,255,.5)"; ell(g, 0, -40, 6, 10); } g.fillStyle = mid; ell(g, 0, 0, 14, 14); }); }
const strut = (par, a, b, r, mat) => { // Strebe von Punkt a nach b
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), o = new THREE.Mesh(cg("strut", () => new THREE.CylinderGeometry(1, 1, 1, 10)), mat);
  o.position.copy(A).addScaledVector(d, 0.5); o.scale.set(r, d.length(), r); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.userData.noOl = true; o.castShadow = true; par.add(o); return o;
};
function kartTheme(ch, body, paint, accent, wing) {
  const A = []; const add = (m, x, y, z, rx = 0, ry = 0, rz = 0, sc) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (sc) m.scale.setScalar(sc); m.castShadow = true; body.add(m); return m; };
  const decal = (tex, x, y, z, ry, size) => { const m = new THREE.Mesh(cg("dec" + size, () => new THREE.PlaneGeometry(size, size)), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })); m.userData.noOl = true; m.position.set(x, y, z); m.rotation.y = ry; body.add(m); return m; };
  const id = ch.id;
  if (id === "kaito") { // Blitz-Flossen und Blitz-Aufkleber
    const bolt = [[0, 0.5], [-0.14, 0.05], [0.0, 0.08], [-0.1, -0.4], [0.2, 0.12], [0.05, 0.1], [0.16, 0.5]], bm = M_(0x2f7bff, { emissive: 0x1a4cff, emissiveIntensity: 0.35 });
    for (const sd of [-1, 1]) { add(shapeMesh("bolt", bolt, 0.06, bm), sd * 0.6, 0.62, -0.1, 0, sd * Math.PI / 2, 0, 0.9); }
    const bt = canvasTex(128, 128, (g) => { g.fillStyle = "#2f7bff"; g.beginPath(); [[70, 4], [30, 70], [60, 70], [44, 124], [100, 50], [70, 50], [90, 4]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.stroke(); });
    for (const sd of [-1, 1]) decal(bt, sd * 0.515, 0.42, 0.35, sd * Math.PI / 2, 0.36);
  } else if (id === "mira") { // Sakura-Blüten und flatternde Bänder
    const ft = flowerTex("#ff8cc6", "#ffe14a"), fl = new THREE.Mesh(cg("flw", () => new THREE.CircleGeometry(0.3, 24)), new THREE.MeshStandardMaterial({ map: ft, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })); fl.userData.noOl = true; add(fl, 0, 0.66, 0.62, -1.2);
    for (const sd of [-1, 1]) { const f2 = fl.clone(); add(f2, sd * 0.52, 0.42, -0.2, 0, sd * Math.PI / 2, 0, 0.7); }
    const bun = M_(0xff8fc6), bunI = M_(0xffffff);
    for (const sd of [-1, 1]) { add(new THREE.Mesh(cg("kbun", () => new THREE.SphereGeometry(1, 14, 12).scale(0.08, 0.24, 0.05).translate(0, 0.18, 0)), bun), sd * 0.24, 0.58, 0.4, -0.35, 0, -sd * 0.25); const i = new THREE.Mesh(cg("kbunI", () => new THREE.SphereGeometry(1, 12, 10).scale(0.045, 0.16, 0.03).translate(0, 0.18, 0.03)), bunI); i.userData.noOl = true; add(i, sd * 0.24, 0.58, 0.4, -0.35, 0, -sd * 0.25); }
    const puff = add(new THREE.Mesh(cg("kpuff", () => new THREE.SphereGeometry(0.17, 16, 12)), bunI), 0, 0.62, -1.14); A.push((now) => { puff.position.x = Math.sin(now / 110) * 0.03; });
    const rib = M_(0xff6fb5); const bands = [];
    for (const sd of [-1, 1]) { const b = add(new THREE.Mesh(cg("rib", () => new THREE.BoxGeometry(0.06, 0.02, 0.55).translate(0, 0, -0.27)), rib), sd * 0.3, 0.98, -1.0, 0.2); bands.push(b); }
    A.push((now, v) => bands.forEach((b, i) => { b.rotation.x = 0.25 + Math.sin(now / 90 + i) * 0.25 * Math.min(1, v / 10); b.rotation.y = Math.sin(now / 130 + i * 2) * 0.3; }));
  } else if (id === "ren") { // Klingen-Spoiler und Samurai-Fahne
    wing.visible = false;
    const blade = add(new THREE.Mesh(cg("blade2", () => new THREE.BoxGeometry(1.05, 0.04, 0.22)), M_(0xdfe4ea, { metalness: 0.9, roughness: 0.15 })), 0, 0.98, -0.95, 0.1); blade.material.userData.pbr = true;
    add(new THREE.Mesh(cg("tsuba", () => new THREE.BoxGeometry(0.2, 0.08, 0.26)), M_(0xd4a72c, { metalness: 0.6 })), 0.42, 0.98, -0.95);
    add(new THREE.Mesh(cg("fpole", () => new THREE.CylinderGeometry(0.02, 0.02, 1.3)), M_(0x15181c)), -0.36, 1.2, -0.9);
    const ft = canvasTex(64, 128, (g) => { g.fillStyle = "#f4f7fa"; g.fillRect(0, 0, 64, 128); g.fillStyle = "#e2483d"; ell(g, 32, 58, 20, 20); g.fillStyle = "#1c2733"; g.fillRect(0, 0, 64, 8); g.fillRect(0, 120, 64, 8); });
    const flag = new THREE.Mesh(cg("flag", () => new THREE.PlaneGeometry(0.34, 0.7, 6, 1).translate(0.17, 0, 0)), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide })); flag.userData.noOl = true;
    add(flag, -0.35, 1.48, -0.9, 0, Math.PI / 2); A.push((now, v) => { flag.rotation.y = Math.PI / 2 + Math.sin(now / 120) * 0.25 * Math.min(1, v / 8) ; });
  } else if (id === "yuki") { // Eiskristalle und Schneeflocke
    const ice = M_(0xbff4ff, { emissive: 0x7fd8ff, emissiveIntensity: 0.5, roughness: 0.1, flatShading: true });
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) add(new THREE.Mesh(cg("cry", () => new THREE.OctahedronGeometry(0.12, 0).scale(0.7, 1.8, 0.7)), ice), sd * (0.56 + k * 0.03), 0.5 + k * 0.06, 0.1 - k * 0.22, 0, 0, sd * (0.5 + k * 0.15));
    const st = canvasTex(128, 128, (g) => { g.translate(64, 64); g.strokeStyle = "#fff"; g.lineWidth = 9; g.lineCap = "round"; for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -54); g.moveTo(0, -30); g.lineTo(-14, -44); g.moveTo(0, -30); g.lineTo(14, -44); g.stroke(); } });
    const sf = new THREE.Mesh(cg("snf", () => new THREE.CircleGeometry(0.26, 6)), new THREE.MeshStandardMaterial({ map: st, transparent: true, alphaTest: 0.4, emissive: 0x9fe7ff, emissiveMap: st, emissiveIntensity: 0.6 })); sf.userData.noOl = true; add(sf, 0, 0.665, 0.6, -1.2);
    wing.material = ice;
    const fur = M_(0xf4f8fd), blue = M_(0x3fa9f5);
    for (const sd of [-1, 1]) { add(new THREE.Mesh(cg("kfox", () => new THREE.ConeGeometry(0.15, 0.3, 4)), fur), sd * 0.24, 0.68, 0.34, -0.2, Math.PI / 4); const i = new THREE.Mesh(cg("kfoxI", () => new THREE.ConeGeometry(0.08, 0.16, 4)), blue); i.userData.noOl = true; add(i, sd * 0.24, 0.67, 0.385, -0.2, Math.PI / 4); }
    const ft = new THREE.Group(); ft.position.set(0, 0.5, -1.0); body.add(ft);
    const f1 = new THREE.Mesh(cg("ftail", () => new THREE.SphereGeometry(1, 18, 14).scale(0.17, 0.42, 0.17).translate(0, 0.4, 0)), fur); f1.castShadow = true; ft.add(f1);
    const f2 = new THREE.Mesh(cg("ftip", () => new THREE.SphereGeometry(1, 14, 12).scale(0.115, 0.2, 0.115).translate(0, 0.7, 0)), blue); f2.userData.noOl = true; ft.add(f2);
    A.push((now, v) => { ft.rotation.z = Math.sin(now / 300) * 0.3; ft.rotation.x = -0.55 - Math.min(0.35, v / 70) + Math.sin(now / 430) * 0.08; });
    A.push((now) => { sf.rotation.z = now / 900; });
  } else if (id === "taro") { // dicke Auspuffrohre, Warnstreifen, Schraubenschlüssel
    const chrome = M_(0xdfe4ea, { metalness: 0.9, roughness: 0.2 }); chrome.userData.pbr = true;
    for (const sd of [-1, 1]) { add(new THREE.Mesh(cg("pipe", () => new THREE.CylinderGeometry(0.07, 0.09, 0.7, 12)), chrome), sd * 0.38, 0.85, -0.78, -0.35); }
    const ht = canvasTex(128, 32, (g) => { g.fillStyle = "#f2b33d"; g.fillRect(0, 0, 128, 32); g.fillStyle = "#1c2733"; for (let i = -2; i < 10; i++) { g.beginPath(); g.moveTo(i * 16, 32); g.lineTo(i * 16 + 8, 32); g.lineTo(i * 16 + 24, 0); g.lineTo(i * 16 + 16, 0); g.fill(); } }, true);
    const hz = new THREE.Mesh(cg("haz", () => new THREE.BoxGeometry(1.02, 0.1, 0.02)), new THREE.MeshStandardMaterial({ map: ht })); hz.userData.noOl = true; add(hz, 0, 0.3, 1.11);
    const wr = shapeMesh("wrench", [[-0.04, -0.3], [0.04, -0.3], [0.04, 0.18], [0.1, 0.24], [0.08, 0.34], [0.03, 0.28], [-0.03, 0.28], [-0.08, 0.34], [-0.1, 0.24], [-0.04, 0.18]], 0.03, M_(0xb8c0ca, { metalness: 0.7 }));
    for (const sd of [-1, 1]) add(wr.clone(), sd * 0.53, 0.42, 0.25, 0, sd * Math.PI / 2, -1.2);
    A.push((now, v) => { if (v > 5 && Math.random() < 0.15) { const p = body.localToWorld(V3.set(0.38, 1.2, -0.9)); emit(p, V1.set(0, 1.2, 0), PCOL.white, 0.5); } });
  } else if (id === "hana") { // Katzenohren vorn, Katzenschwanz hinten, Mond am Flügel
    const fur = M_(0x8e5bd9), inner = M_(0xffc2e0);
    for (const sd of [-1, 1]) { add(new THREE.Mesh(cg("cear", () => new THREE.ConeGeometry(0.14, 0.26, 4)), fur), sd * 0.22, 0.66, 0.42, -0.2, Math.PI / 4); add(new THREE.Mesh(cg("cear2", () => new THREE.ConeGeometry(0.08, 0.16, 4)), inner), sd * 0.22, 0.66, 0.45, -0.2, Math.PI / 4); }
    const tail = new THREE.Group(); tail.position.set(0, 0.5, -1.0); body.add(tail);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.25, -0.25), new THREE.Vector3(0, 0.6, -0.3), new THREE.Vector3(0.12, 0.8, -0.12)]);
    const tm = new THREE.Mesh(cg("ctail", () => new THREE.TubeGeometry(curve, 16, 0.06, 8)), fur); tm.castShadow = true; tail.add(tm);
    const mp = []; for (let i = 0; i <= 16; i++) { const a = 0.75 + i / 16 * (2 * Math.PI - 1.5); mp.push([Math.cos(a) * 0.2, Math.sin(a) * 0.2]); } for (let i = 16; i >= 0; i--) { const a = 1.05 + i / 16 * (2 * Math.PI - 2.1); mp.push([0.09 + Math.cos(a) * 0.15, Math.sin(a) * 0.15]); }
    const moon = shapeMesh("moon", mp, 0.04, M_(0xffe14a, { emissive: 0xffd23f, emissiveIntensity: 0.5 }));
    add(moon, 0, 1.16, -0.95, 0, Math.PI, 0);
    A.push((now, v) => { tail.rotation.z = Math.sin(now / 260) * 0.35; tail.rotation.x = Math.sin(now / 410) * 0.1 + Math.min(0.4, v / 60); });
  } else if (id === "momo") { // Bambus-Seitenrohre, Blätter und Panda-Ohren
    const bam = M_(0x8bcf4a), node = M_(0x5f9e2f);
    for (const sd of [-1, 1]) { add(new THREE.Mesh(cg("bam", () => new THREE.CylinderGeometry(0.075, 0.075, 1.1, 10).rotateX(Math.PI / 2)), bam), sd * 0.55, 0.52, -0.05); for (let k = -1; k <= 1; k++) add(new THREE.Mesh(cg("bnode", () => new THREE.TorusGeometry(0.078, 0.02, 6, 12)), node), sd * 0.55, 0.52, -0.05 + k * 0.36); }
    const leaf = new THREE.Mesh(cg("leaf", () => new THREE.SphereGeometry(0.16, 10, 6).scale(0.35, 0.08, 1)), M_(0x4caf50));
    const lv = []; for (let k = 0; k < 3; k++) lv.push(add(leaf.clone(), 0.08 * (k - 1), 1.08, -0.95, 0.6, (k - 1) * 0.6));
    const blk = M_(0x2b2b33); for (const sd of [-1, 1]) add(new THREE.Mesh(cg("pear", () => new THREE.SphereGeometry(0.1, 12, 10)), blk), sd * 0.24, 0.58, 0.62);
    A.push((now) => lv.forEach((l, i) => { l.rotation.x = 0.6 + Math.sin(now / 200 + i) * 0.2; }));
  } else if (id === "tobi") { // Propeller, Antenne mit Glühbirne, Zahnräder
    const brass = M_(0xd4a72c, { metalness: 0.6, roughness: 0.35 });
    add(new THREE.Mesh(cg("mast", () => new THREE.CylinderGeometry(0.025, 0.025, 0.55)), M_(0x3a4252)), 0, 1.25, -0.95);
    const prop = new THREE.Group(); prop.position.set(0, 1.53, -0.95); body.add(prop);
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(cg("pblade", () => new THREE.BoxGeometry(0.5, 0.02, 0.1).translate(0.25, 0, 0)), M_([0xe2483d, 0xffd23f, 0x5b8def][k])); b.rotation.y = k * Math.PI * 2 / 3; b.rotation.x = 0.25; prop.add(b); }
    add(new THREE.Mesh(cg("ant", () => new THREE.CylinderGeometry(0.012, 0.012, 0.6)), M_(0x3a4252)), 0.42, 0.95, -0.55, 0, 0, -0.2);
    const bulb = add(new THREE.Mesh(cg("bulb", () => new THREE.SphereGeometry(0.07, 12, 10)), M_(0xfff3a0, { emissive: 0xffd23f, emissiveIntensity: 1.2 })), 0.48, 1.26, -0.55);
    const gear = new THREE.Mesh(cg("gear", () => { const p = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 0.17 : 0.13; p.push([Math.cos(a) * r, Math.sin(a) * r]); } const s = new THREE.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); }), brass);
    const gs = []; for (const sd of [-1, 1]) gs.push(add(gear.clone(), sd * 0.53, 0.42, 0.25, 0, sd * Math.PI / 2));
    A.push((now, v) => { prop.rotation.y = now / (40 + 200 / (1 + v)); gs.forEach((g2, i) => { g2.rotation.z = (i ? 1 : -1) * now / 300; }); bulb.material.emissiveIntensity = 0.8 + Math.sin(now / 150) * 0.6; });
  }
  return A;
}
/* Fahrzeugtypen: eigene Designs, jede Klasse mit eigenen Werten */
const VEH = {
  kart: { n: "Flitzer-Kart", i: "🏎️", t: "Ausgewogen – kann von allem etwas", max: 1, acc: 1, hand: 1, off: 0.55, hit: 1 },
  bike: { n: "Wirbel-Bike", i: "🏍️", t: "Wendig und spritzig, legt sich in die Kurve, Wheelie beim Turbo", max: 0.98, acc: 1.12, hand: 1.12, off: 0.5, hit: 1.15 },
  buggy: { n: "Matsch-Buggy", i: "🚙", t: "Riesenreifen: kaum langsamer im Gras, schwer umzuhauen", max: 0.97, acc: 0.92, hand: 0.93, off: 0.82, hit: 0.72 },
  glider: { n: "Schwebe-Gleiter", i: "🛸", t: "Schwebt über dem Boden, schnell, braucht Anlauf", max: 1.04, acc: 0.85, hand: 0.95, off: 0.66, hit: 1 },
  wanne: { n: "Badewannen-Flitzer", i: "🛁", t: "Mit Schaumbad und Quietsche-Ente – schwer wie Porzellan, kaum umzuhauen", max: 0.96, acc: 0.98, hand: 0.95, off: 0.62, hit: 0.7 },
  kanne: { n: "Teekannen-Taxi", i: "🫖", t: "Pfeift und dampft beim Turbo, flink beim Start", max: 0.98, acc: 1.06, hand: 1.02, off: 0.58, hit: 0.95 },
  sushi: { n: "Sushi-Schwebe", i: "🍣", t: "Ein Riesen-Nigiri mit Stäbchen-Flügel, schwebt frisch übers Gras", max: 1.01, acc: 0.92, hand: 1.04, off: 0.7, hit: 1.05 },
  rakete: { n: "Raketen-Rodel", i: "🚀", t: "Höchstes Tempo von allen, aber träge in den Kurven", max: 1.05, acc: 0.8, hand: 0.88, off: 0.5, hit: 1.1 },
  schuh: { n: "Turnschuh-Renner", i: "👟", t: "Federnde Sohle auf Rollschuh-Rädern: bester Antritt", max: 0.97, acc: 1.15, hand: 1.08, off: 0.6, hit: 1.05 }
};
const FUN = { wanne: 1, kanne: 1, sushi: 1, rakete: 1, schuh: 1 };
function funBody(vehId, body, shell, ch, paint, accent, eyes, anim, blob, boosts) {
  shell.visible = false; const fun = new THREE.Group(); body.add(fun);
  const drv = body.children.find((c) => c.userData.isDriver);
  const add = (g, m, x, y, z, rx = 0, ry = 0, rz = 0, par = fun) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; par.add(o); return o; };
  const eyeAt = (y, z, dx = 0.17, rx = -0.2, sc = 1) => eyes.forEach((e, i) => { const sd = i ? 1 : -1; fun.add(e.eg); e.eg.position.set(sd * dx, y, z); e.eg.rotation.set(rx, sd * 0.3, 0); e.eg.scale.set(sc, sc, sc); });
  const boostAt = (pts) => boosts.forEach((b, i) => { fun.add(b); b.position.set(...pts[i % pts.length]); });
  const white = M_(0xfbfdff, { roughness: 0.18 }), gold = M_(0xffc83d, { metalness: 0.8, roughness: 0.25 }), dark = M_(0x2b2f38); gold.userData.pbr = true;
  const steam = (x, y, z, n, col = 0xffffff) => { const ps = []; for (let i = 0; i < n; i++) { const m = add(cg("puff", () => new THREE.SphereGeometry(0.1, 10, 8)), M_(col, { transparent: true, opacity: 0.8 }), x, y, z); m.userData.noOl = true; m.castShadow = false; ps.push(m); } return ps; };
  if (vehId === "wanne") { // Badewanne auf Klauenfüssen: Schaum, Quietsche-Ente, Duschkopf
    const tub = add(cg("bath", () => new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), M_(0xfbfdff, { roughness: 0.18 }), 0, 0.86, -0.08); tub.scale.set(0.66, 0.62, 1.1); tub.material.side = THREE.DoubleSide; tub.userData.noOl = true;
    add(cg("bathrim", () => new THREE.TorusGeometry(1, 0.07, 10, 40).rotateX(Math.PI / 2)), paint, 0, 0.86, -0.08).scale.set(0.66, 1, 1.1);
    const water = add(cg("water", () => new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2)), M_(0x7fd8ff, { transparent: true, opacity: 0.85, emissive: 0x3fa9f5, emissiveIntensity: 0.2 }), 0, 0.8, -0.08); water.scale.set(0.62, 1, 1.04); water.userData.noOl = true;
    const foam = []; for (const [x, z, r] of [[-0.4, 0.4, 0.17], [0.38, 0.5, 0.15], [-0.42, -0.6, 0.14], [0.4, -0.55, 0.18], [0.1, 0.72, 0.13], [-0.2, -0.85, 0.12], [0.3, 0.05, 0.12], [-0.36, 0.0, 0.13]]) { const f = add(cg("foam", () => new THREE.SphereGeometry(1, 12, 10)), white, x, 0.84, z); f.scale.setScalar(r); f.userData.noOl = true; foam.push(f); }
    for (const [x, z] of [[-0.5, 0.62], [0.5, 0.62], [-0.5, -0.72], [0.5, -0.72]]) { add(cg("claw", () => new THREE.SphereGeometry(0.11, 12, 10).scale(1, 1.4, 1)), gold, x * 0.72, 0.4, z * 0.9); strut(fun, [x * 1.14, 0.25, z], [x * 0.72, 0.36, z * 0.9], 0.045, gold); }
    const duck = new THREE.Group(); duck.position.set(0.42, 0.95, 0.72); duck.rotation.y = -0.4; fun.add(duck); const yel = M_(0xffd92e);
    add(cg("dkb", () => new THREE.SphereGeometry(0.14, 14, 10).scale(1, 0.8, 1.3)), yel, 0, 0, 0, 0, 0, 0, duck); add(cg("dkh", () => new THREE.SphereGeometry(0.09, 12, 10)), yel, 0, 0.14, 0.1, 0, 0, 0, duck);
    add(cg("dkbk", () => new THREE.ConeGeometry(0.04, 0.09, 8).rotateX(Math.PI / 2)), M_(0xff8a1f), 0, 0.13, 0.2, 0, 0, 0, duck);
    for (const sd of [-1, 1]) add(cg("dke", () => new THREE.SphereGeometry(0.018, 6, 6)), dark, sd * 0.045, 0.17, 0.17, 0, 0, 0, duck).userData.noOl = true;
    add(cg("shpipe", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.36, 0.84, -0.98], [-0.5, 1.15, -1.06], [-0.58, 1.48, -1.04], [-0.6, 1.68, -0.86], [-0.58, 1.62, -0.66]].map((p) => new THREE.Vector3(...p))), 28, 0.035, 8)), gold, 0, 0, 0).userData.noOl = true;
    add(cg("shh", () => new THREE.CylinderGeometry(0.07, 0.17, 0.12, 18)), gold, -0.57, 1.54, -0.62, -0.25);
    const drops = steam(-0.57, 1.48, -0.61, 5, 0x9fe7ff);
    eyeAt(0.74, 0.95, 0.22, 0.1, 1.25); boostAt([[-0.22, 0.6, -1.25], [0.22, 0.6, -1.25]]);
    anim.push((now, v) => { duck.position.y = 0.95 + Math.sin(now / 230) * 0.03; duck.rotation.z = Math.sin(now / 310) * 0.15; foam.forEach((f, i) => { f.position.y = 0.84 + Math.sin(now / 200 + i * 1.7) * 0.025; });
      drops.forEach((d, i) => { const t = ((now / 700 + i / drops.length) % 1); d.position.set(-0.57 + Math.sin(i * 2.3) * 0.08, 1.46 - t * 0.6, -0.61 + Math.cos(i * 2.3) * 0.08); d.scale.set(0.35, 0.6, 0.35); d.material.opacity = 0.8 * (1 - t); }); });
    blob.scale.set(1.0, 1, 1.4);
  } else if (vehId === "kanne") { // dicke Teekanne: Ausguss vorne, Henkel hinten, Deckel als Hut
    const pot = add(cg("pot", () => new THREE.SphereGeometry(0.72, 32, 20, 0, Math.PI * 2, 0.62, Math.PI - 0.62)), paint, 0, 0.66, -0.3); pot.scale.set(1, 0.72, 1.2); pot.material = paint.clone(); pot.material.side = THREE.DoubleSide; pot.userData.noOl = true;
    add(cg("potrim", () => new THREE.TorusGeometry(0.42, 0.05, 8, 30).rotateX(Math.PI / 2)), accent, 0, 0.66 + 0.72 * 0.72 * Math.cos(0.62), -0.3).scale.set(1, 1, 1.2);
    add(cg("potband", () => new THREE.TorusGeometry(0.72, 0.035, 8, 40).rotateX(Math.PI / 2)), accent, 0, 0.66, -0.3).scale.set(1.01, 1, 1.21);
    const sp = add(cg("spout", () => new THREE.CylinderGeometry(0.06, 0.14, 0.75, 16)), paint, 0, 0.86, 0.62, 0.85);
    add(cg("spouttip", () => new THREE.TorusGeometry(0.065, 0.025, 6, 14)), accent, 0, 1.08, 0.92, 0.85 - Math.PI / 2);
    add(cg("handle", () => new THREE.TorusGeometry(0.3, 0.07, 10, 22, Math.PI * 1.3).rotateY(Math.PI / 2).rotateX(-Math.PI * 0.15)), accent, 0, 0.72, -1.12);
    const lid = new THREE.Group(); lid.position.set(0, 1.6, -0.33); fun.add(lid);
    add(cg("lid", () => new THREE.SphereGeometry(0.34, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1)), paint, 0, 0, 0, 0, 0, 0, lid); add(cg("lidk", () => new THREE.SphereGeometry(0.08, 12, 10)), accent, 0, 0.18, 0, 0, 0, 0, lid);
    for (const [a, y] of [[0.6, 0.62], [-0.6, 0.62], [2.3, 0.6], [-2.3, 0.6], [Math.PI, 0.64]]) { const dot = add(cg("potdot", () => new THREE.CircleGeometry(0.09, 16)), M_(0xffffff, { roughness: 0.5 }), Math.sin(a) * 0.73, y, -0.3 + Math.cos(a) * 0.87, 0, a); dot.userData.noOl = true; }
    const puffs = steam(0, 1.1, 0.95, 6);
    eyeAt(0.58, 0.5, 0.2, -0.15); boostAt([[-0.25, 0.5, -1.2], [0.25, 0.5, -1.2]]);
    anim.push((now, v) => { lid.position.y = 1.6 + Math.abs(Math.sin(now / 180)) * (v > 18 ? 0.07 : 0.025); lid.rotation.z = Math.sin(now / 240) * 0.08;
      puffs.forEach((p, i) => { const t = ((now / 900 + i / puffs.length) % 1); p.position.set(Math.sin(t * 6 + i) * 0.08, 1.12 + t * 0.7, 0.98 - t * 0.5); p.scale.setScalar(0.6 + t * 1.6); p.material.opacity = 0.75 * (1 - t); }); });
    blob.scale.set(0.95, 1, 1.35);
  } else if (vehId === "sushi") { // Riesen-Nigiri mit Nori-Band, Stäbchen als Heckflügel, Leuchtdüsen
    const riceTex = canvasTex(128, 128, (g) => { g.fillStyle = "#fbfaf2"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 160; i++) { g.fillStyle = i % 3 ? "#ecebe0" : "#ffffff"; ell(g, rnd() * 128, rnd() * 128, 7, 3.5, rnd() * 3); } });
    const rice = add(cg("rice", () => new THREE.CapsuleGeometry(0.46, 0.9, 6, 20).rotateX(Math.PI / 2)), new THREE.MeshStandardMaterial({ map: riceTex, roughness: 0.8 }), 0, 0.55, -0.1); rice.scale.set(1.25, 0.6, 1); if (KINO) { riceTex.dispose(); eRiceMat(rice.material); }
    const fishTex = canvasTex(256, 128, (g) => { g.fillStyle = "#ff7d4a"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#ffd2bc"; g.lineWidth = 9; for (let x = -128; x < 300; x += 38) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 30, 64, x, 128); g.stroke(); } });
    const fish = add(cg("fish", () => new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, 0.75)), KINO ? new THREE.MeshPhysicalMaterial({ map: eFishTex(), roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.12 }) : new THREE.MeshStandardMaterial({ map: fishTex, roughness: 0.35 }), 0, 0.2, -0.08); fish.scale.set(0.68, 0.72, 1.35); fish.material.side = THREE.DoubleSide; fish.userData.noOl = true;
    add(cg("nori", () => new THREE.TorusGeometry(1, 0.05, 6, 40).scale(0.6, 0.36, 3.2)), M_(0x1d2b1f, { roughness: 0.7 }), 0, 0.6, 0.4);
    add(cg("wasabi", () => new THREE.SphereGeometry(0.12, 12, 10).scale(1, 0.7, 1)), M_(0x8fd14f), 0, 0.93, -0.02);
    const cat = M_(0x1d2b1f, { roughness: 0.7 }), pinkI = M_(0xff9ccf);
    for (const sd of [-1, 1]) { add(cg("sear", () => new THREE.ConeGeometry(0.15, 0.3, 4).rotateY(Math.PI / 4)), cat, sd * 0.33, 0.99, 0.4, 0, 0, -sd * 0.3); add(cg("seari", () => new THREE.ConeGeometry(0.085, 0.18, 4).rotateY(Math.PI / 4)), pinkI, sd * 0.325, 0.97, 0.455, 0, 0, -sd * 0.3).userData.noOl = true;
      for (const k of [-1, 1]) strut(fun, [sd * 0.3, 0.5 + k * 0.03, 0.72], [sd * 0.62, 0.5 + k * 0.1, 0.8], 0.011, cat); }
    add(cg("snose", () => new THREE.SphereGeometry(0.05, 12, 10).scale(1.2, 0.8, 0.7)), pinkI, 0, 0.55, 0.82).userData.noOl = true;
    const stail = new THREE.Group(); stail.position.set(0, 0.55, -0.98); fun.add(stail);
    add(cg("stail", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0.06], [0, 0.02, -0.18], [0, 0.18, -0.36], [0, 0.42, -0.38], [0, 0.58, -0.28]].map((p) => new THREE.Vector3(...p))), 20, 0.055, 8)), cat, 0, 0, 0, 0, 0, 0, stail);
    add(cg("stailt", () => new THREE.SphereGeometry(0.075, 12, 10)), pinkI, 0, 0.59, -0.27, 0, 0, 0, stail);
    for (const sd of [-1, 1]) add(cg("chop", () => new THREE.CylinderGeometry(0.025, 0.04, 1.5, 8).rotateZ(Math.PI / 2)), M_(0xc98b4a), 0, 1.1 + sd * 0.04, -0.93, 0, 0, sd * 0.22);
    for (const sd of [-1, 1]) strut(fun, [sd * 0.24, 0.66, -0.72], [sd * 0.3, 1.1, -0.93], 0.03, dark);
    drv.position.y = 0.2;
    const glow = new THREE.SpriteMaterial({ map: sprGlow, color: 0xffa8cc, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }), pads = [];
    for (const [x, z] of [[-0.55, 0.6], [0.55, 0.6], [-0.55, -0.7], [0.55, -0.7]]) { add(cg("spad", () => new THREE.CylinderGeometry(0.17, 0.22, 0.1, 20)), accent, x, 0.22, z); strut(fun, [x, 0.24, z], [x * 0.6, 0.48, z * 0.85], 0.045, accent); const sp = new THREE.Sprite(glow); sp.position.set(x, 0.1, z); sp.scale.setScalar(0.7); fun.add(sp); pads.push(sp); }
    eyeAt(0.66, 0.84, 0.21, -0.35, 1.35); boostAt([[-0.3, 0.55, -1.15], [0.3, 0.55, -1.15]]);
    anim.push((now) => { fun.position.y = 0.06 + Math.sin(now / 280) * 0.04; drv.position.y = 0.26 + Math.sin(now / 280) * 0.04; pads.forEach((p, i) => { p.material.opacity = 0.55 + Math.sin(now / 90 + i) * 0.25; }); stail.rotation.z = Math.sin(now / 320) * 0.4; });
    blob.scale.set(0.9, 1, 1.3);
  } else if (vehId === "rakete") { // Rakete auf Rodelkufen: Spitze, Bullaugen, Flossen, Flamme
    add(cg("rbody", () => new THREE.CylinderGeometry(0.4, 0.36, 1.35, 28).rotateX(Math.PI / 2)), M_(0xf2f4f8, { roughness: 0.3 }), 0, 0.58, -0.05);
    add(cg("rnose", () => new THREE.SphereGeometry(0.4, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2.0, 1).rotateX(Math.PI / 2)), paint, 0, 0.58, 0.62);
    for (const z of [0.5, -0.55]) add(cg("rring", () => new THREE.TorusGeometry(0.4, 0.045, 8, 30)), accent, 0, 0.58, z);
    add(cg("rbell", () => new THREE.CylinderGeometry(0.3, 0.2, 0.3, 24, 1, true).rotateX(Math.PI / 2)), M_(0x2b2f38, { side: THREE.DoubleSide }), 0, 0.58, -0.86).userData.noOl = true;
    for (const [ang, z, sc] of [[-Math.PI / 6, -0.45, 1], [Math.PI * 7 / 6, -0.45, 1], [Math.PI / 2, -0.72, 0.8]]) { const piv = new THREE.Group(); piv.position.set(0, 0.58, z); piv.rotation.z = ang; piv.scale.setScalar(sc); fun.add(piv);
      const f = shapeMesh("rfin", [[0, 0], [0.48, -0.2], [0.52, -0.55], [0, -0.45]], 0.05, paint); f.position.x = 0.34; f.rotation.x = Math.PI / 2; f.castShadow = true; piv.add(f); }
    for (const sd of [-1, 1]) { add(cg("port", () => new THREE.TorusGeometry(0.1, 0.03, 8, 18).rotateY(Math.PI / 2)), gold, sd * 0.39, 0.62, 0.18); add(cg("portg", () => new THREE.CircleGeometry(0.09, 18).rotateY(Math.PI / 2)), M_(0x9fe7ff, { emissive: 0x4fb8ff, emissiveIntensity: 0.4 }), sd * 0.4, 0.62, 0.18, 0, sd > 0 ? 0 : Math.PI).userData.noOl = true; }
    for (const sd of [-1, 1]) { add(cg("runner", () => new THREE.CapsuleGeometry(0.035, 1.6, 4, 8).rotateX(Math.PI / 2)), gold, sd * 0.42, 0.1, 0); add(cg("runtip", () => new THREE.TorusGeometry(0.12, 0.035, 6, 12, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2)), gold, sd * 0.42, 0.22, 0.82, 0, 0, 0);
      for (const z of [-0.45, 0.4]) add(cg("runpost", () => new THREE.CylinderGeometry(0.025, 0.025, 0.3)), dark, sd * 0.38, 0.25, z, 0, 0, -sd * 0.3).userData.noOl = true; }
    drv.position.y = 0.32;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprGlow, color: 0xff9a2e, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 })); flame.position.set(0, 0.58, -1.15); fun.add(flame);
    eyeAt(0.76, 1.2, 0.19, -0.55, 1.3); boostAt([[0, 0.58, -1.45], [0, 0.58, -1.7]]);
    anim.push((now, v) => { const f = 0.55 + Math.min(1, Math.max(0, v) / 25) * 0.5 + Math.random() * 0.2; flame.scale.set(f * 0.9, f * 0.9, 1); flame.material.opacity = 0.7 + Math.random() * 0.3; });
    blob.scale.set(0.8, 1, 1.4);
  } else if (vehId === "schuh") { if (ch.id === "mira") { paint = M_(0xff9ccf, { roughness: 0.35 }); } // Riesen-Turnschuh auf Rollschuh-Rollen: Sohle, Schnürsenkel, Zunge, Blitz
    add(cg("sole", () => new THREE.CapsuleGeometry(0.4, 1.15, 6, 20).rotateX(Math.PI / 2)), white, 0, 0.32, -0.02).scale.set(1.18, 0.3, 1);
    add(cg("soleband", () => new THREE.CapsuleGeometry(0.4, 1.15, 6, 20).rotateX(Math.PI / 2)), accent, 0, 0.27, -0.02).scale.set(1.2, 0.12, 1.02);
    add(cg("toe", () => new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)), paint, 0, 0.4, 0.3).scale.set(0.44, 0.4, 0.62);
    add(cg("toecap", () => new THREE.SphereGeometry(1, 20, 10, -Math.PI / 2, Math.PI, 0, Math.PI / 2)), white, 0, 0.405, 0.42).scale.set(0.42, 0.24, 0.5);
    const heel = add(cg("heel", () => new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0.75, Math.PI / 2 - 0.75 + 0.0)), paint, 0, 0.4, -0.45); heel.scale.set(0.5, 0.75, 0.62); heel.material = paint.clone(); heel.material.side = THREE.DoubleSide; heel.userData.noOl = true;
    add(cg("schuhkragen", () => new THREE.TorusGeometry(1, 0.09, 10, 30).rotateX(Math.PI / 2)), M_(0xfbfdff, { roughness: 0.6 }), 0, 0.4 + 0.75 * Math.cos(0.75), -0.45).scale.set(0.5 * Math.sin(0.75) + 0.02, 1, 0.62 * Math.sin(0.75) + 0.02);
    const tongue = add(cg("tongue", () => new THREE.CapsuleGeometry(0.16, 0.3, 4, 10).scale(1, 1, 0.25)), accent, 0, 0.82, 0.02, -0.5);
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) add(cg("lace", () => new THREE.CapsuleGeometry(0.025, 0.42, 3, 6).rotateZ(Math.PI / 2)), white, 0, 0.73 - k * 0.07, 0.14 + k * 0.12, -0.55 + k * 0.08, sd * 0.5, 0);
    const bow = add(cg("bow", () => new THREE.TorusGeometry(0.09, 0.025, 6, 12)), white, 0.12, 0.85, 0.06, 0, 0.6, 0); bow.userData.noOl = true;
    const petal = M_(0xffffff, { roughness: 0.5 });
    for (const sd of [-1, 1]) { const f = new THREE.Group(); f.position.set(sd * 0.475, 0.6, -0.3); f.rotation.set(0, sd * Math.PI / 2, 0); f.rotation.x = 0; fun.add(f);
      for (let k = 0; k < 5; k++) { const w = k / 5 * Math.PI * 2; add(cg("spet", () => new THREE.SphereGeometry(1, 12, 10).scale(0.065, 0.095, 0.03).translate(0, 0.09, 0)), petal, 0, 0, 0, 0, 0, w, f); } add(cg("spmid", () => new THREE.SphereGeometry(0.05, 12, 10).scale(1, 1, 0.8)), gold, 0, 0, 0.015, 0, 0, 0, f).userData.noOl = true; }
    const pom = add(cg("spom", () => new THREE.SphereGeometry(0.17, 16, 12)), white, 0, 0.66, -1.06);
    eyeAt(0.56, 0.82, 0.17, -0.45); boostAt([[-0.18, 0.45, -1.1], [0.18, 0.45, -1.1]]);
    let sq = 0; anim.push((now, v) => { sq = Math.sin(now / 120) * (v > 2 ? 0.02 : 0.008); fun.scale.set(1 - sq, 1 + sq, 1 - sq); });
    blob.scale.set(0.85, 1, 1.3);
  }
  shell.clear(); return fun; // verdeckter Rumpf wird nicht gebraucht
}
const VEH_IDS = Object.keys(VEH);
/* Figur und Fahrzeug gehören fest zusammen (CH.veh). Tempo-Unterschiede sind gedämpft, damit jede der vier Figuren gewinnen kann. */
const vehFor = (ch) => { const v = VEH[ch.veh]; return Object.assign({}, v, { max: (1 + (ch.max * v.max - 1) * 0.4) / ch.max }); };
function vehBody(vehId, body, ch, paint, accent, eyes, anim, blob, steer, boosts) {
  if (vehId === "kart") return null;
  const shell = new THREE.Group(); const keepOut = (c) => c.userData.wheel || ((vehId === "bike" || FUN[vehId]) && c.userData.isDriver);
  [...body.children].forEach((c) => { if (!keepOut(c)) shell.add(c); }); body.add(shell);
  if (FUN[vehId]) return funBody(vehId, body, shell, ch, paint, accent, eyes, anim, blob, boosts);
  const dark = M_(0x2b2f38), chrome = M_(0xdfe4ea, { metalness: 0.8, roughness: 0.25 }); chrome.userData.pbr = true;
  const add = (g, m, x, y, z, rx = 0, ry = 0, rz = 0, par = shell) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; par.add(o); return o; };
  if (vehId === "bike") { // schlanker Rumpf, zwei Räder in Linie, Gabel und Lenker
    shell.children.forEach((c) => { if (c.geometry === geoCache.fbump || c.geometry === geoCache.rbump) c.visible = false; else if (c.geometry === geoCache.bolt) { c.scale.setScalar(0.6); c.position.y = 0.55; } });
    shell.scale.x = 0.6; shell.position.y = 0.06; eyes.forEach((e) => { e.eg.scale.x = 1 / 0.6; });
    const fp = steer[0];
    for (const sd of [-1, 1]) { const fork = add(cg("fork", () => new THREE.CylinderGeometry(0.025, 0.025, 0.62)), chrome, sd * 0.13, 0.25, -0.02, -0.35, 0, 0, fp); fork.userData.noOl = true; }
    add(cg("hbar", () => new THREE.CylinderGeometry(0.025, 0.025, 0.74).rotateZ(Math.PI / 2)), dark, 0, 0.55, -0.22, 0, 0, 0, fp);
    for (const sd of [-1, 1]) add(cg("grip", () => new THREE.CylinderGeometry(0.045, 0.045, 0.14).rotateZ(Math.PI / 2)), accent, sd * 0.4, 0.55, -0.22, 0, 0, 0, fp);
    add(cg("fend", () => new THREE.TorusGeometry(0.4, 0.06, 6, 16, Math.PI * 0.7).rotateY(Math.PI / 2).rotateX(Math.PI * 0.15)), paint, 0, 0.02, 0, 0, 0, 0, fp);
    add(cg("rfend", () => new THREE.TorusGeometry(0.42, 0.07, 6, 16, Math.PI * 0.75).rotateY(Math.PI / 2).rotateX(Math.PI * 0.1)), accent, 0, 0.38, -0.74, 0, 0, 0, body);
    blob.scale.set(0.5, 1, 1.35);
  } else if (vehId === "buggy") { // höher, Überrollbügel, Lichtleiste, Schmutzfänger
    shell.position.y = 0.16;
    const tube = M_(0x2b2f38, { metalness: 0.5, roughness: 0.4 });
    const arch = add(cg("cage", () => new THREE.TorusGeometry(0.5, 0.04, 8, 20, Math.PI)), tube, 0, 0.66, -0.36); arch.userData.noOl = true;
    for (const sd of [-1, 1]) { const bar = add(cg("cbar", () => new THREE.CylinderGeometry(0.035, 0.035, 0.9).rotateX(Math.PI / 2)), tube, sd * 0.5, 0.7, -0.75, -0.15); bar.userData.noOl = true; }
    add(cg("lbar", () => new THREE.BoxGeometry(0.7, 0.09, 0.1)), dark, 0, 1.18, -0.36);
    for (let k = 0; k < 4; k++) add(cg("lamp", () => new THREE.CylinderGeometry(0.05, 0.05, 0.05, 14).rotateX(Math.PI / 2)), M_(0xfff6c8, { emissive: 0xffe9a0, emissiveIntensity: 1.2 }), -0.27 + k * 0.18, 1.18, -0.3);
    for (const sd of [-1, 1]) add(cg("flap", () => new THREE.BoxGeometry(0.34, 0.26, 0.03)), dark, sd * 0.84, 0.18, -1.12);
    add(cg("skid", () => new THREE.BoxGeometry(0.8, 0.05, 0.4)), chrome, 0, 0.12, 1.02, 0.4);
    blob.scale.set(1.05, 1, 1.35);
  } else if (vehId === "glider") { // schwebt auf vier Leuchtdüsen, Seitenflügel
    shell.position.y = 0.24;
    const glow = new THREE.SpriteMaterial({ map: sprGlow, color: 0x6ff6ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }), pads = [];
    for (const [x, z] of [[-0.62, 0.62], [0.62, 0.62], [-0.7, -0.62], [0.7, -0.62]]) {
      add(cg("pad", () => new THREE.CylinderGeometry(0.24, 0.3, 0.14, 24)), accent, x, 0.02, z); strut(shell, [x, 0.04, z], [x * 0.62, 0.2, z * 0.85], 0.06, accent);
      const core = add(cg("padc", () => new THREE.CircleGeometry(0.2, 24).rotateX(Math.PI / 2)), M_(0x9ffaff, { emissive: 0x4ff0ff, emissiveIntensity: 1.6 }), x, -0.055, z); core.userData.noOl = true;
      const sp = new THREE.Sprite(glow); sp.position.set(x, -0.12, z); sp.scale.setScalar(0.8); shell.add(sp); pads.push(sp);
    }
    const fin = shapeMesh("gfin", [[0, 0], [0.55, -0.1], [0.6, -0.22], [0, -0.32]], 0.04, paint);
    for (const sd of [-1, 1]) { const f = fin.clone(); f.position.set(sd * 0.55, 0.34, -0.2); f.rotation.set(Math.PI / 2, 0, sd > 0 ? 0 : Math.PI); shell.add(f); }
    anim.push((now) => { shell.position.y = 0.24 + Math.sin(now / 260) * 0.035; pads.forEach((p, i) => { p.material.opacity = 0.6 + Math.sin(now / 90 + i) * 0.25; }); });
    blob.scale.set(0.8, 1, 1.2);
  }
  return shell;
}
/* Alles, was sich nie gegeneinander bewegt, wird pro beweglichem Teil zu einem Netz verschmolzen. Farben wandern in die Eckpunkte. */
const bakeGeo = {};
function kBake(root, key, pins) {
  const all = []; root.traverse((o) => all.push(o)); const pin = new Set(pins.filter(Boolean)); pin.add(root);
  const snap = () => all.map((o) => [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray(), o.visible ? 1 : 0]);
  const A = root.userData.anim || [], s0 = snap();
  for (const [t, v] of [[130, 4], [777, 24], [1950, 12], [3333, 27]]) { for (const fn of A) fn(t, v); snap().forEach((q, i) => { if (q.some((x, k) => Math.abs(x - s0[i][k]) > 1e-5)) pin.add(all[i]); }); }
  root.traverse((o) => o.updateMatrix()); const groups = new Map(), I = new THREE.Matrix4();
  const shown = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === root) break; } return true; };
  for (const o of all) {
    const m = o.material; if (!o.isMesh || pin.has(o) || o.children.length || Array.isArray(m) || m.transparent || m.alphaTest || m.isShaderMaterial || m.isMeshBasicMaterial || !shown(o)) continue;
    const M = o.matrix.clone(); let f = o.parent; while (!pin.has(f)) { M.premultiply(f.matrix); f = f.parent; }
    const plain = !m.map && !m.emissiveMap && !m.normalMap && !m.roughnessMap;
    const k = [f.id, m.type, plain ? "" : m.uuid, m.emissive ? m.emissive.getHex() : 0, m.emissive && m.emissive.getHex() ? m.emissiveIntensity : 0, Math.round((m.roughness || 0) * (kTouch ? 2 : 5)), Math.round((m.metalness || 0) * 4), m.clearcoat || 0, m.side, m.flatShading, m.envMapIntensity, o.castShadow, o.receiveShadow, KINO && kTouch ? 0 : !!o.userData.noOl, o.layers.mask, o.renderOrder].join("|");
    if (!groups.has(k)) groups.set(k, { f, m, plain, list: [], o }); groups.get(k).list.push([o, M]);
  }
  let n = 0;
  for (const g of groups.values()) { const id = key + ":" + n++; if (g.list.length < 2) continue;
    let G = bakeGeo[id];
    if (!G) { let nv = 0, ni = 0; for (const [o] of g.list) { const q = o.geometry; nv += q.attributes.position.count; ni += q.index ? q.index.count : q.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = new Float32Array(nv * 2), X = new Uint32Array(ni); let v = 0, i = 0; const p = new THREE.Vector3(), nm = new THREE.Matrix3();
      for (const [o, M] of g.list) { const q = o.geometry, a = q.attributes, c = o.material.color, flip = M.determinant() < 0; nm.getNormalMatrix(M); const cnt = a.position.count;
        for (let k = 0; k < cnt; k++) { p.fromBufferAttribute(a.position, k).applyMatrix4(M).toArray(P, (v + k) * 3); p.fromBufferAttribute(a.normal, k).applyMatrix3(nm).normalize().toArray(N, (v + k) * 3); C[(v + k) * 3] = c.r; C[(v + k) * 3 + 1] = c.g; C[(v + k) * 3 + 2] = c.b; if (a.uv) { U[(v + k) * 2] = a.uv.getX(k); U[(v + k) * 2 + 1] = a.uv.getY(k); } }
        const ic = q.index ? q.index.count : cnt; for (let k = 0; k < ic; k += 3) { const x = q.index ? q.index.getX(k) : k, y = q.index ? q.index.getX(k + 1) : k + 1, z = q.index ? q.index.getX(k + 2) : k + 2; X[i++] = v + x; X[i++] = v + (flip ? z : y); X[i++] = v + (flip ? y : z); } v += cnt; }
      G = bakeGeo[id] = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(P, 3)); G.setAttribute("normal", new THREE.BufferAttribute(N, 3)); G.setAttribute("uv", new THREE.BufferAttribute(U, 2)); G.setAttribute("color", new THREE.BufferAttribute(C, 3)); G.setIndex(new THREE.BufferAttribute(X, 1)); }
    let m = g.m; if (g.plain) { m = g.m.clone(); m.onBeforeCompile = g.m.onBeforeCompile; m.customProgramCacheKey = g.m.customProgramCacheKey; m.color.set(0xffffff); m.vertexColors = true; }
    const o = new THREE.Mesh(G, m); o.castShadow = g.o.castShadow; o.receiveShadow = g.o.receiveShadow; o.renderOrder = g.o.renderOrder; o.layers.mask = g.o.layers.mask; if (g.o.userData.noOl) o.userData.noOl = true;
    for (const [q] of g.list) q.parent.remove(q); g.f.add(o); }
}
function makeKart(ch, num, vehId) {
  vehId = VEH[vehId] ? vehId : ch.veh;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = new THREE.MeshPhysicalMaterial({ color: ch.kart, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
  const accent = new THREE.MeshPhysicalMaterial({ color: ch.hair, roughness: 0.3, metalness: 0.2, clearcoat: 1 });
  const floor = new THREE.Mesh(cg("floor", () => new THREE.BoxGeometry(1.0, 0.08, 1.7)), darkMat); floor.position.y = 0.17; body.add(floor);
  const tub = new THREE.Mesh(cg("tub", () => {
    const s = new THREE.Shape(); s.moveTo(-0.46, -0.82); s.lineTo(-0.5, -0.2); s.lineTo(-0.42, 0.35); s.quadraticCurveTo(-0.3, 0.92, 0, 0.98); s.quadraticCurveTo(0.3, 0.92, 0.42, 0.35); s.lineTo(0.5, -0.2); s.lineTo(0.46, -0.82); s.closePath();
    const hole = new THREE.Path(); hole.moveTo(-0.28, -0.62); hole.lineTo(-0.28, 0.12); hole.quadraticCurveTo(0, 0.3, 0.28, 0.12); hole.lineTo(0.28, -0.62); hole.closePath(); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 10 }).rotateX(Math.PI / 2).translate(0, 0.42, 0);
  }), paint); tub.castShadow = true; body.add(tub);
  const nose = new THREE.Mesh(cg("nose", () => new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)), paint); nose.scale.set(0.42, 0.27, 0.5); nose.position.set(0, 0.42, 0.5); nose.castShadow = true; body.add(nose);
  // Scheinwerfer als Comic-Augen: schauen in die Lenkrichtung und blinzeln mit
  const eyes = [];
  for (const sd of [-1, 1]) { const eg = new THREE.Group(); eg.position.set(sd * 0.17, 0.53, 0.86); eg.rotation.set(-0.75, sd * 0.32, 0); body.add(eg);
    const white = new THREE.Mesh(cg("eyeW", () => new THREE.SphereGeometry(0.095, 18, 12).scale(1, 1.15, 0.45)), M_(0xffffff, { emissive: 0xfff6d8, emissiveIntensity: 0.45 })); eg.add(white);
    const pupil = new THREE.Mesh(cg("eyeP", () => new THREE.SphereGeometry(0.05, 14, 10).scale(1, 1.2, 0.4)), M_(0x1c1420)); pupil.position.set(0, -0.005, 0.034); pupil.userData.noOl = true; eg.add(pupil);
    const glint = new THREE.Mesh(cg("eyeG", () => new THREE.SphereGeometry(0.016, 8, 6)), M_(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1 })); glint.position.set(0.018, 0.025, 0.05); glint.userData.noOl = true; eg.add(glint);
    eyes.push({ eg, pupil }); }
  const stripe = new THREE.Mesh(cg("stripe", () => new THREE.BoxGeometry(0.1, 0.02, 0.62)), accent); stripe.position.set(0, 0.6, 0.5); stripe.rotation.x = 0.28; stripe.userData.noOl = true; body.add(stripe);
  const num2 = new THREE.Mesh(cg("numg", () => new THREE.CircleGeometry(0.13, 20)), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = "#1C2733"; g.font = "900 78px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(num), 64, 70); }), roughness: 0.5 }));
  num2.position.set(0, 0.585, 0.73); num2.rotation.x = -1.15; num2.userData.noOl = true; body.add(num2);
  for (const sd of [-1, 1]) { const pod = new THREE.Mesh(cg("pod", () => new THREE.CapsuleGeometry(0.13, 0.62, 4, 12).rotateX(Math.PI / 2)), accent); pod.position.set(sd * 0.5, 0.3, -0.05); pod.castShadow = true; body.add(pod); }
  const fb = new THREE.Mesh(cg("fbump", () => new THREE.CapsuleGeometry(0.09, 1.0, 4, 12).rotateZ(Math.PI / 2)), accent); fb.position.set(0, 0.2, 1.0); body.add(fb);
  const rb = new THREE.Mesh(cg("rbump", () => new THREE.CapsuleGeometry(0.1, 1.15, 4, 12).rotateZ(Math.PI / 2)), accent); rb.position.set(0, 0.25, -0.98); body.add(rb);
  const seat = new THREE.Mesh(cg("seat", () => new THREE.CapsuleGeometry(0.2, 0.2, 4, 12).scale(1.15, 1.3, 0.45)), new THREE.MeshStandardMaterial({ color: ch.hair2 })); seat.position.set(0, 0.62, -0.58); seat.rotation.x = -0.2; body.add(seat);
  const pack = new THREE.Mesh(cg("pack", () => new THREE.CapsuleGeometry(0.17, 0.42, 4, 14).rotateZ(Math.PI / 2)), paint); pack.position.set(0, 0.44, -0.82); pack.castShadow = true; body.add(pack);
  // Heckflügel in Akzentfarbe
  const wing = new THREE.Mesh(cg("wing", () => new THREE.CapsuleGeometry(0.06, 0.78, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.7, 2.2)), accent); wing.position.set(0, 0.98, -0.95); wing.castShadow = true; body.add(wing);
  for (const sd of [-1, 1]) { const post = new THREE.Mesh(cg("wpost", () => new THREE.CylinderGeometry(0.03, 0.03, 0.42)), darkMat); post.position.set(sd * 0.28, 0.76, -0.93); post.userData.noOl = true; body.add(post); }
  const glowM = new THREE.SpriteMaterial({ map: sprGlow, color: 0x2be3f0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const boosts = [];
  for (const sd of [-1, 1]) {
    const nz = new THREE.Mesh(cg("noz", () => new THREE.CylinderGeometry(0.075, 0.09, 0.16, 14).rotateX(Math.PI / 2)), chromeMat); nz.position.set(sd * 0.2, 0.47, -1.0); body.add(nz);
    const core = new THREE.Mesh(cg("core", () => new THREE.CircleGeometry(0.06, 14)), nozzleMat); core.position.set(sd * 0.2, 0.47, -1.085); core.rotation.y = Math.PI; core.userData.noOl = nz.userData.noOl = true; body.add(core);
    const gl = new THREE.Sprite(glowM); gl.position.set(sd * 0.2, 0.47, -1.25); gl.scale.setScalar(0.5); body.add(gl); boosts.push(gl);
  }
  const col = new THREE.Mesh(cg("col", () => new THREE.CylinderGeometry(0.025, 0.025, 0.42)), darkMat); col.position.set(0, 0.56, 0.18); col.rotation.x = 1.0; col.userData.noOl = true; body.add(col);
  const sw = new THREE.Mesh(cg("sw", () => new THREE.TorusGeometry(0.13, 0.025, 8, 20)), darkMat); sw.position.set(0, 0.68, 0.06); sw.rotation.x = -0.55; body.add(sw);
  const rimMat = new THREE.MeshStandardMaterial({ color: ch.hair2, metalness: 0.7, roughness: 0.25 }), ringMat = new THREE.MeshStandardMaterial({ color: ch.hair, roughness: 0.4 });
  const wheels = [], steer = [];
  ({ kart: [[-0.64, 0.62, 0.29, 0.3, 1], [0.64, 0.62, 0.29, 0.3, 1], [-0.72, -0.62, 0.36, 0.42, 0], [0.72, -0.62, 0.36, 0.42, 0]],
     buggy: [[-0.76, 0.66, 0.38, 0.36, 1], [0.76, 0.66, 0.38, 0.36, 1], [-0.84, -0.66, 0.45, 0.5, 0], [0.84, -0.66, 0.45, 0.5, 0]],
     bike: [[0, 0.8, 0.35, 0.2, 1], [0, -0.74, 0.37, 0.24, 0]], glider: [], sushi: [], rakete: [],
     wanne: [[-0.6, 0.62, 0.24, 0.2, 1], [0.6, 0.62, 0.24, 0.2, 1], [-0.6, -0.72, 0.26, 0.24, 0], [0.6, -0.72, 0.26, 0.24, 0]],
     kanne: [[-0.5, 0.42, 0.2, 0.2, 1], [0.5, 0.42, 0.2, 0.2, 1], [-0.62, -0.78, 0.25, 0.26, 0], [0.62, -0.78, 0.25, 0.26, 0]],
     schuh: [[-0.25, 0.62, 0.16, 0.14, 1], [0.25, 0.62, 0.16, 0.14, 1], [-0.25, 0.22, 0.16, 0.14, 1], [0.25, 0.22, 0.16, 0.14, 1], [-0.25, -0.25, 0.16, 0.14, 0], [0.25, -0.25, 0.16, 0.14, 0], [-0.25, -0.65, 0.16, 0.14, 0], [0.25, -0.65, 0.16, 0.14, 0]] })[vehId].forEach(([x, z, r, w, fr]) => {
    const wh = makeWheel(r, w, rimMat, ringMat);
    if (fr) { const piv = new THREE.Group(); piv.position.set(x, r, z); piv.add(wh); body.add(piv); steer.push(piv); piv.userData.wheel = true; } else { wh.position.set(x, r, z); body.add(wh); wh.userData.wheel = true; }
    wheels.push(wh.userData.spin);
  });
  const drv = makeDriver(ch); body.add(drv); drv.userData.isDriver = true;
  const anim = kartTheme(ch, body, paint, accent, wing);
  if (ch.id !== "tobi" && ch.id !== "ren") { // federnde Antenne mit Kugel – wackelt beim Beschleunigen, Bremsen und Hüpfen
    const ant = new THREE.Group(); ant.position.set(0.4, 0.62, -0.84); body.add(ant);
    const rod = new THREE.Mesh(cg("arod", () => new THREE.CylinderGeometry(0.012, 0.016, 0.62).translate(0, 0.31, 0)), M_(0x2b2f38)); rod.userData.noOl = true; ant.add(rod);
    const ball = new THREE.Mesh(cg("aball", () => new THREE.SphereGeometry(0.075, 14, 10)), M_(new THREE.Color(ch.hair2).getHex(), { emissive: new THREE.Color(ch.hair2).getHex(), emissiveIntensity: 0.25 })); ball.position.y = 0.64; ant.add(ball);
    let a = 0, av = 0, b = 0, bv = 0, pv = 0, pt = 0;
    anim.push((now, v) => { const dt2 = Math.min(0.05, Math.max(0.001, (now - pt) / 1000)); pt = now; const acc = (v - pv) / dt2; pv = v;
      av += (-a * 140 - av * 5 - acc * 0.05) * dt2; a += av * dt2; bv += (-b * 120 - bv * 4 + Math.sin(now / 140) * (v > 2 ? 1.5 : 0.4)) * dt2; b += bv * dt2;
      ant.rotation.x = Math.max(-0.7, Math.min(0.7, a)); ant.rotation.z = Math.max(-0.5, Math.min(0.5, b)); });
  }
  const shield = new THREE.Mesh(cg("shield", () => new THREE.SphereGeometry(1.25, 24, 16)), new THREE.MeshStandardMaterial({ color: 0x7fd4ff, emissive: 0x4fb8ff, emissiveIntensity: 0.6, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  shield.position.y = 0.7; shield.visible = false; root.add(shield);
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprGlow, color: new THREE.Color(ch.hair), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  aura.position.y = 0.8; aura.scale.setScalar(4); root.add(aura);
  const blob = new THREE.Mesh(cg("blob", () => new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: sprGlow, color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false }));
  blob.scale.set(0.9, 1, 1.25); blob.position.y = 0.06; root.add(blob);
  let ball = null;
  if (ch.sup === "kugel") { ball = new THREE.Mesh(cg("pball", () => new THREE.SphereGeometry(1.3, 32, 20)), new THREE.MeshStandardMaterial({ map: pandaBallTex })); ball.position.y = 1.3; ball.visible = false; root.add(ball); }
  const shell = vehBody(vehId, body, ch, paint, accent, eyes, anim, blob, steer, boosts);
  root.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.isMeshStandardMaterial) { let t = kartToon.get(o.material); if (!t) { t = toToon(o.material); if (KINO) eMicro(t); if (o.material.userData.shared) kartToon.set(o.material, t); } o.material = t; } });
  { const D = drv.userData; root.userData.anim = anim; kBake(root, ch.id + vehId + KINO, [body, drv, D.head, D.face, ...D.arms, ...D.tails, ...wheels, ...steer, ...boosts, shield, aura, blob, ball, wing, ...eyes.flatMap((e) => [e.eg, e.pupil])]); }
  if (!KINO || !kTouch) addOutline(root); // am Handy spart das ein Viertel der Zeichenaufrufe
  root.userData = { body, wheels, steer, drv, boosts, shield, aura, blob, ball, anim, eyes, veh: vehId, shell };
  if (KINO) { const ol = []; root.traverse((o) => { if (o.userData.outline) ol.push(o); }); root.userData.kol = ol; }
  kHeadlights(root);
  return root;
}

/* ---------- Partikel ---------- */
const PMAX = 600, pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3), parts = [];
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.5, map: sprGlow, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, sizeAttenuation: true }));
pts.frustumCulled = false; scene.add(pts);
const PCOL = { mist: new THREE.Color(0x35405e), dirt: new THREE.Color(0x7a5a32), grassC: new THREE.Color(0x5cc44f), snowC: new THREE.Color(0xeef6ff), candyC: new THREE.Color(0xff9fd0), greyC: new THREE.Color(0x8a8f9c), blue: new THREE.Color(0x58c8ff), orange: new THREE.Color(0xffa23d), pink: new THREE.Color(0xff6fe0), white: new THREE.Color(0xffffff), yellow: new THREE.Color(0xffe14a), petal: new THREE.Color(0xffa8cc), ice: new THREE.Color(0xbdf2ff), green: new THREE.Color(0x7dffb0) };
/* Reifenspuren: Gummi auf Asphalt beim Driften, Erdspuren im Gras */
const SKN = 1100, skPos = new Float32Array(SKN * 12), skCol = new Float32Array(SKN * 12), skIdx = [];
for (let i = 0; i < SKN; i++) { const k = i * 4; skIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
const skGeo = new THREE.BufferGeometry(); skGeo.setAttribute("position", new THREE.BufferAttribute(skPos, 3)); skGeo.setAttribute("color", new THREE.BufferAttribute(skCol, 3)); skGeo.setIndex(skIdx);
const skMesh = new THREE.Mesh(skGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); skMesh.frustumCulled = false; skMesh.renderOrder = 1; if (KINO) skMesh.layers.set(3); scene.add(skMesh);
let skHead = 0;
const SKC = { road: new THREE.Color(0x1a1a1e), dirt: new THREE.Color(0x5a4126), snow: new THREE.Color(0x8fa6bf), candy: new THREE.Color(0xc0508a) };
function skidAt(r, sd, p, yaw, col) {
  const L = r.skL || (r.skL = {}), q = L[sd];
  if (q && q.distanceToSquared(p) < 6 && q.distanceToSquared(p) > 0.06) {
    const cx = Math.cos(yaw) * 0.11, cz = -Math.sin(yaw) * 0.11, k = (skHead++ % SKN) * 12;
    const P = [q.x - cx, q.y, q.z - cz, q.x + cx, q.y, q.z + cz, p.x - cx, p.y, p.z - cz, p.x + cx, p.y, p.z + cz];
    for (let i = 0; i < 12; i++) { skPos[k + i] = P[i]; skCol[k + i] = i % 3 === 0 ? col.r : i % 3 === 1 ? col.g : col.b; }
    skGeo.attributes.position.needsUpdate = skGeo.attributes.color.needsUpdate = true; q.copy(p);
  } else if (!q || q.distanceToSquared(p) >= 6) L[sd] = p.clone(); else return;
}
function skidBreak(r) { if (r.skL) r.skL = {}; }
function clearSkids() { skPos.fill(0); skGeo.attributes.position.needsUpdate = true; skHead = 0; }
function emit(p, vel, col, life) { if (parts.length >= PMAX) parts.shift(); parts.push({ x: p.x, y: p.y, z: p.z, vx: vel.x, vy: vel.y, vz: vel.z, c: col, life, max: life }); }
function partTick(dt) {
  let n = 0;
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } q.vy -= 4 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
  for (const q of parts) { const k = n * 3, f = q.life / q.max; pPos[k] = q.x; pPos[k + 1] = q.y; pPos[k + 2] = q.z; pCol[k] = q.c.r * f; pCol[k + 1] = q.c.g * f; pCol[k + 2] = q.c.b * f; n++; }
  pGeo.setDrawRange(0, n); pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}
// fallende Kirschblüten
const PET = 420, petPos = new Float32Array(PET * 3), petSeed = [];
for (let i = 0; i < PET; i++) { petPos[i * 3] = (rnd() - 0.5) * 80; petPos[i * 3 + 1] = rnd() * 22; petPos[i * 3 + 2] = (rnd() - 0.5) * 80; petSeed.push(rnd() * 6); }
const petGeo = new THREE.BufferGeometry(); petGeo.setAttribute("position", new THREE.BufferAttribute(petPos, 3));
const petTex = canvasTex(32, 32, (g) => { g.fillStyle = "#ffc4dc"; ell(g, 16, 16, 12, 7, 0.6); g.fillStyle = "#ff9cc4"; ell(g, 18, 15, 4, 2, 0.6); });
const petals = new THREE.Points(petGeo, new THREE.PointsMaterial({ size: 0.28, map: petTex, transparent: true, alphaTest: 0.3, depthWrite: false }));
petals.frustumCulled = false; scene.add(petals); if (KINO) petals.layers.set(3);
const snowTex = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 15); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
function petalTheme() { petals.visible = TT !== "neon" && !lowered; petals.material.map = TT === "glacier" ? snowTex : petTex; petals.material.size = TT === "glacier" ? 0.2 : 0.28; petals.material.needsUpdate = true; }
function petalTick(dt, now) {
  for (let i = 0; i < PET; i++) { const k = i * 3; petPos[k + 1] -= dt * (0.9 + (petSeed[i] % 1) * 0.6); petPos[k] += Math.sin(now * 0.0011 + petSeed[i]) * dt * 0.8 + dt * 0.6; if (petPos[k + 1] < -1) { petPos[k + 1] = 20 + rnd() * 4; petPos[k] = (rnd() - 0.5) * 80; petPos[k + 2] = (rnd() - 0.5) * 80; } }
  petals.position.set(Math.round(camera.position.x / 10) * 10, camera.position.y - 6, Math.round(camera.position.z / 10) * 10);
  petGeo.attributes.position.needsUpdate = true;
}

/* ---------- Geschosse und Fallen ---------- */
const shots = [], traps = [];
const ballMat = new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffd23f, emissiveIntensity: 2.2, roughness: 0.3 });
const bladeMat = new THREE.MeshStandardMaterial({ color: 0x9dffc8, emissive: 0x3ddc84, emissiveIntensity: 2.2, transparent: true, opacity: 0.85 });
const bubMat = new THREE.MeshStandardMaterial({ color: 0xbff4ff, emissive: 0x7fd8ff, emissiveIntensity: 0.6, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false }); bubMat.userData.pbr = true;
const trapMat = new THREE.MeshStandardMaterial({ color: 0xff9ad5, emissive: 0xff6fb5, emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.2, flatShading: true });
function spawnShot(owner, kind) {
  const ahead = racers.filter((r) => r !== owner && !r.fin && r.s > owner.s && r.s < owner.s + (kind === "blade" ? 80 : 160)).sort((a, b) => a.s - b.s)[0] || null;
  if (kind === "bubble") { const m = new THREE.Mesh(cg("bub", () => new THREE.SphereGeometry(0.85, 22, 16)), bubMat); scene.add(m); shots.push({ s: owner.s + 2.4, d: owner.d, v: Math.max(owner.v, 0) + 12, owner, target: ahead, life: 7, m, kind }); return; }
  const m = new THREE.Mesh(kind === "blade" ? cg("blade", () => new THREE.TorusGeometry(0.55, 0.12, 6, 18, Math.PI)) : cg("ball", () => new THREE.IcosahedronGeometry(0.45, 2)), kind === "blade" ? bladeMat : ballMat);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprGlow, color: kind === "blade" ? 0x3ddc84 : 0xffd23f, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(2.6); m.add(gl);
  scene.add(m); shots.push({ s: owner.s + 2.2, d: owner.d, v: Math.max(owner.v, 0) + (kind === "blade" ? 40 : 26), owner, target: ahead, life: 5, m, kind });
}
function dropTrap(owner) { const m = new THREE.Mesh(cg("trap", () => new THREE.OctahedronGeometry(0.5, 0)), trapMat); m.castShadow = true; scene.add(m); traps.push({ s: owner.s - 2.4, d: owner.d, life: 30, owner, safe: 0.7, m }); }

/* ---------- Fahrer-Zustand ---------- */
const BASEV = 24.5, G = 24;
const racers = [];
let me = null;
function newRacer(ch, isMe, idx) {
  const vehId = ch.veh;
  const r = { ch, isMe, vehId, vt: vehFor(ch), obj: makeKart(isMe ? ch : ch, idx + 1, vehId), s: 0, d: 0, psi: 0, v: 0, h: 0, vh: 0, air: false, airT: 0, onRamp: null, drift: 0, driftT: 0, boost: 0, item: null, roul: 0, itemNext: null, spin: 0, shield: 0, chips: 0, sup: 0, supT: 0, freeze: 0,
    lap: 1, fin: 0, place: 0, lane: 0, phase: rnd() * 6, skill: 1, aiItemT: 0, aiSupT: 0, steerVis: 0, spinA: 0, hop: 0, rb: 1, lapStart: 0, bestLap: 0, startBoost: 0, joy: 0, trick: 0, trickOk: false, trickDone: false, pDrift: false, blinkT: 2 + rnd() * 3 };
  scene.add(r.obj); return r;
}
function setupRacers() {
  podiumOn = false; if (typeof podium !== "undefined" && podium) { scene.remove(podium); podium = null; }
  racers.forEach((r) => { scene.remove(r.obj); const fc = r.obj.userData.drv.userData.faces; Object.values(fc).forEach((t) => t.dispose()); r.obj.traverse((o) => { if (o.isMesh && o.material.map && o.material.map !== pandaBallTex && o.material.map !== sprGlow) o.material.map.dispose(); }); });
  racers.length = 0;
  const pl = chOf(save.sel), others = mode === "tt" ? [] : CH.filter((c) => c !== pl);
  const skills = [0.99, 0.978, 0.966, 0.954, 0.942, 0.93, 0.918];
  others.forEach((c, i) => { const r = newRacer(c, false, i); r.skill = skills[i] * clsK(); racers.push(r); });
  me = newRacer(pl, true, others.length); racers.push(me);
  resetGrid(); ghostSetup();
}
function resetGrid() {
  racers.forEach((r, i) => {
    Object.assign(r, { s: -5 - Math.floor(i / 2) * 6.5, d: i % 2 ? 3.2 : -3.2, psi: 0, v: 0, h: 0, vh: 0, air: false, airT: 0, onRamp: null, drift: 0, driftT: 0, boost: 0, item: null, roul: 0, spin: 0, shield: 0, chips: 0, sup: 0, supT: 0, freeze: 0, lap: 1, fin: 0, place: i + 1, spinA: 0, hop: 0, lapStart: 0, bestLap: 0, startBoost: 0, splits: [], slip: 0, joy: 0, trick: 0, trickOk: false, trickDone: false, tri: 0, mag: 0, chipTot: 0, bubT: 0, bumpT: 0, fly: null, inLoop: false });
    r.lane = clamp(r.d * 0.6 + (rnd() - 0.5) * 3, -4, 4);
  });
  BOXES.forEach((b) => { b.t = mode === "tt" ? 1e9 : 0; b.m.visible = mode !== "tt"; }); CHIPS.forEach((c) => { c.t = 0; c.m.visible = true; });
  shots.splice(0).forEach((q) => scene.remove(q.m)); traps.splice(0).forEach((q) => scene.remove(q.m));
}

/* ---------- Eingabe ---------- */
const keys = {}, touch = { l: 0, r: 0, gas: 0, brake: 0, drift: 0 };
const coarse = matchMedia && matchMedia("(pointer:coarse)").matches;
let state = "menu", raceT = 0, count = 0, camMode = 0, orbit = 0, shake = 0, msgT = 0, finT = 0, paused = false, autoMe = false;
let mode = "gp"; const ghost = { rec: [], recT: 0, data: null, obj: null };
const press = { item: false, sup: false };
addEventListener("keydown", (e) => {
  if (/^Arrow|Space/.test(e.code) && (state === "run" || state === "count")) e.preventDefault();
  if (keys[e.code]) return; keys[e.code] = true;
  if (e.code === "Enter" && (state === "menu" || state === "end")) start();
  if (e.code === "Space" || e.code === "KeyQ") press.item = true;
  if (e.code === "KeyE") press.sup = true;
  if (e.code === "KeyC") { camMode = (camMode + 1) % 3; say(["Verfolger-Kamera", "Weite Kamera", "Fahrersicht"][camMode]); }
  if (e.code === "KeyM") toggleSound();
  if (e.code === "KeyN") { initSound(); toggleMusic(); }
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
{ const L = document.querySelector('[data-t="l"]'), R = document.querySelector('[data-t="r"]'), box = L && L.parentNode; let id = null;
  const set = (l, r) => { touch.l = l; touch.r = r; L.classList.toggle("an", !!l); R.classList.toggle("an", !!r); };
  const at = (e) => { const m = (L.getBoundingClientRect().right + R.getBoundingClientRect().left) / 2; set(e.clientX < m ? 1 : 0, e.clientX < m ? 0 : 1); };
  if (box) { box.addEventListener("pointerdown", (e) => { e.preventDefault(); id = e.pointerId; try { box.setPointerCapture(id); } catch (er) {} at(e); });
    box.addEventListener("pointermove", (e) => { if (e.pointerId === id) at(e); });
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) box.addEventListener(t, (e) => { if (e.pointerId === id) { id = null; set(0, 0); } }); } }
for (const [k, i, n] of [["drift", "↯", "Drift"], ["item", "?", "Item"], ["super", "★", "Super"], ["brake", "■", "Bremse"], ["gas", "▲", "Gas"]]) { const b = document.querySelector('[data-t="' + k + '"]'); if (b) b.innerHTML = "<i>" + i + "</i><small>" + n + "</small>"; }
document.querySelectorAll("[data-t]").forEach((b) => {
  const k = b.getAttribute("data-t"); if (k === "l" || k === "r" || k === "gas" || k === "drift") return;
  b.addEventListener("pointerdown", () => b.classList.add("an")); for (const t of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(t, () => b.classList.remove("an"));
  const on = (e) => { e.preventDefault(); if (k === "item") press.item = true; else if (k === "super") press.sup = true; else touch[k] = 1; }, off = (e) => { e.preventDefault(); if (k in touch) touch[k] = 0; };
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
});
{ const G = document.querySelector('[data-t="gas"]'), D = document.querySelector('[data-t="drift"]'), F = new Map(); // Finger auf Gas oder Drift
  const upd = () => { const v = [...F.values()], d = v.includes("drift"), g = v.length > 0; if (touch.gas && !g) touch.gasT = performance.now(); touch.drift = d ? 1 : 0; touch.gas = g ? 1 : 0; G.classList.toggle("an", g); D.classList.toggle("an", d); };
  const dist = (b, e) => { const r = b.getBoundingClientRect(); return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); };
  const at = (e) => { const g = dist(G, e), d = dist(D, e); if (g !== d) F.set(e.pointerId, g < d ? "gas" : "drift"); upd(); };
  if (G && D) for (const b of [G, D]) { b.addEventListener("pointerdown", (e) => { e.preventDefault(); F.set(e.pointerId, b === G ? "gas" : "drift"); try { b.setPointerCapture(e.pointerId); } catch (er) {} upd(); });
    b.addEventListener("pointermove", (e) => { if (F.has(e.pointerId)) at(e); });
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(t, (e) => { if (F.delete(e.pointerId)) upd(); }); } }
const gasOn = () => touch.gas || performance.now() - (touch.gasT || -1e9) < 300; // kurz umgreifen für Item oder Super kostet kein Tempo
function playerInput() {
  if (autoMe) return aiInput(me);
  const steer = (keys.ArrowRight || keys.KeyD || touch.r ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || touch.l ? 1 : 0);
  const brk = !!(keys.ArrowDown || keys.KeyS || touch.brake);
  const thr = !brk && !!(keys.ArrowUp || keys.KeyW || gasOn());
  return { steer, thr, brk, drift: !!(keys.ShiftLeft || keys.ShiftRight || keys.KeyX || touch.drift) };
}

/* ---------- Ton und Musik (synthetisch, eigene Melodie) ---------- */
let AC = null, snd = null, soundOn = true, musicOn = true, mus = null;
const MUSV = 0.17, VOV = 0.3, VOO = 0.55, DUCK = 0.5; // Musik, Motor und Effekte treten zurück, solange jemand spricht; VOO = Lautstärke der Gegner-Rufe relativ zur eigenen Figur
try { soundOn = localStorage.getItem("evc24-sound") !== "0"; musicOn = localStorage.getItem("evc24-music") !== "0"; } catch (e) {}
/* Stimmen: kurze Rufe pro Figur (Supertonic 3, vorab erzeugt, siehe kart-voices.txt). Eine Datei pro Figur, damit die erste schnell da ist.
   Es spricht immer nur eine Figur, und jeder Satz wird fertig gesprochen. Wichtiges wartet kurz, der Rest entfällt. */
const VO_IDX = {"kaito":{"go":[[0.15,0.867,"Los geht's!"],[1.417,0.749,"Vollgas!"]],"boost":[[2.567,0.658,"Jawoll!"],[3.625,0.8,"Ab geht's!"]],"trick":[[4.825,0.682,"Juhuu!"],[5.907,0.526,"Hopp!"]],"item":[[6.833,0.751,"Nimm das!"],[7.984,0.797,"Hier, fang!"]],"hitOther":[[9.181,0.675,"Treffer!"],[10.256,0.923,"Ha, erwischt!"]],"hit":[[11.578,0.668,"Oh nein!"],[12.646,0.624,"Aua!"]],"pass":[[13.67,0.754,"Bis dann!"],[14.824,0.841,"Zu langsam!"]],"super":[[16.065,1.035,"Donner-Sprint!"]],"win":[[17.5,0.976,"Ja, gewonnen!"],[18.876,1.258,"Ich bin der Schnellste!"]],"lose":[[20.534,1.015,"Nächstes Mal!"]]},"mira":{"go":[[0.15,0.916,"Los, los!"],[1.466,1.458,"Auf die Plätze, los!"]],"boost":[[3.323,0.919,"Juhu, Tempo!"],[4.642,0.758,"Schneller!"]],"trick":[[5.8,0.677,"Und hopp!"],[6.877,0.681,"Juhu!"]],"item":[[7.958,0.926,"Hier, für dich!"],[9.284,0.871,"Hier, fang!"]],"hitOther":[[10.555,0.966,"Hihi, sorry!"],[11.922,0.746,"Erwischt!"]],"hit":[[13.068,0.695,"Oh nein!"],[14.163,0.856,"So gemein!"]],"pass":[[15.419,0.704,"Bye-bye!"],[16.523,1.045,"Ich bin vorbei!"]],"super":[[17.968,1.01,"Blütenwirbel!"]],"win":[[19.379,1.455,"Juhu, ich hab gewonnen!"],[21.234,1.1,"Ich hab's geschafft!"]],"lose":[[22.734,0.994,"Ooch, schade!"]],"hi":[[24.128,2.17,"Hallo, ich bin Mira! Hüpf rein!"]],"pod":[[26.698,1.495,"Juhu, auf dem Podest!"]]},"ren":{"go":[[0.15,0.81,"Auf geht's."],[1.36,1.068,"Konzentration."]],"boost":[[2.828,0.575,"Jetzt!"],[3.804,0.663,"Schneller."]],"trick":[[4.867,0.699,"Perfekt!"],[5.966,0.662,"Sauber!"]],"item":[[7.027,0.751,"Nimm das."],[8.178,1.025,"Das war einfach."]],"hitOther":[[9.602,0.673,"Treffer."],[10.676,0.836,"Zu langsam."]],"hit":[[11.912,0.677,"Oh nein!"],[12.989,0.803,"Unmöglich!"]],"pass":[[14.193,0.837,"Aus dem Weg."],[15.43,0.888,"Mach Platz!"]],"super":[[16.718,0.891,"Wind-Klinge!"]],"win":[[18.009,0.942,"Wie erwartet."],[19.351,1.105,"Der Sieg ist mein."]],"lose":[[20.856,1.313,"Ich trainiere weiter."]]},"yuki":{"go":[[0.15,0.863,"Auf geht's!"],[1.413,0.794,"Ganz cool."]],"boost":[[2.607,1.129,"Wie eine Brise!"],[4.136,1.499,"Schnell wie der Wind!"]],"trick":[[6.035,0.909,"Hihi, schön!"],[7.344,0.814,"Elegant!"]],"item":[[8.558,0.874,"Eiskalt!"],[9.832,0.785,"Für dich!"]],"hitOther":[[11.017,1.249,"Eiskalt erwischt!"],[12.667,1.202,"Oh, Verzeihung!"]],"hit":[[14.268,1.375,"Huch, ist das kalt!"],[16.044,0.752,"Oh nein!"]],"pass":[[17.195,1.194,"Auf Wiedersehen!"],[18.789,0.824,"Bis bald!"]],"super":[[20.013,0.85,"Frost-Spur!"]],"win":[[21.263,0.923,"Wunderbar!"],[22.587,1.346,"Glitzernd gewonnen!"]],"lose":[[24.333,1.094,"Oh, wie schade."]],"hi":[[25.827,2.678,"Hallo, ich bin Yuki. Schweben wir los?"]],"pod":[[28.905,1.515,"Ein Pokal, wie schön!"]]},"taro":{"go":[[0.15,0.927,"Motor läuft!"],[1.477,0.951,"Volle Kraft!"]],"boost":[[2.828,0.755,"Jawoll!"],[3.983,0.766,"Vollgas!"]],"trick":[[5.149,0.94,"Hoppla-hopp!"],[6.489,0.763,"Hey, ho!"]],"item":[[7.653,0.98,"Schraube los!"],[9.032,0.673,"Achtung!"]],"hitOther":[[10.105,0.936,"Volltreffer!"],[11.441,0.637,"Ha ha!"]],"hit":[[12.478,0.665,"Autsch!"],[13.543,0.94,"Mein Motor!"]],"pass":[[14.883,0.89,"Mach Platz!"],[16.173,0.814,"Bahn frei!"]],"super":[[17.387,0.935,"Feuer-Turbo!"]],"win":[[18.722,1.099,"Jawoll, gewonnen!"],[20.221,1.199,"Das ist Technik!"]],"lose":[[21.821,1.263,"Das reparier ich."]]},"hana":{"go":[[0.15,0.785,"Miau, los!"],[1.335,1.146,"Auf die Pfoten!"]],"boost":[[2.881,1.097,"Schneller, schneller!"],[4.378,1.565,"Vollgas! Ciao, miau!"]],"trick":[[6.342,0.846,"Hopp, miau!"],[7.588,0.945,"Juhu, miau!"]],"item":[[8.933,1.059,"Achtung, Krallen!"],[10.392,0.811,"Hier, fang!"]],"hitOther":[[11.603,1.525,"Erwischt! Ciao, miau!"],[13.527,1.042,"Miau, getroffen!"]],"hit":[[14.969,0.801,"Miau, aua!"],[16.17,1.01,"Hey, mein Fell!"]],"pass":[[17.58,0.888,"Ciao, miau!"],[18.868,1.182,"Ciao, ciao, miau!"]],"super":[[20.45,1.26,"Ich springe zum Mond!"]],"win":[[22.11,1.131,"Ich bin die Grösste!"],[23.641,1.522,"Gewonnen! Ciao, miau!"]],"lose":[[25.563,1.348,"Das ist nicht fair!"]],"hi":[[27.311,2.38,"Miau! Ich bin Hana. Steig ein!"]],"pod":[[30.091,1.212,"Miau, aufs Podest!"]]},"momo":{"go":[[0.15,0.761,"Und los!"],[1.311,1.339,"Achtung, fertig, los!"]],"boost":[[3.05,1.328,"Und jetzt Vollgas!"],[4.778,1.119,"Juhu, schneller!"]],"trick":[[6.297,0.785,"Hoppla!"],[7.483,0.852,"Juhu, hopp!"]],"item":[[8.735,1.202,"Achtung, Bambus!"],[10.337,0.748,"Für dich!"]],"hitOther":[[11.485,0.93,"Volltreffer!"],[12.815,0.756,"Hab dich!"]],"hit":[[13.971,0.813,"Aua, aua!"],[15.184,1.125,"Uff, mein Bauch!"]],"pass":[[16.708,0.682,"Tschüss!"],[17.791,0.84,"Und vorbei!"]],"super":[[19.031,1.077,"Knuddel-Kugel!"]],"win":[[20.508,1.195,"Bambus für alle!"],[22.103,1.129,"Juhu, gewonnen!"]],"lose":[[23.632,1.209,"Ich will Bambus."]],"hi":[[25.241,2.304,"Ich bin Momo! Rein in die Wanne!"]],"pod":[[27.946,1.4,"Ein Pokal für mich!"]]},"tobi":{"go":[[0.15,1.199,"Alle Systeme an!"],[1.749,0.88,"Los geht's!"]],"boost":[[3.028,1.185,"Es funktioniert!"],[4.613,1.2,"Juhu, schneller!"]],"trick":[[6.213,0.627,"Hoppla!"],[7.24,1.122,"Ups, geschafft!"]],"item":[[8.762,0.872,"Test läuft!"],[10.034,1.318,"Achtung, Erfindung!"]],"hitOther":[[11.752,1.026,"Wie berechnet!"],[13.178,0.675,"Treffer!"]],"hit":[[14.253,0.718,"Oh, oh!"],[15.37,1.203,"Oh nein, kaputt!"]],"pass":[[16.974,0.87,"Und vorbei!"],[18.243,0.678,"Tschüss!"]],"super":[[19.322,1.258,"Raketen-Rucksack!"]],"win":[[20.98,1.275,"Genial, gewonnen!"],[22.655,1.207,"Das war Absicht!"]],"lose":[[24.262,1.145,"Fehler im Plan."]]}};
const voBytes = {}, voBufs = {}, voPick = {}; let voCur = null, voNext = null, voOther = -9;
function voFetch(id) { // Datei schon beim Laden der Seite holen
  if (!voBytes[id]) { voBytes[id] = fetch(new URL("vo-" + id + ".mp3", import.meta.url).href).then((r) => { if (!r.ok) throw new Error("vo"); return r.arrayBuffer(); }); voBytes[id].catch(() => { delete voBytes[id]; }); }
  return voBytes[id];
}
function voLoad(id) {
  if (voBufs[id] || !AC) return; voBufs[id] = "lädt";
  voFetch(id).then((b) => new Promise((ok, no) => AC.decodeAudioData(b.slice(0), ok, no))).then((buf) => { voBufs[id] = buf; voPump(); }).catch(() => { delete voBufs[id]; });
}
function voice(ch, key, force, from, after) {
  if (key === "hitOther" && me && ch === me.ch) dayEv("hit");
  if (!soundOn || !snd || !VO_IDX[ch.id][key]) return; const now = AC.currentTime, other = from && !from.isMe;
  if (voCur && now > voCur.end + 1) voCur = null;
  voLoad(ch.id);
  if (other) { if (voCur || voNext || now - voOther < 2.2 || typeof voBufs[ch.id] !== "object") return; voOther = now; } // Gegner fallen nie ins Wort
  else if (!force && ((voCur && !voCur.other) || voNext)) return;
  voNext = { ch, key, from: other ? from : null, after, t: now, ttl: state === "show" ? 6 : key === "win" || key === "pod" || key === "lose" ? 4 : key === "pass" && ch.id === "hana" ? 2.6 : 1.3 }; voPump();
}
function voPump() {
  const q = voNext; if (!q || voCur) return; const now = AC.currentTime, buf = voBufs[q.ch.id];
  if (now - q.t > q.ttl) { voNext = null; return; } if (typeof buf !== "object") return;
  voNext = null; const vs = VO_IDX[q.ch.id][q.key], lk = q.ch.id + q.key;
  let n = (Math.random() * vs.length) | 0; if (vs.length > 1 && n === voPick[lk]) n = (n + 1) % vs.length; voPick[lk] = n;
  // etwas Luft vor und nach dem Satz: manche Browser verschieben MP3-Töne um bis zu 50 ms
  const s = Math.max(0, vs[n][0] - 0.03), len = vs[n][1] + 0.15, src = AC.createBufferSource(), g = AC.createGain(); src.buffer = buf; let out = g; g.gain.value = VOV;
  if (q.from && me) { g.gain.value = VOV * VOO * clamp(1.2 - Math.abs(dS(q.from.s, me.s)) / 30, 0.25, 1); if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp((q.from.d - me.d) / 6, -0.8, 0.8); g.connect(p); out = p; } }
  src.connect(g); out.connect(snd.voBus); src.start(now, s, len);
  const c = voCur = { end: now + len, other: !!q.from, id: q.ch.id, key: q.key };
  src.onended = () => { if (voCur === c) voCur = null; if (q.after && !voNext) q.after(); voPump(); };
  if (c.other) return;
  if ((state === "run" || state === "fin") && q.key !== "super") bubble(vs[n][2], q.ch.hair); // Sprechblase zeigt genau das, was gesagt wird
  const mg = snd.master.gain, f = soundOn ? 0.5 : 0; mg.cancelScheduledValues(now); mg.setValueAtTime(mg.value, now); mg.linearRampToValueAtTime(DUCK * f, now + 0.06); mg.setValueAtTime(DUCK * f, now + len - 0.1); mg.linearRampToValueAtTime(f, now + len + 0.25);
}
setTimeout(() => voFetch(save.sel), 300); setTimeout(() => TEAM.forEach(voFetch), 2500);
function initSound() {
  if (AC || !(window.AudioContext || window.webkitAudioContext)) return;
  AC = new (window.AudioContext || window.webkitAudioContext)();
  // Limiter am Ausgang: keine Übersteuerung, wenn Stimme, Musik und Effekte zusammenkommen
  const lim = AC.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.15; lim.connect(AC.destination);
  const master = AC.createGain(); master.gain.value = soundOn ? 0.5 : 0; master.connect(lim);
  const voBus = AC.createGain(); voBus.gain.value = 1; voBus.connect(lim);
  const nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), chd = nb.getChannelData(0); for (let i = 0; i < chd.length; i++) chd[i] = Math.random() * 2 - 1;
  const ns = AC.createBufferSource(); ns.buffer = nb; ns.loop = true; const nf = AC.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 1800; nf.Q.value = 3; const ng = AC.createGain(); ng.gain.value = 0; ns.connect(nf); nf.connect(ng); ng.connect(master); ns.start();
  snd = { master, ng, nb, voBus };
  voLoad(save.sel); setTimeout(() => TEAM.forEach(voLoad), 400);
  CH.forEach((c, i) => setTimeout(() => { try { motBake(c.veh); } catch (e) {} }, 900 + i * 220)); // Motoren vorab berechnen, sonst stockt der Countdown
  const g = AC.createGain(); g.gain.value = musicOn ? MUSV : 0; g.connect(master);
  const mlp = AC.createBiquadFilter(); mlp.type = "lowpass"; mlp.frequency.value = 2600; mlp.Q.value = 0.5; mlp.connect(g);
  const dl = AC.createDelay(); dl.delayTime.value = 0.2; const fbk = AC.createGain(); fbk.gain.value = 0.28; dl.connect(fbk); fbk.connect(dl); dl.connect(g);
  mus = { g, dl, lp: mlp, next: AC.currentTime + 0.1, step: 0 };
}
const NT = (n) => 440 * Math.pow(2, (n - 69) / 12);
// Eigene fröhliche Melodie (Dur, hüpfender Offbeat) – keine fremden Stücke
const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const MEL = [72, 0, 76, 79, 81, 79, 76, 0, 74, 76, 72, 0, 69, 72, 74, 0, 72, 0, 76, 79, 84, 81, 79, 0, 77, 76, 74, 72, 74, 0, 79, 0,
  76, 0, 77, 79, 81, 0, 79, 77, 76, 0, 74, 72, 69, 0, 72, 74, 76, 79, 81, 84, 83, 81, 79, 0, 77, 76, 74, 76, 72, 0, 0, 0];
function tone(freq, t0, dur, type, vol, dest, slide) {
  const o = AC.createOscillator(), e = AC.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(vol, t0 + 0.01); e.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(e); e.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
}
function nz(t0, dur, f0, f1, q, vol, dest, type) {
  const n = AC.createBufferSource(), f = AC.createBiquadFilter(), e = AC.createGain(); n.buffer = snd.nb; f.type = type || "bandpass"; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.03, dur * 0.3)); e.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  n.connect(f); f.connect(e); e.connect(dest); n.start(t0, Math.random() * 0.5); n.stop(t0 + dur + 0.05);
}
function bell(freq, t0, dur, vol, dest) { tone(freq, t0, dur, "sine", vol, dest); tone(freq * 2.01, t0, dur * 0.5, "sine", vol * 0.35, dest); tone(freq * 3.02, t0, dur * 0.25, "triangle", vol * 0.12, dest); }
let sfxBus = null;
function sfx(kind) {
  if (!AC || !soundOn) return; const t0 = AC.currentTime;
  if (!sfxBus) { sfxBus = AC.createGain(); sfxBus.gain.value = 0.85; const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7000; sfxBus.connect(lp); lp.connect(snd.master); }
  const d = sfxBus, j = 1 + (Math.random() - 0.5) * 0.06; // leichte Tonhöhen-Streuung, damit nichts mechanisch klingt
  if (kind === "box") { nz(t0, 0.25, 2500, 6000, 2, 0.05, d); [0, 1, 2, 3].forEach((i) => bell(NT(79 + [0, 4, 7, 12][i]) * j, t0 + i * 0.045, 0.22, 0.06, d)); }
  else if (kind === "roll") tone(NT(84 + ((Math.random() * 5) | 0) * 2), t0, 0.05, "triangle", 0.035, d);
  else if (kind === "item") { bell(NT(84) * j, t0, 0.3, 0.09, d); bell(NT(91) * j, t0 + 0.07, 0.35, 0.07, d); }
  else if (kind === "throw") { nz(t0, 0.22, 900, 3500, 1.5, 0.16, d); tone(420 * j, t0, 0.18, "triangle", 0.06, d, 900); }
  else if (kind === "chip") { bell(NT(86) * j, t0, 0.16, 0.07, d); bell(NT(93) * j, t0 + 0.06, 0.22, 0.06, d); }
  else if (kind === "boost") { nz(t0, 0.6, 400, 3200, 1.2, 0.16, d); tone(160 * j, t0, 0.5, "sawtooth", 0.035, d, 640); tone(320 * j, t0, 0.45, "triangle", 0.05, d, 1100); }
  else if (kind === "hit") { tone(150, t0, 0.25, "sine", 0.28, d, 45); nz(t0, 0.3, 2500, 500, 0.8, 0.14, d); [0, 1, 2, 3].forEach((i) => tone(NT(79 - i * 3) * j, t0 + 0.08 + i * 0.08, 0.1, "triangle", 0.05, d)); }
  else if (kind === "wall") { tone(110 * j, t0, 0.16, "sine", 0.17, d, 55); nz(t0, 0.12, 1200, 300, 1, 0.1, d); }
  else if (kind === "bonk") { tone(300 * j, t0, 0.12, "sine", 0.09, d, 140); tone(180 * j, t0 + 0.06, 0.25, "sine", 0.07, d, 90); }
  else if (kind === "beep") { tone(NT(72), t0, 0.22, "triangle", 0.14, d); tone(NT(84), t0, 0.12, "sine", 0.05, d); }
  else if (kind === "go") { [0, 4, 7, 12].forEach((n) => tone(NT(79 + n), t0, 0.55, "triangle", 0.08, d)); tone(NT(91), t0, 0.5, "sine", 0.06, d); nz(t0, 0.5, 1500, 5000, 1, 0.05, d); }
  else if (kind === "super") { [0, 4, 7, 12, 16].forEach((n, i) => bell(NT(72 + n), t0 + i * 0.055, 0.3, 0.06, d)); nz(t0, 0.7, 600, 4000, 1, 0.08, d); }
  else if (kind === "trick") { nz(t0, 0.25, 1500, 6000, 2, 0.08, d); tone(NT(84) * j, t0, 0.15, "triangle", 0.06, d, NT(96)); }
  else if (kind === "lap") { bell(NT(84), t0, 0.3, 0.08, d); bell(NT(89), t0 + 0.12, 0.4, 0.08, d); }
  else if (kind === "final") { [0, 1, 2].forEach((i) => bell(NT(84 + i * 5), t0 + i * 0.12, 0.4, 0.08, d)); }
  else if (kind === "land") tone(120, t0, 0.12, "sine", 0.12, d, 70);
}
function sparkSfx(tier) { if (!AC || !soundOn) return; const t0 = AC.currentTime; [0, 1].forEach((i) => tone(NT([0, 88, 91, 96][tier] + i * 12), t0 + i * 0.04, 0.12, "triangle", 0.05, snd.master)); nz(t0, 0.15, 3000, 8000, 3, 0.04, snd.master); }
/* ruhige Lobby-Musik für Menü und Garage: eigene Akkordfolge, weiche Flächen, Zupf-Arpeggio, kaum Schlagzeug */
const LCH = [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [60, 64, 67, 71]];
const LMEL = [76, 0, 0, 79, 0, 77, 76, 0, 74, 0, 72, 0, 74, 0, 0, 0, 72, 0, 0, 74, 0, 76, 79, 0, 77, 0, 76, 0, 74, 0, 0, 0];
function pad(freq, t0, dur, vol, dest) {
  const o = AC.createOscillator(), e = AC.createGain(); o.type = "triangle"; o.frequency.value = freq; o.detune.value = (Math.random() - 0.5) * 8;
  e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(vol, t0 + 0.6); e.gain.setValueAtTime(vol, t0 + dur - 0.8); e.gain.linearRampToValueAtTime(0, t0 + dur);
  o.connect(e); e.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
}
function lobbyTick() {
  const spb = 60 / 96 / 2;
  while (mus.next < AC.currentTime + 0.25) {
    const st = mus.step, t0 = mus.next, ch = LCH[Math.floor(st / 16) % 4];
    if (st % 16 === 0) ch.forEach((n) => pad(NT(n), t0, spb * 16 + 0.3, 0.05, mus.lp));
    if (st % 4 === 0) tone(NT(ch[0] - 24), t0, spb * 3.6, "sine", 0.32, mus.g);
    if (st % 2 === 1) tone(NT(ch[(st >> 1) % 4] + 12), t0, spb * 1.4, "sine", 0.05, mus.dl);
    const m = LMEL[st % 32]; if (m) tone(NT(m), t0, spb * 2.6, "triangle", 0.08, mus.g);
    mus.step++; mus.next += spb;
  }
}
function musicTick() {
  if (!mus || !musicOn) return;
  const lobby = state !== "run" && state !== "count";
  if (lobby !== mus.lobby) { mus.lobby = lobby; mus.step = 0; mus.next = Math.max(mus.next, AC.currentTime + 0.15); }
  if (lobby) return lobbyTick();
  const spb = 60 / 152 / 2;
  while (mus.next < AC.currentTime + 0.2) {
    const st = mus.step, bar = Math.floor(st / 8) % 4, t0 = mus.next, ch = CHORDS[bar];
    if (st % 2 === 0) tone(NT(ch[0] - 24 + (st % 4 === 2 ? 7 : 0)), t0, spb * 1.6, "triangle", 0.55, mus.g);
    if (st % 2 === 1) ch.forEach((n) => tone(NT(n), t0, spb * 0.55, "square", 0.035, mus.lp));
    if (st % 4 === 0) { const o = AC.createOscillator(), e = AC.createGain(); o.frequency.setValueAtTime(160, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + 0.12); e.gain.setValueAtTime(0.7, t0); e.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15); o.connect(e); e.connect(mus.g); o.start(t0); o.stop(t0 + 0.2); }
    if (st % 4 === 2) { const n = AC.createBufferSource(), f = AC.createBiquadFilter(), e = AC.createGain(); n.buffer = snd.nb; f.type = "bandpass"; f.frequency.value = 6500; f.Q.value = 0.9; e.gain.setValueAtTime(0.16, t0); e.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07); n.connect(f); f.connect(e); e.connect(mus.g); n.start(t0, Math.random() * 0.5); n.stop(t0 + 0.14); }
    const m = MEL[st % 64]; if (m) { tone(NT(m), t0, spb * 1.3, "triangle", 0.13, mus.g); tone(NT(m), t0, spb * 1.1, "square", 0.03, mus.lp); tone(NT(m + 12), t0, spb * 1.0, "sine", 0.04, mus.dl); }
    mus.step++; mus.next += spb;
  }
}
function toggleMusic() { musicOn = !musicOn; try { localStorage.setItem("evc24-music", musicOn ? "1" : "0"); } catch (e) {} if (mus) { mus.g.gain.value = musicOn ? MUSV : 0; mus.next = AC.currentTime + 0.05; } const b = $("mus"); if (b) b.style.opacity = musicOn ? 1 : 0.45; }
function toggleSound() { soundOn = !soundOn; try { localStorage.setItem("evc24-sound", soundOn ? "1" : "0"); } catch (e) {} if (snd) { snd.master.gain.cancelScheduledValues(0); snd.master.gain.value = soundOn ? 0.5 : 0; } const b = $("snd"); if (b) b.textContent = soundOn ? "🔊" : "🔇"; }
/* ---------- Motoren: jedes Fahrzeug klingt anders ----------
   Kurze Schleifen aus einzelnen Zündungen, beim ersten Gebrauch berechnet (keine Dateien).
   c = Arbeitstakte pro Sekunde bei Tonhöhe 1, f = Zündzeitpunkte im Takt, a = Stärke je Zündung,
   res = Auspuff-Resonanzen [Hz, Abklingzeit, Stärke], n = Rauschen [Stärke, Abklingzeit],
   lo/hi = Tonhöhe bei Standgas/Vollgas, g = Gänge, lv = Lautstärke */
const MOTV = 0.095, MOTN = 3; // Gesamtlautstärke, hörbare Gegner gleichzeitig
const MOT = {
  kart: { c: 92, f: [0], a: [1], res: [[430, 0.006, 1], [1150, 0.003, 0.55]], n: [0.3, 0.003], lo: 0.5, hi: 1.75, g: 1, lv: 1 }, // Zweitakter
  bike: { c: 19, f: [0, 0.4375], a: [1, 0.85], res: [[125, 0.022, 0.9], [390, 0.009, 0.9], [820, 0.004, 0.3]], n: [0.35, 0.006], lo: 0.62, hi: 2.1, g: 5, lv: 1 }, // V2 mit ungleichem Takt
  buggy: { c: 25, f: [0, 0.12, 0.25, 0.385, 0.5, 0.615, 0.75, 0.88], a: [1, 0.55, 0.9, 0.65, 0.5, 1, 0.6, 0.8], res: [[95, 0.03, 1], [270, 0.012, 0.9], [560, 0.005, 0.35]], n: [0.22, 0.006], lo: 0.55, hi: 1.7, g: 4, lv: 1.1 }, // V8
  sushi: { c: 54, f: [0, 0.25, 0.5, 0.75], a: [1, 0.86, 0.95, 0.8], res: [[640, 0.004, 1], [1450, 0.0018, 0.4]], n: [0.12, 0.002], lo: 0.42, hi: 1.55, g: 6, lv: 0.85 }, // hochdrehender Vierzylinder
  rakete: { c: 43, f: [0], a: [1], res: [[165, 0.02, 0.6], [480, 0.007, 0.3]], n: [1.5, 0.014], lo: 0.65, hi: 1.5, g: 1, lv: 1.1 }, // Pulsstrahl-Triebwerk
  glider: { c: 40, f: [0], a: [0.25], res: [[300, 0.01, 0.6]], n: [0.35, 0.02], w: [[440, 0.5], [660, 0.22], [880, 0.12]], lo: 0.5, hi: 1.35, g: 1, lv: 0.8 }, // Turbine
  wanne: { c: 10.5, f: [0], a: [1], res: [[118, 0.03, 0.9], [330, 0.016, 1], [700, 0.005, 0.3]], n: [0.3, 0.012], blub: 9, lo: 0.75, hi: 2.3, g: 1, lv: 1 }, // Tuckerboot mit Blubbern
  kanne: { c: 2.7, f: [0, 0.25, 0.5, 0.75], a: [1, 0.6, 0.85, 0.65], res: [[210, 0.03, 0.25]], n: [1.2, 0.045], lo: 0.7, hi: 2.5, g: 1, lv: 0.95 }, // Dampfmaschine
  schuh: { c: 36, f: [0], a: [1], res: [[330, 0.009, 1], [860, 0.004, 0.6]], n: [0.45, 0.004], lo: 0.6, hi: 2.0, g: 3, lv: 0.95 } // Töffli
};
const motBuf = {};
function motBake(kind) {
  if (motBuf[kind]) return motBuf[kind];
  const K = MOT[kind], sr = AC.sampleRate, cyc = Math.max(4, Math.round(K.c * 1.5)), P = sr / K.c, L = Math.round(cyc * P), x = new Float32Array(L), TP = Math.PI * 2;
  for (let c = 0; c < cyc; c++) K.f.forEach((ph, i) => {
    const t0 = Math.round((c + ph + (Math.random() - 0.5) * 0.012) * P), am = K.a[i] * (1 + (Math.random() - 0.5) * 0.16);
    for (const [f, tau, g] of K.res) { const N = Math.min(L, Math.round(tau * 6 * sr)); for (let k = 0; k < N; k++) { const t = k / sr; x[(t0 + k + L) % L] += am * g * Math.min(1, t / 0.0004) * Math.exp(-t / tau) * Math.sin(TP * f * t); } }
    let y = 0; const [ng, nt] = K.n, N = Math.min(L, Math.round(nt * 6 * sr)); for (let k = 0; k < N; k++) { const t = k / sr; y += (Math.random() * 2 - 1 - y) * 0.35; x[(t0 + k + L) % L] += am * ng * Math.min(1, t / 0.002) * Math.exp(-t / nt) * y; }
  });
  if (K.w) for (const [f, g] of K.w) { const n = Math.round(f * L / sr); for (let k = 0; k < L; k++) x[k] += g * Math.sin(TP * n * k / L + 0.4 * Math.sin(TP * 7 * k / L)); } // ganze Schwingungen, damit die Schleife nicht knackt
  if (K.blub) for (let b = 0; b < K.blub * L / sr; b++) { const t0 = Math.floor(Math.random() * L), f0 = 260 + Math.random() * 260, N = Math.round(0.07 * sr); let ph = 0; for (let k = 0; k < N; k++) { const u = k / N; ph += TP * f0 * (1 + u * 0.9) / sr; x[(t0 + k) % L] += 0.4 * Math.sin(Math.PI * u) * Math.sin(ph); } }
  let m = 0; for (let k = 0; k < L; k++) m += x[k]; m /= L;
  // Lautheit angleichen: vor allem das zählt, was ein Handy-Lautsprecher wiedergibt (über 300 Hz)
  const al = Math.exp(-TP * 300 / sr); let lp = 0, eh = 0, ea = 0; for (let k = 0; k < L; k++) { x[k] -= m; lp = lp * al + x[k] * (1 - al); eh += (x[k] - lp) ** 2; ea += x[k] ** 2; }
  const nrm = 0.22 / Math.sqrt((eh + 0.2 * ea) / L); for (let k = 0; k < L; k++) x[k] = Math.tanh(x[k] * nrm);
  const b = AC.createBuffer(1, L, sr); b.getChannelData(0).set(x); return motBuf[kind] = b;
}
let motBus = null; const motV = []; // [0] eigener Motor, danach die nächsten Gegner
function motVoice(kind, dest) {
  const src = AC.createBufferSource(), lp = AC.createBiquadFilter(), g = AC.createGain(), pan = AC.createStereoPanner ? AC.createStereoPanner() : null;
  src.buffer = motBake(kind); src.loop = true; lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 0.6; g.gain.value = 0;
  src.connect(lp); lp.connect(g); if (pan) { g.connect(pan); pan.connect(dest); } else g.connect(dest);
  src.start(0, Math.random() * src.buffer.duration); return { kind, src, lp, g, pan };
}
function motEnd(v) { v.g.gain.setTargetAtTime(0, AC.currentTime, 0.05); v.src.stop(AC.currentTime + 0.35); }
function motRate(K, r) { // Drehzahl: ein Gang zieht hoch, dann wird geschaltet
  const x = clamp(Math.abs(r.v) / (BASEV * 1.05), 0, 1.35); if (K.g === 1) return K.lo + (K.hi - K.lo) * Math.pow(x, 0.8);
  let q = r.gear || 0; const top = (n) => (n + 1) / K.g; while (q < K.g - 1 && x > top(q)) { q++; r.shiftT = 0.12; } while (q > 0 && x < top(q - 1) - 0.06) q--; r.gear = q;
  const from = q ? 0.52 + 0.06 * q : 0; return K.lo + (K.hi - K.lo) * (from + (0.94 - from) * clamp((x - (q ? top(q - 1) - 0.06 : 0)) / (top(q) - (q ? top(q - 1) - 0.06 : 0)), 0, 1.4));
}
function motSet(v, r, own, dt, now) {
  const K = MOT[v.kind], acc = (r.v - (r.motPv === undefined ? r.v : r.motPv)) / Math.max(dt, 0.008); r.motPv = r.v;
  const full = r.boost > 0 || r.supT > 0; let load = full ? 1 : clamp(0.55 + acc * 0.08, 0.15, 1), rate = motRate(K, r);
  if (state === "count") { load = own && (keys.ArrowUp || keys.KeyW || touch.gas) ? 1 : 0.2; rate = K.lo * (load === 1 ? 1.7 : 1); }
  if (r.air) rate *= 1.1; if (full) rate *= 1.15; if (r.spin > 0) { rate = K.lo; load = 0.15; }
  r.motL = (r.motL === undefined ? load : r.motL + (load - r.motL) * Math.min(1, dt * 7)); r.shiftT = Math.max(0, (r.shiftT || 0) - dt);
  let vol = MOTV * K.lv * (0.3 + 0.7 * r.motL) * (r.shiftT > 0 ? 0.45 : 1) * (full ? 1.25 : 1);
  if (!own) { const ds = dS(r.s, me.s), d = Math.hypot(ds, r.d - me.d); vol *= 0.6 * Math.pow(clamp(1 - d / 32, 0, 1), 1.6); rate *= 1 + clamp((me.v - r.v) * Math.sign(ds) * 0.004, -0.08, 0.08); if (v.pan) v.pan.pan.setTargetAtTime(clamp((r.d - me.d) / 6, -0.8, 0.8), now, 0.08); }
  v.src.playbackRate.setTargetAtTime(rate, now, 0.045); v.lp.frequency.setTargetAtTime((own ? 900 : 700) + 2400 * r.motL * (own ? 1 : 0.7), now, 0.06); v.g.gain.setTargetAtTime(vol, now, 0.05);
}
function motTick(now) {
  if (!motBus) { motBus = AC.createGain(); motBus.connect(snd.master); }
  const dt = clamp(now - (motTick.t || now), 0, 0.1); motTick.t = now;
  const on = soundOn && (state === "run" || state === "count" || state === "fin") && me, want = [];
  if (on) { want.push(me); racers.filter((r) => r !== me).map((r) => [Math.abs(dS(r.s, me.s)), r]).filter((e) => e[0] < 32).sort((a, b) => a[0] - b[0]).slice(0, MOTN).forEach((e) => want.push(e[1])); }
  for (let i = motV.length - 1; i >= 0; i--) if (!want.includes(motV[i].r)) { motEnd(motV[i]); motV.splice(i, 1); }
  for (const r of want) { let v = motV.find((q) => q.r === r); if (!v) { v = motVoice(r.vehId, motBus); v.r = r; motV.push(v); } motSet(v, r, r === me, dt, now); }
}
function motRev(kind) { // Kostprobe im Menü: einmal kräftig Gas geben
  if (!AC || !soundOn) return; if (!motBus) { motBus = AC.createGain(); motBus.connect(snd.master); }
  if (motRev.v) motEnd(motRev.v); const K = MOT[kind], v = motRev.v = motVoice(kind, motBus), t = AC.currentTime, p = v.src.playbackRate;
  p.setValueAtTime(K.lo, t); p.linearRampToValueAtTime(K.lo + (K.hi - K.lo) * 0.85, t + 0.55); p.linearRampToValueAtTime(K.lo, t + 1.25);
  v.lp.frequency.setValueAtTime(1000, t); v.lp.frequency.linearRampToValueAtTime(3300, t + 0.5); v.lp.frequency.linearRampToValueAtTime(900, t + 1.25);
  v.g.gain.setValueAtTime(0, t); v.g.gain.linearRampToValueAtTime(MOTV * 1.5 * K.lv, t + 0.08); v.g.gain.setValueAtTime(MOTV * 1.5 * K.lv, t + 0.6); v.g.gain.linearRampToValueAtTime(0, t + 1.4);
  v.src.stop(t + 1.45); v.src.onended = () => { if (motRev.v === v) motRev.v = null; };
}
function soundTick() {
  if (!snd) return; const now = AC.currentTime;
  motTick(now);
  snd.ng.gain.setTargetAtTime(state === "run" && me.drift ? 0.05 : 0, now, 0.05);
  musicTick();
}
// Ton erst nach der ersten Berührung (Browser-Regel), dann spielt im Menü die Lobby-Musik
const wake = () => { try { initSound(); if (AC && AC.state !== "running" && !paused) AC.resume(); } catch (e) {} };
for (const t of ["pointerdown", "pointerup", "touchend", "click"]) addEventListener(t, wake, { passive: true, capture: true }); addEventListener("keydown", wake);
document.addEventListener("visibilitychange", () => { if (!AC || state === "run") return; try { if (document.hidden) AC.suspend(); else if (!paused) AC.resume(); } catch (e) {} });
const sb = $("snd"); if (sb) { sb.textContent = soundOn ? "🔊" : "🔇"; sb.addEventListener("click", () => { initSound(); toggleSound(); if (soundOn && !musicOn) toggleMusic(); }); }
const mb = $("mus"); if (mb) { mb.style.opacity = musicOn ? 1 : 0.45; mb.addEventListener("click", () => { if (!AC) { initSound(); if (AC && AC.state === "suspended") AC.resume(); if (!musicOn) toggleMusic(); return; } if (AC.state === "suspended") AC.resume(); toggleMusic(); }); }
const cb = $("cam"); if (cb) cb.addEventListener("click", () => { camMode = (camMode + 1) % 3; say(["Verfolger-Kamera", "Weite Kamera", "Fahrersicht"][camMode]); });

/* ---------- Spiellogik ---------- */
function say(m, col) { const el = $("h-msg"); if (!el) return; el.textContent = m; el.style.color = col || "#FFD23F"; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("on", "pop"); msgT = 1.6; }
function rollItem(r) {
  const p = r.place, t = rnd();
  if (p === 1) return t < 0.25 ? "turbo" : t < 0.55 ? "schild" : t < 0.85 ? "falle" : "blase";
  if (p <= 3) return t < 0.22 ? "turbo" : t < 0.38 ? "schild" : t < 0.54 ? "falle" : t < 0.7 ? "donner" : t < 0.85 ? "blase" : "magnet";
  return t < 0.25 ? "turbo" : t < 0.45 ? "tripel" : t < 0.52 ? "schild" : t < 0.65 ? "donner" : t < 0.78 ? "blase" : "magnet";
}
function hit(r, why) {
  if (r.fin || r.fly || r.inLoop) return;
  if (r.supT > 0) return;
  if (r.shield > 0) { r.shield = 0; if (r.isMe) say("Schild hat geblockt!", "#7fd4ff"); return; }
  r.spin = 1.1 * (r.vt.hit); r.v *= r.vt.hit < 1 ? 0.5 : 0.35; r.drift = 0; r.boost = 0; r.chips = Math.max(0, r.chips - 2);
  const p = r.obj.position; for (let i = 0; i < 14; i++) emit(p, V1.set((rnd() - 0.5) * 6, 2 + rnd() * 4, (rnd() - 0.5) * 6), PCOL.yellow, 0.8);
  if (r.isMe) { shake = 0.8; sfx("hit"); say(why || "Erwischt!", "#ff7a7a"); voice(r.ch, "hit", true); } else if (me && Math.abs(dS(r.s, me.s)) < 30) { if (Math.abs(dS(r.s, me.s)) < 14) sfx("bonk"); voice(r.ch, "hit", false, r); }
}
function useItem(r) {
  if (!r.item || r.roul > 0 || r.spin > 0) return; const it = r.item; r.item = null;
  if (it === "tripel") { r.tri = (r.tri || 3) - 1; if (r.tri > 0) r.item = "tripel"; else r.tri = 0; r.boost = Math.max(r.boost, 1.3); if (r.isMe) { sfx("boost"); say("Bonbon-Turbo! 🍬 " + (r.tri ? r.tri + " übrig" : "")); } }
  else if (it === "blase") { spawnShot(r, "bubble"); if (r.isMe) { sfx("throw"); voice(r.ch, "item"); say("Seifenblase 🫧", "#9fe7ff"); } }
  else if (it === "magnet") { r.mag = 4; if (r.isMe) { sfx("item"); say("Magnet! 🧲 Zieht dich nach vorn", "#ff7a7a"); } }
  if (it === "turbo") { r.boost = Math.max(r.boost, 1.6); if (r.isMe) { sfx("boost"); say("Turbo! 🚀"); } }
  else if (it === "schild") { r.shield = 9; if (r.isMe) { sfx("item"); say("Schild aktiv 🛡️", "#7fd4ff"); } }
  else if (it === "donner") { spawnShot(r, "ball"); if (r.isMe) { sfx("throw"); voice(r.ch, "item"); say("Donnerball ⚡"); } }
  else if (it === "falle") { dropTrap(r); if (r.isMe) { sfx("throw"); voice(r.ch, "item"); say("Glitzerfalle gelegt ✨", "#ff9ad5"); } }
}
function useSuper(r) {
  if (r.sup < 100 || r.supT > 0 || r.spin > 0 || r.fin) return;
  const S = SUP[r.ch.sup]; r.sup = 0; r.supT = S.dur; r.drift = 0;
  if (r.isMe) { sfx("super"); say(r.ch.sp + "!", r.ch.hair2); shake = 0.3; voice(r.ch, "super", true); }
  if (r.ch.sup === "wirbel") racers.forEach((o) => { if (o !== r && Math.abs(dS(o.s, r.s)) < 16 && Math.abs(o.d - r.d) < 8) hit(o, "Blütenwirbel von Mira!"); });
  if (r.ch.sup === "klinge") spawnShot(r, "blade");
  if (r.ch.sup === "frost") racers.forEach((o) => { if (o !== r && dS(r.s, o.s) > 0 && dS(r.s, o.s) < 50 && !o.fin) { o.freeze = 1.8; if (o.isMe) say("Eingefroren von Yuki!", "#bdf2ff"); } });
  if (r.ch.sup === "mond" && !r.air) { r.air = true; r.vh = 9; r.airT = 0; }
  if (r.ch.sup === "rakete" && !r.air) { r.air = true; r.vh = 7.5; r.airT = 0; }
}
function stepRacer(r, inp, dt) {
  if (r.fly) { // Flug über die Abkürzung
    const F = r.fly; F.t += dt; const u = Math.min(1, F.t / F.T); r.s = F.sa + (F.sb - F.sa) * u; r.boost -= dt; r.supT -= dt; r.shield -= dt; r.joy -= dt;
    if (r.isMe && rnd() < 0.5) emit(r.obj.position, V1.set((rnd() - 0.5) * 2, -1, (rnd() - 0.5) * 2), [PCOL.pink, PCOL.yellow, PCOL.blue][(rnd() * 3) | 0], 0.6);
    if (u >= 1) { r.fly = null; r.s = F.sb + 0.5; r.d = F.d1; r.psi = 0; r.h = 0; r.air = false; r.squash = 0.45; r.boost = Math.max(r.boost, 1.2); r.joy = 1.2; if (r.isMe) { sfx("boost"); shake = 0.4; say(["Gelandet! 🎯", "Abkürzung geschafft!", "Was für ein Flug!"][(rnd() * 3) | 0], "#ff8ad8"); voice(r.ch, "boost", true); } }
    return;
  }
  const f = frame(r.s);
  const offRoad = Math.abs(r.d) > KERB + 0.2 && !r.air;
  const S = SUP[r.ch.sup];
  let vmax = BASEV * r.ch.max * r.vt.max * (1 + 0.012 * r.chips) * (r.isMe ? 1 : r.skill * r.rb);
  const boosting = r.boost > 0 || r.supT > 0;
  if (offRoad && !boosting) vmax *= r.vt.off;
  if (r.supT > 0) vmax *= S.mul; else if (r.boost > 0) vmax *= 1.35;
  if (r.freeze > 0) vmax *= 0.5;
  if (r.mag > 0 && racers.some((o) => o !== r && dS(o.s, r.s) > 2 && dS(o.s, r.s) < 45)) vmax *= 1.22;
  if (mode === "gp" && state === "run" && !r.air && r.v > 14 && !r.fin) {
    let draft = false; for (const o of racers) { if (o === r) continue; const g = dS(o.s, r.s); if (g > 2.5 && g < 13 && Math.abs(o.d - r.d) < 1.4) { draft = true; break; } }
    r.slip = draft ? r.slip + dt : Math.max(0, r.slip - dt * 2);
    if (r.slip > 1.1 && r.boost <= 0) { r.slip = 0; r.boost = 0.55; if (r.isMe) { sfx("boost"); say("Windschatten!", "#9fe8ff"); } }
  } else r.slip = 0;
  if (state !== "run" && state !== "fin") inp = { steer: 0, thr: false, brk: false, drift: false };
  let a;
  if (r.spin > 0) a = -16 * Math.sign(r.v);
  else if (r.fin && !r.isMe) a = (BASEV * 0.6 - r.v) * 2;
  else if (boosting) a = 34 * (1 - r.v / vmax);
  else if (inp.brk) a = r.v > 0.5 ? -24 : -6;
  else if (inp.thr) a = 13 * r.ch.acc * r.vt.acc * (1 - r.v / vmax) + (r.v > vmax ? 0 : 1);
  else a = -4 - 0.004 * r.v * r.v;
  if (r.v > vmax && !boosting) a = Math.min(a, -9 * (r.v / vmax - 1) - 2);
  r.v += a * dt; if (inp.brk) r.v = Math.max(-5, r.v); else if (!inp.thr || r.spin > 0) r.v = Math.max(0, r.v);
  const steerIn = r.spin > 0 ? 0 : clamp(inp.steer, -1, 1);
  if (r.isMe && r.drift && !r.air) { const tq = r.driftT > 2.6 ? 3 : r.driftT > 1.6 ? 2 : r.driftT > 0.8 ? 1 : 0; if (tq !== (r.dTier || 0)) { r.dTier = tq; if (tq) sparkSfx(tq); } } else if (r.isMe) r.dTier = 0;
  if (inp.drift && !r.drift && r.v > 11 && Math.abs(steerIn) > 0.3 && !r.air && r.spin <= 0) { r.drift = Math.sign(steerIn); r.driftT = 0; r.hop = 0.22; }
  if (r.drift && (!inp.drift || r.v < 8 || r.spin > 0)) {
    const tier = r.driftT > 2.6 ? 3 : r.driftT > 1.6 ? 2 : r.driftT > 0.8 ? 1 : 0;
    if (tier && r.spin <= 0) { r.boost = Math.max(r.boost, [0, 0.55, 0.95, 1.35][tier]); if (r.isMe) { dayEv("drift"); sfx("boost"); if (tier >= 2) voice(r.ch, "boost"); say(["", "Mini-Turbo!", "Super-Turbo!", "Ultra-Turbo!"][tier], ["", "#58c8ff", "#ffa23d", "#ff6fe0"][tier]); } }
    r.drift = 0;
  }
  const av = Math.abs(r.v), yawMax = r.ch.hand * r.vt.hand * 2.15 * (av / (av + 3.5)) * (1 - 0.22 * Math.min(1, av / BASEV));
  let w;
  if (r.drift) { const k = 0.62 + 0.5 * steerIn * r.drift; w = r.drift * yawMax * 1.3 * k; r.driftT += dt * (0.55 + 0.65 * Math.max(0, steerIn * r.drift)); }
  else w = steerIn * yawMax * (r.v < 0 ? -1 : 1);
  if (r.air) w *= 0.35;
  const sDot = r.v * Math.cos(r.psi) / Math.max(0.3, 1 - f.k * r.d);
  r.psi += (w - f.k * sDot) * dt; r.psi = clamp(r.psi, -1.15, 1.15);
  r.d += r.v * Math.sin(r.psi) * dt; r.s += sDot * dt;
  r.steerVis += (steerIn - r.steerVis) * Math.min(1, dt * 10);
  // Looping: Einfahrt links, Ausfahrt rechts
  const lr = loopRel(r.s);
  if (lr > -16 && lr < 0 && !r.air) { const dmax = WALLIN + (-0.9 - WALLIN) * clamp((lr + 16) / 14, 0, 1); if (r.d > dmax) { r.d += (dmax - r.d) * Math.min(1, dt * 8); r.psi *= 0.9; } }
  if (lr >= 0 && lr < LOOP.Lf) { r.air = false; r.h = 0; r.drift = 0; r.d = clamp(r.d, -HW + 1.1, -1.1); r.v = Math.max(r.v, 17); r.psi *= 0.8; r.inLoop = true; }
  else if (r.inLoop) { r.inLoop = false; if (lr >= LOOP.Lf && lr < LOOP.Lf + 8) { r.d += LOOP.W; r.boost = Math.max(r.boost, 0.8); r.joy = 1; if (r.isMe) { dayEv("loop"); say(["Looping! 🌀", "Kopfüber! 😵‍💫", "Juhuu, Looping!"][(rnd() * 3) | 0], "#FFD23F"); voice(r.ch, "boost"); } } }
  if (Math.abs(r.d) > WALLIN) {
    const sg = Math.sign(r.d); r.d = sg * WALLIN;
    if (sg * Math.sin(r.psi) > 0) { const imp = r.v * Math.abs(Math.sin(r.psi)); r.psi *= -0.3; r.v *= 0.8; if (r.isMe && imp > 4) { shake = Math.min(0.6, imp / 15); sfx("wall"); } }
  }
  // Schanzen
  if (!r.air) {
    let on = null; for (const rp of RAMPS) { const rel = dS(r.s, rp.s); if (rel >= 0 && rel < rp.len + 0.6 && Math.abs(r.d) < HW - 0.3) on = { rp, rel }; }
    if (on && on.rel < on.rp.len) { r.h = on.rp.h * on.rel / on.rp.len; r.onRamp = on.rp; }
    else if (r.onRamp) { r.air = true; r.vh = 3.2 + Math.max(0, r.v) * 0.2; r.airT = 0; r.onRamp = null; r.trickOk = true; r.trickDone = false; if (r.isMe && !r.trickTip) { r.trickTip = 1; say("Drift-Taste in der Luft = Trick!", "#ffffff"); } }
    else r.h = 0;
    // Abkürzungs-Kanone
    const J = TR.jump;
    if (J && !r.fly) { const rel = dS(r.s, J.s), inBand = J.side * r.d > HW - 3.7;
      if (rel >= 0 && rel < 6 && inBand) {
        if (r.boost > 0 || r.supT > 0 || r.v > BASEV * 1.12) {
          const P0 = r.obj.position.clone(), P1 = worldAt(J.to, 0, 0), D = Math.hypot(P1.x - P0.x, P1.z - P0.z);
          r.fly = { t: 0, T: clamp(D / Math.max(30, r.v * 1.1), 2.2, 3.2), sa: r.s, sb: r.s - rel + (J.to - J.s), d1: 0, P0, P1, H: 7 + D * 0.1, th0: frame(r.s).th - r.psi, hd: Math.atan2(P1.x - P0.x, P1.z - P0.z), th1: frame(J.to).th };
          r.drift = 0; r.spin = 0; if (r.isMe) { sfx("super"); shake = 0.5; say("Kanone! 🚀 Abkürzung!", "#ff5fa8"); voice(r.ch, "super", true); }
        } else if (rel < 1.5 && !r.air) { r.air = true; r.vh = 5; r.airT = 0; r.trickOk = true; r.trickDone = false; if (r.isMe) say("Zu langsam – nur mit Turbo! 🚀", "#ffffff"); }
      } }
  }
  if (r.air) {
    const g = r.supT > 0 && (r.ch.sup === "mond" || r.ch.sup === "rakete") ? 9 : G;
    const dPress = inp.drift && !r.pDrift;
    if (r.trickOk && !r.trickDone && dPress && r.airT < 0.6 && r.spin <= 0) { r.trickDone = true; r.trick = 0.45; r.joy = 1; if (r.isMe) { sfx("trick"); voice(r.ch, "trick", true); } }
    r.vh -= g * dt; r.h += r.vh * dt; r.airT += dt;
    if (r.h <= 0) { if (r.obj && r.obj.position.distanceToSquared(camera.position) < 2500) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; emit(V2.copy(r.obj.position).add(V1.set(Math.cos(a) * 0.8, 0.15, Math.sin(a) * 0.8)), V1.set(Math.cos(a) * 3, 0.6 + rnd(), Math.sin(a) * 3), PCOL.white, 0.4); }
      r.h = 0; r.air = false; r.squash = 0.4; if (r.trickDone && r.spin <= 0) { r.boost = Math.max(r.boost, 1.15); if (r.isMe) { dayEv("trick"); say(["Trick! ✨", "Super-Trick!", "Wow, Salto!"][(rnd() * 3) | 0], "#ff8ad8"); sfx("boost"); } } else if (r.airT > 0.45 && r.spin <= 0) { r.boost = Math.max(r.boost, 0.75); if (r.isMe) { say("Lande-Boost!", "#58c8ff"); sfx("boost"); } } r.trickOk = r.trickDone = false; }
  }
  r.boost -= dt; r.supT -= dt; r.spin -= dt; r.shield -= dt; r.freeze -= dt; r.hop = Math.max(0, r.hop - dt); r.joy -= dt; r.trick = Math.max(0, r.trick - dt); r.pDrift = !!inp.drift;
  if (state === "run" && !r.fin && mode === "gp") r.sup = Math.min(100, r.sup + dt * (r.isMe ? 2.4 : 1.7));
  if (r.roul > 0) { if (r.isMe && ((r.roul * 12) | 0) !== (((r.roul - dt) * 12) | 0)) sfx("roll"); r.roul -= dt; if (r.roul <= 0) { r.item = r.itemNext; if (r.isMe) sfx("item"); } }
  // Turbo-Felder
  for (const p of PADS) { const rel = dS(r.s, p.s); if (rel >= 0 && rel < 4 && Math.abs(r.d - p.d) < 1.9 && !r.air && r.boost < 0.9) { r.boost = 1.0; if (r.isMe) { sfx("boost"); say("Turbo-Feld!"); } } }
  // Item-Boxen
  for (const b of BOXES) if (b.t <= 0 && Math.abs(dS(r.s, b.s)) < 1.4 && Math.abs(r.d - b.d) < 1.5 && r.h < 1.8) {
    b.t = 3; b.m.visible = false; r.sup = Math.min(100, r.sup + 14); r.squash = Math.max(r.squash || 0, 0.25);
    for (let i = 0; i < 10; i++) emit(b.m.position, V1.set((rnd() - 0.5) * 5, 1 + rnd() * 3, (rnd() - 0.5) * 5), [PCOL.pink, PCOL.yellow, PCOL.blue][i % 3], 0.6);
    if (!r.item && r.roul <= 0) { r.itemNext = rollItem(r); if (r.isMe) { r.roul = 1.0; r.item = null; sfx("box"); } else { r.item = r.itemNext; r.aiItemT = 1 + rnd() * 3; } }
  }
  for (const c of CHIPS) if (c.t <= 0 && Math.abs(dS(r.s, c.s)) < 1.2 && Math.abs(r.d - c.d) < 1.3 && r.h < 1.8) { c.t = 8; c.m.visible = false; if (r.chips < 10) r.chips++; r.chipTot = (r.chipTot || 0) + 1; r.sup = Math.min(100, r.sup + 5); if (r.isMe) sfx("chip"); }
  for (const t of traps) if (t.life > 0 && (t.owner !== r || t.safe <= 0) && Math.abs(dS(r.s, t.s)) < 1.3 && Math.abs(r.d - t.d) < 1.2 && r.h < 1) { t.life = 0; hit(r, "Glitzerfalle!"); t.owner.joy = 1.4; if (t.owner.isMe) voice(me.ch, "hitOther"); }
  r.bumpT = (r.bumpT || 0) - dt; if (r.bubT > 0) { r.bubT -= dt; if (rnd() < 0.6) emit(r.obj.position, V1.set((rnd() - 0.5) * 2, 1 + rnd() * 2, (rnd() - 0.5) * 2), PCOL.ice, 0.6); }
  for (const o of OBST) if (r.bumpT <= 0 && Math.abs(dS(r.s, o.s)) < 1.7 && Math.abs(r.d - o.d) < 1.9 && r.h < 1.4) {
    r.bumpT = 0.9; const side = r.d >= o.d ? 1 : -1; r.d += side * 1.2; r.psi += side * 0.25; r.squash = 0.5;
    if (r.supT > 0) { if (r.isMe) say("Gelee-Plopp! 💥", "#ff8ad8"); continue; }
    r.v *= 0.5; r.spin = Math.max(r.spin, 0.45); r.drift = 0; r.boost = 0;
    for (let i = 0; i < 10; i++) emit(o.m.position, V1.set((rnd() - 0.5) * 6, 2 + rnd() * 3, (rnd() - 0.5) * 6), PCOL.blue, 0.7);
    if (r.isMe) { shake = 0.5; sfx("wall"); say(["Boing! 🍮", "Gelee-Monster!", "Wabbel-Bumm!"][(rnd() * 3) | 0], "#58c8ff"); voice(r.ch, "hit"); }
  }
  // Magnet
  if (r.mag > 0) { r.mag -= dt; for (const c of CHIPS) if (c.t <= 0 && Math.abs(dS(r.s, c.s)) < 9 && Math.abs(r.d - c.d) < 6) { c.t = 8; c.m.visible = false; if (r.chips < 10) r.chips++; r.chipTot = (r.chipTot || 0) + 1; r.sup = Math.min(100, r.sup + 5); if (r.isMe) sfx("chip"); } }
  // Runden
  const lapNow = r.s < 0 ? 1 : Math.floor(r.s / L) + 1;
  if (lapNow > r.lap) {
    r.lap = lapNow;
    const lt = raceT - r.lapStart; r.lapStart = raceT; if (!r.bestLap || lt < r.bestLap) r.bestLap = lt;
    if (r.isMe) r.splits.push(raceT);
    if (r.lap > LAPS && !r.fin) { r.fin = raceT; if (r.isMe) playerFinished(); }
    else if (r.isMe) { sfx(r.lap === LAPS ? "final" : "lap"); lapMsg(r, lt); }
  }
}
function aiInput(r) {
  const look = Math.max(7, r.v * 0.75), fa = frame(r.s + look * 0.6);
  let target = clamp(r.lane + 2.2 * Math.sin(r.s / 41 + r.phase), -HW + 1.3, HW - 1.3);
  for (const t of traps) { const ahead = dS(t.s, r.s); if (ahead > 0 && ahead < 26 && Math.abs(t.d - target) < 1.8) target += t.d > target ? -2.6 : 2.6; }
  if (TR.loop != null) { const ah = dS(TR.loop, r.s); if (ah > 0 && ah < 34) target = -3.6; }
  if (TR.jump) { const ah = dS(TR.jump.s, r.s); if (ah > 0 && ah < 45 && (r.boost > 0.3 || r.supT > 0 || r.item === "turbo" || r.item === "tripel") && (r.phase * 13) % 1 < 0.6) { target = TR.jump.side * (HW - 1.9); if (ah < 9 && r.boost <= 0 && r.supT <= 0 && (r.item === "turbo" || r.item === "tripel")) useItem(r); } }
  for (const o of OBST) { const ahead = dS(o.s, r.s); if (ahead > 0 && ahead < 22 && Math.abs(o.d - target) < 2.6 && r.phase % 1 < 0.75) target += o.d > target ? -3.2 : 3.2; }
  for (const b of BOXES) { const ahead = dS(b.s, r.s); if (!r.item && b.t <= 0 && ahead > 6 && ahead < 30 && Math.abs(b.d - target) < 2.2) { target = b.d; break; } }
  const psiDes = Math.atan((target - r.d + fa.k * look * look / 2) / look);
  return { steer: clamp((psiDes - r.psi) * 2.8, -1, 1), thr: true, brk: false, drift: r.air && r.trickOk && r.airT > 0.12 && (r.phase * 7) % 1 < 0.65 };
}
function aiThink(r, dt) {
  if (r.isMe || r.fin) return;
  const gap = r.s - me.s; r.rb += ((gap > 35 ? 0.9 : gap < -45 ? 1.06 : 1) - r.rb) * Math.min(1, dt * 0.5);
  if (r.item) { r.aiItemT -= dt; if (r.aiItemT <= 0) {
    const ahead = racers.some((o) => o !== r && dS(o.s, r.s) > 3 && dS(o.s, r.s) < 70), behind = racers.some((o) => o !== r && dS(r.s, o.s) > 2 && dS(r.s, o.s) < 30);
    if ((r.item === "donner" || r.item === "blase") && !ahead && r.aiItemT > -5) return; if (r.item === "falle" && !behind && r.aiItemT > -6) return;
    useItem(r); } }
  if (r.sup >= 100) { r.aiSupT -= dt; if (r.aiSupT <= -2) { useSuper(r); r.aiSupT = rnd() * 3; } }
}
function worldTick(dt) {
  obT += dt; OBST.forEach((o) => { o.d = o.amp * Math.sin(obT * o.spd + o.ph); });
  BOXES.forEach((b) => { if (b.t > 0) { b.t -= dt; if (b.t <= 0) b.m.visible = true; } });
  CHIPS.forEach((c) => { if (c.t > 0) { c.t -= dt; if (c.t <= 0) c.m.visible = true; } });
  for (let i = shots.length - 1; i >= 0; i--) {
    const q = shots[i]; q.life -= dt; q.s += q.v * dt;
    if (q.target && !q.target.fin) { const gap = dS(q.target.s, q.s); if (gap > -2) q.d += clamp(q.target.d - q.d, -12 * dt, 12 * dt); }
    let done = q.life <= 0;
    for (const r of racers) if (!done && q.kind === "bubble" && r !== q.owner && Math.abs(dS(r.s, q.s)) < 1.8 && Math.abs(r.d - q.d) < 1.7) { done = true; if (r.fin || r.supT > 0) break; if (r.shield > 0) { r.shield = 0; if (r.isMe) say("Schild hat geblockt!", "#7fd4ff"); break; }
      r.v *= 0.4; r.drift = 0; r.boost = 0; if (!r.air) { r.air = true; r.vh = 6.5; r.airT = 0; } r.bubT = 1.3; q.owner.joy = 1.4; if (q.owner.isMe) { voice(me.ch, "hitOther"); say("Eingeblubbert! 🫧"); } if (r.isMe) { sfx("hit"); say("In der Seifenblase! 🫧", "#9fe7ff"); voice(r.ch, "hit", true); } }
    for (const r of racers) if (!done && q.kind !== "bubble" && r !== q.owner && Math.abs(dS(r.s, q.s)) < 1.6 && Math.abs(r.d - q.d) < 1.5) { hit(r, q.kind === "blade" ? "Wind-Klinge von Ren!" : "Donnerball!"); q.owner.joy = 1.4; if (q.owner.isMe) voice(me.ch, "hitOther"); if (q.owner.isMe) say(["Treffer! 🎯", "Volltreffer!", "Erwischt! 😆"][(rnd() * 3) | 0]); done = true; }
    if (done) { scene.remove(q.m); shots.splice(i, 1); }
  }
  for (let i = traps.length - 1; i >= 0; i--) { const t = traps[i]; t.life -= dt; t.safe -= dt; if (t.life <= 0) { scene.remove(t.m); traps.splice(i, 1); } }
  // Kart-Kontakte
  for (let i = 0; i < racers.length; i++) for (let j = i + 1; j < racers.length; j++) {
    const a = racers[i], b = racers[j], ds = dS(a.s, b.s), dd = a.d - b.d;
    if (a.fly || b.fly) continue;
    if (Math.abs(ds) < 1.8 && Math.abs(dd) < 1.25 && Math.abs(a.h - b.h) < 0.9) {
      if (a.supT > 0 && b.supT <= 0) hit(b, "Weggerempelt!"); else if (b.supT > 0 && a.supT <= 0) hit(a, "Weggerempelt!");
      const push = (1.25 - Math.abs(dd)) / 2 * (dd >= 0 ? 1 : -1); a.d += push; b.d -= push;
      if (ds > 0) { b.v = Math.min(b.v, a.v * 0.98); } else { a.v = Math.min(a.v, b.v * 0.98); }
      if ((a.isMe || b.isMe) && shake < 0.2) shake = 0.2;
    }
  }
  const order = racers.slice().sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.s - a.s);
  order.forEach((r, i) => { r.place = i + 1; });
}
function placeKart(r, dt, now) {
  const o = r.obj, ud = o.userData, f = frame(r.s), rt = rightOf(f.th), f2 = frame(r.s + 1), f1 = frame(r.s - 1);
  o.position.set(f.x + rt[0] * r.d, f.y + 0.03 + r.h + Math.sin(Math.min(1, r.hop / 0.22) * Math.PI) * 0.18, f.z + rt[1] * r.d);
  const pitch = r.air ? clamp(-r.vh * 0.03, -0.35, 0.35) : -Math.atan2(f2.y - f1.y, 2) + (r.onRamp ? -Math.atan2(r.onRamp.h, r.onRamp.len) : 0);
  if (r.spin > 0) r.spinA += dt * 13; else r.spinA *= Math.pow(0.001, dt);
  o.rotation.set(pitch, f.th - r.psi, 0, "YXZ");
  const lr = loopRel(r.s);
  if (r.fly) { const F = r.fly, u = Math.min(1, F.t / F.T); o.position.lerpVectors(F.P0, F.P1, u); o.position.y += 4 * F.H * u * (1 - u);
    const D = Math.hypot(F.P1.x - F.P0.x, F.P1.z - F.P0.z), sl = (4 * F.H * (1 - 2 * u) + (F.P1.y - F.P0.y)) / D;
    const lerpA = (x, y, k) => { let dd = y - x; while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI; return x + dd * k; };
    const yaw = u < 0.2 ? lerpA(F.th0, F.hd, u / 0.2) : u > 0.8 ? lerpA(F.hd, F.th1, (u - 0.8) / 0.2) : F.hd;
    o.rotation.set(-Math.atan(sl) * 0.8, yaw, Math.sin(u * Math.PI) * 0.25, "YXZ"); }
  else if (lr >= 0 && lr < LOOP.Lf && !r.air) { const a = lr / LOOP.Lf * Math.PI * 2; loopPoint(a, r.d, o.position); o.position.y += 0.03; o.rotation.set(loopPitch(a), frame(TR.loop + LOOP.Ra * a).th - r.psi * 0.3, 0, "YXZ"); }
  if (ud.anim) for (const fn of ud.anim) fn(now, Math.abs(r.v));
  ud.body.rotation.y = -r.drift * 0.38 + r.spinA + (r.trick > 0 ? (1 - r.trick / 0.45) * Math.PI * 2 : 0);
  r.squash = Math.max(0, (r.squash || 0) - dt); { const k = r.squash / 0.4, q = r.squash > 0 ? Math.sin((1 - k) * Math.PI * 2.5) * k : 0; ud.body.scale.set(1 + 0.14 * q, 1 - 0.24 * q, 1 + 0.14 * q); }
  if (ud.veh === "bike") { ud.body.rotation.z = clamp(-r.steerVis * Math.max(0, r.v) * 0.013 - r.drift * 0.28, -0.5, 0.5); ud.body.rotation.x = r.boost > 0 && !r.air ? -0.2 : 0; }
  else ud.body.rotation.z = clamp(-r.steerVis * Math.max(0, r.v) * 0.004 - r.drift * 0.05, -0.1, 0.1);
  ud.steer.forEach((p) => { p.rotation.y = -r.steerVis * 0.45 + r.drift * 0.25; });
  if (ud.eyes) { const lx = clamp(r.steerVis * 0.03 + r.drift * 0.02, -0.035, 0.035), sq = r.spin > 0 ? 0.25 : r.boost > 0 ? 1.15 : 1; ud.eyes.forEach((e) => { e.pupil.position.x = lx; e.eg.scale.y = sq; }); }
  ud.wheels.forEach((w) => { w.rotation.x += r.v * dt / 0.32; });
  const dh = ud.drv.userData; dh.head.rotation.y = -r.steerVis * 0.25; dh.head.rotation.z = r.steerVis * 0.08 + Math.sin(now * 0.004 + r.phase) * 0.03;
  // Mimik: blinzeln, jubeln, Aua, Kampfgeist
  const won = (state === "end" || state === "fin") && r.fin && r.place <= 3;
  r.blinkT -= dt; if (r.blinkT < -0.12) r.blinkT = 2 + rnd() * 3.5;
  const ex = r.spin > 0 || r.freeze > 0 ? "hurt" : won || r.joy > 0 || r.trick > 0 ? "happy" : r.supT > 0 || r.boost > 0.5 ? "fire" : r.blinkT < 0 ? "blink" : "n";
  if (ex !== dh.ex) { dh.ex = ex; dh.face.material.map = dh.faces[ex]; }
  const cheer = won || r.trick > 0 || (r.joy > 0.6 && r.spin <= 0);
  dh.arms.forEach((a) => { const sd = a.userData.sd;
    if (cheer) a.rotation.set(-2.7 + Math.sin(now * 0.016 + sd) * 0.35, 0, sd * (0.35 + Math.sin(now * 0.02) * 0.1));
    else if (r.spin > 0) a.rotation.set(-2.2 + Math.sin(now * 0.05 + sd * 2) * 0.8, 0, sd * 0.9);
    else a.rotation.set(-1.22, 0, -sd * (0.22 + r.steerVis * sd * 0.12)); });
  if (ud.ball) { ud.ball.visible = r.supT > 0; if (ud.ball.visible) ud.ball.rotation.x += Math.max(0, r.v) * dt / 1.3; }
  dh.tails.forEach((t, i) => { t.rotation.x = 0.35 + Math.sin(now * 0.012 + i) * 0.12 + Math.min(0.7, Math.max(0, r.v) * 0.02); });
  const bo = r.boost > 0 || r.supT > 0; ud.boosts.forEach((b) => { b.material.opacity = bo ? 0.95 : r.drift ? 0.25 : 0.0; b.scale.setScalar(bo ? 0.9 + rnd() * 0.5 : 0.5); b.material.color.set(r.supT > 0 ? r.ch.hair : 0x2be3f0); });
  ud.shield.visible = r.shield > 0; if (r.shield > 0) ud.shield.rotation.y += dt;
  ud.aura.material.opacity = r.supT > 0 ? 0.55 + Math.sin(now * 0.02) * 0.15 : 0;
  ud.blob.position.y = 0.06 - r.h; ud.blob.material.opacity = 0.45 / (1 + r.h);
  // Funken
  if (state === "run" && r.drift && r.v > 8) {
    const tier = r.driftT > 2.6 ? PCOL.pink : r.driftT > 1.6 ? PCOL.orange : r.driftT > 0.8 ? PCOL.blue : PCOL.white;
    if (rnd() < 0.8) for (const sd of [-1, 1]) { V2.set(sd * 0.64, 0.05, -0.7).applyEuler(new THREE.Euler(0, o.rotation.y + ud.body.rotation.y, 0)).add(o.position); emit(V2, V1.set((rnd() - 0.5) * 2, 1.5 + rnd() * 2, (rnd() - 0.5) * 2), tier, 0.35); }
  }
  if (KINO && TT === "neon" && kQ < 3 && state === "run" && !r.air && !r.fly && !r.inLoop && r.v > 12 && rnd() < 0.5 && o.position.distanceToSquared(camera.position) < 1600) { const sd = rnd() < 0.5 ? -1 : 1; V2.set(sd * 0.6, 0.08, -0.9).applyEuler(o.rotation).add(o.position); emit(V2, V1.set((rnd() - 0.5) * 1.5, 1 + rnd() * 1.4, (rnd() - 0.5) * 1.5), PCOL.mist, 0.4); }
  // Spuren, Gras- und Erdbrocken, Rumpeln auf den Randsteinen
  if (state === "run" && !r.air && !r.inLoop && !r.fly && r.v > 6 && o.position.distanceToSquared(camera.position) < 3600) {
    const off = Math.abs(r.d) > KERB + 0.2, yaw = o.rotation.y + ud.body.rotation.y, mark = r.drift || r.slip > 0.35 || off || r.boost > 0.9;
    for (const sd of [-1, 1]) {
      V2.set(sd * 0.6, 0, -0.68).applyEuler(new THREE.Euler(0, yaw, 0)).add(o.position); V2.y = o.position.y - r.h + 0.035;
      if (mark) skidAt(r, sd, V2, yaw, off ? (TT === "glacier" ? SKC.snow : TT === "candy" ? SKC.candy : SKC.dirt) : SKC.road); else skidBreak(r);
      if (off && rnd() < 0.5) { const gc = TT === "glacier" ? PCOL.snowC : TT === "candy" ? PCOL.candyC : TT === "neon" ? PCOL.greyC : rnd() < 0.5 ? PCOL.dirt : PCOL.grassC; emit(V2, V1.set((rnd() - 0.5) * 2.5, 1.2 + rnd() * 2.4, (rnd() - 0.5) * 2.5), gc, 0.45); }
    }
    if (r.isMe && Math.abs(r.d) > HW - 0.1 && Math.abs(r.d) < KERB + 0.1) shake = Math.max(shake, 0.05 + r.v * 0.0015);
  } else skidBreak(r);
  { const y0 = ud.body.userData.y0 ?? (ud.body.userData.y0 = ud.body.position.y), kerb = !r.air && Math.abs(r.d) > HW - 0.1 && Math.abs(r.d) < KERB + 0.1 && r.v > 6; ud.body.position.y = y0 + (kerb ? Math.sin(now * 0.09) * 0.025 : 0) + (Math.abs(r.v) < 1 && !r.air ? Math.abs(Math.sin(now * 0.016 + r.phase * 5)) * 0.022 : 0); }
  if (r.isMe && r.slip > 0.3 && rnd() < 0.6) emit(V2.copy(o.position).add(V1.set((rnd() - 0.5) * 2.6, 0.5 + rnd() * 0.9, (rnd() - 0.5) * 2.6)), V1.set(0, 0, 0), PCOL.white, 0.22);
  if (r.supT > 0 && rnd() < 0.6) { const c = r.ch.sup === "kugel" ? PCOL.white : r.ch.sup === "rakete" ? PCOL.orange : r.ch.sup === "wirbel" ? PCOL.petal : r.ch.sup === "frost" ? PCOL.ice : r.ch.sup === "klinge" ? PCOL.green : r.ch.sup === "feuer" ? PCOL.orange : r.ch.sup === "mond" ? PCOL.pink : PCOL.yellow; emit(V2.copy(o.position).add(V1.set((rnd() - 0.5) * 1.6, 0.4 + rnd(), (rnd() - 0.5) * 1.6)), V1.set((rnd() - 0.5) * 2, 1 + rnd() * 2, (rnd() - 0.5) * 2), c, 0.7); }
}

/* ---------- HUD ---------- */
if (coarse) { const e = document.querySelector("#h-sup small"); if (e) e.textContent = "Super-Move"; }
const H = { pos: $("h-pos"), lap: $("h-lap"), t: $("h-t"), item: $("h-item"), sup: $("h-sup"), supw: $("h-supw"), chips: $("h-chips"), rank: $("h-rank"), msg: $("h-msg"), cnt: $("h-count"), map: $("h-map"), kmh: $("h-kmh") };
const hudEl = $("hud");
/* Anime-Effekte im HUD: Speed-Linien, Comic-Texte, Sprechblase */
(function animeCss() {
  const st = document.createElement("style");
  st.textContent = ".h-msg{font-style:italic;letter-spacing:.02em;-webkit-text-stroke:.09em #2a1830;paint-order:stroke fill;text-shadow:.06em .08em 0 #2a1830}" +
    ".h-msg.pop{animation:kpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes kpop{0%{transform:scale(2.1) rotate(-8deg);opacity:0}100%{transform:scale(1) rotate(0)}}" +
    ".h-count{-webkit-text-stroke:.05em #2a1830;paint-order:stroke fill;font-style:italic;text-shadow:.04em .06em 0 #2a1830}.h-count.pop{animation:kcnt .5s cubic-bezier(.2,1.8,.4,1)}@keyframes kcnt{0%{transform:scale(2.6) rotate(-10deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(0)}}" +
    "#h-speed{position:absolute;inset:0;width:100%;height:100%}" +
    ".h-bub{position:absolute;left:66%;bottom:42%;transform:translateX(-50%) scale(.6);background:#fff;color:#2a1830;font-weight:900;font-size:1.25em;padding:.35em .8em;border-radius:1.2em;border:.18em solid #FF6FB5;opacity:0;transition:opacity .2s,transform .25s cubic-bezier(.2,1.6,.4,1);white-space:nowrap}" +
    ".h-bub:after{content:'';position:absolute;left:50%;bottom:-.55em;margin-left:-.4em;border:.4em solid transparent;border-top-color:inherit}" +
    ".h-bub.on{opacity:1;transform:translateX(-50%) scale(1)}" +
    "@media (pointer:coarse){#fs{display:inline-flex!important}}" +
    "@media all{.stage.kfull.racing{position:fixed;inset:0;z-index:2147483000;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center;margin:0}" +
    "html.kfull.krun,html.kfull.krun body{overscroll-behavior:none}html.kfull.krun body{min-height:calc(100vh + 80px)}.stage.kfull.racing .hud{top:env(safe-area-inset-top);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);left:env(safe-area-inset-left)}}" +
    ".stage:fullscreen .hud,.stage:fullscreen .hud{top:env(safe-area-inset-top);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);left:env(safe-area-inset-left)}" +
    ".fshelp{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483600;max-height:92vh;overflow:auto;width:min(92%,440px);background:#fff;color:#1c2733;border-radius:18px;padding:16px 18px;box-shadow:0 10px 40px rgba(0,0,0,.45);font-size:15px;line-height:1.4;text-align:left}" +
    ".fshelp b{font-size:17px}.fshelp ol{margin:8px 0 12px 18px;padding:0}.fshelp li{margin:4px 0}.fshelp button{display:block;margin:0 auto;padding:8px 26px;border:0;border-radius:12px;background:#007C91;color:#fff;font-weight:800;font-size:15px}" +
    "@media (orientation:portrait){.padin .pad{align-items:flex-end;padding-bottom:max(12px,env(safe-area-inset-bottom))}.padin .pad>div:last-child{flex-wrap:wrap;justify-content:flex-end;width:182px;gap:8px}.padin .pad>div:last-child button{width:54px;height:54px}.padin .pad>div:first-child button{width:66px;height:66px}.padin .pad>div:last-child button.gas{width:82px;height:62px}}" +
    ".padin{background:#0b1118}.padin .pad{position:absolute;left:0;right:0;bottom:0;margin:0;padding:0 max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left));z-index:3;pointer-events:none}" +
    ".padin .pad button{pointer-events:auto;opacity:.8;width:58px;height:54px;border-radius:16px}.padin .pad>div:first-child button{width:72px;height:64px}.padin:not(.racing) .pad{display:none}" +
    ".padin #h-pos{bottom:auto;top:26%;right:64px}.padin #h-kmh{display:none}.padin.racing .tools{top:24%;bottom:auto;left:auto;right:8px;transform:none;flex-direction:column}.padin.racing .tools button{width:32px;height:32px;font-size:15px}.pad button i{display:block;font-style:normal;line-height:1.1}.pad button small{display:block;font:800 10px/1.1 system-ui,sans-serif}.pad .it.bereit{background:#fff}.pad button.an{transform:scale(.94);filter:brightness(1.25)}.pad button.bereit{opacity:1!important;box-shadow:0 0 0 3px #fff,0 0 18px 4px rgba(255,210,63,.9);animation:kber .7s infinite alternate}@keyframes kber{to{box-shadow:0 0 0 3px #fff,0 0 6px 1px rgba(255,210,63,.5)}}" +
    ".pad>div:last-child .it{order:1}.pad>div:last-child .su{order:2}.pad>div:last-child [data-t=brake]{order:0}.pad>div:last-child .dr{order:3}.padin .pad{align-items:flex-end}.padin .pad>div:last-child .dr{width:86px;height:64px}.padin.racing .tools button{width:38px;height:38px}" +
    "@media (orientation:portrait){.stage.kfull.racing .kpz{left:auto;right:calc(env(safe-area-inset-right) + 12px);top:calc(env(safe-area-inset-top) + 84px)}.padin .pad>div:last-child{width:154px}.padin .pad>div:last-child .it{order:0}.padin .pad>div:last-child .su{order:1}.padin .pad>div:last-child [data-t=brake]{order:2;width:58px;height:66px}.padin .pad>div:last-child .it,.padin .pad>div:last-child .su{width:72px;height:60px}.padin .pad>div:last-child .dr{width:86px;height:66px}.padin .pad>div:last-child button.gas{order:4;width:152px;height:70px}}" +
    ".pad .gas{order:4}@media (orientation:landscape){.padin .pad>div:last-child button.gas{width:92px;height:76px}}";
  document.head.appendChild(st);
})();
const speedCv = document.createElement("canvas"); speedCv.id = "h-speed"; if (hudEl) hudEl.insertBefore(speedCv, hudEl.firstChild);
const speedCtx = speedCv.getContext("2d");
const bub = document.createElement("div"); bub.className = "h-bub"; if (hudEl) hudEl.appendChild(bub);
let bubT = 0, bubLast = -99, lastPlace = 99;
function bubble(t, col) { if (!t) return; bub.textContent = t; bub.style.borderColor = col || "#FF6FB5"; bub.classList.add("on"); bubT = 2.2; bubLast = raceT; }
function speedLines() {
  const w = speedCv.clientWidth, h = speedCv.clientHeight; if (!w) return;
  const sc = 0.5; if (speedCv.width !== Math.round(w * sc)) { speedCv.width = Math.round(w * sc); speedCv.height = Math.round(h * sc); }
  const W = speedCv.width, Hh = speedCv.height, g = speedCtx; g.clearRect(0, 0, W, Hh);
  if (state !== "run" && state !== "fin") return;
  const fast = me.boost > 0 || me.supT > 0, k = fast ? 1 : clamp((me.v - BASEV * 0.98) / (BASEV * 0.2), 0, 1);
  if (k <= 0.02) return;
  const cx = W / 2, cy = Hh * 0.46, R0 = Math.hypot(W, Hh) * 0.36, R1 = Math.hypot(W, Hh) * 0.75, n = fast ? 46 : 22;
  g.fillStyle = me.supT > 0 ? "rgba(255,240,250," + 0.5 * k + ")" : "rgba(255,255,255," + 0.42 * k + ")";
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r0 = R0 * (0.85 + rnd() * 0.5), wd = 0.004 + rnd() * 0.006; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a - wd) * R1, cy + Math.sin(a - wd) * R1); g.lineTo(cx + Math.cos(a + wd) * R1, cy + Math.sin(a + wd) * R1); g.fill(); }
}
const fmt = (s) => { const m = Math.floor(s / 60), r = (s % 60).toFixed(2); return m + ":" + (r < 10 ? "0" : "") + r; };
const mapCtx = H.map ? H.map.getContext("2d") : null;
let mapSc = 1; const mx = (x) => 10 + (x - minX) * mapSc + (140 - (maxX - minX) * mapSc) / 2, mz = (z) => 10 + (z - minZ) * mapSc + (140 - (maxZ - minZ) * mapSc) / 2;
function drawMap() {
  if (!mapCtx) return; const g = mapCtx; g.clearRect(0, 0, 160, 160);
  g.lineCap = g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.35)"; g.beginPath(); for (let i = 0; i <= NS; i += 6) { const k = i % NS; i ? g.lineTo(mx(TX[k]), mz(TZ[k])) : g.moveTo(mx(TX[k]), mz(TZ[k])); } g.closePath(); g.stroke();
  g.fillStyle = "#fff"; g.fillRect(mx(TX[0]) - 3, mz(TZ[0]) - 3, 6, 6);
  racers.forEach((r) => { if (r === me) return; const f = frame(r.s); g.fillStyle = r.ch.hair; g.beginPath(); g.arc(mx(f.x), mz(f.z), 3.4, 0, 7); g.fill(); });
  const f = frame(me.s); g.fillStyle = me.ch.hair; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(mx(f.x), mz(f.z), 5, 0, 7); g.fill(); g.stroke();
}
let rankKey = "";
function hudTick(now) {
  if (coarse && me) { const it = me.roul > 0 ? "🎲" : me.item ? ITEM[me.item].i : "?"; if (hudTick.it !== it) { hudTick.it = it; const e = document.querySelector('[data-t="item"] i'); if (e) e.textContent = it; }
    const wg = (state === "count" || state === "run") && !touch.gas && me.v < 4; if (hudTick.wg !== wg) { hudTick.wg = wg; const e = document.querySelector('[data-t="gas"]'); if (e) e.classList.toggle("bereit", wg); }
    const rd = (me.item && !(me.roul > 0) ? 1 : 0) + (me.sup >= 100 ? 2 : 0); if (hudTick.rd !== rd) { hudTick.rd = rd; const a = document.querySelector('[data-t="item"]'), s = document.querySelector('[data-t="super"]'); if (a) a.classList.toggle("bereit", !!(rd & 1)); if (s) s.classList.toggle("bereit", !!(rd & 2)); } }
  if (!H.pos) return;
  hudEl.classList.toggle("off", state === "menu" || state === "end");
  const rc = state === "run" || state === "count" || state === "fin"; if (rc !== stage.classList.contains("racing")) { stage.classList.toggle("racing", rc); document.documentElement.classList.toggle("krun", rc); if (stage.classList.contains("kfull")) { if (rc) setTimeout(() => scrollTo(0, 60), 50); resize(); }
    if (rc && coarse && innerHeight > innerWidth && !stage.classList.contains("kfull")) { const pe = padEl || stage; setTimeout(() => { try { pe.scrollIntoView({ block: "end", behavior: "smooth" }); } catch (e) {} }, 60); if (!window.__kqHint) { window.__kqHint = 1; setTimeout(() => say("Tipp: Handy quer halten = Vollbild 📱", "#9fe7ff"), 2600); } } } stage.classList.toggle("inmenu", state === "menu");
  H.pos.innerHTML = mode === "tt" ? "👻<small> Zeitfahren</small>" : me.place + "<small>. / " + racers.length + "</small>";
  H.lap.textContent = "Runde " + Math.min(LAPS, me.lap) + " / " + LAPS;
  H.t.textContent = fmt(raceT); if (H.kmh) H.kmh.textContent = Math.round(Math.max(0, me.v) * 3.6) + " km/h";
  H.item.textContent = me.roul > 0 ? ITEM[["turbo", "schild", "donner", "falle", "tripel", "blase", "magnet"][Math.floor(now / 70) % 7]].i : me.item ? ITEM[me.item].i + (me.item === "tripel" ? "×" + (me.tri || 3) : "") : "";
  H.item.classList.toggle("roll", me.roul > 0);
  H.supw.style.width = me.sup + "%"; H.sup.classList.toggle("full", me.sup >= 100);
  H.chips.textContent = "🔋 " + me.chips + "/10";
  const k = racers.map((r) => r.place + r.ch.id).join();
  if (k !== rankKey) { rankKey = k; H.rank.innerHTML = racers.slice().sort((a, b) => a.place - b.place).map((r) => '<li' + (r === me ? ' class="me"' : '') + '><i style="background:' + r.ch.hair + '"></i>' + r.place + ". " + r.ch.name + "</li>").join(""); }
  const ct = state === "count" ? (count > 3 ? "" : count > 0 ? String(Math.ceil(count)) : "LOS!") : "";
  if (ct !== H.cnt.textContent) { H.cnt.textContent = ct; H.cnt.style.color = { 3: "#ff5a6e", 2: "#ffa23d", 1: "#ffe14a", "LOS!": "#5dff8a" }[ct] || "#FFD23F"; H.cnt.classList.remove("pop"); void H.cnt.offsetWidth; if (ct) H.cnt.classList.add("pop"); }
  H.cnt.classList.toggle("on", state === "count" && !!ct);
  drawMap(); speedLines();
  if (bubT > 0) { bubT -= 1 / 60; if (bubT <= 0) bub.classList.remove("on"); }
  if (state === "run" && mode === "gp") { if (me.place < lastPlace && raceT > 4 && raceT - bubLast > (me.ch.id === "hana" ? 2.5 : 4)) { voice(me.ch, "pass", me.ch.id === "hana" && !voNext); } else if (me.place > lastPlace && raceT > 4 && lastPlace < 99) { const o = racers.find((q) => !q.isMe && q.place === me.place - 1); if (o && Math.abs(dS(o.s, me.s)) < 12 && rnd() < (o.ch.id === "hana" ? 1 : 0.6)) voice(o.ch, "pass", false, o); } lastPlace = me.place; } else lastPlace = 99;
}

/* ---------- Ablauf ---------- */
const panel = $("panel");
function showPanel(title, text, html, again) { if (state === "show") KS.panelHidden = false; else panel.hidden = false; panel.querySelector("h2").textContent = title; panel.querySelector("p").textContent = text; $("res").innerHTML = html || ""; $("start").textContent = again ? (mode === "tt" ? "Rennen fahren" : "Nochmals fahren") : "Rennen starten"; const tb = $("tt"); if (tb) tb.textContent = again && mode === "tt" ? "Nochmals Zeitfahren 👻" : "Zeitfahren 👻"; }
function start() {
  if (state === "show") closeKShow();
  initSound(); if (AC && AC.state === "suspended") AC.resume();
  setupRacers(); racers.forEach((r) => voLoad(r.ch.id)); clearSkids(); panel.hidden = true; state = "count"; count = 3.5; raceT = 0; autoMe = false; lastBeep = 4; seedCam = true;
  stage.scrollIntoView({ block: "center", behavior: "smooth" }); cv.focus();
  if (me.ch.id === "hana") voice(me.ch, "pass", true); // Hana verabschiedet sich beim Losfahren aus dem Menü
}
let lastBeep = 4;
function playerFinished() {
  state = "fin"; finT = 0; autoMe = true;
  const pl = me.place; say(mode === "tt" ? "Ziel! " + fmt(me.fin) : pl === 1 ? "Sieg! 🏆" : pl + ". Platz", pl <= 3 ? "#FFD23F" : "#ffffff"); sfx("super");
  if (mode === "tt" || pl <= 3) confetti();
  voice(me.ch, mode === "tt" || pl === 1 ? "win" : pl <= 3 ? "pod" : "lose", true);
}
function confetti() { const p = me.obj.position, C = [PCOL.pink, PCOL.yellow, PCOL.blue, PCOL.orange, PCOL.white]; for (let i = 0; i < 90; i++) emit(V2.copy(p).add(V1.set((rnd() - 0.5) * 3, 1.5 + rnd() * 2, (rnd() - 0.5) * 3)), V1.set((rnd() - 0.5) * 9, 4 + rnd() * 7, (rnd() - 0.5) * 9), C[i % 5], 1.6); }
function lapMsg(r, lt) {
  const head = r.lap === LAPS ? "Letzte Runde!" : "Runde " + r.lap + " / " + LAPS, gs = mode === "tt" && ghost.data && ghost.data.splits ? ghost.data.splits[r.splits.length - 1] : 0;
  if (gs) { const dl = raceT - gs; say(head + " · " + (dl < 0 ? "−" : "+") + Math.abs(dl).toFixed(2) + " s", dl < 0 ? "#6dff9a" : "#ff8a8a"); }
  else say(head + " · " + fmt(lt), "#ffffff");
}
/* ---------- Zeitfahren mit Geist (eigene Bestfahrt, nur im Browser gespeichert) ---------- */
const GKEY = () => "evc24-ghost-" + trackId;
function ghostLoad() { ghost.data = null; try { const o = JSON.parse(localStorage.getItem(GKEY()) || "null"); if (o && o.p && o.p.length > 20) ghost.data = o; } catch (e) {} }
function ghostSetup() {
  if (ghost.obj) { scene.remove(ghost.obj); ghost.obj = null; }
  ghost.rec = []; ghost.recT = 0;
  if (mode !== "tt") return;
  ghostLoad(); if (!ghost.data) return;
  const g = makeKart(chOf(ghost.data.ch), 0);
  g.traverse((m) => { if (m.userData.outline) { m.visible = false; return; } if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.3; m.material.depthWrite = false; m.castShadow = false; } });
  ghost.obj = g; scene.add(g); ghostPlace();
}
function ghostSample() { return [+me.s.toFixed(2), +me.d.toFixed(2), +me.psi.toFixed(3), +me.h.toFixed(2)]; }
function ghostRecord(dt) {
  if (!ghost.rec.length) ghost.rec.push(ghostSample());
  ghost.recT += dt; while (ghost.recT >= 0.05) { ghost.recT -= 0.05; ghost.rec.push(ghostSample()); }
}
function ghostPlace() {
  if (!ghost.obj || !ghost.data) return; const P = ghost.data.p;
  const x = (state === "run" || state === "fin" || state === "end") ? raceT * 20 : 0, i = Math.max(0, Math.min(P.length - 2, Math.floor(x))), k = Math.max(0, Math.min(1, x - i)), a = P[i], b = P[i + 1];
  const s = a[0] + (b[0] - a[0]) * k, d = a[1] + (b[1] - a[1]) * k, ps = a[2] + (b[2] - a[2]) * k, h = a[3] + (b[3] - a[3]) * k;
  worldAt(s, d, 0.03 + h, ghost.obj.position); ghost.obj.rotation.set(0, frame(s).th - ps, 0, "YXZ");
}
let podium = null, podiumOn = false;
function showPodium() {
  if (podium) { scene.remove(podium); }
  const f = frame(30); podium = new THREE.Group(); podium.position.copy(worldAt(30, 0, 0.03)); podium.rotation.y = f.th; podium.userData.th = f.th;
  const spec = [[0, 1.3, 0xffd23f, "1"], [-2.3, 0.85, 0xdfe7f1, "2"], [2.3, 0.5, 0xf0a060, "3"]];
  spec.forEach(([x, h, col, n]) => {
    const tx = canvasTex(128, 128, (g) => { g.fillStyle = "#" + col.toString(16).padStart(6, "0"); g.fillRect(0, 0, 128, 128); g.fillStyle = "#fff"; g.font = "900 96px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeStyle = "#2a1830"; g.strokeText(n, 64, 70); g.fillText(n, 64, 70); });
    const mats = [toon({ color: col }), toon({ color: col }), toon({ color: col }), toon({ color: col }), toon({ map: tx }), toon({ color: col })];
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, h, 2.2), mats); b.position.set(x, h / 2, 0); b.castShadow = b.receiveShadow = true; podium.add(b);
  });
  addOutline(podium); scene.add(podium); podiumOn = true;
}
function podiumTick(now) {
  if (!podiumOn || !podium) return;
  const top = racers.filter((r) => r.fin).sort((a, b) => a.fin - b.fin).slice(0, 3), spots = [[0, 1.3], [-2.3, 0.85], [2.3, 0.5]], th = podium.userData.th;
  racers.forEach((r) => { r.obj.visible = top.includes(r); });
  top.forEach((r, i) => { const [x, h] = spots[i]; r.obj.position.copy(podium.position).add(V1.set(x * Math.cos(th), h + Math.abs(Math.sin(now * 0.006 + i)) * 0.25, -x * Math.sin(th))); r.obj.rotation.set(0, th, 0); r.obj.userData.body.rotation.set(0, 0, 0); r.obj.userData.shield.visible = false; r.obj.userData.aura.material.opacity = 0; if (r.obj.userData.ball) r.obj.userData.ball.visible = false; });
  if (rnd() < 0.5) { const C = [PCOL.pink, PCOL.yellow, PCOL.blue, PCOL.orange, PCOL.green]; emit(V2.copy(podium.position).add(V1.set((rnd() - 0.5) * 8, 6 + rnd() * 2, (rnd() - 0.5) * 8)), V1.set((rnd() - 0.5) * 2, -1 - rnd(), (rnd() - 0.5) * 2), C[(rnd() * 5) | 0], 2.5); }
}
function endRace() {
  state = "end";
  if (mode === "tt") {
    save.tt = save.tt || {}; const old = save.tt[trackId]; let nb = false;
    if (!old || me.fin < old.t) { nb = true; save.tt[trackId] = { t: me.fin, ch: me.ch.id }; try { localStorage.setItem(GKEY(), JSON.stringify({ ch: me.ch.id, t: me.fin, splits: me.splits.slice(0, LAPS), p: ghost.rec })); } catch (e) {} }
    store(); trackPicker();
    const laps = me.splits.slice(0, LAPS).map((t, i) => t - (i ? me.splits[i - 1] : 0));
    const rows = laps.map((t, i) => '<li' + (t === me.bestLap ? ' class="me"' : '') + '><b>Runde ' + (i + 1) + '</b><span>' + fmt(t) + '</span></li>').join("");
    showPanel(nb ? "Neuer Rekord! 🏁" : "Zeitfahren beendet", "Zeit " + fmt(me.fin) + (old ? (nb ? " · " + (old.t - me.fin).toFixed(2) + " s schneller als dein alter Rekord" : " · Rekord " + fmt(old.t)) : " · dein erster Rekord – ab jetzt fährt dein Geist mit"), '<ol class="res">' + rows + '</ol>' + progAfter(), true);
    return;
  }
  const order = racers.slice().sort((a, b) => a.place - b.place), pl = me.place, id = me.ch.id;
  showPodium(); seedCam = true;
  const bk = bestKey(id); let nb = false; if (!save.best[bk] || me.fin < save.best[bk]) { save.best[bk] = me.fin; nb = true; }
  if (pl <= 3) { save.cups[id] = save.cups[id] || [0, 0, 0]; save.cups[id][pl - 1]++; }
  store(); picker(); trackPicker();
  const pa = progAfter();
  const cup = ["🥇 Gold-Pokal", "🥈 Silber-Pokal", "🥉 Bronze-Pokal"][pl - 1];
  const rows = order.map((r) => '<li' + (r === me ? ' class="me"' : '') + '><b>' + r.place + '.</b> ' + r.ch.name + '<span>' + (r.fin ? fmt(r.fin) : "noch unterwegs") + '</span></li>').join("");
  showPanel(pl === 1 ? "Sieg für " + me.ch.name + "! „" + QUOTE[id] + "“" : pl + ". Platz für " + me.ch.name, (cup ? cup + " · " : "") + "Zeit " + fmt(me.fin) + (nb ? " · neue Bestzeit" : "") + (me.bestLap ? " · schnellste Runde " + fmt(me.bestLap) : ""), (CUP ? '<p class="pg-small" style="color:#fff">' + CLS[CUP.cls].n + ' – Rennen ' + (CUP.i + 1) + '/4 · Gesamtwertung</p>' + cupTable() : '<ol class="res">' + rows + "</ol>") + pa, true);
  if (CUP) $("start").textContent = CUP.over ? "Rennen starten" : "Nächstes Rennen ▶";
}
$("start").addEventListener("click", () => { mode = "gp"; cupNext(); start(); });
(function modeButtons() {
  const sb = $("start"); if (!sb || $("tt")) return;
  const w = document.createElement("div"); w.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;justify-content:center";
  const tb = document.createElement("button"); tb.type = "button"; tb.id = "tt"; tb.className = "btn"; tb.textContent = "Zeitfahren 👻";
  tb.style.cssText = "background:transparent;color:#fff;border:1px solid rgba(255,255,255,.7);box-shadow:none";
  sb.parentNode.insertBefore(w, sb); w.appendChild(sb); w.appendChild(tb);
  tb.addEventListener("click", () => { mode = "tt"; CUP = null; start(); });
})();

/* ---------- Kamera ---------- */
let seedCam = true, camYaw = 0, orbR = 1, camFov = 64; const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmp = new THREE.Vector3();
function updateCamera(dt) {
  const o = me.obj, p = o.position;
  let want, look;
  if (state === "end" && podiumOn && podium) {
    const th = podium.userData.th, a = th + Math.sin(performance.now() * 0.00035) * 0.55, c = podium.position;
    want = V2.set(c.x + Math.sin(a) * 10.5, c.y + 3.4, c.z + Math.cos(a) * 10.5).clone(); look = c.clone().add(V1.set(0, 0.2, 0));
    camFov += (48 - camFov) * Math.min(1, dt * 3 + (seedCam ? 1 : 0)); showLight.intensity = 0;
  } else if (state === "menu" || state === "end") {
    orbit += dt * 0.25;
    want = tmp.set(p.x + Math.sin(orbit) * 4.4 * orbR, p.y + 1.5 * orbR, p.z + Math.cos(orbit) * 4.4 * orbR).clone(); look = p.clone().add(V1.set(0, 0.75, 0));
    camFov += (42 - camFov) * Math.min(1, dt * 3 + (seedCam ? 1 : 0));
    showLight.intensity = 14; showLight.position.copy(want).add(V1.set(0, 1, 0));
  } else {
    showLight.intensity = 0;
    const yaw = o.rotation.y + (me.spin > 0 || me.trick > 0 ? -me.drift * 0.38 : o.userData.body.rotation.y) * 0.35;
    let dy = yaw - camYaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; camYaw += dy * (seedCam ? 1 : 1 - Math.exp(-dt * 6));
    const fw = V1.set(Math.sin(camYaw), 0, Math.cos(camYaw)), sp = Math.max(0, me.v) / BASEV;
    if (camMode === 2) { want = p.clone().addScaledVector(fw, 0.1).add(V2.set(0, 1.55, 0)); look = p.clone().addScaledVector(fw, 20).add(V2.set(0, 1.0, 0)); camFov += (74 + 10 * sp - camFov) * Math.min(1, dt * 3); }
    else if (me.inLoop && !me.fly) { want = worldAt(TR.loop + LOOP.Lf * 0.4, 17, 5.5, V2).clone(); look = worldAt(TR.loop + LOOP.Lf * 0.5, 0, LOOP.R * 0.8, tmp).clone().lerp(p, 0.5); camFov += (66 - camFov) * Math.min(1, dt * 3); }
    else { const tall = camera.aspect < 1.2, back = (camMode === 1 ? 8.5 : 5.0) + (tall ? 1.6 : 0), up = (camMode === 1 ? 3.6 : 2.15) + (tall ? 1.1 : 0); want = p.clone().addScaledVector(fw, -back).add(V2.set(0, up, 0)); look = p.clone().addScaledVector(fw, 3.2).add(V2.set(0, 1.0, 0)); camFov += (62 + 12 * sp + (me.boost > 0 || me.supT > 0 ? 8 : 0) - camFov) * Math.min(1, dt * 3); }
  }
  const k = seedCam || camMode === 2 ? 1 : 1 - Math.exp(-dt * 9);
  camPos.lerp(want, k); camLook.lerp(look, seedCam ? 1 : 1 - Math.exp(-dt * 12)); seedCam = false;
  const gy = groundH(camPos.x, camPos.z).h + 0.5; if (camPos.y < gy) camPos.y = gy;
  camera.position.copy(camPos);
  if (shake > 0) camera.position.add(tmp.set((Math.random() - 0.5) * shake * 0.4, (Math.random() - 0.5) * shake * 0.25, 0));
  const asp = camera.aspect; camera.fov = asp < 1.2 ? Math.min(100, camFov * (1 + (1.2 - asp) * 0.75)) : camFov;
  camera.lookAt(camLook); camera.updateProjectionMatrix();
  sun.position.copy(p).addScaledVector(sunDir, 120); sun.target.position.copy(p);
}

/* ---------- Kino-Look: Spiegelkamera, Bloom, Sonnenstrahlen, Farbstimmung ---------- */
let kFx = null, kQ = 0; // kQ: 0 voll … 4 ohne Effekte (Automatik in perf())
if (KINO) try { kFx = (() => {
  const RTo = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  const main = new THREE.WebGLRenderTarget(4, 4, { ...RTo, depthBuffer: true, samples: 4 }), refl = new THREE.WebGLRenderTarget(4, 4, { ...RTo, depthBuffer: true }), ray = new THREE.WebGLRenderTarget(4, 4, RTo);
  const LV = 5, down = [], up = []; for (let i = 0; i < LV; i++) { down.push(new THREE.WebGLRenderTarget(4, 4, RTo)); if (i < LV - 1) up.push(new THREE.WebGLRenderTarget(4, 4, RTo)); }
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const VS = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: "varying vec2 v;\n" + f, depthTest: false, depthWrite: false, toneMapped: false });
  const U = (x) => ({ value: x });
  const bright = mk({ t: U(null), px: U(new THREE.Vector2()), thr: U(1) }, "uniform sampler2D t; uniform vec2 px; uniform float thr; vec3 g(vec2 o){ vec4 c = texture2D(t, v + o * px); vec3 q = min(c.rgb, vec3(12.0)); float l = max(q.r, max(q.g, q.b)), k = max(0.0, l - thr); q *= k * k / ((k + 0.35) * max(l, 0.001)); q *= mix(0.25, 1.0, clamp(c.a, 0.0, 1.0)); return q / (1.0 + max(q.r, max(q.g, q.b)) * 0.25); } void main(){ gl_FragColor = vec4((g(vec2(-1.0,-1.0)) + g(vec2(1.0,-1.0)) + g(vec2(-1.0,1.0)) + g(vec2(1.0,1.0))) * 0.25, 1.0); }");
  const dn = mk({ t: U(null), px: U(new THREE.Vector2()) }, "uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = texture2D(t, v).rgb * 4.0; c += texture2D(t, v + px).rgb + texture2D(t, v - px).rgb + texture2D(t, v + vec2(px.x, -px.y)).rgb + texture2D(t, v + vec2(-px.x, px.y)).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }");
  const upm = mk({ t: U(null), b: U(null), px: U(new THREE.Vector2()) }, "uniform sampler2D t, b; uniform vec2 px; void main(){ vec3 c = vec3(0.0); c += texture2D(t, v + px * vec2(-2.0,0.0)).rgb + texture2D(t, v + px * vec2(2.0,0.0)).rgb + texture2D(t, v + px * vec2(0.0,2.0)).rgb + texture2D(t, v + px * vec2(0.0,-2.0)).rgb; c += 2.0 * (texture2D(t, v + px).rgb + texture2D(t, v - px).rgb + texture2D(t, v + vec2(px.x,-px.y)).rgb + texture2D(t, v + vec2(-px.x,px.y)).rgb); gl_FragColor = vec4(texture2D(b, v).rgb + c / 12.0 * 0.85, 1.0); }");
  // Alpha 0 = freier Himmel: daraus entstehen Strahlen, die Bäume und Hügel abschatten
  const rays = mk({ t: U(null), s: U(new THREE.Vector2()), asp: U(1.7), col: U(new THREE.Color()) }, "uniform sampler2D t; uniform vec2 s; uniform float asp; uniform vec3 col; void main(){ vec2 d = (s - v) / 28.0 * 0.92, p = v; float a = 0.0, w = 1.0, j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); p += d * j; for (int i = 0; i < 28; i++) { vec2 q = (p - s) * vec2(asp, 1.0); a += (1.0 - clamp(texture2D(t, p).a, 0.0, 1.0)) * exp(-dot(q, q) * 7.0) * w; w *= 0.965; p += d; } gl_FragColor = vec4(col * a / 17.0, 1.0); }");
  const comp = mk({ t: U(null), b: U(null), r: U(null), bl: U(0.5), ra: U(0), ex: U(1), lo: U(new THREE.Vector3(1, 1, 1)), hi: U(new THREE.Vector3(1, 1, 1)), sat: U(1.1), vig: U(0.3), gr: U(0.02), tm: U(0) },
    "uniform sampler2D t, b, r; uniform float bl, ra, ex, sat, vig, gr, tm; uniform vec3 lo, hi;\n vec3 fil(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }\n" +
    "void main(){ vec3 c = texture2D(t, v).rgb + texture2D(b, v).rgb * bl; vec3 R = texture2D(r, v).rgb * ra; c = c + R; c *= ex * 0.78;\n" +
    " vec3 a = fil(c); float m = max(c.r, max(c.g, c.b)); vec3 h = c * (fil(vec3(m)).r / max(m, 1e-4)); c = mix(a, h, 0.7);\n" + // Farbton erhalten, sonst werden die Bonbonfarben blass
    " float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat); c *= mix(lo, hi, smoothstep(0.05, 0.75, l));\n" +
    " vec2 q = v - 0.5; c *= 1.0 - vig * smoothstep(0.12, 0.62, dot(q, q) * 1.6);\n c = pow(max(c, 0.0), vec3(1.0 / 2.2));\n" +
    " c += (fract(sin(dot(gl_FragCoord.xy + tm, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * gr; gl_FragColor = vec4(c, 1.0); }");
  const run = (m, tgt) => { quad.material = m; renderer.setRenderTarget(tgt); renderer.render(qs, qc); };
  const sz = new THREE.Vector2(); let W = 0, H = 0, RQ = -1;
  function fit() {
    renderer.getDrawingBufferSize(sz); if (sz.x === W && sz.y === H && RQ === kQ) return; W = sz.x; H = sz.y; RQ = kQ;
    main.setSize(W, H); const f = kQ > 0 || kTouch ? 0.4 : 0.6; refl.setSize(Math.max(8, W * f | 0), Math.max(8, H * f | 0)); ray.setSize(Math.max(8, W >> 2), Math.max(8, H >> 2));
    let w = W >> 1, h = H >> 1; for (let i = 0; i < LV; i++) { down[i].setSize(Math.max(2, w), Math.max(2, h)); if (up[i]) up[i].setSize(Math.max(2, w), Math.max(2, h)); w >>= 1; h >>= 1; }
  }
  /* Spiegelbild: Kamera an der Strassenebene unter dem Kart gespiegelt */
  const mc = new THREE.PerspectiveCamera(), n = new THREE.Vector3(), p0 = new THREE.Vector3(), a = new THREE.Vector3(), t = new THREE.Vector3(), pl = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4();
  function mirror(cam) {
    if (!me || !kTh || !kTh.wet) { kU.uReflOn.value = 0; return; }
    const s = me.s + 3; worldAt(s, 0, 0.03, p0); worldAt(s + 5, 0, 0.03, a); worldAt(s - 5, 0, 0.03, t); a.sub(t).normalize(); const r = rightOf(frame(s).th); t.set(r[0], 0, r[1]); n.crossVectors(t, a); if (n.y < 0) n.negate(); n.normalize();
    a.copy(cam.position).sub(p0); const dist = a.dot(n); if (dist < 0.15) { kU.uReflOn.value = 0; return; }
    mc.position.copy(cam.position).addScaledVector(n, -2 * dist);
    cam.updateMatrixWorld(); a.set(0, 0, -1).transformDirection(cam.matrixWorld).reflect(n); t.set(0, 1, 0).transformDirection(cam.matrixWorld).reflect(n); mc.up.copy(t); mc.lookAt(a.add(mc.position));
    mc.far = cam.far; mc.near = cam.near; mc.updateMatrixWorld(); mc.projectionMatrix.copy(cam.projectionMatrix);
    kU.uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, p0); kU.uPlane.value.set(n.x, n.y, n.z, n.dot(p0)); pl.applyMatrix4(mc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    const P = mc.projectionMatrix, e = P.elements; qv.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(qv)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; mc.projectionMatrixInverse.copy(P).invert();
    const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; kU.uReflOn.value = 0; kU.uRefl.value = null; const hid = racers.filter((r) => r.obj.visible && r !== me && r.obj.position.distanceToSquared(cam.position) > (kTouch ? 450 : 1300)); hid.forEach((r) => { r.obj.visible = false; });
    renderer.setRenderTarget(refl); renderer.render(scene, mc); hid.forEach((r) => { r.obj.visible = true; }); renderer.shadowMap.autoUpdate = au;
    kU.uRefl.value = refl.texture; kU.uReflOn.value = 1;
  }
  const sp = new THREE.Vector3();
  return { refl, draw(sc, cam) {
    fit(); const race = sc === scene, T = race && kTh || { bloom: 0.35, thr: 1.1, rays: 0, exp: 1.3, lo: [1, 0.99, 1.03], hi: [1.02, 1.01, 0.98], sat: 1.16 };
    if (race) { if (kQ < 2) mirror(cam); else kU.uReflOn.value = 0; }
    renderer.setRenderTarget(main); renderer.render(sc, cam);
    bright.uniforms.t.value = main.texture; bright.uniforms.px.value.set(1 / W, 1 / H); bright.uniforms.thr.value = T.thr; run(bright, down[0]);
    for (let i = 1; i < LV; i++) { dn.uniforms.t.value = down[i - 1].texture; dn.uniforms.px.value.set(1 / down[i - 1].width, 1 / down[i - 1].height); run(dn, down[i]); }
    let src = down[LV - 1]; for (let i = LV - 2; i >= 0; i--) { upm.uniforms.t.value = src.texture; upm.uniforms.b.value = down[i].texture; upm.uniforms.px.value.set(0.5 / src.width, 0.5 / src.height); run(upm, up[i]); src = up[i]; }
    let rk = 0; if (T.rays && kQ < 3) { sp.copy(cam.position).addScaledVector(sunDir, 1000).project(cam); a.set(0, 0, -1).transformDirection(cam.matrixWorld); const f = a.dot(sunDir), ed = Math.max(Math.abs(sp.x), Math.abs(sp.y)); rk = f > 0 ? T.rays * (1 - smooth(1.1, 2.2, ed)) : 0;
      if (rk > 0.01) { rays.uniforms.t.value = main.texture; rays.uniforms.s.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); rays.uniforms.asp.value = W / H; rays.uniforms.col.value.set(T.sunc || 0xffe8c8); run(rays, ray); } }
    const u = comp.uniforms; u.t.value = main.texture; u.b.value = src.texture; u.r.value = ray.texture; u.bl.value = T.bloom; u.ra.value = rk; u.ex.value = T.exp; u.lo.value.fromArray(T.lo); u.hi.value.fromArray(T.hi); u.sat.value = T.sat; u.vig.value = race ? 0.34 : 0.16; u.gr.value = 0.022; u.tm.value = (performance.now() % 977); run(comp, null);
  } };
})(); } catch (e) { console.warn("Kino-Effekte aus:", e); kFx = null; }
let kTh = null;
if (KINO) { renderer.toneMapping = THREE.ACESFilmicToneMapping; camera.layers.enable(2); camera.layers.enable(3); }
function draw(sc, cam) {
  if (!KINO) { renderer.render(sc, cam); return; }
  kU.uT.value = performance.now() / 1000 % 3600;
  if (sc === kShow && KS.obj && KS.obj.userData.kbeam) KS.obj.userData.kbeam.visible = false;
  if (sc === scene) { racers.forEach((r) => { const ol = r.obj.userData.kol; if (ol) { const v = r.obj.position.distanceToSquared(cam.position) < 700; if (r.obj.userData.kolv !== v) { r.obj.userData.kolv = v; ol.forEach((o) => { o.visible = v; }); } } });
    kRain.visible = TT === "neon" && kQ < 4; kSpot.visible = TT === "neon";
    if (me && TT === "neon") { const q = me.obj; kSpot.intensity = 60; kSpot.position.set(0, 0.7, 0.9).applyEuler(q.rotation).add(q.position); kSpot.target.position.set(0, -0.6, 14).applyEuler(q.rotation).add(q.position); } }
  if (kFx && kQ < 4) { try { kFx.draw(sc, cam); return; } catch (e) { console.warn("Kino-Effekte aus:", e); kFx = null; } }
  renderer.setRenderTarget(null); kU.uReflOn.value = 0; renderer.toneMappingExposure = kTh && sc === scene ? kTh.exp * 1.25 : 1.25; renderer.render(sc, cam);
}
/* Automatik: wird es ruckelig, fällt eine Stufe weg; bringt das nichts (Stromsparmodus deckelt auf 30 Bilder), geht sie wieder zurück */
let kpBase = 0, kpLock = false, kpWarm = 2;
function kSetQ(q) { kQ = q; pixelCap = kCap(q); renderer.setPixelRatio(pixelCap); const s = q > 2 || (kTouch && q > 0) ? 1024 : 2048; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } if (q > 2) petals.visible = false; else petalTheme(); resize(); }
function kCap(q) { const d = window.devicePixelRatio || 1; return Math.min(d, kTouch ? [1.5, 1.3, 1.15, 1, 1][q] : [2, 1.5, 1.25, 1, 1][q]); }
function kPerf(avg) {
  if (kpWarm > 0) { kpWarm--; return; } if (kpLock) return;
  if (kpBase) { const b = kpBase; kpBase = 0; if (avg > b.avg * 0.93) { if (b.n) { kpLock = true; kSetQ(b.q0); return; } kpBase = { avg: b.avg, q0: b.q0, n: 1 }; if (kQ < 4) kSetQ(Math.min(4, kQ + 2)); kpWarm = 1; return; } }
  if (avg > 1 / 42 && kQ < 4) { kpBase = { avg, q0: kQ, n: 0 }; kSetQ(kQ + 1); kpWarm = 1; }
}
/* ---------- Grösse, Vollbild, Leistung ---------- */
const padEl = document.querySelector(".pad"), padHome = padEl && padEl.parentNode, padNext = padEl && padEl.nextSibling;
function padPlace() { // iPhone quer: Tasten liegen direkt auf dem Spielbild
  if (!padEl || !coarse) return; const land = innerWidth > innerHeight || (stage.classList.contains("kfull") && stage.classList.contains("racing"));
  if (land && padEl.parentNode !== stage) { stage.appendChild(padEl); stage.classList.add("padin"); }
  else if (!land && padEl.parentNode === stage) { padHome.insertBefore(padEl, padNext); stage.classList.remove("padin"); }
}
function resize() {
  padPlace();
  const w = stage.clientWidth || 960, h = Math.round(w * 9 / 16);
  const fs = document.fullscreenElement === stage || document.webkitFullscreenElement === stage || (stage.classList.contains("kfull") && stage.classList.contains("racing")) || stage.classList.contains("ksfull"), land = coarse && innerWidth > innerHeight;
  const zs = window.visualViewport && visualViewport.scale > 1.01; let W2 = fs ? (zs ? stage.offsetWidth : innerWidth) : land ? Math.min(w, Math.round(innerHeight * 16 / 9)) : w, H2 = fs ? (zs ? stage.offsetHeight : innerHeight) : land ? Math.round(W2 * 9 / 16) : h;
  if (fs && W2 / H2 > 2.4) W2 = Math.round(H2 * 2.4); 
  cv.style.margin = land && !fs ? "0 auto" : "";
  renderer.setSize(W2, H2, false); cv.style.width = W2 + "px"; cv.style.height = H2 + "px"; cv.style.aspectRatio = fs ? "auto" : ""; camera.aspect = fs ? W2 / H2 : 16 / 9; camera.updateProjectionMatrix();
}
function setKFull(on) { stage.classList.toggle("kfull", on); document.documentElement.classList.toggle("kfull", on); resize(); setTimeout(resize, 350); }
let kfPref = null; try { kfPref = localStorage.getItem("evc24-kfull"); } catch (e) {}
if (navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || (coarse && kfPref !== "0")) setKFull(true);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); addEventListener("resize", resize); resize();
const fsb = $("fs");
if (fsb) {
  const native = !!(stage.requestFullscreen || stage.webkitRequestFullscreen) && !/iPhone|iPod/.test(navigator.userAgent);
  const iPhone = /iPhone|iPod/.test(navigator.userAgent), standalone = navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  function fsHelp() {
    let h = document.querySelector(".fshelp"); if (h) { h.remove(); return; }
    h = document.createElement("div"); h.className = "fshelp";
    h.innerHTML = "<b>Vollbild auf dem iPhone 📱</b><ol><li><b>Im Rennen</b> füllt das Spiel automatisch den ganzen Bildschirm – hochkant oder quer.</li><li><b>Ganz ohne Leisten:</b> In Safari unten auf <b>Teilen</b> (Viereck mit Pfeil ⬆️) tippen, dann <b>„Zum Home-Bildschirm“</b> und <b>Hinzufügen</b>.</li><li>Turbo-Kart ab jetzt über das neue Symbol auf dem Home-Bildschirm starten – wie eine App.</li></ol><button type=\"button\">Alles klar</button>";
    h.querySelector("button").addEventListener("click", () => h.remove()); document.body.appendChild(h);
  }
  fsb.addEventListener("click", () => {
    if (iPhone && !standalone) { setKFull(true); try { localStorage.setItem("evc24-kfull", "1"); } catch (e) {} fsHelp(); return; }
    if (stage.classList.contains("kfull")) { setKFull(false); try { localStorage.setItem("evc24-kfull", "0"); } catch (e) {} }
    else if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (native) { try { const p = (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage); if (p && p.catch) p.catch(() => setKFull(true)); } catch (e) { setKFull(true); } }
    else { setKFull(true); try { localStorage.setItem("evc24-kfull", "1"); } catch (e) {} }
    cv.focus(); });
  document.addEventListener("fullscreenchange", resize);
}
let perfT = 0, perfN = 0, perfSum = 0, lowered = false;
function perf(dt) {
  perfSum += dt; perfN++; perfT += dt;
  if (KINO) { if (perfT > 3) { kPerf(perfSum / perfN); perfT = 0; perfN = 0; perfSum = 0; } return; }
  if (perfT > 3 && !lowered) { if (perfSum / perfN > 1 / 34) { lowered = true; pixelCap = 1; renderer.setPixelRatio(1); sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } scene.fog.far = 1000; petals.visible = false; olMats.forEach((m) => { m.uniforms.th.value = 0.0032; }); resize(); } perfT = 0; perfN = 0; perfSum = 0; }
}

/* ---------- Figurenwahl ---------- */
function hairCap(c, x, y, r, ch) {
  c.fillStyle = ch.hair; c.beginPath(); c.arc(x, y - r * 0.12, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x - r * 1.0, y - r * 0.2); for (let i = 0; i <= 6; i++) { const bx = x - r + i * r / 3; c.lineTo(bx, y - r * (i % 2 ? 0.2 : 0.48)); } c.lineTo(x + r, y - r * 0.6); c.lineTo(x - r, y - r * 0.6); c.closePath(); c.fill();
}
function headFront(c, x, y, r, ch) {
  c.save();
  if (ch.style === "long") { c.fillStyle = ch.hair; ell(c, x, y + r * 0.35, r * 1.12, r * 1.35); }
  if (ch.style === "twin") { c.fillStyle = ch.hair; [-1, 1].forEach((s) => ell(c, x + s * r * 1.25, y + r * 0.35, r * 0.38, r * 0.85, s * 0.25)); }
  if (ch.style === "bob") { c.fillStyle = ch.hair; ell(c, x, y + r * 0.05, r * 1.15, r * 1.05); }
  if (ch.style === "panda") { c.fillStyle = ch.hair2; ell(c, x - r * 0.8, y - r * 0.85, r * 0.32, r * 0.3); ell(c, x + r * 0.8, y - r * 0.85, r * 0.32, r * 0.3); c.fillStyle = ch.hair; ell(c, x, y + r * 0.05, r * 1.2, r * 1.12); }
  c.fillStyle = ch.skin; ell(c, x, y + r * 0.08, r * 0.86, r * 0.95);
  [-1, 1].forEach((s) => {
    const ex = x + s * r * 0.36, ey = y + r * 0.12;
    c.fillStyle = "#fff"; ell(c, ex, ey, r * 0.2, r * 0.27); c.fillStyle = ch.eye; ell(c, ex, ey + r * 0.03, r * 0.15, r * 0.22);
    c.fillStyle = "#111"; ell(c, ex, ey + r * 0.05, r * 0.07, r * 0.11); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex - r * 0.06, ey - r * 0.08, r * 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#2a1a12"; c.lineWidth = Math.max(1, r * 0.06); c.beginPath(); c.moveTo(ex - r * 0.2, ey - r * 0.3); c.lineTo(ex + r * 0.18, ey - r * 0.3 - s * r * 0.04); c.stroke();
  });
  c.fillStyle = "rgba(255,110,110,.35)"; ell(c, x - r * 0.55, y + r * 0.45, r * 0.14, r * 0.08); ell(c, x + r * 0.55, y + r * 0.45, r * 0.14, r * 0.08);
  c.strokeStyle = "#7a2e2e"; c.lineWidth = Math.max(1, r * 0.06); c.beginPath(); c.arc(x, y + r * 0.52, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  if (ch.style === "spiky") { c.fillStyle = ch.hair; c.beginPath(); c.moveTo(x - r * 1.05, y - r * 0.15); [[-1.25, -0.9], [-0.75, -0.55], [-0.6, -1.55], [-0.2, -0.75], [0.1, -1.75], [0.35, -0.8], [0.75, -1.45], [0.85, -0.55], [1.3, -0.85], [1.05, -0.15]].forEach((p) => c.lineTo(x + p[0] * r, y + p[1] * r)); c.closePath(); c.fill(); }
  hairCap(c, x, y, r, ch);
  c.fillStyle = ch.hair2; ell(c, x - r * 0.35, y - r * 0.75, r * 0.28, r * 0.08, -0.4);
  if (ch.style === "band") { c.fillStyle = "#1C2733"; c.fillRect(x - r * 1.02, y - r * 0.5, r * 2.04, r * 0.18); c.fillStyle = "#C9D1D9"; c.fillRect(x - r * 0.2, y - r * 0.5, r * 0.4, r * 0.18); }
  if (ch.style === "goggles") { c.fillStyle = "#5a3b1e"; c.fillRect(x - r * 1.02, y - r * 0.72, r * 2.04, r * 0.14); [-1, 1].forEach((s) => { c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(x + s * r * 0.38, y - r * 0.66, r * 0.26, 0, Math.PI * 2); c.fill(); c.fillStyle = "#8ED8F8"; c.beginPath(); c.arc(x + s * r * 0.38, y - r * 0.66, r * 0.18, 0, Math.PI * 2); c.fill(); }); }
  if (ch.ears === "hase") [-1, 1].forEach((s) => { c.save(); c.translate(x + s * r * 0.42, y - r * 0.8); c.rotate(s * (s > 0 ? 0.6 : 0.2)); c.fillStyle = ch.hair; ell(c, 0, -r * 0.42, r * 0.22, r * 0.58); c.fillStyle = "#fff"; ell(c, 0, -r * 0.42, r * 0.11, r * 0.4); c.restore(); });
  if (ch.ears === "fuchs") [-1, 1].forEach((s) => { const T = (p, col) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(x + s * r * q[0], y - r * q[1]) : c.moveTo(x + s * r * q[0], y - r * q[1])); c.fill(); }; T([[0.25, 0.92], [0.85, 1.65], [1.02, 0.6]], ch.hair); T([[0.65, 1.4], [0.85, 1.65], [0.91, 1.3]], "#3FA9F5"); T([[0.5, 0.92], [0.79, 1.28], [0.87, 0.75]], "#ffd9e6"); });
  if (ch.style === "bob") { c.fillStyle = ch.hair2; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(x + s * r * 0.45, y - r * 0.95); c.lineTo(x + s * r * 0.85, y - r * 1.45); c.lineTo(x + s * r * 0.95, y - r * 0.8); c.fill(); }); }
  if (ch.style === "twin") { c.fillStyle = "#FFD23F"; [-1, 1].forEach((s) => { c.beginPath(); c.arc(x + s * r * 0.98, y - r * 0.25, r * 0.13, 0, Math.PI * 2); c.fill(); }); }
  if (ch.style === "panda") { c.fillStyle = "#3a3340"; c.beginPath(); c.moveTo(x - r * 0.85, y - r * 0.2); for (let i = 0; i <= 6; i++) c.lineTo(x - r * 0.85 + i * r * 0.283, y - r * (i % 2 ? 0.28 : 0.45)); c.lineTo(x + r * 0.85, y - r * 0.62); c.lineTo(x - r * 0.85, y - r * 0.62); c.fill(); }
  if (ch.style === "ahoge") { c.strokeStyle = ch.hair; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x, y - r * 0.95); c.quadraticCurveTo(x + r * 0.5, y - r * 1.6, x + r * 0.15, y - r * 1.45); c.stroke();
    c.strokeStyle = "#1d2a44"; c.lineWidth = Math.max(1.5, r * 0.07); [-1, 1].forEach((s) => { c.beginPath(); c.arc(x + s * r * 0.36, y + r * 0.14, r * 0.3, 0, Math.PI * 2); c.stroke(); }); c.beginPath(); c.moveTo(x - r * 0.06, y + r * 0.1); c.lineTo(x + r * 0.06, y + r * 0.1); c.stroke(); }
  c.restore();
}
const pk = $("chars"), tk = $("tracks");
const bestKey = (cid) => trackId === "sakura" ? cid : trackId + ":" + cid;
function trackPicker() {
  if (!tk) return;
  tk.innerHTML = Object.keys(TRACKS).map((id) => { const t = TRACKS[id], b = Math.min(...Object.keys(save.best).filter((k) => id === "sakura" ? !k.includes(":") : k.startsWith(id + ":")).map((k) => save.best[k]));
    return '<button type="button" class="tc tc-' + id + (id === trackId ? ' on' : '') + (trOpen(id) ? '' : ' lk') + '" data-tr="' + id + '"><canvas width="200" height="120" data-map="' + id + '" aria-hidden="true"></canvas><b>' + t.name + '</b>' + (trOpen(id) ? '' : '<span class="lkb">🔒 ab ' + UNL_TR[id] + ' ⭐</span>') + '<span class="kt">' + [0, 1, 2].map((i) => (save.st[id] || [])[i] ? "⭐" : "☆").join("") + (isFinite(b) ? " · " + fmt(b) : "") + '</span></button>'; }).join("");
  tk.querySelectorAll("canvas[data-map]").forEach((cnv) => {
    const g = cnv.getContext("2d"), t = TRACKS[cnv.getAttribute("data-map")], P = [];
    for (let i = 0; i <= 200; i++) P.push(t.C(i / 200 * Math.PI * 2));
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; P.forEach((q) => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); });
    const sc = Math.min(180 / (x1 - x0), 100 / (z1 - z0)), ox = 100 - (x0 + x1) / 2 * sc, oz = 60 - (z0 + z1) / 2 * sc;
    const bg = { sakura: ["#ffd3c2", "#f7a8c8"], neon: ["#1d1636", "#3a2a6a"], glacier: ["#eaf3fb", "#bcd6ea"], candy: ["#ffe0f0", "#bdf0d0"] }[t.theme], gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, 200, 120);
    g.lineJoin = g.lineCap = "round"; g.strokeStyle = t.theme === "neon" ? "#2BE3F0" : "#1C2733"; g.lineWidth = 7; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(ox + q[0] * sc, oz + q[1] * sc) : g.moveTo(ox + q[0] * sc, oz + q[1] * sc)); g.stroke();
    g.strokeStyle = t.theme === "neon" ? "#FF2FD0" : "#ffffff"; g.lineWidth = 2; g.stroke();
  });
}
if (tk) tk.addEventListener("click", (e) => { const b = e.target.closest("[data-tr]"); if (!b || state === "run" || state === "count" || state === "fin") return; const id = b.getAttribute("data-tr"); if (id === trackId) return; if (!trOpen(id)) { tip("🔒 " + TRACKS[id].name + ": noch " + (UNL_TR[id] - stars()) + " ⭐ sammeln"); return; } CUP = null; save.track = id; store(); buildWorld(id); setupRacers(); trackPicker(); picker(); warm(); seedCam = true; showPanel("Strecke: " + TR.name, TR.tag + ". Drei Runden gegen sieben Gegner.", "", false); stage.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
const stb = (l, v) => { v = Math.max(0.08, Math.min(1, v)); return '<span class="kb"><em>' + l + '</em><i><u style="width:' + Math.round(v * 100) + '%"></u></i></span>'; };
function picker() {
  if (!pk) return;
  pk.innerHTML = TEAM.map(chOf).map((c) => {
    return '<button type="button" class="kc' + (c.id === save.sel ? ' on' : '') + (drvOpen(c.id) ? '' : ' lk') + '" data-ch="' + c.id + '"><canvas width="160" height="160" data-face="' + c.id + '" aria-hidden="true"></canvas><b>' + c.name + '</b><small>' + c.tag + ' ' + VEH[c.veh].i + '</small>' + (drvOpen(c.id) ? '' : '<span class="lkb">🔒 ab ' + UNL_DRV[c.id] + ' ⭐</span>') + '</button>'; }).join("");
  pk.querySelectorAll("canvas[data-face]").forEach((cnv) => { const x = cnv.getContext("2d"), ch = chOf(cnv.getAttribute("data-face")), g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, ch.hair2); g.addColorStop(1, "#ffffff"); x.fillStyle = g; x.fillRect(0, 0, 160, 160); x.fillStyle = ch.kart; x.fillRect(30, 138, 100, 22); headFront(x, 80, 84, 44, ch); });
}
/* ---------- Showroom: Fahrer und Kart vor dem Bestätigen begutachten ---------- */
const kShow = new THREE.Scene(), kCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 200);
kShow.background = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7fd0ff"); gr.addColorStop(0.55, "#c9ecff"); gr.addColorStop(1, "#ffe3f1"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
{
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.75, 0.32, 64), new THREE.MeshToonMaterial({ map: canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ff6fb5"; g.fillRect(i * 16, 0, 16, h); } }, true) }));
  plat.position.y = -0.16; kShow.add(plat);
  const top = new THREE.Mesh(new THREE.CircleGeometry(2.62, 64), new THREE.MeshToonMaterial({ color: 0x7ed957 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.002; top.receiveShadow = true; kShow.add(top);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 8, 80), new THREE.MeshToonMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.01; kShow.add(ring);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshToonMaterial({ color: 0xbfe9a8 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.33; kShow.add(ground);
  const cols = [0xff6fb5, 0xffd23f, 0x58c8ff, 0x7dffb0, 0xb084ff, 0xff8a3d];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2, b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12).scale(1, 1.2, 1), new THREE.MeshToonMaterial({ color: cols[i % cols.length] })); b.position.set(Math.cos(a) * (9 + (i % 3) * 2), 2.5 + (i % 4) * 1.1, Math.sin(a) * (9 + (i % 3) * 2)); b.userData.y0 = b.position.y; b.userData.ph = i; kShow.add(b); }
  const hemiS = new THREE.HemisphereLight(0xffffff, 0xbfe9a8, 1.5); kShow.add(hemiS);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 25 }); key.shadow.bias = -0.0005; kShow.add(key); if (KINO) eShow(plat, top, ring, ground, hemiS, key);
}
if (KINO) { kCam.layers.enable(2); kCam.layers.enable(3); if (envTex) kShow.environment = envTex; const seen = new Map();
  kShow.traverse((o) => { if (o.isMesh && o.material.isMeshToonMaterial) { let m = seen.get(o.material); if (!m) { m = new THREE.MeshStandardMaterial({ color: o.material.color, map: o.material.map, roughness: o.geometry.type === "SphereGeometry" ? 0.18 : 0.45, envMapIntensity: 0.6 }); seen.set(o.material, m); } o.material = m; } if (o.isHemisphereLight) o.intensity = 0.8; if (o.isDirectionalLight) { o.intensity = 2.9; o.color.set(0xfff0d8); } }); }
const KS = { obj: null, id: null, yaw: 0.6, pitch: 0.22, zoom: 1, idle: 0, prev: "menu", panelHidden: true, ptr: new Map(), pinch: 0, ui: null, t0: 0 };
function kShowCss() {
  if ($("kshow-css")) return; const st = document.createElement("style"); st.id = "kshow-css";
  st.textContent = ".kshow{position:absolute;inset:0;z-index:30;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:14px;font:600 14px/1.35 system-ui,-apple-system,sans-serif;color:#2a1830}" +
    ".kshow>*{pointer-events:auto}.ks-card{max-width:min(360px,60%);background:rgba(255,255,255,.88);border:3px solid #2a1830;border-radius:18px;padding:10px 14px;box-shadow:0 5px 0 #2a1830}" +
    ".ks-card h3{margin:0;font-size:24px;font-style:italic;color:#2a1830}.ks-card p{margin:2px 0 8px;font-size:13px;font-weight:500}.ks-sp{display:inline-block;background:#ffe14a;border:2px solid #2a1830;border-radius:10px;padding:2px 8px;margin-bottom:8px;font-size:13px}" +
    ".ks-card .kb{display:flex;align-items:center;gap:8px;margin:3px 0;font-size:12px}.ks-card .kb em{width:70px;font-style:normal}.ks-card .kb i{flex:1;height:8px;background:#f1e6f0;border-radius:6px;overflow:hidden;border:1px solid #2a1830}.ks-card .kb u{display:block;height:100%;background:#ff6fb5}" +
    ".ks-arr{position:absolute;top:50%;transform:translateY(-50%);width:50px;height:50px;border-radius:50%;border:3px solid #2a1830;background:#fff;color:#2a1830;font:900 26px/1 system-ui;cursor:pointer;box-shadow:0 4px 0 #2a1830;display:flex;align-items:center;justify-content:center}.ks-arr.l{left:10px}.ks-arr.r{right:10px}.ks-arr:active{transform:translateY(calc(-50% + 3px));box-shadow:0 1px 0 #2a1830}" +
    ".kshow.small{padding:6px}.kshow.small .ks-card{max-width:56%;padding:4px 9px;border-width:2px;border-radius:12px;box-shadow:0 3px 0 #2a1830}.kshow.small .ks-card h3{font-size:16px}.kshow.small .ks-card p,.kshow.small .ks-card .kb,.kshow.small .ks-hint{display:none}.kshow.small .ks-sp{font-size:10px;padding:0 6px;margin:2px 0 0}.kshow.small .ks-arr{width:36px;height:36px;font-size:19px;border-width:2px}.kshow.small .ks-act button{padding:6px 11px;font-size:13px;border-width:2px;border-radius:12px}.kshow.small .ks-bot{justify-content:center}" +
    ".ks-bot{display:flex;align-items:flex-end;justify-content:center;gap:10px}.ks-hint{font-size:12px;background:rgba(255,255,255,.75);border-radius:10px;padding:4px 9px}.ks-act{display:flex;gap:8px}" +
    ".ks-act button{font:800 16px system-ui,sans-serif;font-style:italic;border-radius:16px;padding:11px 18px;border:3px solid #2a1830;background:#fff;color:#2a1830;cursor:pointer;box-shadow:0 4px 0 #2a1830}.ks-vn{font-size:15px}.kshow.small .ks-vn{font-size:12px}.kshow.small .ks-card{width:fit-content}.kshow.small .ks-card br,.kshow.small .ks-card .ks-sp{display:none}.ks-act .go{background:#ffd23f}.ks-act button:active{transform:translateY(3px);box-shadow:0 1px 0 #2a1830}" +
    ".stage.kshowing .tools,.stage.kshowing .pad{display:none!important}.stage.ksfull{position:fixed;inset:0;z-index:2147483000;border-radius:0;background:#000;display:flex;align-items:center;justify-content:center;margin:0}.stage.ksfull .kshow{padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}" +
    "";
  document.head.appendChild(st);
}
function chooseChar(id) { save.sel = id; store(); progUI(); picker(); trackPicker(); openKShow(id, true); } // Antippen genügt, das Startfeld entsteht erst beim Start
function kShowStep(k) { const i = TEAM.indexOf(KS.id); chooseChar(TEAM[(i + k + TEAM.length) % TEAM.length]); }
function openKShow(id, user) {
  const ch = chOf(id); if (!ch) return; kShowCss();
  if (KS.obj) { kShow.remove(KS.obj); }
  const vh = VEH[ch.veh];
  KS.id = id; KS.obj = makeKart(ch, CH.findIndex((c) => c.id === id) + 1, ch.veh); KS.obj.traverse((o) => { if (o.isMesh && !o.userData.outline) o.castShadow = true; }); kShow.add(KS.obj);
  (KS.obj.userData.steer || []).forEach((p) => { p.rotation.y = 0.3; });
  if (state !== "show") { KS.prev = state; KS.panelHidden = panel.hidden; KS.yaw = 0.6; KS.pitch = 0.22; KS.zoom = 1; }
  state = "show"; KS.t0 = performance.now(); KS.idle = 0; stage.classList.add("kshowing"); panel.hidden = true; if (hudEl) hudEl.style.visibility = "hidden"; cv.style.touchAction = coarse ? "pan-y" : "none";
  if (!KS.ui) { KS.ui = document.createElement("div"); KS.ui.className = "kshow"; stage.appendChild(KS.ui); KS.ui.addEventListener("click", kShowClick); }
  KS.ui.innerHTML = '<div class="ks-card"><h3>' + ch.name + '</h3><b class="ks-vn">' + vh.i + ' ' + vh.n + '</b><br><span class="ks-sp">Super: ' + ch.sp + '</span><p>' + ch.spx + '</p></div>' +
    '<div class="ks-bot"><div class="ks-act">' +
    (!drvOpen(id) ? '<button type="button" class="go" disabled>🔒 ' + UNL_DRV[id] + ' ⭐ nötig</button>' : id === save.sel ? '<button type="button" class="go" data-ks="gp">Rennen starten ▶</button><button type="button" data-ks="tt">Zeitfahren 👻</button>' : '<button type="button" class="go" data-ks="go">' + "Mit " + ch.name + " fahren!" + '</button>') + '</div></div>';
  KS.ui.hidden = false;
  if (user) try { initSound(); if (AC && AC.state !== "running") AC.resume(); voice(ch, "hi", true, null, () => { if (state === "show") motRev(ch.veh); }); } catch (e) {}
}
function tip(text) {
  let el = $("ks-tip"); if (!el) { el = document.createElement("div"); el.id = "ks-tip"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = text; el.classList.add("on"); clearTimeout(tip.t); tip.t = setTimeout(() => el.classList.remove("on"), 2600);
}
function closeKShow() {
  if (state !== "show") return; stage.classList.remove("kshowing"); if (stage.classList.contains("ksfull")) { stage.classList.remove("ksfull"); resize(); }
  state = KS.prev === "show" ? "menu" : KS.prev; panel.hidden = KS.panelHidden; if (hudEl) hudEl.style.visibility = ""; cv.style.touchAction = ""; if (KS.ui) KS.ui.hidden = true;
  if (KS.obj) { kShow.remove(KS.obj); KS.obj = null; } seedCam = true;
}
function kShowClick(e) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.ks === "back") return closeKShow();
  if (b.dataset.ks === "prev" || b.dataset.ks === "next") return kShowStep(b.dataset.ks === "next" ? 1 : -1);
  if (b.dataset.ks === "gp" || b.dataset.ks === "tt") { mode = b.dataset.ks; CUP = null; start(); return; }
  if (b.dataset.ks === "go") { const id = KS.id; pickChar(id); openKShow(id); }
}
function kShowTick(dt, now) {
  if (KS.ui) KS.ui.classList.toggle("small", stage.clientWidth < 640);
  KS.idle += dt; if (coarse && KS.ptr.size < 2) KS.zoom += (1 - KS.zoom) * Math.min(1, dt * 5); if (!KS.ptr.size) KS.yaw += dt * 0.4; // dreht sich immer, ausser während man zieht
  const asp = camera.aspect, tall = asp < 0.8, sm = stage.clientWidth < 640, d = 4.4 * KS.zoom * (tall ? 1.55 : sm ? 1.3 : 1), cp = Math.cos(KS.pitch), ly = tall ? 1.25 : sm ? 0.85 : 0.62;
  kCam.position.set(Math.sin(KS.yaw) * d * cp, ly + 0.03 + Math.sin(KS.pitch) * d, Math.cos(KS.yaw) * d * cp); kCam.lookAt(0, ly, 0);
  kCam.aspect = asp; kCam.fov = asp < 1.2 ? 36 * (1 + (1.2 - asp) * 0.9) : 36; kCam.updateProjectionMatrix();
  const o = KS.obj; if (!o) return; const ud = o.userData, t = (now - KS.t0) / 1000;
  // Begrüssung: Hopser mit Squash & Stretch, danach fröhliches Wippen
  const hop = t < 0.6 ? Math.sin(t / 0.6 * Math.PI) * 0.45 : 0, sq = t > 0.6 && t < 1.1 ? Math.sin((t - 0.6) / 0.5 * Math.PI * 2) * (1.1 - t) * 0.5 : 0;
  ud.body.position.y = hop + Math.abs(Math.sin(now * 0.008)) * 0.03; ud.body.scale.set(1 + sq * 0.25, 1 - sq * 0.4, 1 + sq * 0.25);
  if (ud.anim) for (const fn of ud.anim) fn(now, 3 + Math.sin(now / 700) * 3);
  const dh = ud.drv.userData; if (dh && dh.head) { dh.head.rotation.y = Math.sin(now / 900) * 0.35; dh.head.rotation.z = Math.sin(now / 600) * 0.08; }
  if (ud.eyes) ud.eyes.forEach((e) => { e.pupil.position.x = Math.sin(now / 900) * 0.03; e.eg.scale.y = (now % 3200) < 120 ? 0.15 : 1; });
  if (ud.blob) ud.blob.position.y = 0.02;
  kShow.children.forEach((c) => { if (c.userData.y0 !== undefined) c.position.y = c.userData.y0 + Math.sin(now / 800 + c.userData.ph) * 0.3; });
}
cv.addEventListener("pointerdown", (e) => { if (state !== "show") return; KS.down = { x: e.clientX, y: e.clientY, t: performance.now(), yaw: KS.yaw }; KS.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); KS.idle = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (KS.ptr.size === 2) { const [a, b] = [...KS.ptr.values()]; KS.pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
cv.addEventListener("pointermove", (e) => { if (state !== "show" || !KS.ptr.has(e.pointerId)) return; const q = KS.ptr.get(e.pointerId), dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; KS.idle = 0;
  if (KS.ptr.size === 1) { KS.yaw -= dx * 0.009; KS.pitch = clamp(KS.pitch + dy * 0.005, 0.02, 1.15); } else if (KS.ptr.size === 2) { const [a, b] = [...KS.ptr.values()], dd = Math.hypot(a.x - b.x, a.y - b.y); if (KS.pinch) KS.zoom = clamp(KS.zoom * KS.pinch / dd, 0.55, 1.7); KS.pinch = dd; } });
const kPtrUp = (e) => { const was = KS.ptr.size; KS.ptr.delete(e.pointerId); KS.pinch = 0;
  if (state === "show" && was === 1 && KS.down) { const dx = e.clientX - KS.down.x, dy = e.clientY - KS.down.y; if (performance.now() - KS.down.t < 300 && Math.abs(dx) > 55 && Math.abs(dy) < 45) { KS.yaw = KS.down.yaw; kShowStep(dx < 0 ? 1 : -1); } else if (performance.now() - KS.down.t < 300 && Math.hypot(dx, dy) < 10) { try { initSound(); if (!voCur) motRev(chOf(KS.id).veh); } catch (er) {} } } KS.down = null; }; cv.addEventListener("pointerup", kPtrUp); cv.addEventListener("pointercancel", kPtrUp);
cv.addEventListener("wheel", (e) => { if (state !== "show") return; e.preventDefault(); KS.idle = 0; KS.zoom = clamp(KS.zoom * Math.exp(e.deltaY * 0.0012), 0.55, 1.7); }, { passive: false });
addEventListener("keydown", (e) => { if (state !== "show" || e.repeat) return; if (e.code === "ArrowLeft") { e.preventDefault(); kShowStep(-1); } if (e.code === "ArrowRight") { e.preventDefault(); kShowStep(1); }
  if (e.code === "Enter") { const g = KS.ui && KS.ui.querySelector(".ks-act .go"); if (g) g.click(); } });
function pickChar(id) { save.sel = id; store(); progUI(); picker(); trackPicker(); setupRacers(); seedCam = true; if (state === "show") return; showPanel("Fahrer: " + chOf(save.sel).name, chOf(save.sel).tag + " · Super-Move: " + chOf(save.sel).sp + " – " + chOf(save.sel).spx + ".", "", false); stage.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
if (pk) pk.addEventListener("click", (e) => { const b = e.target.closest("[data-ch]"); if (!b || state === "run" || state === "count" || state === "fin") return; if (state === "show") return chooseChar(b.getAttribute("data-ch")); save.sel = b.getAttribute("data-ch"); store(); picker(); trackPicker(); setupRacers(); seedCam = true; showPanel("Fahrer: " + chOf(save.sel).name, chOf(save.sel).tag + " · Super-Move: " + chOf(save.sel).sp + " – " + chOf(save.sel).spx + ".", "", false); stage.scrollIntoView({ block: "nearest", behavior: "smooth" }); });


/* ---------- Fortschritt: Sterne, Freischaltungen, Münzen, Werkstatt, Cups, Tagesaufgaben ---------- */
const TR_IDS = Object.keys(TRACKS), CUP_ORDER = ["sakura", "candy", "glacier", "neon"];
const CHIPN = 15; // Stern 2: so viele Chips in einem Rennen einsammeln
const TTT = { sakura: 126.5, neon: 144, glacier: 132.5, candy: 139 }; // Stern 3: Zielzeit im Zeitfahren (Testfahrer + 3 %)
const UNL_DRV = {}, UNL_TR = { glacier: 2, neon: 4 };
const CLS = [{ n: "Mini-Cup", k: 0.93, i: "🌱" }, { n: "Turbo-Cup", k: 1.0, i: "🔥" }, { n: "Hyper-Cup", k: 1.045, i: "⚡" }];
const PTS = [15, 12, 10, 8, 6, 4, 2, 1], PLACE_COIN = [40, 30, 24, 18, 14, 10, 8, 6];
const TASKS = [
  { id: "win", n: "Gewinne ein Rennen", g: 1 }, { id: "race", n: "Fahre 3 Rennen", g: 3 }, { id: "chips", n: "Sammle 30 Chips", g: 30 },
  { id: "drift", n: "Zünde 8 Drift-Turbos", g: 8 }, { id: "trick", n: "Lande 4 Sprung-Tricks", g: 4 }, { id: "hit", n: "Triff 5 Gegner mit Items", g: 5 },
  { id: "podium", n: "Fahre 2× aufs Podest", g: 2 }, { id: "tt", n: "Fahre ein Zeitfahren", g: 1 }, { id: "loop", n: "Fahre 3 Loopings", g: 3 }
];
if (save.pown) { save.coins = (save.coins || 0) + 80 * Object.keys(save.pown).length; delete save.pown; } // Lack gibt es nicht mehr: Münzen zurück
delete save.paint;
(function migrate() {
  if (save.pv) return;
  const had = Object.keys(save.best || {}).length || Object.keys(save.cups || {}).length || save.tt;
  save.pv = 1; save.coins = save.coins || 0; save.st = save.st || {}; save.own = { drv: {}, tr: {}, veh: { kart: 1, bike: 1 } };
  if (had) { // wer schon gespielt hat, behält alles, was er schon benutzt hat
    save.own.drv[save.sel] = 1; Object.keys(save.cups || {}).forEach((c) => { save.own.drv[c] = 1; });
    Object.keys(save.best || {}).forEach((k) => { const p = k.split(":"); if (p.length > 1) { save.own.tr[p[0]] = 1; save.own.drv[p[1]] = 1; } else { save.own.tr.sakura = 1; save.own.drv[p[0]] = 1; } });
    Object.keys(save.tt || {}).forEach((t) => { save.own.tr[t] = 1; }); if (save.track) save.own.tr[save.track] = 1;
  }
  store();
})();
const stars = () => TR_IDS.reduce((n, t) => n + (save.st[t] || []).filter(Boolean).length, 0);
const drvOpen = (id) => !UNL_DRV[id] || stars() >= UNL_DRV[id] || !!save.own.drv[id];
const trOpen = (id) => !UNL_TR[id] || stars() >= UNL_TR[id] || !!save.own.tr[id];

const clsOpen = (c) => c === 0 || ((save.cupB || {})[c - 1] || 9) <= 3;
const today = (o = 0) => { const d = new Date(Date.now() + o * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const kh = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function dayTasks() {
  const d = today(); if (!save.day || save.day.d !== d) { const h = kh("k" + d), L = TASKS.slice(), pick = []; for (let i = 0; i < 1; i++) pick.push(L.splice((h >>> (i * 5)) % L.length, 1)[0].id); save.day = { d, ids: pick, p: {}, all: 0 }; store(); }
  return save.day;
}
let progNote = []; // Meldungen für das Ergebnis-Panel
function dayEv(id, n = 1) {
  if (!me) return; const D = dayTasks(); if (!D.ids.includes(id)) return; const T = TASKS.find((q) => q.id === id), was = D.p[id] || 0; if (was >= T.g) return;
  D.p[id] = Math.min(T.g, was + n);
  if (D.p[id] >= T.g) { save.coins += 60; progNote.push("✅ Tagesaufgabe „" + T.n + "“ geschafft!"); if (state === "run") say("Tagesaufgabe geschafft!", "#7dffb0");
    if (!D.all && D.ids.every((q) => (D.p[q] || 0) >= TASKS.find((x) => x.id === q).g)) { D.all = 1; const L = save.streak, s = L && L.d === today(-1) ? L.s + 1 : L && L.d === today() ? L.s : 1; save.streak = { d: today(), s }; const b = 100 + 25 * Math.min(s - 1, 8); save.coins += b; progNote.push("🎁 Alle Tagesaufgaben geschafft! Serie: " + s + " Tag" + (s > 1 ? "e" : "")); } }
  store();
}
let CUP = null; // { cls, i, pts: {chId: n}, done }
const clsK = () => CUP ? CLS[CUP.cls].k : 1;
function unlockMsgs(s0) {
  const s1 = stars(), m = [];
  Object.keys(UNL_DRV).forEach((id) => { if (s0 < UNL_DRV[id] && s1 >= UNL_DRV[id] && !save.own.drv[id]) m.push("🔓 Neue Figur freigeschaltet: " + chOf(id).name + "!"); });
  Object.keys(UNL_TR).forEach((id) => { if (s0 < UNL_TR[id] && s1 >= UNL_TR[id] && !save.own.tr[id]) m.push("🔓 Neue Strecke: " + TRACKS[id].name + "!"); });
  return m;
}
function setStar(t, i) { const a = save.st[t] || (save.st[t] = [0, 0, 0]); if (a[i]) return false; a[i] = 1; return true; }
// Nach jedem Rennen: Münzen, Sterne, Aufgaben, Cup-Punkte. Gibt HTML für das Panel zurück.
function progAfter() {
  const s0 = stars(), notes = progNote.splice(0); let coins = 0;
  if (mode === "tt") {
    coins = 15; dayEv("tt"); if (TTT[trackId] && me.fin <= TTT[trackId] && setStar(trackId, 2)) notes.push("⭐ Stern für die Zielzeit " + fmt(TTT[trackId]) + "!");
  } else {
    const pl = me.place; coins = (me.chipTot || 0) * 2 + PLACE_COIN[pl - 1];
    dayEv("race"); if (pl === 1) dayEv("win"); if (pl <= 3) dayEv("podium");
    if (pl <= 3 && setStar(trackId, 0)) notes.push("⭐ Stern fürs Podest!");
    if ((me.chipTot || 0) >= CHIPN && setStar(trackId, 1)) notes.push("⭐ Stern für " + CHIPN + " Chips!");
    if (CUP) {
      racers.forEach((r) => { CUP.pts[r.ch.id] = (CUP.pts[r.ch.id] || 0) + PTS[r.place - 1]; }); CUP.done = 1;
      if (CUP.i === CUP_ORDER.length - 1) {
        const tab = Object.entries(CUP.pts).sort((a, b) => b[1] - a[1]), rk = tab.findIndex((e) => e[0] === me.ch.id) + 1;
        save.cupB = save.cupB || {}; const old = save.cupB[CUP.cls] || 9; if (rk < old) save.cupB[CUP.cls] = rk;
        if (rk <= 3) { const b = [200, 120, 80][rk - 1] * (CUP.cls + 1); coins += b; notes.push(["🏆 Cup-Sieg!", "🥈 Cup-Zweiter!", "🥉 Cup-Dritter!"][rk - 1] + " " + CLS[CUP.cls].n); if (rk <= 3 && old > 3 && CUP.cls < 2) notes.push("🔓 " + CLS[CUP.cls + 1].n + " freigeschaltet!"); }
        else notes.push("Cup beendet auf Platz " + rk + " – fürs Podest brauchst du Platz 1 bis 3.");
        CUP.over = 1;
      }
    }
  }
  if (me.chipTot) dayEv("chips", me.chipTot);
  notes.push(...unlockMsgs(s0)); notes.push(...progNote.splice(0));
  save.coins += coins; store(); progUI();
  return '<div class="pg-res">⭐ ' + stars() + '/' + TR_IDS.length * 3 + (notes.length ? '<ul>' + notes.map((n) => '<li>' + n + '</li>').join("") + '</ul>' : '') + '</div>';
}
function cupTable() {
  const tab = Object.entries(CUP.pts).sort((a, b) => b[1] - a[1]);
  return '<ol class="res cupt">' + tab.map(([id, p], i) => '<li' + (id === me.ch.id ? ' class="me"' : '') + '><b>' + (i + 1) + '.</b> ' + chOf(id).name + '<span>' + p + ' Pkt</span></li>').join("") + '</ol>';
}
function cupStart(cls) {
  if (!clsOpen(cls) || state === "run" || state === "count" || state === "fin") return;
  CUP = { cls, i: 0, pts: {}, done: 0 }; mode = "gp"; save.track = CUP_ORDER[0]; buildWorld(CUP_ORDER[0]); trackPicker(); start();
}
function cupNext() {
  if (!CUP) return; if (CUP.over) { CUP = null; return; }
  if (CUP.done) { CUP.i++; CUP.done = 0; const t = CUP_ORDER[CUP.i]; save.track = t; buildWorld(t); trackPicker(); }
}
/* Bereich unter dem Spiel */
const pgEl = (() => { const anchor = tk && tk.previousElementSibling && tk.previousElementSibling.tagName === "H2" ? tk.previousElementSibling : tk; if (!anchor) return null; const s = document.createElement("section"); s.id = "prog"; s.className = "prog"; const end = pk || tk; end.parentNode.insertBefore(s, end.nextSibling); return s; })();
(function progCss() {
  const st = document.createElement("style");
  st.textContent = ".prog{margin:18px 0 6px;border-radius:18px;padding:16px;background:linear-gradient(135deg,#fff4fb,#eefaff);border:2px solid #ffd0ea;color:#1C2733}" +
    ".pg-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.pg-top h2{margin:0;font-size:22px}.pg-pills{display:flex;gap:8px;flex-wrap:wrap}.pg-pills span{background:#fff;border:2px solid #ffe08a;border-radius:999px;padding:4px 12px;font-weight:800}" +
    ".pg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px}.pg-box{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 2px 0 #ffd0ea}.pg-box h3{margin:0 0 8px;font-size:15px}.pg-wide{grid-column:1/-1}" +
    ".pg-cls{display:flex;gap:8px;flex-wrap:wrap}.pg-cls button{flex:1;min-width:90px;border:0;border-radius:12px;padding:10px 8px;font:inherit;font-weight:800;cursor:pointer;background:linear-gradient(#ff8ad8,#ff5fb0);color:#fff;box-shadow:0 3px 0 #d43d8c}.pg-cls button small{display:block;font-weight:600;font-size:11px;opacity:.9}.pg-cls button[disabled]{background:#d8dde3;color:#6b7785;box-shadow:none;cursor:not-allowed}" +
    ".pg-task{display:grid;grid-template-columns:1fr auto;gap:2px 8px;font-size:13.5px;margin:6px 0}.pg-task i{grid-column:1/3;height:7px;border-radius:4px;background:#eef1f4;overflow:hidden}.pg-task i u{display:block;height:100%;background:linear-gradient(90deg,#3DDC84,#2BB3C0)}" +
    ".pg-tr{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:3px 0;border-bottom:1px dashed #f0d5e6}.pg-tr:last-child{border:0}.pg-tr em{font-style:normal;letter-spacing:1px}.pg-small{font-size:12px;color:#6b7785;margin:6px 0 0}" +
    ".pg-veh{display:flex;flex-wrap:wrap;gap:6px}.pg-veh button,.pg-pt button{border:2px solid #e6eaef;background:#fff;border-radius:12px;padding:6px 8px;font:inherit;font-size:13px;cursor:pointer}.pg-veh button.on{border-color:#ff5fb0}.pg-veh button b{font-size:18px;margin-right:4px}" +
    ".pg-pt{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pg-pt button{width:30px;height:30px;border-radius:50%;padding:0}.pg-pt button.on{outline:3px solid #ff5fb0;outline-offset:1px}" +
    ".pg-res{margin:6px auto 0;font-size:13.5px;max-width:60ch}.pg-res ul{margin:4px 0 0;padding:0;list-style:none}.pg-res li{margin:2px 0}@media (max-width:600px){.pg-cls button{font-size:13px;min-width:0;padding:8px 4px}.pg-top h2{font-size:19px}}.kc.lk,.tc.lk{opacity:.55;filter:grayscale(.6)}.lkb{display:block;font-weight:800;color:#d43d8c}#prog .pg-cls{margin:12px 0}#prog .pg-cls button{font-size:18px;padding:14px}#prog .pg-cls small{font-size:12px}#prog .pg-pt button{width:36px;height:36px}#ks-tip{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,20px);z-index:2147483600;background:#2a1830;color:#fff;font:800 16px/1.3 system-ui,sans-serif;padding:12px 18px;border-radius:16px;border:3px solid #ffd23f;opacity:0;pointer-events:none;transition:.2s;max-width:88vw;text-align:center}#ks-tip.on{opacity:1;transform:translate(-50%,0)}";
  document.head.appendChild(st);
})();
function progUI() {
  if (!pgEl) return; const D = dayTasks(), i = clsOpen(2) ? 2 : clsOpen(1) ? 1 : 0, best = (save.cupB || {})[i];
  pgEl.innerHTML = '<div class="pg-top"><h2>🏆 Cup</h2><div class="pg-pills"><span>⭐ ' + stars() + ' / ' + TR_IDS.length * 3 + '</span></div></div>' +
    '<div class="pg-cls"><button type="button" data-cup="' + i + '">' + CLS[i].i + ' ' + CLS[i].n + ' starten<small>' + (best ? "Bestes: Platz " + best : "Vier Strecken, ein Pokal") + (i < 2 ? " · Podest öffnet den " + CLS[i + 1].n : "") + '</small></button></div>' +
    D.ids.slice(0, 1).map((id) => { const T = TASKS.find((q) => q.id === id), p = D.p[id] || 0; return '<div class="pg-task"><span>' + (p >= T.g ? "✅ " : "📅 ") + "Heute: " + T.n + '</span><span>' + p + '/' + T.g + '</span><i><u style="width:' + Math.round(p / T.g * 100) + '%"></u></i></div>'; }).join("") +
    '<p class="pg-small">⭐ Drei Sterne pro Strecke: Podest, ' + CHIPN + ' Chips, schnelles Zeitfahren.</p>';
}
if (pgEl) pgEl.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || state === "run" || state === "count" || state === "fin") return;
  if (b.dataset.cup) cupStart(+b.dataset.cup);
});
/* ---------- Pause, Rennen abbrechen und zurück zum Menü ---------- */
const kpBtn = document.createElement("button"); kpBtn.type = "button"; kpBtn.className = "kpz"; kpBtn.textContent = "❚❚"; kpBtn.setAttribute("aria-label", "Pause und Menü"); kpBtn.title = "Pause (Esc oder P)"; stage.appendChild(kpBtn);
const kpEl = document.createElement("div"); kpEl.className = "kpzm"; kpEl.hidden = true;
kpEl.innerHTML = '<div><h2>Pause</h2><button type="button" data-kp="go">▶ Weiterfahren</button><button type="button" data-kp="again">↻ Neu starten</button><button type="button" data-kp="menu">☰ Zurück zum Menü</button><button type="button" data-kp="gfx">🎬 Grafik: ' + (save.gfx === "klassisch" ? "Klassisch" : "Kino") + '</button></div>';
stage.appendChild(kpEl);
(function kpCss() { const st = document.createElement("style"); st.textContent = ".kpz{position:absolute;z-index:6;top:12px;left:18%;width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:#ff5fb0;color:#fff;font-weight:900;font-size:17px;line-height:1;cursor:pointer;display:none;align-items:center;justify-content:center;box-shadow:0 3px 0 #d43d8c}.racing .kpz{display:flex}.kfull.racing .kpz{top:calc(env(safe-area-inset-top) + 12px);left:calc(env(safe-area-inset-left) + 18%)}@media (orientation:portrait){.kpz{left:auto;right:10px;top:auto;bottom:38%}}" +
  ".kpzm{position:absolute;inset:0;z-index:7;display:grid;place-items:center;background:rgba(40,10,40,.45);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}.kpzm[hidden]{display:none}.kpzm>div{display:grid;gap:10px;min-width:240px;text-align:center;background:#fff;border-radius:22px;padding:18px 20px;border:4px solid #ffd0ea;box-shadow:0 6px 0 #d43d8c}" +
  ".kpzm h2{margin:0 0 4px;color:#1C2733;font-size:26px}.kpzm button{border:0;border-radius:14px;padding:11px 16px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;background:#eef3f8;color:#1C2733}.kpzm button[data-kp=go]{background:linear-gradient(#ffe066,#ffc93d);box-shadow:0 3px 0 #d9a21e}"; document.head.appendChild(st); })();
function kPause(on) {
  if (on && state !== "run" && state !== "count" && state !== "fin") return;
  paused = on; kpEl.hidden = !on; for (const k in keys) keys[k] = false; for (const k in touch) touch[k] = 0;
  try { if (AC) on ? AC.suspend() : AC.resume(); } catch (e) {}
  if (!on) last = performance.now();
}
function kToMenu() {
  paused = false; kpEl.hidden = true; try { if (AC) AC.resume(); } catch (e) {}
  CUP = null; mode = "gp"; state = "menu"; autoMe = false; setupRacers(); seedCam = true; hudTick(performance.now()); progUI();
  showPanel("Wähle Strecke und Fahrer", "Fahr ein Rennen, einen Cup oder gegen die Uhr.", "", false);
  openKShow(save.sel);
}
kpBtn.addEventListener("click", (e) => { e.stopPropagation(); kPause(!paused); });
kpEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const a = b.dataset.kp;
  if (a === "go") kPause(false); else if (a === "again") { kPause(false); if (CUP) CUP.done = 0; start(); } else if (a === "menu") kToMenu(); else if (a === "gfx") { save.gfx = save.gfx === "klassisch" ? "kino" : "klassisch"; store(); const u = new URL(location.href); u.searchParams.delete("grafik"); location.replace(u); } });
addEventListener("keydown", (e) => { if ((e.code === "Escape" || e.code === "KeyP") && (state === "run" || state === "count" || state === "fin")) { e.preventDefault(); kPause(!paused); } });
document.addEventListener("visibilitychange", () => { if (document.hidden && state === "run" && !paused) kPause(true); });

/* ---------- Hauptschleife ---------- */
buildWorld(trackId); setupRacers(); picker(); trackPicker(); progUI();
showPanel("Wähle Strecke und Fahrer", "Drei Runden gegen sieben Gegner. Los geht's!", "", false);
/* Während das Menü läuft, werden Farbprogramme und Bilder der gewählten Strecke schon geladen. So beginnt das Rennen ohne Stocken. */
let warmN = 0; const warmRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
async function warm() {
  const n = ++warmN, ok = () => n === warmN && state === "show" && !paused, frameP = () => new Promise((r) => requestAnimationFrame(r)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    await wait(350); if (!ok()) return;
    const old = renderer.getRenderTarget(); renderer.setRenderTarget(warmRT); let p; try { p = renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(old); }
    await Promise.race([p, wait(5000)]); if (!ok()) return;
    const T = new Set(); scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints) for (const m of [].concat(o.material)) for (const k of ["map", "normalMap", "emissiveMap", "roughnessMap"]) if (m && m[k] && m[k].image) T.add(m[k]); });
    racers.forEach((r) => Object.values(r.obj.userData.drv.userData.faces).forEach((t) => T.add(t)));
    let i = 0; for (const t of T) { renderer.initTexture(t); if (++i % 3 === 0) { await frameP(); if (!ok()) return; } }
    seedCam = true; render(0, performance.now()); draw(kShow, kCam); // ein verdecktes Bild, gleich wieder überdeckt
    window.__kwarm = (window.__kwarm || 0) + 1;
  } catch (e) { console.warn("Vorbereitung übersprungen:", e); }
}
let kBoot = true; setTimeout(() => { kBoot = false; if (state === "menu") openKShow(save.sel); warm(); }, 0);
stage.classList.add("r3d");
let last = performance.now();
function simStep(dt, now) {
  if (state === "count") {
    count -= dt; const c = Math.ceil(count);
    if (c < lastBeep && c >= 1 && c <= 3) { lastBeep = c; sfx("beep"); }
    const thr = touch.gas || playerInput().thr; if (count < 1.1 && count > 0.35 && thr) me.startBoost += dt; else if (count >= 1.1 && thr) me.startBoost = -1;
    if (count <= 0) { state = "run"; raceT = 0; sfx("go"); voice(me.ch, "go", true); if (me.startBoost > 0.15) { me.boost = 0.9; say("Raketenstart! 🚀"); } racers.forEach((r) => { if (!r.isMe && rnd() < 0.5) r.boost = 0.6; }); }
  }
  if (state === "run" || state === "fin") {
    const n = Math.ceil(dt / (1 / 120)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const pin = playerInput();
      if (autoMe && state === "run") { if (me.item && me.roul <= 0) useItem(me); if (me.sup >= 100) useSuper(me); }
      if (press.item) { useItem(me); press.item = false; } if (press.sup) { useSuper(me); press.sup = false; }
      racers.forEach((r) => { aiThink(r, h); stepRacer(r, r.isMe ? pin : aiInput(r), h); });
      worldTick(h);
    }
    raceT += dt;
    if (mode === "tt" && state === "run") ghostRecord(dt);
    if (state === "fin") { finT += dt; if (finT > (mode === "tt" ? 2.5 : 4) || (mode === "gp" && racers.every((r) => r.fin))) endRace(); }
  } else { press.item = press.sup = false; }
}
function render(dt, now) {
  racers.forEach((r) => placeKart(r, dt, now)); ghostPlace(); podiumTick(now);
  BOXES.forEach((b, i) => { if (b.m.visible) { worldAt(b.s, b.d, 1.0 + Math.sin(now / 320 + i) * 0.12, b.m.position); b.m.rotation.set(now / 900, now / 700 + i, 0); } });
  CHIPS.forEach((c, i) => { if (c.m.visible) { worldAt(c.s, c.d, 0.75 + Math.sin(now / 260 + i) * 0.08, c.m.position); c.m.rotation.y = now / 300 + i; } });
  shots.forEach((q) => { worldAt(q.s, q.d, q.kind === "bubble" ? 1.0 + Math.sin(now / 150) * 0.15 : 0.7, q.m.position); if (q.kind === "bubble") { q.m.scale.setScalar(1 + Math.sin(now / 90) * 0.05); return; } q.m.rotation.y = frame(q.s).th; q.m.rotation.z = now / 60; if (rnd() < 0.7) emit(q.m.position, V1.set((rnd() - 0.5), 0.5 + rnd(), (rnd() - 0.5)), q.kind === "blade" ? PCOL.green : PCOL.yellow, 0.4); });
  OBST.forEach((o, i) => { worldAt(o.s, o.d, 0, o.m.position); o.m.rotation.y = frame(o.s).th + Math.sin(now / 400 + i) * 0.3; const w = Math.sin(now / 130 + i * 2); o.body.scale.set(1 + w * 0.07, 1 - w * 0.09, 1 + w * 0.07); });
  traps.forEach((t) => { worldAt(t.s, t.d, 0.55 + Math.sin(now / 200) * 0.05, t.m.position); t.m.rotation.y = now / 400; });
  chevTex.offset.y = -now / 900;
  balloons.forEach((b) => { b.position.y = b.userData.y0 + Math.sin(now / 900 + b.userData.ph) * 0.5; b.rotation.z = Math.sin(now / 1300 + b.userData.ph) * 0.08; });
  const gl = gantry.userData.lights;
  gl.forEach((m, i) => { const on = state === "count" ? (count <= 0 ? true : 3.5 - count > i * 0.85) : state === "run" && raceT < 1.2; m.material.emissiveIntensity = on ? 3 : 0; m.material.emissive.set(state === "count" && count > 0 ? 0xff2a2a : 0x2aff6a); });
  partTick(dt); if (petals.visible) petalTick(dt, now);
  updateCamera(dt); hudTick(now);
  draw(scene, camera);
}
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!paused && !kBoot) {
    if (state === "show") { eFlush(); kShowTick(dt, now); if (mus) { musicTick(); motTick(AC.currentTime); } draw(kShow, kCam); requestAnimationFrame(loop); return; }
    eFlush(); perf(dt); simStep(dt, now);
    if (state === "menu" || state === "end") { /* Fahrer stehen in der Startaufstellung */ }
    if (shake > 0) shake = Math.max(0, shake - dt * 2.2);
    if (msgT > 0) { msgT -= dt; if (msgT <= 0 && H.msg) H.msg.classList.remove("on"); }
    soundTick(); render(dt, now);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- Seite zoomt nicht ---------- */
if (coarse) {
  const st = document.createElement("style"), root = document.documentElement, vv = window.visualViewport, NP = { passive: false };
  st.textContent = "html{-webkit-text-size-adjust:100%;touch-action:pan-y}html *{touch-action:pan-y}.stage,.stage *,.pad,.pad *,html.krun *{touch-action:none}.stage.kshowing,.stage.kshowing *{touch-action:pan-y}html.kzoom,html.kzoom *{touch-action:auto}" +
    ".stage,.pad,.pad *,.tc,.kc,html.krun *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}"; document.head.appendChild(st);
  const zoomed = () => !!vv && vv.scale > 1.01, racing = () => root.classList.contains("krun");
  for (const t of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(t, (e) => { if (!zoomed() || racing()) e.preventDefault(); }, NP);
  document.addEventListener("touchmove", (e) => { if (e.cancelable && (racing() || (e.touches.length > 1 && !zoomed()))) e.preventDefault(); }, NP);
  document.addEventListener("dblclick", (e) => e.preventDefault(), NP);
  // zweimal schnell tippen zoomt auf dem iPhone: Spielbild und Fahrtasten geben das nicht mehr an Safari weiter, andere Knöpfe werden beim zweiten Tippen selber ausgelöst
  let lt = 0; document.addEventListener("touchend", (e) => { const n = performance.now(), dbl = n - lt < 350, b = e.target.closest && e.target.closest("button,a"); lt = n; if (!e.cancelable) return;
    if (e.target.closest && e.target.closest("[data-t]") || (racing() && !b)) e.preventDefault(); else if (dbl) { e.preventDefault(); if (b) b.click(); } }, NP);
  document.addEventListener("contextmenu", (e) => { if (racing()) e.preventDefault(); });
  // Rettung: Viewport neu setzen, und solange iOS nicht folgt, die Bühne auf den sichtbaren Ausschnitt verkleinern
  const meta = document.querySelector("meta[name=viewport]"), VP = "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"; if (meta) meta.content = VP;
  let fixN = 0, fitted = false, tm = 0;
  const fit = () => { const z = zoomed(); root.classList.toggle("kzoom", z && !racing()); const on = z && racing() && stage.classList.contains("kfull");
    if (on) { stage.style.transformOrigin = "0 0"; stage.style.transform = "translate(" + vv.offsetLeft + "px," + vv.offsetTop + "px) scale(" + 1 / vv.scale + ")"; fitted = true; }
    else if (fitted) { stage.style.transform = ""; stage.style.transformOrigin = ""; fitted = false; resize(); } };
  const fix = () => { fit(); if (!zoomed()) { fixN = 0; return; } if (meta && fixN < 6) { fixN++; meta.content = VP + (fixN % 2 ? ", shrink-to-fit=no" : ", height=device-height"); setTimeout(() => { meta.content = VP; resize(); fit(); }, 60); } };
  const soon = () => { fit(); clearTimeout(tm); tm = setTimeout(fix, 250); };
  if (vv) { vv.addEventListener("resize", soon); vv.addEventListener("scroll", soon); setInterval(() => { if (zoomed() || fitted) fix(); }, 1000); }
  addEventListener("orientationchange", () => { fixN = 0; for (const t of [350, 900]) setTimeout(() => { fix(); resize(); }, t); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { fixN = 0; setTimeout(fix, 300); } });
}

/* ---------- Test-Schnittstelle ---------- */
window.__kmot = { MOT, motRate, motV, motRev, motBake, get AC() { return AC; }, get snd() { return snd; }, get mus() { return mus; }, get bus() { return motBus; } };
window.__kprog = { get save() { return save; }, progUI, cupStart, stars, dayTasks, get CUP() { return CUP; }, TTT, setT(o) { Object.assign(TTT, o); } };
window.__kart3d = { get vo() { return typeof voBufs[save.sel] === "object"; }, voice, get voCur() { return voCur; }, get state() { return state; }, get me() { return me; }, get L() { return L; }, get track() { return trackId; }, racers, start, renderer, scene,
  dbg: {
    sim(sec, auto = true) { paused = true; autoMe = auto; if (state === "count") { count = 0; simStep(0.001, 0); } let now = 0; const n = Math.round(sec * 60); for (let i = 0; i < n && (state === "run" || state === "fin"); i++) { simStep(1 / 60, now); now += 16.7; } return { s: me.s, lap: me.lap, place: me.place, v: me.v, t: raceT, state, d: me.d, ais: racers.map((r) => Math.round(r.s)) }; },
    frame(cm) { if (cm !== undefined) camMode = cm; seedCam = true; render(0.016, performance.now()); },
    pause(v) { paused = v; }, keys, press, orbit(v, r) { orbit = v; if (r) orbR = r; }, show(id, yaw, t) { openKShow(id); if (yaw !== undefined) { KS.yaw = yaw; KS.idle = 0; } if (t) KS.t0 = performance.now() - t; kShowTick(0.016, performance.now()); draw(kShow, kCam); }, get kino() { return { KINO, fx: !!kFx, q: kQ, th: kTh }; }, kq(q) { kSetQ(q); }, kperf(a) { kPerf(a); return kQ; }, setState(s) { state = s; },
    useItem(it) { me.item = it; useItem(me); }, mode(m) { mode = m; setupRacers(); }, get ghost() { return ghost; }, superNow() { me.sup = 100; useSuper(me); }, giveSup() { me.sup = 100; }, track(id) { save.track = id; buildWorld(id); setupRacers(); trackPicker(); picker(); }
  } };
