// ZipNow 3D scenes, used through the <Stage> component.
import * as THREE from 'three';

export type SceneKind = 'earth' | 'neural' | 'qubit';
type Context = { scene: THREE.Scene; camera: THREE.PerspectiveCamera };
type Update = (t: number) => void;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const loader = new THREE.TextureLoader();

function canvasTexture(w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, colour = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Soft studio light so that metal has something to reflect.
function reflections(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x05081c);
  ([[0xffffff, 6, [6, 4, 5], 5], [0x2f6bff, 3, [-7, 0, 3], 6], [0x9061ff, 2, [2, -6, -4], 6], [0xffd2a0, 3, [3, 6, -5], 4]] as [number, number, [number, number, number], number][])
    .forEach(([colour, power, pos, size]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      room.add(m);
    });
  return new THREE.PMREMGenerator(renderer).fromScene(room, 0.04).texture;
}

function glowSprite(colour: string, size: number) {
  const map = canvasTexture(128, 128, g => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, '#fff');
    r.addColorStop(0.18, colour);
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.setScalar(size);
  return s;
}

/* ---------- Earth and satellite ---------- */

const EARTH_VERTEX = `
  varying vec2 vUv; varying vec3 vN; varying vec3 vP;
  void main() {
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 p = modelMatrix * vec4(position, 1.0);
    vP = p.xyz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`;

