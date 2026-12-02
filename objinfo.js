// objinfo.js — quick facts + upcoming events for the tap popup card (v2, Dec 2026).
// Facts: NASA Science planet/moon fact pages (science.nasa.gov) and NASA NSSDCA fact sheets
// (nssdc.gsfc.nasa.gov/planetary/factsheet/), plus the sources noted per line.
// Events: every entry is a real, dated event with its source in a comment. Times are UTC (ISO).
// Entries hide automatically once their date (or end date) has passed. No event = show none.

export const FACTS = {
  sun: ['Type: G-type yellow dwarf star', 'Diameter: about 1.39 million km (109 Earths)', 'Surface: about 5,500 °C · core about 15 million °C', 'Age: about 4.6 billion years'],
  mercury: ['Diameter: 4,879 km (smallest planet)', 'Moons: 0', 'Solar day: 176 Earth days', 'Temperature: −180 °C to 430 °C'],
  venus: ['Diameter: 12,104 km', 'Moons: 0', 'Spins once every 243 Earth days, backwards', 'Surface: about 465 °C, hot enough to melt lead'],
  earth: ['Diameter: 12,742 km', 'Moons: 1', 'Day: 23 h 56 min (one spin)', 'Average temperature: about 15 °C'],
  moon: ['Diameter: 3,475 km', 'Average distance: 384,400 km', 'Surface: −173 °C to 127 °C', 'Drifting away from Earth about 3.8 cm a year'],
  mars: ['Diameter: 6,779 km', 'Moons: 2 (Phobos, Deimos)', 'Day: 24 h 37 min', 'Average temperature: about −60 °C'],
  jupiter: ['Diameter: 139,820 km (11 Earths)', 'Moons: 90+ known', 'Day: 9 h 56 min (shortest of any planet)', 'Cloud tops: about −145 °C'],
  saturn: ['Diameter: 116,460 km', 'Moons: 270+ known (most of any planet)', 'Day: 10 h 33 min', 'Cloud tops: about −178 °C'],
  uranus: ['Diameter: 50,724 km', 'Moons: 28+ known', 'Day: 17 h 14 min', 'Coldest planet: down to −224 °C'],
  neptune: ['Diameter: 49,244 km', 'Moons: 16 known', 'Day: 16 h 6 min', 'Cloud tops: about −214 °C'],
  pluto: ['Type: dwarf planet (Kuiper belt)', 'Diameter: 2,377 km', 'Moons: 5 (biggest is Charon)', 'Day: 6.4 Earth days · about −230 °C'],
  atlas3i: ['Type: interstellar comet (C/2025 N1)', 'Found: July 1, 2025, by the ATLAS survey in Chile', 'Closest to the Sun: Oct 29, 2025 (1.35 AU)', 'Passed Jupiter: Mar 16, 2026 (about 54M km)'],
  oumuamua: ['Type: first known interstellar object (1I)', 'Found: Oct 19, 2017, by Pan-STARRS in Hawaii', 'Size: a few hundred metres, very elongated', 'Sped up slightly leaving the Sun, with no visible tail'],
  borisov: ['Type: interstellar comet (2I)', 'Found: Aug 30, 2019, by amateur astronomer Gennadiy Borisov', 'Nucleus: under about 1 km', 'Closest to the Sun: Dec 8, 2019 (2.0 AU)'],
  halley: ['Type: periodic comet (1P)', 'Nucleus: about 15 × 8 km', 'Returns every ~76 years · last perihelion Feb 1986', 'Farthest point (aphelion) passed Dec 2023, now heading back'],
  encke: ['Type: periodic comet (2P)', 'Nucleus: about 4.8 km', 'Orbit: 3.3 years, shortest of any known comet', 'Parent of the Taurid meteor showers'],
  ceres: ['Type: dwarf planet, biggest object in the asteroid belt', 'Diameter: about 940 km', 'Day: 9 h 4 min', 'Visited by NASA Dawn 2015–2018'],
  vesta: ['Type: asteroid (2nd most massive in the belt)', 'Diameter: about 525 km', 'Day: 5 h 20 min', 'Visited by NASA Dawn 2011–2012'],
  pallas: ['Type: asteroid (3rd largest in the belt)', 'Diameter: about 512 km', 'Day: 7 h 49 min', 'Orbit tilted about 35° to the planets'],
  eris: ['Type: dwarf planet (scattered disk)', 'Diameter: 2,326 km', 'Moons: 1 (Dysnomia)', 'Orbit: about 557 years'],
  haumea: ['Type: dwarf planet (Kuiper belt)', 'Shape: stretched egg, about 2,300 × 1,700 × 1,000 km', 'Day: 3.9 h (one of the fastest spins)', 'Moons: 2, plus a ring'],
  makemake: ['Type: dwarf planet (Kuiper belt)', 'Diameter: about 1,430 km', 'Moons: 1', 'Orbit: about 305 years'],
  io: ['Diameter: 3,643 km', 'Orbits Jupiter every 1.8 days', 'Hundreds of active volcanoes', 'Lava fountains shoot dozens of km high'],
  europa: ['Diameter: 3,122 km', 'Orbits Jupiter every 3.6 days', 'Ice shell over a global salty ocean', 'Target of NASA Europa Clipper'],
  ganymede: ['Diameter: 5,268 km (largest moon)', 'Orbits Jupiter every 7.2 days', 'Bigger than Mercury', 'Only moon with its own magnetic field'],
  callisto: ['Diameter: 4,821 km', 'Orbits Jupiter every 16.7 days', 'Among the most cratered surfaces known', 'May hide an ocean deep inside'],
  titan: ['Diameter: 5,150 km (2nd largest moon)', 'Orbits Saturn every 15.9 days', 'Air pressure about 1.5× Earth\'s', 'Surface about −179 °C, with methane lakes'],
};

