// Exploded view réaliste : clavier 65 % Hall Effect modélisé en WebGL.
// Matériaux PBR, reflets d'environnement, ombres douces, RGB animé et bloom.
// La caméra et l'explosion suivent le scroll avec un amorti cinématique.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1],
];
const LEGENDS = [
  ['ESC', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', '⌫', '`'],
  ['TAB', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\', 'DEL'],
  ['CAPS', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'ENTER', 'PGUP'],
  ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'SHIFT', '↑', 'PGDN'],
  ['CTRL', 'WIN', 'ALT', '', 'ALT', 'FN', '←', '↓', '→'],
];
const ACCENT = new Set(['ESC', 'ENTER', 'W', 'A', 'S', 'D']);
const MOD = new Set(['TAB', 'CAPS', 'SHIFT', 'CTRL', 'WIN', 'ALT', 'FN', '⌫', '`', 'DEL', 'PGUP', 'PGDN', '↑', '←', '↓', '→', '']);

// hauteur (assemblé) et levée (explosé) de chaque couche
const LAYERS = {
  case: { y: 0, lift: 0 },
  pcb: { y: 0.42, lift: 1.9 },
  plate: { y: 0.72, lift: 3.7 },
  switches: { y: 0.72, lift: 5.6 },
  caps: { y: 1.2, lift: 7.8 },
};

const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

// getProgress() → { intro, p } : intro 0→1 pendant que le hero sort de l'écran,
// p 0→1 dans la section « exploded view ».
export function initKeyboard(canvas, getProgress) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return false; }
  const mobile = matchMedia('(max-width: 820px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 300);
  let fitW = 1, fitH = 1;

  // ---------- lumières
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a0d05, 0.35));
  const key = new THREE.DirectionalLight(0xfff1e0, 1.5);
  key.position.set(-6, 14, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.PointLight(0xff6a1a, 22, 30, 1.6);
  rim.position.set(7, 4, -5);
  scene.add(rim);
  const fill = new THREE.PointLight(0x4f7dff, 10, 30, 1.8);
  fill.position.set(-9, 3, 4);
  scene.add(fill);

  // sol qui ne reçoit que l'ombre
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.55 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  ground.receiveShadow = true;
  scene.add(ground);

  // tapis XXL à motif topographique (comme sur les setups Vortex)
  const mat = new THREE.Mesh(
    new RoundedBoxGeometry(46, 0.06, 22, 3, 0.03),
    new THREE.MeshStandardMaterial({ map: topoTexture(), roughness: 0.92, metalness: 0 })
  );
  mat.position.set(-4, -0.02, 2);
  mat.receiveShadow = true;
  scene.add(mat);

  // décor de fond (rendu dans la scène : le bloom rend le canvas opaque)
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: backdropTexture(), toneMapped: false, depthWrite: false }));
  backdrop.position.set(0, 12, -30);
  scene.add(backdrop);

  // poussière lumineuse qui flotte dans le faisceau
  const DUST = mobile ? 260 : 520;
  const dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 34;
    dustPos[i * 3 + 1] = Math.random() * 14;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    dustSeed[i] = Math.random() * 100;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    map: dotTexture(), size: 0.09, sizeAttenuation: true, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, color: 0xffa060, opacity: 0.75, toneMapped: false,
  }));
  scene.add(dust);

  const kb = new THREE.Group();
  scene.add(kb);
  const groups = {};
  for (const k of Object.keys(LAYERS)) { groups[k] = new THREE.Group(); groups[k].position.y = LAYERS[k].y; kb.add(groups[k]); }

  // ---------- positions des touches
  const W = 15, D = 5, GAP = 0.06;
  const keys = [];
  ROWS.forEach((row, r) => {
    let x = -W / 2;
    row.forEach((w, i) => {
      keys.push({ x: x + w / 2, z: -D / 2 + r + 0.5, w, legend: LEGENDS[r][i], r, i });
      x += w;
    });
  });

  // ---------- boîtier (aluminium anodisé)
  const alu = new THREE.MeshPhysicalMaterial({ color: 0x18181d, metalness: 0.85, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(W + 0.9, 0.36, D + 0.9, 5, 0.16), alu);
  base.position.y = 0.18;
  const frameShape = roundedRect(W + 0.9, D + 0.9, 0.42);
  frameShape.holes.push(roundedRect(W + 0.12, D + 0.12, 0.12));
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 10 });
  frameGeo.rotateX(-Math.PI / 2);
  const frame = new THREE.Mesh(frameGeo, alu);
  frame.position.y = 0.32;
  // liseré orange lumineux à l'avant
  const strip = new THREE.Mesh(new THREE.BoxGeometry(W - 1, 0.035, 0.03), new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff6a1a, emissiveIntensity: 3 }));
  strip.position.set(0, 0.42, (D + 0.9) / 2 + 0.05);
  // pieds
  for (const sx of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.9 }));
    foot.position.set(sx * (W / 2 - 0.6), 0.02, -D / 2 + 0.3);
    groups.case.add(foot);
  }
  [base, frame].forEach((m) => { m.castShadow = m.receiveShadow = true; });
  groups.case.add(base, frame, strip);

  // ---------- PCB
  const pcb = new THREE.Mesh(
    new RoundedBoxGeometry(W - 0.05, 0.06, D - 0.05, 2, 0.03),
    new THREE.MeshStandardMaterial({ map: pcbTexture(keys, W, D), roughness: 0.55, metalness: 0.2 })
  );
  pcb.castShadow = pcb.receiveShadow = true;
  groups.pcb.add(pcb);
  // LEDs RGB (une par touche) → elles brillent grâce au bloom
  const ledMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.05, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), keys.length);
  const m4 = new THREE.Matrix4();
  keys.forEach((k, i) => { m4.makeTranslation(k.x, 0.05, k.z - 0.28); ledMesh.setMatrixAt(i, m4); ledMesh.setColorAt(i, new THREE.Color(0xff6a1a)); });
  groups.pcb.add(ledMesh);

  // ---------- plate alu avec découpes
  const plateShape = roundedRect(W - 0.04, D - 0.04, 0.08);
  keys.forEach((k) => plateShape.holes.push(rectPath(k.x, -k.z, 0.74, 0.74)));
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.08, bevelEnabled: false, curveSegments: 4 });
  plateGeo.rotateX(-Math.PI / 2);
  const plate = new THREE.Mesh(plateGeo, new THREE.MeshPhysicalMaterial({ color: 0xc2c6cf, metalness: 1, roughness: 0.28, clearcoat: 0.3 }));
  plate.castShadow = plate.receiveShadow = true;
  groups.plate.add(plate);

  // ---------- switches magnétiques (instanciés)
  const n = keys.length;
  const housingBottom = new THREE.InstancedMesh(new RoundedBoxGeometry(0.72, 0.26, 0.72, 2, 0.04), new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.6 }), n);
  const housingTop = new THREE.InstancedMesh(new RoundedBoxGeometry(0.7, 0.22, 0.7, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.4, depthWrite: false }), n);
  const stemA = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.24, 0.07), new THREE.MeshStandardMaterial({ color: 0xff6a1a, roughness: 0.35, emissive: 0xff4a00, emissiveIntensity: 0.25 }), n);
  const stemB = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.24, 0.26), stemA.material, n);
  const magnet = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 20), new THREE.MeshStandardMaterial({ color: 0xd8dbe2, metalness: 1, roughness: 0.2 }), n);
  keys.forEach((k, i) => {
    m4.makeTranslation(k.x, -0.05, k.z); housingBottom.setMatrixAt(i, m4);
    m4.makeTranslation(k.x, 0.19, k.z); housingTop.setMatrixAt(i, m4);
    m4.makeTranslation(k.x, 0.42, k.z); stemA.setMatrixAt(i, m4); stemB.setMatrixAt(i, m4);
    m4.makeTranslation(k.x, -0.22, k.z); magnet.setMatrixAt(i, m4);
  });
  [housingBottom, housingTop, stemA, stemB, magnet].forEach((m) => { m.castShadow = true; groups.switches.add(m); });

  // ---------- keycaps PBT double-shot
  const capMat = {
    dark: new THREE.MeshPhysicalMaterial({ color: 0x1e1e23, roughness: 0.78 }),
    light: new THREE.MeshPhysicalMaterial({ color: 0xa9aab2, roughness: 0.78 }),
    accent: new THREE.MeshPhysicalMaterial({ color: 0xe8500c, roughness: 0.66 }),
  };
  const capGeos = {};
  const capGeo = (w) => (capGeos[w] ||= taperedCap(w - GAP * 2, 1 - GAP * 2, 0.42));
  const caps = [];
  keys.forEach((k) => {
    const kind = ACCENT.has(k.legend) ? 'accent' : MOD.has(k.legend) ? 'light' : 'dark';
    const cap = new THREE.Mesh(capGeo(k.w), capMat[kind]);
    cap.position.set(k.x, 0, k.z);
    cap.castShadow = cap.receiveShadow = true;
    if (k.legend) {
      const lg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(k.w, 1.4) * 0.62, 0.62), legendMat(k.legend, kind));
      lg.rotation.x = -Math.PI / 2;
      lg.position.set(0, 0.425, 0.02);
      cap.add(lg);
    }
    cap.userData = { press: 0, base: 0 };
    groups.caps.add(cap);
    caps.push(cap);
  });

  // ---------- post-process : bloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.45, 0.35, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    size.w = w; size.h = h;
  }
  const size = { w: 1, h: 1 };
  // cadrage : A = hero (clavier à droite / en bas), B = vue éclatée (à gauche / en bas)
  function frameLayout(k) {
    const { w, h } = size;
    const L = w > 1080
      ? { ax: -0.22, ay: -0.04, afw: 0.64, afh: 1, bx: 0.2, by: 0, bfw: 0.6, bfh: 1 }
      : { ax: 0, ay: -0.04, afw: 1, afh: 0.3, bx: 0, by: -0.15, bfw: 1, bfh: 0.66 };
    const m = THREE.MathUtils.lerp;
    camera.setViewOffset(w, h, w * m(L.ax, L.bx, k), h * m(L.ay, L.by, k), w, h);
    fitW = m(L.afw, L.bfw, k); fitH = m(L.afh, L.bfh, k);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px' }).observe(canvas);

  const mouse = new THREE.Vector2(), mouseT = new THREE.Vector2();
  addEventListener('pointermove', (e) => mouseT.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });

  let p = 0, intro = 0;
  const color = new THREE.Color();
  const clock = new THREE.Clock();
  let typeTimer = 0;

  function frame_(force) {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const prog = getProgress();
    const target = prog.p;
    intro += (prog.intro - intro) * (force ? 1 : 1 - Math.pow(0.004, dt));
    const k = smooth(0, 1, intro);
    frameLayout(k);
    // amorti doux, sans palier : le mouvement reste continu
    p += (target - p) * (force ? 1 : 1 - Math.pow(0.05, dt));
    mouse.lerp(mouseT, 0.05);

    // toutes les couches se séparent en même temps, d'un seul mouvement.
    // chaque couche monte proportionnellement à sa hauteur → les écarts
    // ne font que grandir, aucune couche ne traverse l'autre
    const ex = smooth(0.05, 0.8, p);
    ['pcb', 'plate', 'switches', 'caps'].forEach((k) => { groups[k].position.y = LAYERS[k].y + ex * LAYERS[k].lift; });

    // flottement léger
    // dans le hero : le clavier flotte et se balance ; ensuite il se pose
    const sway = 1 - k;
    kb.position.y = Math.sin(t * 0.8) * 0.05 * sway; // respiration très légère
    // angle fixe : pas de rotation automatique, juste une légère parallaxe souris
    kb.rotation.y = (mobile ? -0.95 : -0.3) + mouse.x * 0.06; // mobile : vue 3/4, le clavier remplit l'écran
    kb.rotation.x = mouse.y * 0.02;

    // caméra : plan rasant → plongée 3/4 qui recule
    const ang = mobile ? THREE.MathUtils.lerp(0.6, 0.62, ex) : THREE.MathUtils.lerp(0.42, 0.5, ex);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const needW = (mobile ? THREE.MathUtils.lerp(15.5, 15.5, ex) : THREE.MathUtils.lerp(18.5, 19.5, ex)) / 2 / (tanV * camera.aspect * fitW);
    const stackH = groups.caps.position.y + 2.2; // hauteur réelle de la pile
    const needH = Math.max(4.5, stackH * 1.05) / 2 / (tanV * fitH);
    const dist = Math.max(needW, needH) * 1.14;
    camera.position.set(Math.sin(-0.2) * dist * Math.cos(ang), Math.sin(ang) * dist, Math.cos(-0.2) * dist * Math.cos(ang));
    camera.lookAt(0, Math.max(0.6, groups.caps.position.y * 0.5), 0);

    // vague RGB qui traverse le clavier
    keys.forEach((k, i) => {
      color.setHSL((0.03 + 0.05 * Math.sin(k.x * 0.35 - t * 2.2) + k.r * 0.008 + 1) % 1, 1, 0.5).multiplyScalar(2.2);
      ledMesh.setColorAt(i, color);
    });
    ledMesh.instanceColor.needsUpdate = true;

    // frappe réaliste quand le clavier est assemblé
    typeTimer -= dt;
    if (ex < 0.08 && typeTimer <= 0) {
      const c = caps[(Math.random() * caps.length) | 0];
      c.userData.press = 1;
      typeTimer = 0.07 + Math.random() * 0.16;
    }
    caps.forEach((c) => { c.userData.press *= 0.82; c.position.y = -c.userData.press * 0.16; });

    rim.intensity = 22 + Math.sin(t * 1.4) * 5;
    const dp = dustGeo.attributes.position;
    for (let i = 0; i < DUST; i++) {
      let y = dp.getY(i) + dt * 0.18;
      if (y > 14) y = 0;
      dp.setY(i, y);
      dp.setX(i, dp.getX(i) + Math.sin(t * 0.3 + dustSeed[i]) * dt * 0.05);
    }
    dp.needsUpdate = true;
    composer.render();
  }

  // compile les shaders avant la 1re image, puis fondu d'apparition
  renderer.compile(scene, camera);
  let first = true;
  (function loop() {
    requestAnimationFrame(loop);
    if (visible) { frame_(); if (first) { first = false; canvas.classList.add('ready'); window.__kbReady = performance.now(); } }
  })();
  return { renderNow: () => frame_(true) };
}

