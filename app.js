import * as S from './scene.js';
import * as E from './ephem.js';

const $ = (id) => document.getElementById(id);
const fmtKm = (au) => {
  const km = au * E.AU_KM;
  if (au < 0.01) return Math.round(km).toLocaleString() + ' km';
  return (km / 1e6).toLocaleString(undefined, { maximumFractionDigits: km < 1e9 ? 1 : 0 }) + 'M km · ' + au.toFixed(au < 10 ? 3 : 2) + ' AU';
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = (d, opts) => new Date(d).toLocaleString(undefined, opts || { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// ---------- body bar + info ----------
const bar = $('bodyBar');
for (const k of S.ORDER) {
  const b = document.createElement('button');
  b.textContent = S.BODIES[k].name; b.dataset.k = k; b.onclick = () => S.focusOn(k);
  bar.appendChild(b);
}
window.addEventListener('bodyfocus', (e) => {
  if (!e.detail) return;
  [...bar.children].forEach((b) => b.classList.toggle('on', b.dataset.k === e.detail));
  updateInfo();
});
function updateInfo() {
  const k = S.state.focus, b = S.BODIES[k], l = S.live[k];
  $('infoName').textContent = b.name;
  $('infoSun').textContent = k === 'sun' ? '—' : (l ? fmtKm(l.distSun) : '—');
  $('infoEarth').textContent = k === 'earth' ? '—' : (l ? fmtKm(l.distEarth) : '—');
  $('infoPeriod').textContent = b.period;
  $('infoFact').textContent = b.fact;
  let extra = '';
  if (k === 'moon') { const p = E.moonPhase(S.state.simMs); extra = `${p.name} · ${Math.round(p.illum * 100)}% lit`; }
  if (k === 'earth' && S.state.iss && S.state.live) extra = `ISS (yellow dot): ${S.state.iss.latitude.toFixed(1)}°, ${S.state.iss.longitude.toFixed(1)}° · ${Math.round(S.state.iss.altitude)} km up · ${Math.round(S.state.iss.velocity).toLocaleString()} km/h`;
  $('infoExtra').textContent = extra;
}

// ---------- time controls ----------
const SPEEDS = [-2629800, -604800, -86400, -3600, -60, -1, 1, 60, 3600, 86400, 604800, 2629800];
const SPEED_TXT = ['−1 mo/s', '−1 wk/s', '−1 day/s', '−1 hr/s', '−1 min/s', '−1×', '1×', '1 min/s', '1 hr/s', '1 day/s', '1 wk/s', '1 mo/s'];
const speed = $('speed'); speed.max = SPEEDS.length - 1; speed.value = 6;
function setLive(on) {
  S.state.live = on;
  if (on) { S.state.speed = 1; speed.value = 6; $('speedText').textContent = '1×'; }
  $('liveBtn').classList.toggle('on', on); $('liveBadge').classList.toggle('on', on);
  $('liveBadge').textContent = on ? 'LIVE' : 'SIM';
  if (on) pollISS();
}
speed.oninput = () => {
  const i = +speed.value; $('speedText').textContent = SPEED_TXT[i];
  if (i === 6 && S.state.live) return;
  S.state.live = false; S.state.speed = SPEEDS[i]; setLive(false);
};
$('liveBtn').onclick = () => setLive(true);
$('goDate').onclick = () => {
  const v = $('datePick').value; if (!v) return;
  const t = new Date(v).getTime(); if (isNaN(t)) return;
  S.state.simMs = t; S.state.speed = 1; speed.value = 6; $('speedText').textContent = '1×'; setLive(false); S.setISS(null);
};
$('scaleBtn').onclick = (e) => { const on = !S.state.realScale; S.setRealScale(on); e.target.classList.toggle('on', on); };
$('lblBtn').onclick = (e) => { const on = !S.state.labels; S.setLabels(on); e.target.classList.toggle('on', on); };
$('orbBtn').onclick = (e) => { const on = !S.state.orbits; S.setOrbits(on); e.target.classList.toggle('on', on); };
$('aboutBtn').onclick = () => { $('about').hidden = false; };
$('aboutClose').onclick = () => { $('about').hidden = true; };
setInterval(() => {
  $('dateText').textContent = new Date(S.state.simMs).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: S.state.live ? '2-digit' : undefined });
  if (!S.state.panelOpen) updateInfo();
}, 500);

// ---------- ISS ----------
let issTimer = null, issFails = 0;
async function pollISS() {
  clearTimeout(issTimer);
  if (!S.state.live) { S.setISS(null); return; }
  if (!document.hidden) {
    try {
      const r = await fetch('https://api.wheretheiss.at/v1/satellites/25544', { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (S.state.live) S.setISS(d); issFails = 0;
    } catch (e) { issFails++; if (issFails > 3) S.setISS(null); }
  }
  issTimer = setTimeout(pollISS, issFails > 3 ? 60000 : 10000);
}

// ---------- tabs ----------
const loaded = {};
function openTab(name) {
  document.querySelectorAll('.tabview').forEach((v) => v.classList.toggle('active', v.id === name));
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  S.state.panelOpen = name !== 'explore';
  document.body.classList.toggle('panel', S.state.panelOpen);
  $('labels').style.visibility = S.state.panelOpen ? 'hidden' : '';
  if (!loaded[name] && LOADERS[name]) { loaded[name] = true; LOADERS[name](); }
  if (location.hash !== '#' + name) history.replaceState(null, '', name === 'explore' ? location.pathname : '#' + name);
}
document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => openTab(b.dataset.tab); });

function stateMsg(el, msg, retry) {
  el.innerHTML = `<div class="state">${esc(msg)}${retry ? '<br><button class="pill">Try again</button>' : ''}</div>`;
  if (retry) el.querySelector('button').onclick = retry;
}
function cacheGet(key, maxAgeMs) {
  try { const c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.t < maxAgeMs) return c.d; } catch (e) {}
  return null;
}
function cacheAny(key) { try { return JSON.parse(localStorage.getItem(key))?.d ?? null; } catch (e) { return null; } }
function cacheSet(key, d) { try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (e) {} }

