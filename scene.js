import * as THREE from './three.module.js';
import { OrbitControls } from './OrbitControls.js';
import * as E from './ephem.js';
import * as SB from './smallbodies.js';

const D2R = Math.PI / 180;
const TEX = '';

// ---------- body data (verified standard values) ----------
export const BODIES = {
  sun:     { name: 'Sun', r: 695700, tex: '2k_sun.jpg', color: 0xffcc66, period: '—', fact: 'Holds about 99.86% of all the mass in the solar system.' },
  mercury: { name: 'Mercury', r: 2439.7, tex: '2k_mercury.jpg', color: 0xaaaaaa, period: '88 days', fact: 'Its year (88 days) is shorter than its solar day (176 Earth days).' },
  venus:   { name: 'Venus', r: 6051.8, tex: '2k_venus_atmosphere.jpg', color: 0xe8cda2, period: '225 days', fact: 'Hottest planet at about 465 °C, and it spins backwards.' },
  earth:   { name: 'Earth', r: 6371, tex: 'earth_day_2048.jpg', color: 0x3366ff, period: '365.25 days', fact: 'The only world known to have life and liquid water oceans on its surface.' },
  moon:    { name: 'Moon', r: 1737.4, tex: '2k_moon.jpg', color: 0xcccccc, period: '27.3 days', fact: 'Tidally locked: it always shows the same face to Earth.' },
  mars:    { name: 'Mars', r: 3389.5, tex: '2k_mars.jpg', color: 0xc1440e, period: '687 days', fact: 'Home to Olympus Mons, the tallest volcano in the solar system (~22 km high).' },
  jupiter: { name: 'Jupiter', r: 69911, tex: '2k_jupiter.jpg', color: 0xd8ca9d, period: '11.9 years', fact: 'Its Great Red Spot is a storm wider than the whole Earth.' },
  saturn:  { name: 'Saturn', r: 58232, tex: '2k_saturn.jpg', color: 0xead6b8, period: '29.5 years', fact: 'On average it is less dense than water.' },
  uranus:  { name: 'Uranus', r: 25362, tex: '2k_uranus.jpg', color: 0xd1e7e7, period: '84 years', fact: 'Tipped about 98°, so it rolls around the Sun on its side.' },
  neptune: { name: 'Neptune', r: 24622, tex: '2k_neptune.jpg', color: 0x5b5ddf, period: '165 years', fact: 'Has the fastest winds in the solar system, over 2,000 km/h.' },
  pluto:   { name: 'Pluto', r: 1188.3, tex: null, color: 0xc9b29b, period: '248 years', fact: 'Dwarf planet with a giant heart-shaped icy plain called Tombaugh Regio.' },
};
// extra objects (v2): interstellar objects, comets, dwarf planets/asteroids, major moons
for (const k of SB.SMALL_KEYS) { const b = SB.SMALL[k]; BODIES[k] = { name: b.name, r: b.km || 5, tex: null, color: b.color, period: b.period, fact: b.fact, type: b.type, cls: b.cls, small: true }; }
for (const k of SB.MOON_KEYS) { const m = SB.MOONS[k]; BODIES[k] = { name: m.name, r: m.km, tex: null, color: m.color, period: m.period, fact: m.fact, type: 'Moon of ' + BODIES[m.parent].name, cls: 'moon', moonOf: m.parent }; }
export const EXTRA = [...SB.SMALL_KEYS, ...SB.MOON_KEYS];
const ORDER = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

// ---------- state ----------
export const state = {
  simMs: Date.now(), live: true, speed: 1, realScale: false, labels: true, orbits: true,
  focus: 'earth', panelOpen: false, iss: null,
};

