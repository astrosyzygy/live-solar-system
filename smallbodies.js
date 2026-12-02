// Small bodies: comets, interstellar objects, dwarf planets, asteroids, major moons.
// Orbital elements: NASA JPL Small-Body Database (ssd-api.jpl.nasa.gov/sbdb.api, full precision),
// heliocentric ecliptic J2000, fetched Dec 2, 2026. Two-body propagation from perihelion time tp
// (good for a live view; real objects drift a little from planetary perturbations over time).
const D2R = Math.PI / 180;
const JD = (ms) => ms / 86400000 + 2440587.5;

// e, q (AU), i, om (node), w (arg peri), tp (JD), n (deg/day), epoch (JD)
export const SMALL = {
  atlas3i:  { name: '3I/ATLAS', type: 'Interstellar comet', color: 0x5cf2ff, cls: 'inter',
    el: { e: 6.123467394525528, q: 1.351998619400212, i: 175.2403121571192, om: 323.0251782090054, w: 128.7969426041922, tp: 2460977.941795881, n: 7.270858064454297, epoch: 2461340.5 },
    span: [-1200, 1600], period: 'None — passing through',
    fact: 'Only the third object ever confirmed to come from another star system, found July 1, 2025. It is moving fast enough to leave the Sun forever.' },
  oumuamua: { name: "'Oumuamua", type: 'Interstellar object', color: 0xff9a5c, cls: 'inter',
    el: { e: 1.201133796102373, q: 0.2559115812959116, i: 122.7417062847286, om: 24.59690955523242, w: 241.8105360304898, tp: 2458006.007321375, n: 0.6867469493413392, epoch: 2458080.5 },
    span: [-3000, 6000], period: 'None — passing through',
    fact: 'The first interstellar object ever spotted (Oct 2017). Its name is Hawaiian for "a messenger from afar arriving first".' },
  borisov:  { name: '2I/Borisov', type: 'Interstellar comet', color: 0xc78bff, cls: 'inter',
    el: { e: 3.356475782676596, q: 2.006520878500843, i: 44.05264247909138, om: 308.1477292269942, w: 209.1236864378081, tp: 2458826.052845906, n: 1.254391263639903, epoch: 2458853.5 },
    span: [-2500, 4500], period: 'None — passing through',
    fact: 'The first interstellar comet, found in 2019 by amateur astronomer Gennady Borisov with a telescope he built himself.' },
  halley:   { name: 'Halley', type: 'Comet', color: 0x9fd8ff, cls: 'comet',
    el: { e: 0.9679359956953211, q: 0.5748638313743413, i: 162.1905300439129, om: 59.09894720612437, w: 112.2414314637764, tp: 2446469.973616147, n: 0.01298324443268444, epoch: 2439875.5 },
    period: '~76 years', fact: 'Last passed the Sun in 1986 and will be back in 2061. It orbits backwards compared to the planets.' },
  encke:    { name: 'Encke', type: 'Comet', color: 0x9fffd0, cls: 'comet',
    el: { e: 0.8470570577087433, q: 0.3392642941637963, i: 11.34197923467418, om: 334.0134049795636, w: 187.2810321166517, tp: 2460240.051683053, n: 0.2983259298640645, epoch: 2460703.5 },
    period: '3.3 years', fact: 'Has the shortest orbit of any major comet, just 3.3 years. Its dust makes the Taurid meteor showers.' },
  ceres:    { name: 'Ceres', type: 'Dwarf planet', color: 0xb8b0a8, cls: 'dwarf', km: 939.4,
    el: { e: 0.07969229514816586, q: 2.545159361382861, i: 10.58802780183462, om: 80.24862682043221, w: 73.29421453021587, tp: 2461599.841466614, n: 0.21430445064843, epoch: 2461200.5 },
    period: '4.6 years', fact: 'The biggest object in the asteroid belt. NASA\'s Dawn found bright salt deposits in its Occator crater.' },
  vesta:    { name: 'Vesta', type: 'Asteroid', color: 0xd6c8b0, cls: 'dwarf', km: 522.8,
    el: { e: 0.09020374382834395, q: 2.148361914524259, i: 7.143925545058711, om: 103.701293265032, w: 151.4686478221564, tp: 2460901.587379843, n: 0.2716183613599909, epoch: 2461200.5 },
    period: '3.6 years', fact: 'The brightest asteroid seen from Earth. Its Rheasilvia crater has a central peak about 2.5 times as tall as Mount Everest.' },
  pallas:   { name: 'Pallas', type: 'Asteroid', color: 0xa9b3c2, cls: 'dwarf', km: 513,
    el: { e: 0.2307000995648547, q: 2.130621471209779, i: 34.93279321851542, om: 172.8866193357694, w: 310.9699161652136, tp: 2461695.031164383, n: 0.2138396029251949, epoch: 2461200.5 },
    period: '4.6 years', fact: 'Orbits tilted about 35° to the planets, so it swings far above and below the asteroid belt.' },
  eris:     { name: 'Eris', type: 'Dwarf planet', color: 0xe8eef5, cls: 'dwarf', km: 2326,
    el: { e: 0.4382385347971672, q: 38.16267353549761, i: 43.9258279471791, om: 36.00477044417249, w: 150.7949235840312, tp: 2545407.716847013, n: 0.001760247770619088, epoch: 2461200.5 },
    period: '~560 years', fact: 'About the same size as Pluto but more massive. Its discovery in 2005 is why Pluto was reclassified.' },
  haumea:   { name: 'Haumea', type: 'Dwarf planet', color: 0xe0dcd2, cls: 'dwarf', km: 1600,
    el: { e: 0.1944430148898797, q: 34.68751758088936, i: 28.20847393040364, om: 121.7860561329425, w: 240.6905472508661, tp: 2500416.599615283, n: 0.003488097731816818, epoch: 2461200.5 },
    period: '~283 years', fact: 'Spins once every 4 hours, so fast it is stretched into an egg shape, and it has a ring.' },
  makemake: { name: 'Makemake', type: 'Dwarf planet', color: 0xd9a37a, cls: 'dwarf', km: 1430,
    el: { e: 0.1588889953992523, q: 38.33021338173601, i: 29.02785603743067, om: 79.2948338209406, w: 297.0922733397207, tp: 2408158.694098616, n: 0.003203850120050116, epoch: 2461200.5 },
    period: '~307 years', fact: 'A reddish dwarf planet in the Kuiper belt, named after the creator god of the Rapa Nui people of Easter Island.' },
};
export const SMALL_KEYS = Object.keys(SMALL);