function earth(sun: THREE.Vector3) {
  const tex = (name: string, colour = false) => {
    const t = loader.load(`/assets/earth/${name}`);
    if (colour) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const group = new THREE.Group();
  const globe = new THREE.Mesh(new THREE.SphereGeometry(2, 96, 96), new THREE.ShaderMaterial({
    uniforms: { day: { value: tex('earth_atmos_2048.jpg', true) }, night: { value: tex('earth_lights_2048.png', true) }, water: { value: tex('earth_specular_2048.jpg') }, sun: { value: sun } },
    vertexShader: EARTH_VERTEX,
    fragmentShader: `
      uniform sampler2D day, night, water; uniform vec3 sun;
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        float light = dot(n, sun);
        vec3 lit = texture2D(day, vUv).rgb * (0.04 + 1.5 * max(light, 0.0));
        vec3 city = texture2D(night, vUv).rgb * vec3(1.6, 1.15, 0.65);
        vec3 col = mix(city, lit, smoothstep(-0.18, 0.22, light));
        col += texture2D(water, vUv).r * pow(max(dot(reflect(-sun, n), v), 0.0), 40.0) * vec3(0.45, 0.42, 0.36);
        col += vec3(0.16, 0.45, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * (0.35 + max(light, 0.0));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(2.025, 96, 96),
    new THREE.MeshStandardMaterial({ map: tex('earth_clouds_1024.png', true), transparent: true, opacity: 0.85, depthWrite: false, roughness: 1 }));
  const air = new THREE.Mesh(new THREE.SphereGeometry(2.24, 96, 96), new THREE.ShaderMaterial({
    uniforms: { sun: { value: sun } },
    vertexShader: EARTH_VERTEX,
    fragmentShader: `
      uniform vec3 sun; varying vec3 vN; varying vec3 vP;
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        float rim = pow(clamp(-dot(n, v) * 2.1, 0.0, 1.0), 2.2);
        gl_FragColor = vec4(vec3(0.2, 0.55, 1.0), rim * (0.25 + 0.75 * smoothstep(-0.4, 0.6, dot(n, sun))));
      }`,
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  group.add(globe, clouds, air);
  group.rotation.z = 0.36;
  return { group, spin: (t: number) => { globe.rotation.y = 3.9 + t * 0.035; clouds.rotation.y = t * 0.048; } };
}

function satellite() {
  const crinkle = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 60 + Math.random() * 150, x = Math.random() * w, y = Math.random() * h;
      g.fillStyle = `rgba(${v},${v},${v},.55)`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.random() * 40 - 20, y + Math.random() * 40 - 20);
      g.lineTo(x + Math.random() * 40 - 20, y + Math.random() * 40 - 20);
      g.fill();
    }
  }, false);
  const cells = canvasTexture(512, 320, (g, w, h) => {
    g.fillStyle = '#b9c4d6';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < 8; x++) {
      for (let y = 0; y < 5; y++) {
        const shade = g.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64);
        shade.addColorStop(0, '#1c3f9e');
        shade.addColorStop(1, '#07143f');
        g.fillStyle = shade;
        g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
        g.fillStyle = 'rgba(190,210,255,.35)';
        for (let i = 1; i < 4; i++) g.fillRect(x * 64 + 3, y * 64 + 3 + i * 15, 58, 1);
      }
    }
  });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0a83a, metalness: 1, roughness: 0.34, bumpMap: crinkle, bumpScale: 3 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xc9d1de, metalness: 0.95, roughness: 0.3 });
  const white = new THREE.MeshStandardMaterial({ color: 0xeef1f7, metalness: 0.25, roughness: 0.5, side: THREE.DoubleSide });
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0d14, metalness: 0.6, roughness: 0.35 });
  const panel = new THREE.MeshPhysicalMaterial({ map: cells, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0x0a1550, emissiveIntensity: 0.35 });

  const sat = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = sat) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
    const d = b.clone().sub(a), m = add(new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  };

  add(box(0.72, 0.92, 0.68), gold);
  add(box(0.76, 0.05, 0.72), silver, 0, 0.48, 0);
  add(box(0.76, 0.05, 0.72), silver, 0, -0.48, 0);
  add(box(0.44, 0.52, 0.03), silver, 0.04, 0.08, 0.355);
  for (let i = 0; i < 7; i++) add(box(0.4, 0.012, 0.012), black, 0.04, -0.13 + i * 0.07, 0.375);
  add(box(0.2, 0.2, 0.04), black, -0.16, -0.28, 0.36);
  for (const [x, y] of [[-0.31, 0.4], [0.31, 0.4], [-0.31, -0.4], [0.31, -0.4]]) add(new THREE.SphereGeometry(0.022, 10, 10), silver, x, y, 0.35);

  // camera
  const lens = add(new THREE.CylinderGeometry(0.17, 0.19, 0.28, 32), black, 0.08, -0.62, 0.08);
  add(new THREE.TorusGeometry(0.17, 0.022, 12, 40), silver, 0, -0.14, 0, lens).rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(0.14, 32), new THREE.MeshPhysicalMaterial({ color: 0x102a66, metalness: 1, roughness: 0.05, clearcoat: 1 }), 0, -0.142, 0, lens).rotation.x = Math.PI / 2;

  // two solar wings, three panels each
  for (const side of [-1, 1]) {
    rod(V(side * 0.36, 0, 0), V(side * 0.72, 0, 0), 0.028, silver);
    rod(V(side * 0.5, 0, 0), V(side * 0.72, 0.28, 0), 0.012, silver);
    rod(V(side * 0.5, 0, 0), V(side * 0.72, -0.28, 0), 0.012, silver);
    for (let i = 0; i < 3; i++) {
      const x = side * (1.05 + i * 0.66);
      add(box(0.63, 0.86, 0.022), silver, x, 0, 0);
      add(new THREE.PlaneGeometry(0.6, 0.82), panel, x, 0, 0.0125);
      add(new THREE.PlaneGeometry(0.6, 0.82), panel, x, 0, -0.0125).rotation.y = Math.PI;
      if (i) add(box(0.05, 0.07, 0.05), black, side * (0.72 + i * 0.66), 0, 0);
    }
  }

  // dish antenna
  const dish = new THREE.Group();
  const curve = Array.from({ length: 14 }, (_, i) => new THREE.Vector2(i * 0.03, (i * 0.03) ** 2 * 0.9));
  add(new THREE.LatheGeometry(curve, 48), white, 0, 0, 0, dish);
  add(new THREE.TorusGeometry(0.39, 0.012, 8, 56), silver, 0, 0.137, 0, dish).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.035, 0.05, 0.08, 16), gold, 0, 0.34, 0, dish);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3, from = V(Math.cos(a) * 0.37, 0.125, Math.sin(a) * 0.37), d = V(0, 0.34, 0).sub(from);
    const s = add(new THREE.CylinderGeometry(0.007, 0.007, d.length(), 6), silver, 0, 0, 0, dish);
    s.position.copy(from).addScaledVector(d, 0.5);
    s.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  dish.position.set(0, 0.68, 0.18);
  dish.rotation.x = 0.75;
  sat.add(dish);
  rod(V(0, 0.48, 0.08), V(0, 0.68, 0.18), 0.04, silver);

  // antennas and thrusters
  for (const x of [-0.26, 0.26]) {
    rod(V(x, 0.48, -0.2), V(x * 1.9, 1.15, -0.34), 0.007, silver);
    add(new THREE.SphereGeometry(0.022, 10, 10), gold, x * 1.9, 1.15, -0.34);
    add(new THREE.CylinderGeometry(0.035, 0.07, 0.13, 20, 1, true), black, x, -0.57, -0.22);
  }
  const beacon = glowSprite('#2fd6ff', 0.22);
  beacon.position.set(-0.28, 0.32, 0.38);
  sat.add(beacon);
  return { sat, beacon };
}

function earthScene({ scene, camera }: Context): Update {
  const sun = V(0.75, 0.35, 0.56).normalize();
  const key = new THREE.DirectionalLight(0xfff1dc, 3.2);
  key.position.copy(sun).multiplyScalar(10);
  scene.add(key, new THREE.AmbientLight(0x4466aa, 0.5));
  camera.position.set(0, 0, 9);
  const world = earth(sun);
  world.group.position.set(0.35, -0.25, -0.8);
  const { sat, beacon } = satellite();
  const holder = new THREE.Group();
  holder.add(sat);
  sat.scale.setScalar(0.78);
  // thin orbit line
  const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 200 }, (_, i) => {
    const a = i / 200 * Math.PI * 2;
    return V(Math.cos(a) * 2.75, 0, Math.sin(a) * 2.75);
  })), new THREE.LineBasicMaterial({ color: 0x4f8dff, transparent: true, opacity: 0.35 }));
  ring.position.copy(world.group.position);
  ring.rotation.set(0.42, 0, -0.3);
  const spark = glowSprite('#ffb55c', 0.3);
  scene.add(world.group, holder, ring, spark);
  return t => {
    world.spin(t);
    holder.position.set(-0.45 + Math.sin(t * 0.21) * 0.25, 0.55 + Math.sin(t * 0.47) * 0.1, 1.9);
    sat.rotation.set(0.22 + Math.sin(t * 0.3) * 0.08, -0.55 + Math.sin(t * 0.17) * 0.45, 0.28);
    beacon.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3));
    const a = t * 0.35;
    spark.position.set(Math.cos(a) * 2.75, 0, Math.sin(a) * 2.75).applyEuler(ring.rotation).add(ring.position);
  };
}

/* ---------- Neural network ---------- */

function neuralScene({ scene, camera }: Context): Update {
  camera.position.set(0, 0, 8.4);
  const group = new THREE.Group(), n = 260;
  const nodes = Array.from({ length: n }, (_, i) => {
    const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return V(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(i % 4 ? 2.25 : 1.45);
  });
  const links: [THREE.Vector3, THREE.Vector3][] = [], pos: number[] = [], col: number[] = [], blue = new THREE.Color(0x2fd6ff), violet = new THREE.Color(0x9061ff);
  nodes.forEach((p, i) => nodes.map((q, j): [number, number] => [p.distanceTo(q), j]).filter(([, j]) => j > i).sort((a, b) => a[0] - b[0]).slice(0, 3)
    .forEach(([d, j]) => { if (d < 1.15) links.push([p, nodes[j]]); }));
  links.forEach(([a, b]) => [a, b].forEach(p => {
    const c = blue.clone().lerp(violet, (p.x + 2.25) / 4.5);
    pos.push(p.x, p.y, p.z);
    col.push(c.r, c.g, c.b);
  }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  group.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })));
  nodes.forEach((p, i) => {
    const s = glowSprite(p.x < 0 ? '#2fd6ff' : '#9061ff', i % 9 ? 0.15 : 0.34);
    s.position.copy(p);
    group.add(s);
  });
  const pulses = Array.from({ length: 45 }, (_, i) => {
    const s = glowSprite('#ffffff', 0.17);
    group.add(s);
    return { s, link: (i * 37) % links.length, speed: 0.35 + (i % 7) * 0.09, offset: i * 0.137 };
  });
  group.add(glowSprite('#2f6bff', 2.4));
  scene.add(group);
  return t => {
    group.rotation.set(Math.sin(t * 0.13) * 0.22, t * 0.11, 0);
    pulses.forEach(p => {
      const k = t * p.speed + p.offset, [a, b] = links[(p.link + Math.floor(k) * 11) % links.length];
      p.s.position.lerpVectors(a, b, k % 1);
    });
  };
}

/* ---------- Qubit ---------- */

function qubitScene({ scene, camera }: Context): Update {
  camera.position.set(0, 1.7, 9.4);
  camera.lookAt(0, 0, 0);
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(4, 5, 6);
  scene.add(key);
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.SphereGeometry(2, 96, 96), new THREE.MeshPhysicalMaterial({
    color: 0x4a6cff, metalness: 0.1, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false })));
  const hoop = (colour: THREE.ColorRepresentation, rx: number, ry: number, radius = 2, thick = 0.012) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(radius, thick, 10, 160), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.75 }));
    m.rotation.set(rx, ry, 0);
    group.add(m);
    return m;
  };
  hoop(0x2fd6ff, Math.PI / 2, 0, 2, 0.018);
  hoop(0x6f7cff, 0, 0);
  hoop(0x6f7cff, 0, Math.PI / 2);
  const orbits = ([[0.9, 0.5, 2.55, '#9061ff'], [2.1, -0.6, 2.75, '#2fd6ff']] as [number, number, number, string][]).map(([rx, ry, r, c]) => {
    const ring = hoop(new THREE.Color(c), rx, ry, r, 0.006), dot = glowSprite(c, 0.5);
    group.add(dot);
    return { ring, dot, r };
  });
  const amber = new THREE.MeshStandardMaterial({ color: 0xffb55c, emissive: 0xff8a1c, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 });
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 20), amber);
  shaft.position.y = 0.85;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 28), amber);
  head.position.y = 1.84;
  const tip = glowSprite('#ffb55c', 0.9);
  tip.position.y = 1.9;
  arrow.add(shaft, head, tip);
  group.add(arrow, glowSprite('#ffffff', 0.5));
  for (const [text, y] of [['|0⟩', 2.45], ['|1⟩', -2.45]] as [string, number][]) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(256, 128, g => {
      g.font = '600 76px "Geist Mono", monospace';
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 128, 64);
    }), transparent: true, depthWrite: false }));
    s.scale.set(0.9, 0.45, 1);
    s.position.y = y;
    group.add(s);
  }
  scene.add(group);
  return t => {
    group.rotation.y = t * 0.16;
    arrow.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 0, 0).setFromSphericalCoords(1, 1.1 + 0.55 * Math.sin(t * 0.6), t * 0.9));
    orbits.forEach(({ ring, dot, r }, i) => {
      const a = t * (0.8 + i * 0.35);
      dot.position.set(Math.cos(a) * r, Math.sin(a) * r, 0).applyEuler(ring.rotation);
    });
  };
}

/* ---------- Runner ---------- */

const SCENES: Record<SceneKind, (c: Context) => Update> = { earth: earthScene, neural: neuralScene, qubit: qubitScene };

export function mount(stage: HTMLElement, kind: SceneKind): () => void {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return () => {}; // no WebGL: the logo inside the stage stays visible
  }
  const phone = matchMedia('(max-width: 900px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  scene.environment = reflections(renderer);
  const update = SCENES[kind]({ scene, camera });
  const fallback = stage.firstElementChild as HTMLElement | null;
  if (fallback) fallback.style.display = 'none';
  stage.appendChild(renderer.domElement);

  // drag sideways to turn the view; up and down still scrolls the page
  let turn = 0, target = 0, tilt = 0, dragging = false, lastX = 0, visible = true;
  const home = camera.position.clone(), radius = home.length();
  const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
  const up = () => { dragging = false; };
  const move = (e: PointerEvent) => {
    if (dragging) { target = Math.max(-0.9, Math.min(0.9, target - (e.clientX - lastX) * 0.005)); lastX = e.clientX; }
    if (e.pointerType === 'mouse') tilt = (e.clientY / innerHeight - 0.5) * 0.12;
  };
  stage.addEventListener('pointerdown', down);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  addEventListener('pointermove', move);

  const draw = (ms: number) => {
    const t = still ? 8 : ms / 1000;
    turn += (target - turn) * 0.08;
    const base = Math.asin(home.y / radius) + (still ? 0 : tilt);
    camera.position.set(Math.sin(turn) * Math.cos(base) * radius, Math.sin(base) * radius, Math.cos(turn) * Math.cos(base) * radius);
    camera.lookAt(0, 0, 0);
    update(t);
    renderer.render(scene, camera);
  };
  const resize = () => {
    const w = stage.clientWidth;
    renderer.setSize(w, w, false);
    draw(performance.now());
  };
  addEventListener('resize', resize);
  resize();
  const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  watch.observe(stage);
  let late = 0;
  if (still) late = window.setTimeout(resize, 1500);
  else renderer.setAnimationLoop(ms => { if (visible) draw(ms); });

  return () => {
    renderer.setAnimationLoop(null);
    clearTimeout(late);
    watch.disconnect();
    removeEventListener('resize', resize);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    removeEventListener('pointermove', move);
    renderer.domElement.remove();
    renderer.dispose();
  };
}
