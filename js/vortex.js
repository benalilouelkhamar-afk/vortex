// Hero : un vortex de particules en WebGL (Three.js), réactif à la souris et au scroll.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function initVortex(canvas) {
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.remove();
    return;
  }
  const isMobile = matchMedia('(max-width: 820px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 1.6, 9);

  const COUNT = isMobile ? 14000 : 38000;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3); // r, y, angle0
  const rnd = new Float32Array(COUNT * 3); // speed, size, colorMix

  for (let i = 0; i < COUNT; i++) {
    const t = Math.random();
    const arm = Math.floor(Math.random() * 3);
    // entonnoir : rayon serré en bas, large en haut
    const y = (Math.random() - 0.5) * 7.2;
    const funnel = 0.35 + Math.pow((y + 3.6) / 7.2, 1.7) * 4.6;
    const r = funnel * (0.55 + Math.pow(Math.random(), 0.6) * 0.6) + (Math.random() < 0.08 ? Math.random() * 3 : 0);
    const angle = arm * (Math.PI * 2 / 3) + r * 0.9 + (Math.random() - 0.5) * 0.9;
    pos[i * 3] = r;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = angle;
    rnd[i * 3] = 0.6 + Math.random() * 0.8;
    rnd[i * 3 + 1] = Math.random() < 0.03 ? 2.2 + Math.random() * 1.6 : 0.35 + Math.random() * 0.8;
    rnd[i * 3 + 2] = t;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 3));

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uPx: { value: renderer.getPixelRatio() },
    uC1: { value: new THREE.Color('#ff6a1a') },
    uC2: { value: new THREE.Color('#ffffff') },
    uC3: { value: new THREE.Color('#ff2d3d') },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uScroll; uniform vec2 uMouse; uniform float uPx;
      attribute vec3 aRnd;
      varying float vMix; varying float vAlpha;
      void main() {
        float r = position.x;
        float y = position.y;
        float a = position.z + uTime * aRnd.x * (0.9 / (r + 0.6));
        // le scroll aspire les particules vers le centre
        float pull = smoothstep(0.0, 1.0, uScroll);
        r = mix(r, r * 0.12, pull);
        y = mix(y, y * 2.4 - 1.0, pull);
        vec3 p = vec3(cos(a) * r, y + sin(uTime * 1.3 + r * 2.0) * 0.06, sin(a) * r);
        // la souris "tord" le vortex
        p.x += uMouse.x * (y + 3.6) * 0.18;
        p.z += uMouse.y * (y + 3.6) * 0.12;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aRnd.y * uPx * (26.0 / -mv.z);
        vMix = clamp(r / 4.5, 0.0, 1.0);
        vAlpha = (1.0 - pull * 0.6) * (0.55 + aRnd.z * 0.45);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
      varying float vMix; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float s = smoothstep(0.5, 0.0, d);
        vec3 col = mix(uC2, uC1, smoothstep(0.0, 0.35, vMix));
        col = mix(col, uC3, smoothstep(0.55, 1.0, vMix));
        gl_FragColor = vec4(col, s * s * vAlpha * 0.85);
      }`,
  });

  const points = new THREE.Points(geo, mat);
  points.rotation.x = 0.12;
  scene.add(points);

  // anneau lumineux autour du coeur
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -2.2;
  scene.add(ring);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), isMobile ? 0.45 : 0.6, 0.55, 0.25);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const target = new THREE.Vector2();
  addEventListener('pointermove', (e) => {
    target.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  }, { passive: true });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.z = w < h ? 13 : 9;
    points.position.x = ring.position.x = w > 1000 ? 2.6 : 0;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const clock = new THREE.Clock();
  let scrollS = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    uniforms.uTime.value = t;
    uniforms.uMouse.value.lerp(target, 0.05);
    scrollS += (Math.min(1, scrollY / innerHeight) - scrollS) * 0.07;
    uniforms.uScroll.value = scrollS;
    points.rotation.y = t * 0.05;
    ring.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
    camera.position.x += (uniforms.uMouse.value.x * 1.4 - camera.position.x) * 0.05;
    camera.position.y = 1.6 + Math.sin(t * 0.25) * 0.35 - uniforms.uMouse.value.y * 0.6;
    camera.lookAt(0, 0, 0);
    composer.render();
  })();
}