// ---------- scale mapping ----------
// Viewable: distance compressed with sqrt, planets enlarged. Real: 1 AU = 1000 units.
const REAL_AU = 1000;
function mapDist(rAU) { return state.realScale ? rAU * REAL_AU : 16 * Math.sqrt(rAU); }
function mapVec(v) { // ecliptic AU -> three units (x, z, -y)
  const r = Math.hypot(v[0], v[1], v[2]) || 1e-12, f = mapDist(r) / r;
  return new THREE.Vector3(v[0] * f, v[2] * f, -v[1] * f);
}
function bodyRadius(key) {
  const rk = BODIES[key].r;
  if (state.realScale) return rk / E.AU_KM * REAL_AU;
  if (key === 'sun') return 3.2;
  if (key === 'moon') return 0.17;
  const b = BODIES[key];
  if (b.cls === 'inter' || b.cls === 'comet') return 0.12;
  if (b.small) return Math.max(0.1, 0.55 * Math.pow(rk / 6371, 0.55));
  return 0.55 * Math.pow(rk / 6371, 0.55);
}
function moonOffset(vecAU) {
  if (state.realScale) return new THREE.Vector3(vecAU[0], vecAU[2], -vecAU[1]).multiplyScalar(REAL_AU);
  const v = new THREE.Vector3(vecAU[0], vecAU[2], -vecAU[1]).normalize();
  return v.multiplyScalar(1.6);
}

// ---------- renderer ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.0005, 5e7);
camera.position.set(0, 30, 60);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.zoomSpeed = 1.2; controls.rotateSpeed = 0.6;

const loader = new THREE.TextureLoader();
function tex(name) {
  const t = loader.load(TEX + name);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// sky
const sky = new THREE.Mesh(new THREE.SphereGeometry(1e6, 48, 24),
  new THREE.MeshBasicMaterial({ map: tex('2k_stars_milky_way.jpg'), side: THREE.BackSide, depthWrite: false, color: 0x888888 }));
scene.add(sky);
// procedural bright stars
{
  const n = 1500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([s * Math.cos(th) * 9e5, u * 9e5, s * Math.sin(th) * 9e5], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })));
}

scene.add(new THREE.AmbientLight(0xffffff, 0.06));
const sunLight = new THREE.PointLight(0xffffff, 3.2, 0, 0);
scene.add(sunLight);

