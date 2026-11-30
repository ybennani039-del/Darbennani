// Dar Bennani — aperçu 3D réaliste de la mise en place (three.js, local).
// Écoute l'évènement "db:table" envoyé par app.js et met la scène à jour en direct.
import * as THREE from "./vendor/three.module.min.js";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const host = document.getElementById("table3d");
if (host && hasWebGL()) init();

function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

function init() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lite = /[?&]lite\b/.test(location.search) || (navigator.hardwareConcurrency || 8) <= 2;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  const mobile = matchMedia("(max-width:1020px)").matches;
  renderer.setPixelRatio(lite ? 1 : Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);
  host.classList.add("is-3d");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.background = new THREE.Color(0x2b0b12);
  scene.fog = new THREE.Fog(0x2b0b12, 5.5, 12);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 40);
  camera.position.set(2.9, 2.35, 3.3);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.72, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 2.2;
  controls.maxDistance = 6.5;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.38;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.55;
  controls.addEventListener("start", () => { controls.autoRotate = false; });
  setTimeout(() => { controls.autoRotate = false; }, 9000);

  // ---------- lumière ----------
  scene.add(new THREE.HemisphereLight(0xffe9dc, 0x2a0a10, 0.22));
  const key = new THREE.SpotLight(0xffe2c2, 30, 14, 0.62, 0.7, 1.6);
  key.position.set(1.6, 4.6, 1.2);
  key.target.position.set(0, 0.7, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 1536, mobile ? 1024 : 1536);
  key.shadow.bias = -0.0002;
  key.shadow.radius = 6;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffc3c8, 0.6);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  // ---------- sol ----------
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x241012, roughness: 0.38, metalness: 0.0, envMapIntensity: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------- matériaux partagés (couleurs animées) ----------
  const M = {
    cloth: new THREE.MeshPhysicalMaterial({ color: 0x5a1e2b, roughness: 0.78, sheen: 0.5, sheenRoughness: 0.45, sheenColor: new THREE.Color(0x5a1e2b), envMapIntensity: 0.35, side: THREE.DoubleSide }),
    clothDark: new THREE.MeshPhysicalMaterial({ color: 0x3a0f18, roughness: 0.85, sheen: 0.8, sheenRoughness: 0.6, side: THREE.DoubleSide }),
    charger: new THREE.MeshPhysicalMaterial({ color: 0xc9a36b, metalness: 1, roughness: 0.28 }),
    porcelain: new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
    rimGold: new THREE.MeshStandardMaterial({ color: 0xd4af6a, metalness: 1, roughness: 0.22 }),
    cutlery: new THREE.MeshStandardMaterial({ color: 0xd8b46c, metalness: 1, roughness: 0.18 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.22, clearcoat: 1, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }),
    napkin: new THREE.MeshPhysicalMaterial({ color: 0xf4ece2, roughness: 0.8, sheen: 0.4, envMapIntensity: 0.4 }),
    chairFrame: new THREE.MeshStandardMaterial({ color: 0xc9a36b, metalness: 0.9, roughness: 0.32 }),
    chairGhost: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, envMapIntensity: 1.4, depthWrite: false }),
    velvet: new THREE.MeshPhysicalMaterial({ color: 0x6b2433, roughness: 0.9, sheen: 0.7, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xc65a6c), envMapIntensity: 0.4 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x7a4a2e, roughness: 0.55 }),
    cushion: new THREE.MeshPhysicalMaterial({ color: 0xf1e2d6, roughness: 0.9, sheen: 0.4, envMapIntensity: 0.4 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd2ad66, metalness: 1, roughness: 0.25 }),
    wax: new THREE.MeshStandardMaterial({ color: 0xfbf3e4, roughness: 0.55, emissive: 0x2a1a08 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xffc46b }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x5f7a4f, roughness: 0.7, side: THREE.DoubleSide }),
    leafLight: new THREE.MeshStandardMaterial({ color: 0x8fa77c, roughness: 0.7, side: THREE.DoubleSide }),
    lanternGlow: new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa94d, emissiveIntensity: 2.2 }),
    tableBase: new THREE.MeshStandardMaterial({ color: 0x2a1410, roughness: 0.6 })
  };
  const flowerMats = ["#f7b6bb", "#f39aa5", "#fbd3d3", "#e98494", "#fff1ef", "#f6c9b8"].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.75, sheen: 1, sheenColor: new THREE.Color("#ffffff") }));

  // version allégée : pas de verre réfracté ni d'ombres (appareils lents)
  function goLite() {
    lite = true;
    renderer.shadowMap.enabled = false;
    renderer.setPixelRatio(1);
    [M.glass, M.chairGhost].forEach(m => { m.transmission = 0; m.opacity = 0.28; m.transparent = true; m.needsUpdate = true; });
    M.wax.transmission = 0; M.charger.transmission = 0;
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
    resize();
  }
  if (lite) queueMicrotask(goLite);

  // cibles de couleur (transition douce à chaque clic)
  const targets = new Map();
  const setColor = (mat, hex) => { targets.set(mat, new THREE.Color(hex)); };
  const stepColors = (k) => { targets.forEach((c, m) => { const col = m.isColor ? m : m.color; col.lerp(c, k); if (Math.abs(col.r - c.r) + Math.abs(col.g - c.g) + Math.abs(col.b - c.b) < 0.002) { col.copy(c); targets.delete(m); } }); };

  // ---------- géométries partagées ----------
  const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  const G = {
    charger: lathe([[0, 0], [0.152, 0], [0.163, 0.006], [0.166, 0.012], [0.16, 0.013], [0.15, 0.004], [0, 0.004]]),
    plate: lathe([[0, 0.012], [0.08, 0.012], [0.112, 0.022], [0.128, 0.028], [0.13, 0.031], [0.126, 0.031], [0.11, 0.025], [0.078, 0.016], [0, 0.016]]),
    plateRim: new THREE.TorusGeometry(0.128, 0.0016, 6, 64),
    goblet: lathe([[0, 0], [0.034, 0], [0.034, 0.003], [0.006, 0.006], [0.004, 0.07], [0.022, 0.085], [0.036, 0.12], [0.039, 0.16], [0.037, 0.161], [0.034, 0.122], [0.02, 0.088], [0, 0.08]], 32),
    flute: lathe([[0, 0], [0.03, 0], [0.03, 0.003], [0.005, 0.006], [0.0035, 0.09], [0.018, 0.11], [0.025, 0.2], [0.024, 0.201], [0.0165, 0.112], [0, 0.104]], 32),
    knife: new THREE.BoxGeometry(0.014, 0.004, 0.21),
    fork: new THREE.BoxGeometry(0.016, 0.004, 0.19),
    napkin: new THREE.BoxGeometry(0.095, 0.012, 0.17),
    napkinBand: new THREE.TorusGeometry(0.026, 0.004, 8, 28),
    leg: new THREE.CylinderGeometry(0.016, 0.013, 0.46, 12),
    post: new THREE.CylinderGeometry(0.013, 0.015, 0.52, 12),
    spindle: new THREE.CylinderGeometry(0.0065, 0.0065, 0.4, 8),
    flame: new THREE.ConeGeometry(0.009, 0.03, 10),
    sphere: new THREE.SphereGeometry(1, 20, 14),
    petal: new THREE.IcosahedronGeometry(1, 1)
  };

  // ---------- groupes reconstruits selon les choix ----------
  const tableGroup = new THREE.Group(), settingsGroup = new THREE.Group(), chairsGroup = new THREE.Group(), centerGroup = new THREE.Group();
  scene.add(tableGroup, settingsGroup, chairsGroup, centerGroup);
  const flames = [];
  const clear = (g) => { g.traverse(o => { if (o.isMesh && o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); }); g.clear(); };
  const mesh = (geo, mat, cast = true, recv = false) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };

  // nappe ronde avec plis
  function buildRound() {
    const R = 0.92, H = 0.765, drop = H - 0.01;
    const top = mesh(new THREE.CircleGeometry(R, 96), M.cloth, false, true);
    top.rotation.x = -Math.PI / 2; top.position.y = H;
    const skirtGeo = new THREE.CylinderGeometry(R + 0.004, R + 0.11, drop, 220, 30, true);
    const p = skirtGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const t = 1 - (v.y + drop / 2) / drop;                  // 0 en haut, 1 au sol
      const a = Math.atan2(v.z, v.x);
      const fold = Math.sin(a * 26) * 0.022 * Math.pow(t, 1.4) + Math.sin(a * 9 + 1.3) * 0.01 * t;
      const r = Math.hypot(v.x, v.z) + fold;
      p.setXYZ(i, Math.cos(a) * r, v.y, Math.sin(a) * r);
    }
    skirtGeo.computeVertexNormals();
    const skirt = mesh(skirtGeo, M.cloth, true, true); skirt.position.y = H - drop / 2;
    const edge = mesh(new THREE.TorusGeometry(R + 0.002, 0.006, 8, 160), M.cloth, false);
    edge.rotation.x = Math.PI / 2; edge.position.y = H - 0.004;
    tableGroup.add(top, skirt, edge);
    const seats = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; seats.push({ x: Math.cos(a), z: Math.sin(a), a }); }
    return { seats: seats.map(s => ({ px: s.x * 0.66, pz: s.z * 0.66, cx: s.x * 1.22, cz: s.z * 1.22, rot: -s.a - Math.PI / 2 })), centers: [[0, 0]], H, axis: "round" };
  }

  // table impériale (longue) avec nappe tombante
  function buildImperial() {
    const L = 3.0, W = 1.1, H = 0.765, drop = H - 0.01;
    const top = mesh(new THREE.PlaneGeometry(L, W), M.cloth, false, true);
    top.rotation.x = -Math.PI / 2; top.position.y = H;
    tableGroup.add(top);
    const side = (len, x, z, ry) => {
      const g = new THREE.PlaneGeometry(len + 0.02, drop, 160, 24), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i), py = p.getY(i), t = 1 - (py + drop / 2) / drop;
        p.setZ(i, Math.sin(px * 38) * 0.016 * Math.pow(t, 1.3) + t * 0.06);
      }
      g.computeVertexNormals();
      const m = mesh(g, M.cloth, true, true); m.position.set(x, H - drop / 2, z); m.rotation.y = ry; tableGroup.add(m);
    };
    side(L, 0, W / 2, 0); side(L, 0, -W / 2, Math.PI); side(W, L / 2, 0, Math.PI / 2); side(W, -L / 2, 0, -Math.PI / 2);
    const seats = [];
    [-1.05, -0.35, 0.35, 1.05].forEach(x => { seats.push({ px: x, pz: 0.36, cx: x, cz: 0.95, rot: Math.PI }); seats.push({ px: x, pz: -0.36, cx: x, cz: -0.95, rot: 0 }); });
    seats.push({ px: 1.28, pz: 0, cx: 1.85, cz: 0, rot: -Math.PI / 2 }, { px: -1.28, pz: 0, cx: -1.85, cz: 0, rot: Math.PI / 2 });
    return { seats, centers: [[-0.75, 0], [0, 0], [0.75, 0]], H, axis: "long" };
  }

  function buildSetting(s, H) {
    const g = new THREE.Group();
    g.position.set(s.px, H + 0.001, s.pz);
    g.rotation.y = s.rot + Math.PI;
    const ch = mesh(G.charger, M.charger, true, true);
    const pl = mesh(G.plate, M.porcelain, true, true);
    const rimLine = mesh(G.plateRim, M.rimGold, false); rimLine.rotation.x = Math.PI / 2; rimLine.position.y = 0.03;
    const nap = mesh(G.napkin, M.napkin); nap.position.set(0, 0.024, 0.01); nap.rotation.set(0.04, 0.35, 0);
    const band = mesh(G.napkinBand, M.rimGold, false); band.position.set(0, 0.03, 0.01); band.rotation.set(Math.PI / 2, 0, 0.35); band.scale.set(1.9, 1, 0.5);
    const k = mesh(G.knife, M.cutlery); k.position.set(0.19, 0.003, 0);
    const k2 = mesh(G.knife, M.cutlery); k2.position.set(0.212, 0.003, 0);
    const f = mesh(G.fork, M.cutlery); f.position.set(-0.19, 0.003, 0);
    const f2 = mesh(G.fork, M.cutlery); f2.position.set(-0.212, 0.003, 0);
    const gb = mesh(G.goblet, M.glass, false); gb.position.set(0.17, 0, -0.2);
    const fl = mesh(G.flute, M.glass, false); fl.position.set(0.25, 0, -0.14);
    g.add(ch, pl, rimLine, nap, band, k, k2, f, f2, gb, fl);
    settingsGroup.add(g);
  }

  function buildChair(s, type) {
    const g = new THREE.Group();
    g.position.set(s.cx, 0, s.cz);
    g.rotation.y = s.rot + Math.PI;
    const frame = type === "chiavari" ? M.chairGhost : type === "bois" ? M.wood : type === "velours" ? M.wood : M.chairFrame;
    const SH = 0.46, sw = 0.42;
    if (type === "velours") {
      const seat = mesh(new THREE.BoxGeometry(sw + 0.04, 0.1, sw + 0.02), M.velvet); seat.position.y = SH;
      const back = mesh(new THREE.BoxGeometry(sw + 0.02, 0.56, 0.07), M.velvet);
      back.position.set(0, SH + 0.33, 0.215); back.rotation.x = -0.12;
      const crest = mesh(new THREE.CylinderGeometry(0.035, 0.035, sw + 0.02, 20), M.velvet);
      crest.rotation.z = Math.PI / 2; crest.position.set(0, SH + 0.61, 0.25);
      g.add(crest);
      g.add(seat, back);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const l = mesh(G.leg, frame); l.position.set(x * 0.19, SH / 2 - 0.02, z * 0.19); g.add(l); });
    } else {
      [[-1, -1], [1, -1]].forEach(([x, z]) => { const l = mesh(G.leg, frame); l.position.set(x * 0.19, SH / 2, z * 0.19); g.add(l); });
      [-1, 1].forEach(x => { const p = mesh(G.post, frame); p.scale.y = 1.8; p.position.set(x * 0.19, SH / 2 + 0.24, 0.19); g.add(p); });
      const seat = mesh(new THREE.BoxGeometry(sw, 0.035, sw), frame); seat.position.y = SH;
      const cush = mesh(new THREE.BoxGeometry(sw - 0.03, 0.045, sw - 0.03), type === "chiavari" ? M.cushion : M.cushion); cush.position.y = SH + 0.04;
      const railTop = mesh(new THREE.BoxGeometry(sw + 0.02, 0.05, 0.03), frame); railTop.position.set(0, SH + 0.47, 0.19);
      const railMid = mesh(new THREE.BoxGeometry(sw, 0.025, 0.025), frame); railMid.position.set(0, SH + 0.1, 0.19);
      g.add(seat, cush, railTop, railMid);
      const n = type === "bois" ? 3 : 5;
      for (let i = 0; i < n; i++) {
        if (type === "bois") { const sl = mesh(new THREE.BoxGeometry(sw, 0.03, 0.018), frame); sl.position.set(0, SH + 0.2 + i * 0.09, 0.19); g.add(sl); }
        else { const sp = mesh(G.spindle, frame); sp.scale.y = 0.85; sp.position.set(-0.12 + i * 0.06, SH + 0.28, 0.19); g.add(sp); }
      }
    }
    chairsGroup.add(g);
  }

  function addFlame(parent, x, y, z, light) {
    const fl = mesh(G.flame, M.flame, false); fl.position.set(x, y + 0.015, z); parent.add(fl);
    flames.push(fl);
    if (light) { const pl = new THREE.PointLight(0xffb259, 0.55, 1.6, 2); pl.position.set(x, y + 0.05, z); parent.add(pl); flames.push(pl); }
  }
  function candle(parent, x, z, h, r, H, light) {
    const c = mesh(new THREE.CylinderGeometry(r, r, h, 24), M.wax); c.position.set(x, H + h / 2, z); parent.add(c);
    addFlame(parent, x, H + h, z, light);
  }

  function buildCenter(type, cx, cz, H, small) {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); const s = small ? 0.72 : 1;
    if (type === "fleurs") {
      const stand = mesh(lathe([[0, 0], [0.08, 0], [0.02, 0.02], [0.015, 0.14], [0.11, 0.17], [0.12, 0.18], [0, 0.18]], 40), M.gold);
      stand.position.y = H; stand.scale.setScalar(s); g.add(stand);
      const top = H + 0.18 * s, rnd = mulberry(7 + Math.round(cx * 10));
      for (let i = 0; i < 34; i++) {
        const u = rnd() * Math.PI * 2, v = rnd() * 0.5, rr = 0.2 * s;
        const x = Math.cos(u) * Math.sin(v * Math.PI) * rr, z = Math.sin(u) * Math.sin(v * Math.PI) * rr, y = Math.cos(v * Math.PI) * rr * 0.8;
        const f = mesh(G.petal, flowerMats[i % flowerMats.length]); const sc = (0.045 + rnd() * 0.03) * s;
        f.scale.set(sc, sc * 0.75, sc); f.position.set(x, top + y, z); f.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(f);
      }
      for (let i = 0; i < 26; i++) {
        const u = rnd() * Math.PI * 2, rr = (0.2 + rnd() * 0.09) * s;
        const l = mesh(G.sphere, i % 2 ? M.leaf : M.leafLight); l.scale.set(0.05 * s, 0.006, 0.022 * s);
        l.position.set(Math.cos(u) * rr, top - 0.02 + rnd() * 0.06, Math.sin(u) * rr); l.rotation.set(0, -u, 0.3 - rnd() * 0.6); g.add(l);
      }
    } else if (type === "chandeliers") {
      const base = mesh(lathe([[0, 0], [0.09, 0], [0.1, 0.012], [0.04, 0.03], [0.022, 0.05], [0.014, 0.42], [0.03, 0.44], [0.012, 0.46], [0, 0.46]], 40), M.gold);
      base.position.y = H; base.scale.setScalar(s); g.add(base);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2, R = 0.17 * s, y0 = H + 0.34 * s;
        const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(0, y0, 0), new THREE.Vector3(Math.cos(a) * R * 0.3, y0 - 0.08 * s, Math.sin(a) * R * 0.3), new THREE.Vector3(Math.cos(a) * R, y0 - 0.06 * s, Math.sin(a) * R), new THREE.Vector3(Math.cos(a) * R, y0 + 0.06 * s, Math.sin(a) * R));
        g.add(mesh(new THREE.TubeGeometry(curve, 24, 0.007, 8), M.gold));
        const cup = mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.025, 20), M.gold); cup.position.set(Math.cos(a) * R, y0 + 0.07 * s, Math.sin(a) * R); g.add(cup);
        candle(g, Math.cos(a) * R, Math.sin(a) * R, 0.16 * s, 0.011, y0 + 0.08 * s - 0, i === 0);
      }
      candle(g, 0, 0, 0.18 * s, 0.012, H + 0.46 * s, true);
    } else if (type === "lanternes") {
      [[0, 0, 0.36], [0.17, 0.1, 0.24], [-0.15, -0.12, 0.2]].forEach(([x, z, h], i) => {
        const hh = h * s, w = 0.08 * s * (h / 0.36 + 0.4);
        const body = mesh(new THREE.CylinderGeometry(w, w, hh * 0.62, 8, 1, true), M.gold); body.position.set(x * s, H + hh * 0.36, z * s);
        const glow = mesh(new THREE.CylinderGeometry(w * 0.82, w * 0.82, hh * 0.58, 8), M.lanternGlow); glow.position.copy(body.position);
        const dome = mesh(new THREE.SphereGeometry(w * 1.02, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.gold); dome.scale.y = 0.9; dome.position.set(x * s, H + hh * 0.67, z * s);
        const foot = mesh(new THREE.CylinderGeometry(w * 1.05, w * 1.12, 0.02, 8), M.gold); foot.position.set(x * s, H + 0.01, z * s);
        g.add(body, glow, dome, foot);
        if (i === 0) { const pl = new THREE.PointLight(0xffa651, 0.9, 2.2, 2); pl.position.set(x * s, H + hh * 0.4, z * s); g.add(pl); flames.push(pl); }
      });
    } else if (type === "bougies") {
      [[0, 0, 0.22, 0.04], [0.12, 0.05, 0.15, 0.035], [-0.1, 0.08, 0.12, 0.032], [0.05, -0.12, 0.1, 0.03], [-0.13, -0.08, 0.17, 0.035]].forEach(([x, z, h, r], i) => candle(g, x * s, z * s, h * s, r, H, i < 2));
      const rnd = mulberry(11);
      for (let i = 0; i < 18; i++) { const u = rnd() * Math.PI * 2, rr = (0.22 + rnd() * 0.1) * s; const p = mesh(G.sphere, flowerMats[i % 3]); p.scale.set(0.02, 0.003, 0.016); p.position.set(Math.cos(u) * rr, H + 0.003, Math.sin(u) * rr); p.rotation.y = rnd() * 3; g.add(p); }
    } else { // verdure
      const rnd = mulberry(3), long = small;
      for (let i = 0; i < 70; i++) {
        const t = i / 70, u = t * Math.PI * 2;
        const x = long ? (t - 0.5) * 0.7 : Math.cos(u) * 0.24, z = long ? Math.sin(t * 20) * 0.04 : Math.sin(u) * 0.24;
        const l = mesh(G.sphere, i % 3 ? M.leaf : M.leafLight); l.scale.set(0.045, 0.006, 0.016);
        l.position.set(x + (rnd() - 0.5) * 0.04, H + 0.02 + rnd() * 0.03, z + (rnd() - 0.5) * 0.04); l.rotation.set(rnd() * 0.6, rnd() * 3, rnd() * 0.6); g.add(l);
      }
      [[0, 0], [0.12, 0.08], [-0.12, -0.06]].forEach(([x, z], i) => candle(g, x * s, z * s, 0.05, 0.025, H, i === 0));
    }
    centerGroup.add(g);
  }

  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- application de l'état ----------
  let last = {};
  function apply(st) {
    if (!st) return;
    const layoutKey = st.table + "|" + st.center + "|" + st.chair.id;
    if (layoutKey !== last.layoutKey) {
      [tableGroup, settingsGroup, chairsGroup, centerGroup].forEach(clear);
      flames.length = 0;
      const lay = st.table === "imperiale" ? buildImperial() : buildRound();
      lay.seats.forEach(s => { buildSetting(s, lay.H); buildChair(s, st.chair.id); });
      lay.centers.forEach(([x, z]) => buildCenter(st.center, x, z, lay.H, lay.axis === "long"));
      if (st.table === "imperiale") { camera.position.set(3.6, 2.6, 3.4); } else if (last.table === "imperiale") { camera.position.set(2.9, 2.35, 3.3); }
      last.layoutKey = layoutKey; last.table = st.table;
      renderer.shadowMap.needsUpdate = true;
    }
    setColor(M.cloth, st.linen.c);
    targets.set(M.cloth.sheenColor, new THREE.Color(st.linen.c));
    setColor(M.clothDark, st.linen.d);
    const p = st.plate;
    const metal = ["or", "argent"].includes(p.id);
    M.charger.metalness = metal ? 1 : 0;
    M.charger.roughness = metal ? 0.28 : p.id === "poterie" ? 0.85 : 0.2;
    M.charger.transmission = 0;
    M.charger.transparent = p.id === "ambre"; M.charger.opacity = p.id === "ambre" ? 0.75 : 1;
    M.charger.thickness = 0.01;
    M.charger.clearcoat = p.id === "blanc" ? 1 : 0;
    setColor(M.charger, p.id === "blanc" ? "#fbf6ee" : p.c);
    setColor(M.porcelain, p.in);
    setColor(M.rimGold, p.id === "argent" ? "#d9dde2" : p.id === "poterie" ? "#8a4a2a" : "#d4af6a");
    setColor(M.cutlery, p.id === "argent" ? "#e2e5ea" : "#d8b46c");
    setColor(M.glass, p.id === "ambre" ? "#f0b56a" : "#ffffff");
    const darkLinen = ["bordeaux", "emeraude"].includes(st.linen.id);
    setColor(M.napkin, darkLinen ? "#f4ece2" : st.linen.id === "blush" ? "#c96d7d" : "#6b2433");
    setColor(M.chairFrame, st.chair.id === "napoleon" ? "#c9a36b" : "#c9a36b");
    setColor(M.cushion, darkLinen ? "#f1e2d6" : st.linen.id === "blush" ? "#f4c9c6" : "#efe4d6");
    wake();
  }

  // ---------- boucle de rendu (pause hors écran) ----------
  let visible = false, idleFrames = 0, raf = 0, slow = 0;
  const clock = new THREE.Clock();
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function frame() {
    raf = 0;
    if (!visible || document.hidden || !host.offsetParent) return;
    const t = clock.getElapsedTime();
    stepColors(0.14);
    flames.forEach((f, i) => { const n = 0.88 + Math.sin(t * 9 + i * 1.7) * 0.06 + Math.sin(t * 23 + i) * 0.04; if (f.isLight) f.intensity = (f.userData.base ??= f.intensity) * n; else f.scale.set(1, n, 1); });
    const moving = controls.update();
    const t0 = performance.now();
    renderer.render(scene, camera);
    window.__db3dFrames = (window.__db3dFrames || 0) + 1;
    const dt = performance.now() - t0;
    if (!lite && dt > 60 && ++slow > 3) goLite();
    if (moving || controls.autoRotate || targets.size) idleFrames = 0; else idleFrames++;
    if (idleFrames < 45) raf = requestAnimationFrame(frame);
  }
  function wake() { idleFrames = 0; if (!raf) raf = requestAnimationFrame(frame); }
  controls.addEventListener("change", wake);
  new ResizeObserver(() => { resize(); wake(); }).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }, { threshold: 0.05 }).observe(host);
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("db:table", e => apply(e.detail));
  window.__db3dShot = () => { stepColors(1); controls.update(); renderer.render(scene, camera); return renderer.domElement.toDataURL("image/jpeg", 0.9); };
  resize();
  apply(window.__dbTable);
}