function fetchT(url, ms = 12000) {
  const c = new AbortController(); const id = setTimeout(() => c.abort(), ms);
  return fetch(url, { signal: c.signal }).finally(() => clearTimeout(id));
}

// ---------- News ----------
async function loadNews() {
  const el = $('newsList');
  stateMsg(el, 'Loading space news…');
  try {
    const r = await fetchT('https://api.spaceflightnewsapi.net/v4/articles/?limit=20&ordering=-published_at');
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    if (!d.results?.length) throw new Error('empty');
    el.innerHTML = d.results.map((a) => `
      <a class="item" href="${esc(a.url)}" target="_blank" rel="noopener">
        ${a.image_url ? `<img loading="lazy" src="${esc(a.image_url)}" alt="" onerror="this.remove()">` : ''}
        <div class="b"><h3>${esc(a.title)}</h3>
        <div class="meta">${esc(a.news_site)} · ${fmtTime(a.published_at)}</div>
        <p>${esc((a.summary || '').slice(0, 220))}${(a.summary || '').length > 220 ? '…' : ''}</p></div></a>`).join('');
  } catch (e) { stateMsg(el, "News couldn't load, try again.", loadNews); }
}

// ---------- Launches ----------
const LKEY = 'lss_launches_v1';
let countdownTimer = null;
async function loadLaunches() {
  const el = $('launchList');
  let data = cacheGet(LKEY, 45 * 60000);
  if (!data) {
    stateMsg(el, 'Loading upcoming launches…');
    try {
      const r = await fetchT('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=10');
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      if (!d.results) throw new Error('no results');
      data = d.results.map((l) => ({
        name: l.name, net: l.net, status: l.status?.abbrev || l.status?.name || '', statusName: l.status?.name || '',
        provider: l.launch_service_provider?.name || '', rocket: l.rocket?.configuration?.full_name || l.rocket?.configuration?.name || '',
        pad: l.pad?.name || '', loc: l.pad?.location?.name || '', image: l.image || '', mission: l.mission?.description || '',
      }));
      cacheSet(LKEY, data);
    } catch (e) {
      data = cacheAny(LKEY);
      if (!data) { stateMsg(el, "Launches couldn't load (the free launch feed allows ~15 requests an hour). Try again in a bit.", loadLaunches); return; }
    }
  }
  el.innerHTML = data.map((l, i) => `
    <div class="item">
      ${l.image ? `<img loading="lazy" src="${esc(l.image)}" alt="" onerror="this.remove()">` : ''}
      <div class="b"><h3>${esc(l.name)}</h3>
      <div class="meta"><span class="status ${/go/i.test(l.status) ? 'go' : /tb/i.test(l.status) ? 'tbd' : ''}" title="${esc(l.statusName)}">${esc(l.status)}</span>${esc(l.provider)}${l.rocket ? ' · ' + esc(l.rocket) : ''}</div>
      <div class="meta">${esc(l.pad)}${l.loc ? ', ' + esc(l.loc) : ''}</div>
      <div class="meta">${fmtTime(l.net, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</div>
      <div class="count" data-net="${esc(l.net)}"></div>
      ${l.mission ? `<p>${esc(l.mission.slice(0, 200))}${l.mission.length > 200 ? '…' : ''}</p>` : ''}</div></div>`).join('')
    + '<div class="muted">Data: The Space Devs Launch Library 2. Times can change; "TBD/TBC" means not confirmed.</div>';
  const tick = () => {
    el.querySelectorAll('.count').forEach((c) => {
      let s = Math.round((Date.parse(c.dataset.net) - Date.now()) / 1000);
      const sign = s >= 0 ? 'T−' : 'T+'; s = Math.abs(s);
      const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
      c.textContent = `${sign} ${d ? d + 'd ' : ''}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    });
  };
  tick(); clearInterval(countdownTimer); countdownTimer = setInterval(tick, 1000);
}

// ---------- Sky tonight ----------
const DEFAULT_LOC = { lat: 41.08, lon: -85.14, name: 'Fort Wayne, Indiana (default)' };
const COMPASS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const dirWord = (az) => COMPASS[Math.round(az / 45) % 8];
const altWord = (alt) => alt < 15 ? 'low in the' : alt < 40 ? 'partway up in the' : alt < 70 ? 'high in the' : 'almost straight overhead, toward the';
const hm = (t) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
function loadSky() {
  renderSky(DEFAULT_LOC);
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (p) => renderSky({ lat: p.coords.latitude, lon: p.coords.longitude, name: 'your location' }),
      () => {}, { timeout: 8000, maximumAge: 3600000 });
  }
}
export function skyReport(loc, nowMs) {
  const { lat, lon } = loc;
  // find the coming/current night: sunset..sunrise
  const sunEv = E.crossings('sun', nowMs - 14 * 3600000, nowMs + 36 * 3600000, lat, lon, -0.833, 10);
  let sunset = null, sunrise = null;
  const sunUp = E.altAz('sun', nowMs, lat, lon).alt > -0.833;
  for (const ev of sunEv) {
    if (ev.type === 'set' && (sunUp ? ev.t > nowMs : ev.t <= nowMs)) { if (!sunset || (sunUp ? ev.t < sunset : ev.t > sunset)) sunset = ev.t; }
  }
  if (sunset) sunrise = sunEv.find((ev) => ev.type === 'rise' && ev.t > sunset)?.t || null;
  const dark0 = sunset ? sunset + 45 * 60000 : nowMs, dark1 = sunrise ? sunrise - 45 * 60000 : nowMs + 12 * 3600000;
  const ref = nowMs > dark0 && nowMs < dark1 ? nowMs : dark0;
  const keys = ['moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const rows = keys.map((k) => {
    const h0 = k === 'moon' ? 0.125 : -0.5667;
    const ev = E.crossings(k, (sunset || nowMs) - 12 * 3600000, (sunrise || nowMs + 14 * 3600000) + 6 * 3600000, lat, lon, h0, 10);
    // best visibility within the dark window
    let best = null;
    for (let t = dark0; t <= dark1; t += 15 * 60000) { const a = E.altAz(k, t, lat, lon); if (!best || a.alt > best.alt) best = { ...a, t }; }
    const atRef = E.altAz(k, ref, lat, lon);
    const rise = ev.filter((e) => e.type === 'rise').map((e) => e.t), set = ev.filter((e) => e.type === 'set').map((e) => e.t);
    const nextRise = rise.find((t) => t > ref - 12 * 3600000 && t < dark1) ?? null;
    const nextSet = set.find((t) => t > ref) ?? null;
    const visible = best && best.alt > 8;
    let text;
    if (!visible) text = 'Not up during darkness tonight (too close to the Sun or below the horizon).';
    else if (atRef.alt > 5) text = `${ref === nowMs ? 'Right now' : 'After dark (' + hm(ref) + ')'}: ${altWord(atRef.alt)} ${dirWord(atRef.az)}.` + (nextSet ? ` Sets around ${hm(nextSet)}.` : '');
    else text = `Rises around ${nextRise ? hm(nextRise) : '—'} in the ${dirWord(E.altAz(k, (nextRise || best.t) + 30 * 60000, lat, lon).az)}; best around ${hm(best.t)}, ${altWord(best.alt)} ${dirWord(best.az)}.`;
    const faint = k === 'uranus' || k === 'neptune';
    return { k, visible, text, faint, best, atRef };
  });
  return { sunset, sunrise, rows, ref };
}
function renderSky(loc) {
  const now = Date.now(), r = skyReport(loc, now), ph = E.moonPhase(now);
  $('skyLoc').textContent = `For ${loc.name} (${loc.lat.toFixed(2)}°, ${loc.lon.toFixed(2)}°). Sunset ${r.sunset ? hm(r.sunset) : '—'} · Sunrise ${r.sunrise ? hm(r.sunrise) : '—'}.`;
  const order = r.rows.slice().sort((a, b) => (b.visible - a.visible));
  $('skyList').innerHTML = order.map((x) => `
    <div class="skyrow"><h3><span>${S.BODIES[x.k].name}${x.k === 'moon' ? ` · ${ph.name}, ${Math.round(ph.illum * 100)}% lit` : ''}</span>
    <span class="tag ${x.visible ? 'up' : ''}">${x.visible ? (x.faint ? 'Up (telescope)' : 'Visible') : 'Not tonight'}</span></h3>
    <p>${esc(x.text)}${x.faint && x.visible ? ' Too faint for the naked eye; needs binoculars or a telescope.' : ''}</p></div>`).join('')
    + '<div class="muted">Computed in your browser from the same orbit math as the 3D view. Directions are for a flat, open horizon.</div>';
}

// ---------- APOD ----------
async function loadApod() {
  const el = $('apodBox');
  const today = new Date().toISOString().slice(0, 10);
  const key = 'lss_apod_' + today;
  let d = cacheAny(key);
  if (!d) {
    stateMsg(el, 'Loading today\'s picture…');
    try {
      const r = await fetchT('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY', 15000);
      if (!r.ok) throw new Error(r.status);
      d = await r.json(); if (!d.title) throw new Error('bad');
      cacheSet(key, d);
    } catch (e) {
      // fallback: today's APOD entry as listed by Spaceflight News (image + link, no full text)
      try {
        const f = await (await fetchT('https://api.spaceflightnewsapi.net/v4/articles/?title_contains=APOD&limit=1&ordering=-published_at')).json();
        const x = f.results && f.results[0];
        if (x) {
          el.innerHTML = `<div class="apod"><a href="${esc(x.url)}" target="_blank" rel="noopener"><img src="${esc(x.image_url)}" alt=""></a><h2>${esc(x.title.replace(/^APOD:\s*/, ''))}</h2><div class="meta">NASA's APOD feed is slow right now, so this is a short version.</div>
            <p><a href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener">Read the full explanation on apod.nasa.gov</a></p></div>`;
          return;
        }
      } catch (e2) {}
      el.innerHTML = `<div class="state">NASA's picture feed isn't answering right now.<br><a class="pill on" style="display:inline-block;margin-top:10px;text-decoration:none" href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener">View on apod.nasa.gov</a><br><button class="pill" style="margin-top:10px">Try again</button></div>`;
      el.querySelector('button').onclick = loadApod; return;
    }
  }
  const media = d.media_type === 'image'
    ? `<a href="${esc(d.hdurl || d.url)}" target="_blank" rel="noopener"><img src="${esc(d.url)}" alt="${esc(d.title)}"></a>`
    : `<a class="item" href="${esc(d.url)}" target="_blank" rel="noopener">${d.thumbnail_url ? `<img src="${esc(d.thumbnail_url)}" alt="">` : ''}<div class="b"><h3>Today's APOD is a video, tap to watch</h3></div></a>`;
  el.innerHTML = `<div class="apod">${media}<h2>${esc(d.title)}</h2><div class="meta">${esc(d.date)}${d.copyright ? ' · © ' + esc(d.copyright.trim()) : ' · NASA'}</div><p>${esc(d.explanation)}</p>
    <a href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener">See it on apod.nasa.gov</a></div>`;
}

// ---------- Watch (TikTok official embeds, lazy) ----------
async function loadWatch() {
  const el = $('watchList');
  el.innerHTML = '<div id="ttVideos" class="list"></div>';
  try {
    const vids = await (await fetch('videos.json', { cache: 'no-cache' })).json();
    $('ttVideos').innerHTML = vids.map((v) => `<iframe class="tt" loading="lazy" title="${esc(v.title || 'TikTok video')}" src="https://www.tiktok.com/player/v1/${encodeURIComponent(v.id)}?description=1&music_info=1&rel=0" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`).join('');
  } catch (e) { $('ttVideos').innerHTML = ''; }
}

const LOADERS = { news: loadNews, launches: loadLaunches, sky: loadSky, apod: loadApod, watch: loadWatch };

// ---------- go ----------
S.start();
S.focusOn('earth');
setLive(true);
const h = location.hash.slice(1);
openTab(LOADERS[h] ? h : 'explore');
window.__lss = { S, E, skyReport };