// ---------- bodies ----------
const meshes = {}; // key -> {group, mesh, spin}
const pickables = [];
function makeBody(key) {
  const b = BODIES[key];
  const group = new THREE.Group(); // positioned in scene
  const tilt = new THREE.Group();  // pole orientation
  const spin = new THREE.Group();  // rotation about pole
  group.add(tilt); tilt.add(spin);
  let mat;
  if (key === 'sun') {
    mat = new THREE.MeshBasicMaterial({ map: tex(b.tex) });
  } else if (key === 'earth') {
    mat = new THREE.ShaderMaterial({
      uniforms: { dayTex: { value: tex(b.tex) }, nightTex: { value: tex('2k_earth_nightmap.jpg') }, sunPos: { value: new THREE.Vector3() } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz;
          gl_Position=projectionMatrix*viewMatrix*w;
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `uniform sampler2D dayTex; uniform sampler2D nightTex; uniform vec3 sunPos;
        varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        #include <logdepthbuf_pars_fragment>
        void main(){
          #include <logdepthbuf_fragment>
          vec3 L=normalize(sunPos-vW); float d=dot(normalize(vN),L);
          float day=smoothstep(-0.08,0.12,d);
          vec3 dc=texture2D(dayTex,vUv).rgb*(0.08+1.1*max(d,0.0));
          vec3 nc=texture2D(nightTex,vUv).rgb*1.4;
          vec3 col=mix(nc,dc,day);
          gl_FragColor=vec4(col,1.0);
          #include <colorspace_fragment>
        }`,
    });
  } else {
    mat = new THREE.MeshStandardMaterial({ map: b.tex ? tex(b.tex) : null, color: b.tex ? 0xffffff : b.color, roughness: 1, metalness: 0 });
  }
  const seg = key === 'earth' || key === 'sun' ? 64 : 40;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg / 2), mat);
  mesh.userData.key = key;
  spin.add(mesh);
  // pole orientation
  const pole = key === 'earth' ? [0, -Math.sin(E.OBLIQ * D2R), Math.cos(E.OBLIQ * D2R)] : E.poleEcl(key);
  const p3 = new THREE.Vector3(pole[0], pole[2], -pole[1]).normalize();
  if (key === 'earth') { tilt.rotation.x = E.OBLIQ * D2R; } // equatorial frame, x stays at equinox
  else tilt.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p3);
  // invisible bigger hit-sphere for easy tapping
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.key = key; group.add(hit); pickables.push(hit);
  if (key === 'saturn') {
    const rg = new THREE.RingGeometry(1.24, 2.27, 96, 1);
    const pos = rg.attributes.position, uv = rg.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - 1.24) / (2.27 - 1.24), 0.5); }
    const ring = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: tex('2k_saturn_ring_alpha.png'), transparent: true, side: THREE.DoubleSide, roughness: 1, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; mesh.add(ring);
  }
  scene.add(group);
  meshes[key] = { group, tilt, spin, mesh, hit };
}
ORDER.forEach(makeBody);
// extra objects: simple lit spheres + an always-visible screen-size dot
function makeExtra(key) {
  const b = BODIES[key];
  const group = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
  group.add(tilt); tilt.add(spin);
  const glow = b.cls === 'inter' || b.cls === 'comet';
  const mat = glow ? new THREE.MeshBasicMaterial({ color: b.color }) : new THREE.MeshStandardMaterial({ color: b.color, roughness: 1, metalness: 0 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat);
  mesh.userData.key = key; spin.add(mesh);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const dot = new THREE.Points(dg, new THREE.PointsMaterial({ color: b.color, size: glow ? 6 : 4, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false }));
  group.add(dot);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.key = key; group.add(hit); pickables.push(hit);
  scene.add(group);
  meshes[key] = { group, tilt, spin, mesh, hit, dot };
}
EXTRA.forEach(makeExtra);
// Moon orbital planes: Galilean moons in the ecliptic plane; Titan in Saturn's equator (ring) plane
const MOON_BASIS = {};
for (const k of SB.MOON_KEYS) {
  const par = SB.MOONS[k].parent;
  if (par === 'saturn') {
    const pole = E.poleEcl('saturn');
    let N = [-pole[1], pole[0], 0]; const nl = Math.hypot(N[0], N[1]); N = [N[0] / nl, N[1] / nl, 0];
    const Q = [pole[1] * N[2] - pole[2] * N[1], pole[2] * N[0] - pole[0] * N[2], pole[0] * N[1] - pole[1] * N[0]];
    MOON_BASIS[k] = { N, Q, off: Math.atan2(N[1], N[0]) };
  } else MOON_BASIS[k] = { N: [1, 0, 0], Q: [0, 1, 0], off: 0 };
}
function moonDistUnits(k) { // three units from parent centre
  const m = SB.MOONS[k];
  if (state.realScale) return m.a / E.AU_KM * REAL_AU;
  const Rp = bodyRadius(m.parent);
  if (m.parent === 'saturn') return Rp * 3.2;
  return Rp * 1.6 * Math.sqrt(m.a / 421700);
}
function moonEcl(k, t) { // unit ecliptic direction of moon from parent
  const b = MOON_BASIS[k], u = SB.moonAngle(k, t) - b.off, c = Math.cos(u), s = Math.sin(u);
  return [c * b.N[0] + s * b.Q[0], c * b.N[1] + s * b.Q[1], c * b.N[2] + s * b.Q[2]];
}
// faint particle belts (decorative distribution; real AU ranges)
const beltGroup = new THREE.Group(); scene.add(beltGroup);
const BELTS = [
  { n: 1400, a0: 2.1, a1: 3.3, inc: 10, color: 0xb8a990, opacity: 0.55, size: 1.6 },
  { n: 2200, a0: 30, a1: 50, inc: 12, color: 0x8fa8c8, opacity: 0.45, size: 1.5 },
];
const beltSeeds = BELTS.map((B) => { const arr = []; for (let i = 0; i < B.n; i++) arr.push([B.a0 + (B.a1 - B.a0) * Math.pow(Math.random(), 0.8), Math.random() * Math.PI * 2, (Math.random() + Math.random() - 1) * B.inc * D2R]); return arr; });
function buildBelts() {
  beltGroup.clear();
  BELTS.forEach((B, bi) => {
    const pos = new Float32Array(B.n * 3);
    beltSeeds[bi].forEach(([a, L, inc], i) => {
      const v = mapVec([a * Math.cos(L) * Math.cos(inc), a * Math.sin(L) * Math.cos(inc), a * Math.sin(inc)]);
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    beltGroup.add(new THREE.Points(g, new THREE.PointsMaterial({ color: B.color, size: B.size, sizeAttenuation: false, transparent: true, opacity: B.opacity, depthWrite: false })));
  });
}
meshes.earth.mesh.add(new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 24),
  new THREE.MeshBasicMaterial({ color: 0x5599ff, transparent: true, opacity: 0.08, side: THREE.BackSide })));

// ISS marker (child of Earth's rotating frame)
const issMarker = new THREE.Group();
const issDot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffee55 }));
issMarker.add(issDot); issMarker.visible = false;
meshes.earth.mesh.add(issMarker); // in Earth-radius units, rotates with Earth
export function setISS(d) {
  state.iss = d;
  if (!d) { issMarker.visible = false; return; }
  const lat = d.latitude * D2R, lon = d.longitude * D2R;
  const rr = state.realScale ? 1 + d.altitude / 6371 : 1.08;
  // Greenwich = +x local, east longitude rotates toward -z, north = +y
  issMarker.position.set(rr * Math.cos(lat) * Math.cos(lon), rr * Math.sin(lat), -rr * Math.cos(lat) * Math.sin(lon));
  issMarker.visible = true;
}

