// Live chat + online counter (Supabase REST + Realtime over a raw WebSocket, no dependencies)
const SB_URL = 'https://ddracernswvnxpgaibkx.supabase.co';
const SB_KEY = 'sb_publishable_7VKujuqfEsFXZd6kK0CkVQ_TjkUXFTx'; // public publishable key (safe in browsers)
const WS_URL = SB_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SB_KEY) + '&vsn=1.0.0';
const TOPIC = 'realtime:lss';
const COOLDOWN_MS = 5000;
const MAX_BODY = 300, MAX_NAME = 24;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- bad-word filter ----------
const BAD = ['fuck', 'fucker', 'fucking', 'motherfucker', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'asshole', 'bastard', 'whore', 'slut',
  'nigger', 'nigga', 'faggot', 'fag', 'retard', 'retarded', 'chink', 'spic', 'kike', 'wetback', 'tranny', 'dyke', 'porn', 'rape'];
const BAD_RE = new RegExp('\\b(' + BAD.map((w) => w.split('').join('[\\W_]*')).join('|') + ')(s|es|ed|ing)?\\b', 'gi');
function clean(s) { return String(s).replace(BAD_RE, (m) => m[0] + '*'.repeat(Math.max(1, m.length - 1))); }

// ---------- name cookie ----------
function getCookie(n) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : null;
}
function setCookie(n, v) {
  document.cookie = n + '=' + encodeURIComponent(v) + '; max-age=31536000; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
}
function cleanName(s) {
  return clean(String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim()).slice(0, MAX_NAME);
}
let myName = cleanName(getCookie('lss_name'));
if (!myName) { myName = 'Stargazer' + Math.floor(100 + Math.random() * 900); setCookie('lss_name', myName); }

// ---------- UI ----------
const box = $('chatList');
const seen = new Set();
function fmtTime(iso) {
  const d = new Date(iso);
  const now = new Date();
  const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === now.toDateString() ? t : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + t;
}
function addMsg(m, atTop) {
  if (!m || seen.has(m.id)) return;
  seen.add(m.id);
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  const el = document.createElement('div');
  el.className = 'msg' + (m.username === myName ? ' me' : '');
  el.innerHTML = `<div class="mh"><b>${esc(cleanName(m.username))}</b><span>${esc(fmtTime(m.created_at))}</span></div><div class="mb">${esc(clean(m.body))}</div>`;
  const empty = box.querySelector('.state'); if (empty) empty.remove();
  if (atTop) box.prepend(el); else box.appendChild(el);
  if (!atTop && (nearBottom || m.username === myName)) box.scrollTop = box.scrollHeight;
}
function renderName() { $('chatName').textContent = myName; }
renderName();

$('chatRename').onclick = () => {
  const v = prompt('Your chat name (max ' + MAX_NAME + ' characters):', myName);
  if (v === null) return;
  const n = cleanName(v);
  if (!n) return;
  myName = n; setCookie('lss_name', n); renderName(); track();
};

async function loadHistory() {
  try {
    const r = await fetch(SB_URL + '/rest/v1/messages?select=id,created_at,username,body&order=created_at.desc&limit=50', { headers: { apikey: SB_KEY } });
    if (!r.ok) throw new Error(r.status);
    const rows = await r.json();
    rows.reverse().forEach((m) => addMsg(m));
    if (!rows.length) box.innerHTML = '<div class="state">No messages yet. Say hi 👋</div>';
    box.scrollTop = box.scrollHeight;
  } catch (e) {
    if (!box.children.length) box.innerHTML = '<div class="state">Chat couldn\'t load right now. Try again in a bit.</div>';
  }
}