// Status lines for objects whose story is "now" rather than a dated future event.
export const STATUS = {
  atlas3i: 'Outbound: leaving the solar system for good. Latest JPL orbit fit uses observations up to Oct 16, 2026.', // JPL SBDB sbdb.api?sstr=3I: last_obs 2026-10-16, soln_date 2026-10-21 (fetched Dec 2, 2026); outbound: https://first.contact/blog/3i-atlas-interstellar-object/
  oumuamua: 'Outbound on a hyperbolic path (e = 1.20) and far too faint to see; it will never return.', // JPL SBDB orbit, ssd-api.jpl.nasa.gov/sbdb.api?sstr=1I (fetched Dec 2, 2026)
  borisov: 'Outbound on a hyperbolic path (e = 3.36) and far too faint to see; it will never return.', // JPL SBDB orbit, ssd-api.jpl.nasa.gov/sbdb.api?sstr=2I (fetched Dec 2, 2026)
};

// k: objects the event shows on. t: start (UTC ISO). end: optional end. p: 'month' / 'day' = only the month / day is known.
export const EVENTS = [
  // --- missions ---
  { k: ['earth', 'europa', 'jupiter'], t: '2026-12-03T20:14Z', title: 'Europa Clipper flies past Earth (gravity assist, ~3,200 km up)' }, // https://science.nasa.gov/blogs/europa-clipper/2026/11/25/nasas-europa-clipper-zooming-by-earth-on-way-to-jupiters-icy-moon/ (3:14 p.m. EST)
  { k: ['europa', 'jupiter'], t: '2030-04-01T00:00Z', p: 'month', title: 'Europa Clipper starts orbiting Jupiter' }, // same NASA blog: "begin orbiting the gas giant in April 2030"
  { k: ['jupiter', 'ganymede', 'callisto', 'europa'], t: '2031-07-01T00:00Z', p: 'month', title: 'ESA JUICE arrives at Jupiter' }, // https://www.cosmos.esa.int/web/juice/overview
  { k: ['ganymede'], t: '2034-12-01T00:00Z', p: 'month', title: 'JUICE enters orbit around Ganymede (first orbit of another planet\'s moon)' }, // https://www.cosmos.esa.int/web/juice/overview
  { k: ['titan', 'saturn'], t: '2028-07-05T00:00Z', end: '2028-07-25T23:59Z', title: 'NASA Dragonfly launch window opens (rotorcraft to Titan, arrives 2034)' }, // https://science.nasa.gov/missions/dragonfly/nasas-dragonfly-rotorcraft-mission-to-saturns-moon-titan-confirmed/ ; https://www.digitaltrends.com/space/spacex-nasa-dragonfly-launch/ (Jul 5–25, 2028)

  // --- Sun / Earth ---
  { k: ['sun', 'earth'], t: '2026-12-21T20:50Z', title: 'December solstice (shortest day up north)' }, // https://www.editusa.com/the-edit/december-2026-night-sky-geminids-solstice-supermoon (USNO, 3:50 p.m. ET)
  { k: ['earth', 'sun'], t: '2027-01-03T02:00Z', title: 'Earth at perihelion, closest to the Sun (0.98333 AU)' }, // https://www.astropixels.com/almanac/almanac21/almanac2027gst.html (Jan 03 06h GST = 02h UTC)
  { k: ['sun', 'moon'], t: '2027-02-06T16:00Z', title: 'Annular "ring of fire" solar eclipse (S. America, W. Africa)' }, // https://eclipse.gsfc.nasa.gov/OH/OH2027.html ; https://science.nasa.gov/eclipses/future-eclipses/
  { k: ['sun', 'moon'], t: '2027-08-02T10:07Z', title: 'Total solar eclipse, up to 6m 23s (Spain, N. Africa, Egypt)' }, // https://eclipse.gsfc.nasa.gov/OH/OH2027.html ; https://omc.center/sky/tools/eclipses
  { k: ['earth'], t: '2026-12-14T05:00Z', end: '2026-12-14T12:00Z', title: 'Geminid meteor shower peak (night of Dec 13–14, thin Moon)' }, // https://swellscenes.com/blogs/news/meteor-showers-2026-2027-dates-peak-nights (AMS/NASA) ; https://staralmanack.com/almanack/meteors/
  { k: ['earth'], t: '2026-12-22T06:00Z', end: '2026-12-22T12:00Z', title: 'Ursid meteor shower peak (bright Moon)' }, // https://www.editusa.com/the-edit/december-2026-night-sky-geminids-solstice-supermoon
  { k: ['earth'], t: '2027-01-04T03:30Z', end: '2027-01-04T12:00Z', title: 'Quadrantid meteor shower peak (evening of Jan 3 in the US)' }, // https://thesciencebeat.com/night-sky/meteor-shower-calendar/ (AMS: ~3:30 UT Jan 4)

  // --- Moon ---
  { k: ['moon'], t: '2026-12-24T01:28Z', title: 'Full "Cold Moon" supermoon, closest full moon of 2026' }, // https://skywatchtonight.com/moon/calendar/2026/december/ (8:28 p.m. ET Dec 23)
  { k: ['moon', 'earth'], t: '2027-02-20T23:13Z', title: 'Penumbral lunar eclipse (faint shading)' }, // https://eclipse.gsfc.nasa.gov/OH/OH2027.html ; https://omc.center/sky/tools/eclipses
  { k: ['moon'], t: '2027-08-17T07:14Z', title: 'Penumbral lunar eclipse, visible across the Americas' }, // https://omc.center/sky/tools/eclipses ; https://science.nasa.gov/eclipses/future-eclipses/

  // --- planets ---
  { k: ['mercury'], t: '2027-02-03T06:00Z', title: 'Mercury at greatest evening elongation (18°), best evening view' }, // https://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/phenomena_en.cgi?year=2027 (Feb 3 15h JST)
  { k: ['mercury'], t: '2027-02-09T17:36Z', end: '2027-03-03T12:32Z', title: 'Mercury retrograde (appears to move backward)' }, // https://www.almanac.com/content/mercury-retrograde-dates ; https://askastrology.com/astrology/mercury-retrograde-2027/ (12:36 pm EST → 7:32 am EST)
  { k: ['mercury'], t: '2027-03-17T07:00Z', title: 'Mercury at greatest morning elongation (27.6°)' }, // NAOJ 2027 (Mar 17 16h JST)
  { k: ['venus'], t: '2027-01-03T18:00Z', title: 'Venus at greatest morning elongation (47°), brilliant before dawn' }, // NAOJ 2027 (Jan 4 03h JST)
  { k: ['venus'], t: '2027-08-12T00:21Z', title: 'Venus passes behind the Sun (superior conjunction)' }, // NAOJ 2027 (Aug 12 09:21 JST)
  { k: ['mars'], t: '2027-01-11T16:10Z', title: 'Mars turns retrograde (stationary)' }, // NAOJ 2027 (Jan 12 01:10 JST)
  { k: ['mars'], t: '2027-02-19T15:51Z', title: 'Mars at opposition: brightest, up all night in Leo' }, // https://webcamastronomy.com/planets-to-image-2027/ (NAOJ 15:51 UTC) ; https://www.rmg.co.uk/stories/space-astronomy/what-planet-opposition
  { k: ['mars', 'earth'], t: '2027-02-20T00:13Z', title: 'Mars closest to Earth: 101 million km (0.678 AU)' }, // https://outfarer.com/us/nature/planets-visible-naked-eye/ (7:13 p.m. EST Feb 19, ALPO)
  { k: ['jupiter'], t: '2027-02-11T00:29Z', title: 'Jupiter at opposition: biggest and brightest of the year' }, // https://webcamastronomy.com/planets-to-image-2027/ ; https://www.rmg.co.uk/stories/space-astronomy/what-planet-opposition
  { k: ['saturn'], t: '2027-10-18T00:36Z', title: 'Saturn at opposition, rings tilting open again' }, // https://webcamastronomy.com/planets-to-image-2027/ ; RMG list (18 Oct 2027)
  { k: ['neptune'], t: '2027-09-28T14:19Z', title: 'Neptune at opposition (telescope target)' }, // https://webcamastronomy.com/planets-to-image-2027/ ; RMG list (28 Sep 2027)
  { k: ['uranus'], t: '2027-11-30T12:00Z', p: 'day', title: 'Uranus at opposition (binocular target)' }, // https://www.rmg.co.uk/stories/space-astronomy/what-planet-opposition (30 Nov 2027; hour not given)

  // --- dwarf planets / asteroids ---
  { k: ['ceres'], t: '2027-01-07T18:06Z', title: 'Ceres at opposition, binocular-bright (mag 6.8) in Gemini' }, // http://wasociety.us/SJAstro/Documents/Oppositions-of-Ceres-and-Vesta_2014-to-2035.pdf (USNO MICA) ; starwalk.space opposition list
  { k: ['ceres'], t: '2027-07-13T08:12Z', title: 'Ceres at perihelion, closest to the Sun (2.55 AU)' }, // JPL SBDB orbit, tp = JD 2461599.8415 (ssd-api.jpl.nasa.gov/sbdb.api?sstr=1, fetched Dec 2, 2026)
  { k: ['pallas'], t: '2027-10-16T12:45Z', title: 'Pallas at perihelion, closest to the Sun (2.13 AU)' }, // JPL SBDB orbit, tp = JD 2461695.0312 (sbdb.api?sstr=2, fetched Dec 2, 2026)
  { k: ['vesta'], t: '2028-01-31T11:17Z', title: 'Vesta at opposition (mag 6.2)' }, // same USNO MICA table (wasociety.us)
  { k: ['makemake'], t: '2027-04-02T12:00Z', p: 'day', title: 'Makemake at opposition (mag 17, big telescopes only)' }, // https://starwalk.space/en/news/what-is-opposition-in-astronomy (date only)
  { k: ['haumea'], t: '2027-04-24T12:00Z', p: 'day', title: 'Haumea at opposition (mag 17)' }, // starwalk.space opposition list (date only)
  { k: ['pluto'], t: '2027-07-29T12:00Z', p: 'day', title: 'Pluto at opposition (mag 15)' }, // starwalk.space opposition list (date only)
  { k: ['eris'], t: '2027-10-19T12:00Z', p: 'day', title: 'Eris at opposition (mag 18.5)' }, // starwalk.space opposition list (date only)

  // --- comets ---
  { k: ['encke'], t: '2027-02-03T12:00Z', p: 'day', title: 'Comet Encke closest to Earth' }, // https://starwalk.space/en/news/comet-encke (date only)
  { k: ['encke'], t: '2027-02-10T07:06Z', title: 'Comet Encke at perihelion (0.339 AU from the Sun)' }, // https://theskylive.com/encke-info (JD 2461446.7960) ; https://www.heavens-above.com/comet.aspx?cid=2P
  { k: ['halley'], t: '2061-07-28T12:00Z', p: 'day', title: 'Halley returns: perihelion, brighter than in 1986' }, // https://en.wikipedia.org/wiki/Halley%27s_Comet (refs to JPL) ; https://www.space.com/halleys-comet-return&
];