// orbit lines
const orbitGroup = new THREE.Group(); scene.add(orbitGroup);
let moonOrbit;
const moonCircles = [];
function buildOrbits() {
  orbitGroup.clear();
  for (const k of E.PLANET_KEYS) {
    const pts = E.orbitPoints(k, state.simMs, 360).map(mapVec);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const col = k === 'earth' ? 0x4f8cff : 0x6f7a99;
    orbitGroup.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: k === 'pluto' ? 0.3 : 0.5 })));
  }
  if (moonOrbit) meshes.earth.group.remove(moonOrbit);
  const mp = []; const r = state.realScale ? 384400 / E.AU_KM * REAL_AU : 1.6;
  for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; mp.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  moonOrbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(mp), new THREE.LineBasicMaterial({ color: 0x777777, transparent: true, opacity: 0.35 }));
  moonOrbit.rotation.x = 5.145 * D2R;
  meshes.earth.group.add(moonOrbit);
  for (const k of SB.SMALL_KEYS) {
    const b = SB.SMALL[k], inter = b.cls === 'inter';
    const pts = SB.smallPath(k, inter ? 300 : 240).map(mapVec);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = inter ? new THREE.LineDashedMaterial({ color: b.color, dashSize: state.realScale ? 40 : 1.2, gapSize: state.realScale ? 25 : 0.7, transparent: true, opacity: 0.85 })
      : new THREE.LineBasicMaterial({ color: b.color, transparent: true, opacity: b.cls === 'comet' ? 0.45 : 0.28 });
    const line = new THREE.Line(g, mat); if (inter) line.computeLineDistances();
    orbitGroup.add(line);
  }
  for (const c of moonCircles) c.parent && c.parent.remove(c);
  moonCircles.length = 0;
  for (const k of SB.MOON_KEYS) {
    const r = moonDistUnits(k), pts = [], b = MOON_BASIS[k];
    for (let i = 0; i <= 96; i++) { const u = i / 96 * Math.PI * 2, c = Math.cos(u), s = Math.sin(u);
      const v = [c * b.N[0] + s * b.Q[0], c * b.N[1] + s * b.Q[1], c * b.N[2] + s * b.Q[2]];
      pts.push(new THREE.Vector3(v[0] * r, v[2] * r, -v[1] * r)); }
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6f7a99, transparent: true, opacity: 0.3 }));
    meshes[SB.MOONS[k].parent].group.add(ln); moonCircles.push(ln); ln.visible = state.orbits;
  }
  for (const k of EXTRA) { const s = bodyRadius(k); meshes[k].mesh.scale.setScalar(s); meshes[k].hit.scale.setScalar(state.realScale ? Math.max(s * 3, 0.02) : Math.max(s * 2.5, 0.6)); }
  buildBelts();
  for (const k of ORDER) { const s = bodyRadius(k), hf = (k === 'jupiter' || k === 'saturn') && !state.realScale ? 1.2 : 1.8; meshes[k].mesh.scale.setScalar(s); meshes[k].hit.scale.setScalar(Math.max(s * hf, state.realScale ? s * 3 : 0.9)); }
  orbitGroup.visible = state.orbits; moonOrbit.visible = state.orbits;
}

// labels
const labelLayer = document.getElementById('labels');
const labelEls = {};
for (const k of [...ORDER, ...EXTRA, 'iss']) {
  const el = document.createElement('button');
  el.className = 'lbl' + (BODIES[k] && BODIES[k].cls ? ' x-' + BODIES[k].cls : ''); el.textContent = k === 'iss' ? 'ISS' : BODIES[k].name;
  el.onclick = () => { if (k !== 'iss') focusOn(k); else focusOn('earth'); };
  labelLayer.appendChild(el); labelEls[k] = el;
}