let lastSend = 0;
const input = $('chatInput'), sendBtn = $('chatSend'), hint = $('chatHint');
input.maxLength = MAX_BODY;
function setHint(t) { hint.textContent = t || ''; }
input.addEventListener('input', () => setHint(input.value.length > MAX_BODY - 40 ? (MAX_BODY - input.value.length) + ' left' : ''));
async function send() {
  const body = clean(input.value.replace(/\s+/g, ' ').trim()).slice(0, MAX_BODY);
  if (!body) return;
  const wait = lastSend + COOLDOWN_MS - Date.now();
  if (wait > 0) { setHint('Slow down, wait ' + Math.ceil(wait / 1000) + 's'); return; }
  lastSend = Date.now();
  sendBtn.disabled = true;
  try {
    const r = await fetch(SB_URL + '/rest/v1/messages', {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ username: myName, body }),
    });
    if (!r.ok) throw new Error(r.status);
    const rows = await r.json();
    input.value = ''; setHint('');
    if (rows && rows[0]) addMsg(rows[0]);
  } catch (e) {
    setHint('Message didn\'t send. Try again.');
    lastSend = 0;
  } finally {
    setTimeout(() => { sendBtn.disabled = false; }, 600);
  }
}
sendBtn.onclick = send;
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });

// ---------- realtime (Phoenix protocol) ----------
const presKey = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
let ws = null, ref = 0, joinRef = null, joined = false, hb = null, backoff = 1000;
const online = new Set();
function showOnline() {
  const pill = $('online');
  if (!pill) return;
  $('onlineN').textContent = Math.max(1, online.size);
  pill.classList.toggle('on', joined);
}
function push(event, payload, topic = TOPIC) {
  if (!ws || ws.readyState !== 1) return;
  const r = String(++ref);
  ws.send(JSON.stringify({ topic, event, payload, ref: r, join_ref: topic === TOPIC ? joinRef : undefined }));
  return r;
}
function track() { if (joined) push('presence', { type: 'presence', event: 'track', payload: { u: myName } }); }
function connect() {
  try { ws = new WebSocket(WS_URL); } catch (e) { return retry(); }
  ws.onopen = () => {
    backoff = 1000;
    joinRef = String(++ref);
    ws.send(JSON.stringify({
      topic: TOPIC, event: 'phx_join', ref: joinRef, join_ref: joinRef,
      payload: {
        config: { broadcast: { self: false }, presence: { key: presKey }, postgres_changes: [{ event: 'INSERT', schema: 'public', table: 'messages' }] },
      },
    }));
    clearInterval(hb);
    hb = setInterval(() => push('heartbeat', {}, 'phoenix'), 25000);
  };
  ws.onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch (_) { return; }
    if (m.event === 'phx_reply' && m.ref === joinRef) {
      if (m.payload && m.payload.status === 'ok') { joined = true; track(); showOnline(); }
      return;
    }
    if (m.event === 'presence_state') {
      online.clear(); Object.keys(m.payload || {}).forEach((k) => online.add(k)); online.add(presKey); showOnline();
    } else if (m.event === 'presence_diff') {
      const p = m.payload || {};
      Object.keys(p.joins || {}).forEach((k) => online.add(k));
      Object.keys(p.leaves || {}).forEach((k) => { if (k !== presKey) online.delete(k); });
      showOnline();
    } else if (m.event === 'postgres_changes') {
      const rec = m.payload && m.payload.data && m.payload.data.record;
      if (rec) addMsg(rec);
    } else if (m.event === 'phx_error' || m.event === 'phx_close') {
      try { ws.close(); } catch (_) {}
    }
  };
  ws.onclose = () => { joined = false; clearInterval(hb); online.clear(); showOnline(); retry(); };
  ws.onerror = () => { try { ws.close(); } catch (_) {} };
}
let retryT = null;
function retry() {
  if (retryT) return;
  retryT = setTimeout(() => { retryT = null; connect(); }, backoff);
  backoff = Math.min(backoff * 2, 30000);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && (!ws || ws.readyState > 1)) { backoff = 1000; connect(); }
});

export function initChat() { connect(); }
let historyLoaded = false;
export function openChat() {
  if (!historyLoaded) { historyLoaded = true; loadHistory(); }
  setTimeout(() => { box.scrollTop = box.scrollHeight; }, 50);
}
export const __chat = { clean, cleanName, online, get myName() { return myName; } };