// ---- computed Moon phases (Meeus, Astronomical Algorithms ch. 49; good to a few minutes) ----
const D = Math.PI / 180;
function phaseJDE(k, full) {
  const T = k / 1236.85;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.00000015 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = (2.5534 + 29.1053567 * k - 0.0000014 * T * T) * D;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3) * D;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T - 0.00000227 * T ** 3) * D;
  const Om = (124.7746 - 1.56375588 * k + 0.0020672 * T * T) * D;
  const s = Math.sin;
  const c = full ? [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209] : [-0.40720, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208];
  jde += c[0] * s(Mp) + c[1] * E * s(M) + c[2] * s(2 * Mp) + c[3] * s(2 * F) + c[4] * E * s(Mp - M) + c[5] * E * s(Mp + M) + c[6] * E * E * s(2 * M)
    - 0.00111 * s(Mp - 2 * F) - 0.00057 * s(Mp + 2 * F) + 0.00056 * E * s(2 * Mp + M) - 0.00042 * s(3 * Mp)
    + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * Mp - M) - 0.00017 * s(Om);
  return jde;
}
const jdeToMs = (jde) => (jde - 2440587.5) * 86400000 - 69000; // TT → UTC (ΔT ≈ 69 s)
export function nextPhase(full, fromMs) {
  const yr = 1970 + fromMs / 31557600000;
  let k = Math.floor((yr - 2000) * 12.3685) - 1 + (full ? 0.5 : 0);
  for (let i = 0; i < 4; i++, k++) { const ms = jdeToMs(phaseJDE(k, full)); if (ms > fromMs) return ms; }
  return null;
}