function solveE(M, e) { // elliptic
  let E = e < 0.8 ? M : Math.PI * Math.sign(M || 1);
  for (let k = 0; k < 50; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; }
  return E;
}
function solveH(M, e) { // hyperbolic: e sinh H - H = M
  let H = Math.abs(M) < 6 * e ? Math.asinh(M / e) : Math.sign(M) * Math.log(2 * Math.abs(M) / e + 1);
  for (let k = 0; k < 60; k++) { const d = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1); H -= d; if (Math.abs(d) < 1e-12) break; }
  return H;
}
function rotate(el, xp, yp) {
  const w = el.w * D2R, O = el.om * D2R, I = el.i * D2R;
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    (sw * sI) * xp + (cw * sI) * yp,
  ];
}
// position at a given time-from-perihelion (days)
function posDt(el, dt) {
  const M = el.n * D2R * dt, e = el.e;
  if (e < 1) {
    const a = el.q / (1 - e);
    let Mm = M % (2 * Math.PI); if (Mm > Math.PI) Mm -= 2 * Math.PI; if (Mm < -Math.PI) Mm += 2 * Math.PI;
    const E = solveE(Mm, e);
    return rotate(el, a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E));
  }
  const a = el.q / (1 - e); // negative
  const H = solveH(M, e);
  return rotate(el, a * (Math.cosh(H) - e), -a * Math.sqrt(e * e - 1) * Math.sinh(H));
}
export function smallHelio(key, ms) { const el = SMALL[key].el; return posDt(el, JD(ms) - el.tp); }

// orbit/trajectory points (heliocentric ecliptic AU)
export function smallPath(key, n = 240) {
  const b = SMALL[key], el = b.el, pts = [];
  if (el.e < 1) {
    const a = el.q / (1 - el.e);
    for (let k = 0; k <= n; k++) {
      const E = (k / n) * 2 * Math.PI - Math.PI;
      pts.push(rotate(el, a * (Math.cos(E) - el.e), a * Math.sqrt(1 - el.e * el.e) * Math.sin(E)));
    }
  } else {
    const [d0, d1] = b.span; // days from perihelion; sample in H for smoothness
    const a = el.q / (1 - el.e);
    const H0 = solveH(el.n * D2R * d0, el.e), H1 = solveH(el.n * D2R * d1, el.e);
    for (let k = 0; k <= n; k++) {
      const H = H0 + (H1 - H0) * k / n;
      pts.push(rotate(el, a * (Math.cosh(H) - el.e), -a * Math.sqrt(el.e * el.e - 1) * Math.sinh(H)));
    }
  }
  return pts;
}

// Major moons: circular orbits, real periods. Galilean moons: mean longitudes from Meeus (Astronomical
// Algorithms ch. 44, epoch JD 2443000.5), placed in the ecliptic plane (Jupiter's equator is tilted only ~3°).
// Titan: in Saturn's ring plane, phase anchored to JPL Horizons for Dec 2, 2026 (Titan's slightly eccentric orbit
// means a few degrees of drift).
export const MOONS = {
  io:       { name: 'Io', parent: 'jupiter', a: 421700, P: 1.769137786, L0: 106.07719, km: 1821.6, color: 0xe8d36a, period: '1.8 days', fact: 'The most volcanic world known, with hundreds of active volcanoes.' },
  europa:   { name: 'Europa', parent: 'jupiter', a: 671034, P: 3.551181, L0: 175.73161, km: 1560.8, color: 0xd8c9a8, period: '3.6 days', fact: 'Hides a salty ocean under its ice with about twice the water of all Earth\'s oceans. NASA\'s Europa Clipper is headed there.' },
  ganymede: { name: 'Ganymede', parent: 'jupiter', a: 1070412, P: 7.15455296, L0: 120.55883, km: 2634.1, color: 0xb0a898, period: '7.2 days', fact: 'The largest moon in the solar system, bigger than the planet Mercury, and the only moon with its own magnetic field.' },
  callisto: { name: 'Callisto', parent: 'jupiter', a: 1882709, P: 16.6890184, L0: 84.44459, km: 2410.3, color: 0x8a7f72, period: '16.7 days', fact: 'One of the most heavily cratered surfaces in the solar system.' },
  titan:    { name: 'Titan', parent: 'saturn', a: 1221870, P: 15.945421, L0: 352.34, ep: 2461376.9159, km: 2574.7, color: 0xe0a95a, period: '15.9 days', fact: 'The only moon with a thick atmosphere, and it has lakes and seas of liquid methane.' },
};
export const MOON_KEYS = Object.keys(MOONS);
export function moonAngle(key, ms) { const m = MOONS[key]; return ((m.L0 + 360 * (JD(ms) - (m.ep || 2443000.5)) / m.P) % 360) * D2R; }