// ---------- positions ----------
export const live = {}; // key -> {helio AU vec, distSunKm, distEarthKm}
function updatePositions() {
  const t = state.simMs;
  const earthH = E.helio('earth', t);
  for (const k of E.PLANET_KEYS) {
    const h = E.helio(k, t);
    meshes[k].group.position.copy(mapVec(h));
    const de = Math.hypot(h[0] - earthH[0], h[1] - earthH[1], h[2] - earthH[2]);
    live[k] = { distSun: Math.hypot(...h), distEarth: de };
  }
  meshes.sun.group.position.set(0, 0, 0);
  live.sun = { distSun: 0, distEarth: Math.hypot(...earthH) };
  const m = E.moonGeo(t);
  meshes.moon.group.position.copy(meshes.earth.group.position).add(moonOffset(m.vec));
  live.moon = { distSun: Math.hypot(earthH[0] + m.vec[0], earthH[1] + m.vec[1], earthH[2] + m.vec[2]), distEarth: m.distKm / E.AU_KM };
  // extra objects
  for (const k of SB.SMALL_KEYS) {
    const h = SB.smallHelio(k, t);
    meshes[k].group.position.copy(mapVec(h));
    live[k] = { distSun: Math.hypot(...h), distEarth: Math.hypot(h[0] - earthH[0], h[1] - earthH[1], h[2] - earthH[2]) };
  }
  for (const k of SB.MOON_KEYS) {
    const par = SB.MOONS[k].parent, u = moonEcl(k, t), r = moonDistUnits(k);
    meshes[k].group.position.copy(meshes[par].group.position).add(new THREE.Vector3(u[0] * r, u[2] * r, -u[1] * r));
    const ph = E.helio(par, t), aAU = SB.MOONS[k].a / E.AU_KM;
    const h = [ph[0] + u[0] * aAU, ph[1] + u[1] * aAU, ph[2] + u[2] * aAU];
    live[k] = { distSun: Math.hypot(...h), distEarth: Math.hypot(h[0] - earthH[0], h[1] - earthH[1], h[2] - earthH[2]), distParent: SB.MOONS[k].a };
  }
  // spins
  meshes.earth.spin.rotation.y = E.gmst(t) * D2R;
  const hoursJ2000 = (t - Date.UTC(2000, 0, 1, 12)) / 3600000;
  for (const k of ORDER) {
    if (k === 'earth') continue;
    if (k === 'moon') { // tidally locked: near side faces Earth
      const toEarth = meshes.earth.group.position.clone().sub(meshes.moon.group.position);
      meshes.moon.spin.rotation.y = 0;
      meshes.moon.tilt.quaternion.identity();
      meshes.moon.mesh.rotation.y = Math.atan2(-toEarth.z, toEarth.x);
      continue;
    }
    const per = E.POLES[k][2];
    meshes[k].spin.rotation.y = ((hoursJ2000 / per) % 1) * Math.PI * 2;
  }
  meshes.earth.mesh.material.uniforms.sunPos.value.set(0, 0, 0);
}

// ---------- focus / fly-to ----------
let tween = null; // {from, to, t0, dur, key}
export function focusOn(key) {
  state.focus = key;
  const target = meshes[key].group.getWorldPosition(new THREE.Vector3());
  const r = bodyRadius(key);
  const b = BODIES[key];
  let dist = key === 'sun' ? r * 6 : Math.max(r * (key === 'saturn' ? 11 : 7), state.realScale ? r * 8 : 2.2);
  if (!state.realScale && (key === 'jupiter' || key === 'saturn')) dist = r * 13; // room for the big moons
  if (!state.realScale && b.moonOf) dist = 2.4;
  if (!state.realScale && b.small) dist = b.cls === 'dwarf' ? 2.6 : 4;
  if (state.realScale && (b.small || b.moonOf)) dist = Math.max(dist, 0.02);
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.lengthSq() < 0.5) dir.set(0, 0.4, 1).normalize();
  tween = { fromPos: camera.position.clone(), fromT: controls.target.clone(), key, dist, dir, t0: performance.now(), dur: 1400 };
  window.dispatchEvent(new CustomEvent('bodyfocus', { detail: key }));
}
let lastFocusPos = null;
function followFocus() {
  const p = meshes[state.focus].group.getWorldPosition(new THREE.Vector3());
  if (tween) {
    const k = Math.min(1, (performance.now() - tween.t0) / tween.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const endPos = p.clone().add(tween.dir.clone().multiplyScalar(tween.dist));
    camera.position.lerpVectors(tween.fromPos, endPos, e);
    controls.target.lerpVectors(tween.fromT, p, e);
    if (k >= 1) tween = null;
  } else if (lastFocusPos) {
    const d = p.clone().sub(lastFocusPos);
    camera.position.add(d); controls.target.add(d);
  }
  lastFocusPos = p;
}

// picking
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let downXY = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downXY = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downXY || Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 8) return;
  ndc.set(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false);
  if (hits.length) focusOn(hits[0].object.userData.key);
});