// Upcoming items for one object, soonest first (max n). Past entries drop out on their own.
export function upcoming(key, nowMs, n = 3) {
  const out = [];
  for (const e of EVENTS) {
    if (!e.k.includes(key)) continue;
    const t = Date.parse(e.t), end = e.end ? Date.parse(e.end) : t + 3 * 3600000;
    if (e.p === 'month') { const d = new Date(t); if (Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) < nowMs) continue; }
    else if (e.p === 'day') { if (t + 12 * 3600000 < nowMs) continue; }
    else if (end < nowMs) continue;
    out.push({ t, end: e.end ? Date.parse(e.end) : null, p: e.p, title: e.title, now: t <= nowMs && !e.p });
  }
  if (key === 'moon') {
    out.push({ t: nextPhase(false, nowMs), title: 'New Moon (darkest skies)' });
    out.push({ t: nextPhase(true, nowMs), title: 'Full Moon' });
  }
  // de-duplicate a computed full moon that matches a listed one (within 6 h)
  out.sort((a, b) => a.t - b.t);
  const dedup = out.filter((e, i) => !(i > 0 && Math.abs(e.t - out[i - 1].t) < 6 * 3600000 && /Full/.test(e.title) && /Full/.test(out[i - 1].title)));
  return dedup.slice(0, n);
}
