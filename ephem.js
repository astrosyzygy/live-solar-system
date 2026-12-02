// Ephemeris: JPL approximate Keplerian elements (Standish, valid 1800-2050)
// + low-precision Moon (Astronomical Almanac / Meeus style) + GMST.
// All angles in degrees unless noted. Output vectors are heliocentric
// ecliptic J2000 (x toward vernal equinox, z toward ecliptic north), in AU.

const D2R = Math.PI / 180;
export const AU_KM = 149597870.7;
export const OBLIQ = 23.43928; // deg, J2000

// a, aDot, e, eDot, I, IDot, L, LDot, varpi, varpiDot, Omega, OmegaDot
const EL = {
  mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
  venus:   [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
  earth:   [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0.0, 0.0],
  mars:    [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
  jupiter: [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
  saturn:  [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
  uranus:  [19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.95427630, 0.40805281, 74.01692503, 0.04240589],
  neptune: [30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664],
  pluto:   [39.48211675, -0.00031596, 0.24882730, 0.00005170, 17.14001206, 0.00004818, 238.92903833, 145.20780515, 224.06891629, -0.04062942, 110.30393684, -0.01183482],
};
export const PLANET_KEYS = Object.keys(EL);

export function julianDate(ms) { return ms / 86400000 + 2440587.5; }
export function centuries(ms) { return (julianDate(ms) - 2451545.0) / 36525; }

function norm360(x) { x %= 360; return x < 0 ? x + 360 : x; }

function elementsAt(key, T) {
  const k = EL[key];
  return {
    a: k[0] + k[1] * T, e: k[2] + k[3] * T, I: k[4] + k[5] * T,
    L: k[6] + k[7] * T, varpi: k[8] + k[9] * T, Omega: k[10] + k[11] * T,
  };
}

function solveKepler(M, e) { // M in rad
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 12; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE; if (Math.abs(dE) < 1e-10) break;
  }
  return E;
}

function posFromElements(el, Moverride) {
  const w = (el.varpi - el.Omega) * D2R; // argument of perihelion
  let M = Moverride !== undefined ? Moverride : norm360(el.L - el.varpi) * D2R;
  if (M > Math.PI) M -= 2 * Math.PI;
  const E = solveKepler(M, el.e);
  const xp = el.a * (Math.cos(E) - el.e);
  const yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w);
  const cO = Math.cos(el.Omega * D2R), sO = Math.sin(el.Omega * D2R);
  const cI = Math.cos(el.I * D2R), sI = Math.sin(el.I * D2R);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    (sw * sI) * xp + (cw * sI) * yp,
  ];
}

export function helio(key, ms) { return posFromElements(elementsAt(key, centuries(ms))); }

// Points around the full orbit (for orbit lines), heliocentric ecliptic AU
export function orbitPoints(key, ms, n = 256) {
  const el = elementsAt(key, centuries(ms));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    // sample eccentric anomaly evenly for smoothness -> convert to M
    const E = (i / n) * 2 * Math.PI - Math.PI;
    const M = E - el.e * Math.sin(E);
    pts.push(posFromElements(el, M));
  }
  return pts;
}

// Geocentric Moon: ecliptic of date, returns {lon, lat (deg), distKm, vec AU}
export function moonGeo(ms) {
  const T = centuries(ms);
  const s = (a) => Math.sin(a * D2R), c = (a) => Math.cos(a * D2R);
  const lon = 218.32 + 481267.881 * T
    + 6.29 * s(135.0 + 477198.87 * T) - 1.27 * s(259.3 - 413335.36 * T)
    + 0.66 * s(235.7 + 890534.22 * T) + 0.21 * s(269.9 + 954397.74 * T)
    - 0.19 * s(357.5 + 35999.05 * T) - 0.11 * s(186.5 + 966404.03 * T);
  const lat = 5.13 * s(93.3 + 483202.02 * T) + 0.28 * s(228.2 + 960400.89 * T)
    - 0.28 * s(318.3 + 6003.15 * T) - 0.17 * s(217.6 - 407332.21 * T);
  const par = 0.9508 + 0.0518 * c(135.0 + 477198.87 * T) + 0.0095 * c(259.3 - 413335.36 * T)
    + 0.0078 * c(235.7 + 890534.22 * T) + 0.0028 * c(269.9 + 954397.74 * T);
  const distKm = 6378.14 / Math.sin(par * D2R);
  // precess "of date" longitude back to J2000 approximately (1.397 deg/century)
  const lonJ = norm360(lon - 1.396971 * T);
  const r = distKm / AU_KM;
  const vec = [r * c(lat) * c(lonJ), r * c(lat) * s(lonJ), r * s(lat)];
  return { lon: norm360(lon), lat, distKm, parallax: par, vec };
}