// ---------------------------------------------------------------- helpers
function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function rectPath(cx, cy, w, h) {
  const p = new THREE.Path();
  p.moveTo(cx - w / 2, cy - h / 2); p.lineTo(cx - w / 2, cy + h / 2); p.lineTo(cx + w / 2, cy + h / 2); p.lineTo(cx + w / 2, cy - h / 2); p.closePath();
  return p;
}

// keycap au profil légèrement conique (haut plus petit que la base)
function taperedCap(w, d, h) {
  const g = new RoundedBoxGeometry(w, h, d, 4, 0.09);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + h / 2) / h; // 0 bas → 1 haut
    const k = 1 - t * 0.14;
    pos.setX(i, pos.getX(i) * (w > 1.5 ? 1 - t * 0.14 / w : k));
    pos.setZ(i, pos.getZ(i) * k - t * 0.03);
  }
  g.computeVertexNormals();
  g.translate(0, h / 2, 0);
  return g;
}

const legendCache = {};
function legendMat(text, kind) {
  const id = text + kind;
  if (legendCache[id]) return legendCache[id];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = kind === 'dark' ? '#e9e9ee' : kind === 'accent' ? '#2a0c00' : '#2b2b31';
  x.font = `700 ${text.length > 2 ? 30 : 52}px "Space Grotesk", system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return (legendCache[id] = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: kind === 'dark' ? 0.85 : 0.9 }));
}

function pcbTexture(keys, W, D) {
  const S = 80; // px par unité
  const c = document.createElement('canvas');
  c.width = W * S; c.height = D * S;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, '#0b2a1c'); g.addColorStop(1, '#06170f');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  // pistes
  x.strokeStyle = 'rgba(214,170,80,.55)'; x.lineWidth = 3;
  for (let i = 0; i < 70; i++) {
    x.beginPath();
    let px = Math.random() * c.width, py = Math.random() * c.height;
    x.moveTo(px, py);
    for (let s = 0; s < 4; s++) {
      if (s % 2) px += (Math.random() - 0.5) * 500; else py += (Math.random() - 0.5) * 260;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  // pastilles et capteurs hall par touche
  keys.forEach((k) => {
    const cx = (k.x + W / 2) * S, cy = (k.z + D / 2) * S;
    x.fillStyle = '#d4b062';
    [[-30, -20], [30, -20]].forEach(([dx, dy]) => { x.beginPath(); x.arc(cx + dx, cy + dy, 9, 0, 7); x.fill(); });
    x.fillStyle = '#111';
    x.fillRect(cx - 14, cy - 10, 28, 20);
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2;
    x.strokeRect(cx - 50, cy - 50, 100, 100);
  });
  x.fillStyle = 'rgba(255,255,255,.55)';
  x.font = '600 40px "Space Grotesk", sans-serif';
  x.fillText('VORTEX · HE-65 · REV 2.0', 40, c.height - 24);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// lignes de niveau (marching squares sur un champ de bruit lisse)
function topoTexture() {
  const W = 2048, H = 980, GX = 180, GY = 86;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#121216'; x.fillRect(0, 0, W, H);
  const blobs = Array.from({ length: 16 }, () => ({ x: Math.random() * GX, y: Math.random() * GY, r: 10 + Math.random() * 28, a: (Math.random() - 0.4) * 2 }));
  const f = (i, j) => blobs.reduce((s, b) => s + b.a * Math.exp(-((i - b.x) ** 2 + (j - b.y) ** 2) / (b.r * b.r)), 0) + Math.sin(i * 0.05) * 0.15 + Math.cos(j * 0.07 + i * 0.02) * 0.15;
  const field = [];
  for (let j = 0; j <= GY; j++) { field[j] = []; for (let i = 0; i <= GX; i++) field[j][i] = f(i, j); }
  const sx = W / GX, sy = H / GY;
  x.lineWidth = 2.4; x.lineCap = 'round';
  for (let lvl = -1.6; lvl <= 1.8; lvl += 0.17) {
    x.strokeStyle = Math.abs(lvl % 0.7) < 0.08 ? 'rgba(235,235,240,.55)' : 'rgba(235,235,240,.3)';
    x.beginPath();
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const a = field[j][i], b = field[j][i + 1], cc = field[j + 1][i + 1], d = field[j + 1][i];
      const pts = [];
      const edge = (v1, v2, x1, y1, x2, y2) => { if ((v1 < lvl) !== (v2 < lvl)) { const t = (lvl - v1) / (v2 - v1); pts.push([(x1 + (x2 - x1) * t) * sx, (y1 + (y2 - y1) * t) * sy]); } };
      edge(a, b, i, j, i + 1, j); edge(b, cc, i + 1, j, i + 1, j + 1); edge(d, cc, i, j + 1, i + 1, j + 1); edge(a, d, i, j, i, j + 1);
      if (pts.length >= 2) { x.moveTo(pts[0][0], pts[0][1]); x.lineTo(pts[1][0], pts[1][1]); }
      if (pts.length === 4) { x.moveTo(pts[2][0], pts[2][1]); x.lineTo(pts[3][0], pts[3][1]); }
    }
    x.stroke();
  }
  // petit logo cousu dans le coin
  x.fillStyle = 'rgba(255,106,26,.85)';
  x.font = '900 46px "Unbounded", sans-serif';
  x.fillText('VORTEX', W - 300, H - 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function backdropTexture() {
  const W = 1600, H = 800;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#060608'; x.fillRect(0, 0, W, H);
  let g = x.createRadialGradient(W * 0.55, H * 0.62, 0, W * 0.55, H * 0.62, W * 0.42);
  g.addColorStop(0, 'rgba(255,106,26,.30)'); g.addColorStop(0.45, 'rgba(255,70,10,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W * 0.12, H * 0.1, 0, W * 0.12, H * 0.1, W * 0.35);
  g.addColorStop(0, 'rgba(79,125,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // grille fine
  x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2;
  for (let i = 0; i < W; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (let j = 0; j < H; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
  // grand logo en contour
  x.font = '900 350px "Unbounded", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.09)';
  x.strokeText('VORTEX', W * 0.52, H * 0.42);
  const lg = x.createLinearGradient(0, H * 0.2, 0, H * 0.65);
  lg.addColorStop(0, 'rgba(255,106,26,.13)'); lg.addColorStop(1, 'rgba(255,106,26,0)');
  x.fillStyle = lg; x.fillText('VORTEX', W * 0.52, H * 0.42);
  // vignette
  g = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