export function setRealScale(on) {
  state.realScale = on; buildOrbits(); updatePositions(); if (state.iss) setISS(state.iss);
  lastFocusPos = null; focusOn(state.focus);
}
export function setOrbits(on) { state.orbits = on; orbitGroup.visible = on; if (moonOrbit) moonOrbit.visible = on; moonCircles.forEach((c) => { c.visible = on; }); }
export function setLabels(on) { state.labels = on; labelLayer.style.display = on ? '' : 'none'; }

// labels projection
const tmp = new THREE.Vector3();
function updateLabels() {
  if (!state.labels) return;
  const w = window.innerWidth, h = window.innerHeight;
  const place = (k, obj, show = true) => {
    const el = labelEls[k];
    if (!show) { el.style.display = 'none'; return; }
    obj.getWorldPosition(tmp);
    const dist = tmp.distanceTo(camera.position);
    tmp.project(camera);
    if (tmp.z > 1 || Math.abs(tmp.x) > 1.1 || Math.abs(tmp.y) > 1.1) { el.style.display = 'none'; return; }
    // hide moon label when too close to Earth on screen at a distance
    el.style.display = '';
    el.style.transform = `translate(${(tmp.x + 1) / 2 * w}px, ${(1 - tmp.y) / 2 * h}px)`;
    el.classList.toggle('far', dist > 200);
  };
  const camEarth = camera.position.distanceTo(meshes.earth.group.position);
  for (const k of ORDER) place(k, meshes[k].mesh, !(k === 'moon' && camEarth > 40 && !state.realScale));
  for (const k of EXTRA) {
    const b = BODIES[k];
    if (b.moonOf) { // only near the parent planet
      const dp = camera.position.distanceTo(meshes[b.moonOf].group.position), lim = state.realScale ? moonDistUnits(k) * 12 : bodyRadius(b.moonOf) * 22;
      place(k, meshes[k].mesh, dp < lim || state.focus === k);
    } else place(k, meshes[k].mesh, true);
  }
  place('iss', issDot, issMarker.visible && camEarth < (state.realScale ? 2 : 12));
}

// ---------- loop ----------
let last = performance.now(), orbitRebuildAt = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  if (state.live) state.simMs = Date.now();
  else state.simMs += dt * 1000 * state.speed;
  if (Math.abs(state.simMs - orbitRebuildAt) > 3.15e10) { orbitRebuildAt = state.simMs; buildOrbits(); } // ~1 yr drift
  if (state.panelOpen) return; // save battery while a panel covers the view
  updatePositions();
  followFocus();
  controls.update();
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
  updateLabels();
}
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

export function start() {
  orbitRebuildAt = state.simMs; buildOrbits(); updatePositions();
  // initial view: looking at Earth from above-sunward side
  const ep = meshes.earth.group.position.clone();
  controls.target.copy(ep);
  // look from ~70 deg off the Sun line so the day/night terminator is visible
  const sunDir = ep.clone().negate().normalize();
  const side = new THREE.Vector3(0, 1, 0).cross(sunDir).normalize();
  const off = sunDir.multiplyScalar(Math.cos(1.2)).add(side.multiplyScalar(Math.sin(1.2))).multiplyScalar(3.2).add(new THREE.Vector3(0, 0.9, 0));
  camera.position.copy(ep).add(off);
  lastFocusPos = ep.clone();
  requestAnimationFrame(frame);
}
export { ORDER };