// Greenwich Mean Sidereal Time in degrees
export function gmst(ms) {
  const jd = julianDate(ms), d = jd - 2451545.0, T = d / 36525;
  return norm360(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - T * T * T / 38710000);
}

// Ecliptic -> equatorial (J2000)
export function eclToEq(v) {
  const e = OBLIQ * D2R, ce = Math.cos(e), se = Math.sin(e);
  return [v[0], v[1] * ce - v[2] * se, v[1] * se + v[2] * ce];
}
export function eqToEcl(v) {
  const e = OBLIQ * D2R, ce = Math.cos(e), se = Math.sin(e);
  return [v[0], v[1] * ce + v[2] * se, -v[1] * se + v[2] * ce];
}
export function raDec(v) {
  const q = eclToEq(v), r = Math.hypot(q[0], q[1], q[2]);
  return { ra: norm360(Math.atan2(q[1], q[0]) / D2R), dec: Math.asin(q[2] / r) / D2R, r };
}

// Geocentric ecliptic vector (AU) of a body
export function geoVec(key, ms) {
  if (key === 'moon') return moonGeo(ms).vec;
  const e = helio('earth', ms);
  if (key === 'sun') return [-e[0], -e[1], -e[2]];
  const p = helio(key, ms);
  return [p[0] - e[0], p[1] - e[1], p[2] - e[2]];
}

// Topocentric altitude / azimuth (deg, az from North through East)
export function altAz(key, ms, latDeg, lonDeg) {
  const { ra, dec } = raDec(geoVec(key, ms));
  const lst = gmst(ms) + lonDeg;
  const H = (lst - ra) * D2R, phi = latDeg * D2R, d = dec * D2R;
  let alt = Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H)) / D2R;
  let az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(d) * Math.cos(phi)) / D2R + 180;
  if (key === 'moon') alt -= moonGeo(ms).parallax * Math.cos(alt * D2R); // topocentric correction
  return { alt, az: norm360(az) };
}

// Moon phase info
export function moonPhase(ms) {
  const m = moonGeo(ms).vec, s = geoVec('sun', ms);
  const lm = Math.atan2(m[1], m[0]), ls = Math.atan2(s[1], s[0]);
  let diff = norm360((lm - ls) / D2R); // 0 new, 180 full
  const cosE = (m[0] * s[0] + m[1] * s[1] + m[2] * s[2]) / (Math.hypot(...m) * Math.hypot(...s));
  const illum = (1 - cosE) / 2;
  const waxing = diff < 180;
  let name;
  if (illum < 0.02) name = 'New Moon';
  else if (illum > 0.98) name = 'Full Moon';
  else if (Math.abs(illum - 0.5) < 0.04) name = waxing ? 'First Quarter' : 'Last Quarter';
  else if (illum < 0.5) name = waxing ? 'Waxing Crescent' : 'Waning Crescent';
  else name = waxing ? 'Waxing Gibbous' : 'Waning Gibbous';
  return { illum, waxing, name, elong: diff };
}

// Rise/set: scan alt with step, return crossings in [startMs, endMs]
export function crossings(key, startMs, endMs, lat, lon, h0, stepMin = 10) {
  const out = [];
  const step = stepMin * 60000;
  let prevT = startMs, prev = altAz(key, startMs, lat, lon).alt - h0;
  for (let t = startMs + step; t <= endMs; t += step) {
    const cur = altAz(key, t, lat, lon).alt - h0;
    if ((prev < 0) !== (cur < 0)) {
      // refine by bisection
      let a = prevT, b = t, fa = prev;
      for (let i = 0; i < 12; i++) {
        const mid = (a + b) / 2, fm = altAz(key, mid, lat, lon).alt - h0;
        if ((fa < 0) === (fm < 0)) { a = mid; fa = fm; } else b = mid;
      }
      out.push({ t: (a + b) / 2, type: cur > 0 ? 'rise' : 'set' });
    }
    prev = cur; prevT = t;
  }
  return out;
}

// IAU pole directions (RA, Dec of north pole, J2000) and rotation periods (hours; negative = retrograde)
export const POLES = {
  sun: [286.13, 63.87, 609.12], mercury: [281.01, 61.41, 1407.6], venus: [272.76, 67.16, -5832.5],
  mars: [317.68, 52.89, 24.623], jupiter: [268.06, 64.50, 9.925], saturn: [40.59, 83.54, 10.656],
  uranus: [257.31, -15.18, -17.24], neptune: [299.36, 43.46, 16.11], pluto: [132.99, -6.16, -153.29],
  moon: [266.86, 65.64, 655.72],
};
export function poleEcl(key) {
  const [ra, dec] = POLES[key];
  const v = [Math.cos(dec * D2R) * Math.cos(ra * D2R), Math.cos(dec * D2R) * Math.sin(ra * D2R), Math.sin(dec * D2R)];
  return eqToEcl(v);
}
