import { encryptConfig, decryptConfig, isConfigCode, bytesToB64 } from './crypto.js';
import { GitHubStore, DemoStore } from './store.js';
import { BUILTIN, EMOJI_STICKERS, EMOJI_CATS, builtinUrl } from './stickers.js';
import { idbGet, idbSet, idbClear } from './cache.js';
import { ITEMS, ITEM, SHOP_CATS, FIXED, wearOf, applyOutfit, thumbSvg, tint } from './wardrobe.js';
import { CAT_BODY } from './cat.js';
import { cat } from './acts.js';
import { suggest, daysFrom, outline } from './plan.js';
import { checkKey } from './gem.js';
import { BOT, DEF, TONE, SIZE, pack, nearby, paintTag, isAsk, thread, answer, unlock } from './matcha.js';
import { quick, told } from './deed.js';
import { seek, say, link, kind } from './open.js';
import { load, cropper } from './face.js';
import { makeKeys, parcel } from './push.js';
import { Live, RULES, cleanUrl, newRoom, probe, spot } from './live.js';
import { PROVINCES, REGIONS, RANKS, provOf, provsOf } from './places.js';
import { Atlas, shapeArt, foil } from './map.js';
import { COLORS, MOODS, ICONS, ink, okColor, moodOf, sameMood, linkCode } from './mood.js';
import { ROOMS, ROOM, SCENE, HOME, HOME_ITEMS, HOME_CATS, HOME_OPT, ROOM_CATS, homeKey, homeOn, homeThumb, homePreview, mountDefs, drawRoom, setActor } from './rooms.js';

const APP = 'Duanma';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = (n) => String(n).padStart(2, '0');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LS = {
  get: (k, d = null) => { try { const v = localStorage.getItem('duanma_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => localStorage.setItem('duanma_' + k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem('duanma_' + k),
};
const SS = {
  get: () => { try { return JSON.parse(sessionStorage.getItem('duanma_session') || 'null'); } catch { return null; } },
  set: (v) => sessionStorage.setItem('duanma_session', JSON.stringify(v)),
  del: () => sessionStorage.removeItem('duanma_session'),
};
const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const UIDS = ['u1', 'u2'];
function nativePlugin(name) {
  const cap = window.Capacitor;
  if (!isNative || !cap || !cap.nativePromise) return null;
  if (cap.PluginHeaders && !cap.PluginHeaders.some((h) => h.name === name)) return null;
  return new Proxy({}, {
    get: (_, m) => {
      if (m === 'then' || typeof m !== 'string') return undefined;
      if (m === 'addListener') return (ev, cb) => cap.addListener(name, ev, cb);
      return (opts) => cap.nativePromise(name, m, opts || {});
    },
  });
}
const BG = nativePlugin('BgSync');
if (isNative) {
  document.documentElement.classList.add('native');
  const vp = document.querySelector('meta[name=viewport]');
  if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content');
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
}
const AppPlugin = nativePlugin('App');

const I = {
  matcha: '<svg viewBox="0 0 32 32"><path d="M23.5 14.5h1.6a3.9 3.9 0 0 1 0 7.8h-2.3" fill="none" stroke="#5d8f42" stroke-width="2.4"/><path d="M5 12h20v8.5a7.5 7.5 0 0 1-7.5 7.5h-5A7.5 7.5 0 0 1 5 20.5z" fill="#fff" stroke="#5d8f42" stroke-width="2"/><ellipse cx="15" cy="12" rx="10" ry="3.1" fill="#9ccc65" stroke="#5d8f42" stroke-width="2"/><circle cx="11.6" cy="19.6" r="1.35" fill="#2f4a22"/><circle cx="18.4" cy="19.6" r="1.35" fill="#2f4a22"/><path d="M13.4 21.9q1.6 1.5 3.2 0" fill="none" stroke="#2f4a22" stroke-width="1.5" stroke-linecap="round"/><circle cx="9.3" cy="22" r="1.2" fill="#ffc1c1"/><circle cx="20.7" cy="22" r="1.2" fill="#ffc1c1"/><path d="M12 6.8q-1.6-1.9 0-3.8M17.4 6.8q-1.6-1.9 0-3.8" fill="none" stroke="#9ccc65" stroke-width="1.9" stroke-linecap="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  paw: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="16.5" rx="5.2" ry="4.3"/><ellipse cx="5.6" cy="11" rx="2.2" ry="2.8"/><ellipse cx="18.4" cy="11" rx="2.2" ry="2.8"/><ellipse cx="9" cy="6.6" rx="2.1" ry="2.8"/><ellipse cx="15" cy="6.6" rx="2.1" ry="2.8"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 8h3.4L9 5.5h6L16.6 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>',
  playf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  logo: '<svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f6bff"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#lg)"/><svg x="5" y="5" width="54" height="54" viewBox="12 12 76 76"><rect x="20" y="14" width="60" height="72" rx="10" fill="#ffffff"/><rect x="26" y="21" width="48" height="20" rx="4" fill="#0f3d5e"/><text x="70" y="36.5" text-anchor="end" font-family="DejaVu Sans Mono,monospace" font-weight="700" font-size="12" fill="#7dd3fc">123</text><rect x="25" y="48" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="38" y="48" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="51" y="48" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="64" y="48" width="10" height="8" rx="2.2" fill="#ff9f1c"/><rect x="25" y="59" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="38" y="59" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="51" y="59" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="64" y="59" width="10" height="8" rx="2.2" fill="#ff9f1c"/><rect x="25" y="70" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="38" y="70" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="51" y="70" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="64" y="70" width="10" height="8" rx="2.2" fill="#ff9f1c"/><rect x="25" y="81" width="50" height="1" fill="none"/></svg></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.5L3.5 6.6v13L9 17.5l6 2.5 5.5-2.1v-13L15 7z"/><path d="M9 4.5v13M15 7v13"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.5-7.5a1 1 0 0 0 0-1.8L3.4 3.6a1 1 0 0 0-1.4 1.2L4.5 12 2 19.2a1 1 0 0 0 1.4 1.2z"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2M21 4v5h-5M3 20v-5h5"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2"/></svg>',
  tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/></svg>',
};

const HEAD_IMG = 'img/cat/head.webp';
const CAT_HEAD = `<img src="${HEAD_IMG}" class="tcat" alt="">`;

function toast(msg, ms = 2600) {
  const t = $('#toast');
  if (S.tab === 'pet' && $('#pet-say') && !overlayOpen()) { petSay(msg, ms + 400); return; }
  t.innerHTML = `${CAT_HEAD}<span class="tbub"></span>`;
  t.querySelector('.tbub').textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), ms);
}

const money = (n) => (n ? new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' ₫' : '0 ₫');
function parseMoney(s) {
  if (s == null) return 0;
  s = String(s).trim().toLowerCase().replace(/\s|₫|đ|vnd/g, '');
  if (!s) return 0;
  const m = s.match(/(k|nghìn|ngàn|tr|triệu|m|tỷ|ty|b)$/);
  if (m) {
    const mul = { k: 1e3, 'nghìn': 1e3, 'ngàn': 1e3, tr: 1e6, 'triệu': 1e6, m: 1e6, 'tỷ': 1e9, ty: 1e9, b: 1e9 }[m[1]];
    s = s.slice(0, -m[1].length).replace(',', '.');
    return Math.round(parseFloat(s) * mul) || 0;
  }
  return parseInt(s.replace(/[.,]/g, ''), 10) || 0;
}
const moneyInput = (n) => (n ? new Intl.NumberFormat('vi-VN').format(n) : '');

const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const hhmm = (ts) => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
function dayLabel(ts) {
  const d = new Date(ts), now = new Date();
  const k = (x) => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
  if (k(d) === k(now)) return 'Hôm nay';
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (k(d) === k(y)) return 'Hôm qua';
  return `${WD[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
const dayKey = (ts) => { const d = new Date(ts); return `chat/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`; };
const keyOfPath = (p) => p.replace(/\/u[12]\.json$|\.json$/, '');
const fmtDate = (s) => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const linkify = (text) => esc(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
const onlyEmoji = (t) => t && t.length <= 12 && /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f|\s)+$/u.test(t) && !/^[\d#*\s]+$/.test(t);
const initials = (name) => (name || '?').trim().split(/\s+/).map((w) => w[0]).slice(-2).join('').toUpperCase();

async function compressImage(file, maxDim = 1600, quality = 0.82, mime = 'image/jpeg') {
  if (file.type === 'image/gif' && file.size < 3e6 && maxDim > 300) {
    const buf = new Uint8Array(await file.arrayBuffer());
    const url = URL.createObjectURL(file);
    const dim = await new Promise((res) => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res([240, 240]); im.src = url; });
    return { b64: bytesToB64(buf), w: dim[0], h: dim[1], ext: 'gif', mime: 'image/gif', url };
  }
  const bmp = await new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('Không đọc được ảnh'));
    im.src = URL.createObjectURL(file);
  });
  let { naturalWidth: w, naturalHeight: h } = bmp;
  const scale = Math.min(1, maxDim / Math.max(w, h));
  w = Math.round(w * scale); h = Math.round(h * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  if (mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
  ctx.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise((r) => c.toBlob(r, mime, quality));
  const b64 = bytesToB64(new Uint8Array(await blob.arrayBuffer()));
  return { b64, w, h, ext: mime === 'image/png' ? 'png' : 'jpg', mime, url: URL.createObjectURL(blob) };
}

const S = {
  cfg: null, store: null, demo: false,
  me: null, other: null, members: {},
  tab: 'chat',
  days: new Map(), dayShas: new Map(), loadedDays: new Set(), allDays: [],
  pending: new Map(),
  projects: { projects: [] }, projSha: null,
  stickers: [], stickSha: null,
  reads: {}, readShas: {}, membersSha: null, msgFile: new Map(),
  openProject: null, filter: 'all', projView: 'tasks', home: 'list', libTop: 0,
  stories: {}, storyShas: {}, storyQ: new Map(),
  replyTo: null, picker: null, pickerTab: 'emoji',
  pet: null, petSha: null, pins: [], pinSha: null, oldDays: new Map(), mood: {}, moodSha: null, push: {}, pushSha: null, wire: {}, wireSha: null, fast: new Map(), map: {}, mapSha: null, mapAt: null, mapView: null, mapNew: null, fromMap: false,
  gifs: [], gifSha: null, prefs: {}, prefsSha: null, gifRes: null, gifErr: '', gifSaved: false,
  online: true, lastSync: 0, syncing: false, ready: false,
  notifiedTs: 0, asks: new Map(),
};
const imgUrlCache = new Map();

const nameOf = (id) => id === BOT ? 'Matcha' : S.members[id] || (S.cfg && S.cfg.users[UIDS.indexOf(id)]) || id || '?';
const avatarCls = (id) => (id === 'u2' ? 'b' : 'a');

const root = $('#root');
applyTheme(LS.get('theme', 'auto'));

function applyTheme(t) {
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}

function savedCode() { return LS.get('code') || (isConfigCode(window.DUANMA_CONFIG) ? window.DUANMA_CONFIG.trim() : null); }

async function boot() {
  const go = location.hash.slice(1);
  if (['projects', 'map', 'pet'].includes(go)) { S.tab = go; history.replaceState(null, '', location.pathname); }
  if ('serviceWorker' in navigator && !isNative && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  const sess = LS.get('session') || SS.get();
  if (sess && sess.demo) return startDemo();
  if (sess && sess.cfg) { S.cfg = sess.cfg; return afterUnlock(); }
  if (savedCode()) return renderLogin();
  renderWelcome();
}

function authShell(inner) {
  root.innerHTML = `<div class="auth"><div class="auth-inner">${inner}</div></div>`;
}
const brand = (title, sub) => `<div class="logo">${I.logo}</div><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}`;

function renderWelcome() {
  authShell(`
    ${brand(APP)}
    <button class="choice" data-go="import"><span class="em">${I.key}</span><span><b>Nhập mã cấu hình</b></span></button>
    <button class="choice" data-go="create"><span class="em">${I.tool}</span><span><b>Thiết lập mới</b></span></button>
    <button class="choice" data-go="demo"><span class="em">${I.play}</span><span><b>Dùng thử</b></span></button>
  `);
  root.onclick = (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if (b.dataset.go === 'import') renderImport();
    if (b.dataset.go === 'create') renderCreate();
    if (b.dataset.go === 'demo') { LS.set('session', { demo: true }); startDemo(); }
  };
}

function renderImport() {
  authShell(`
    <button class="icon-btn" id="bk">${I.back}</button>
    <h1>Nhập mã cấu hình</h1>
    <div class="field"><textarea class="input" id="code" rows="5" placeholder="DM1...."></textarea></div>
    <div class="err" id="err"></div>
    <button class="btn block" id="ok">Tiếp tục</button>
  `);
  root.onclick = null;
  $('#bk').onclick = renderWelcome;
  $('#ok').onclick = () => {
    const code = $('#code').value.trim();
    if (!isConfigCode(code)) { $('#err').textContent = 'Mã không hợp lệ'; return; }
    LS.set('code', code);
    renderLogin();
  };
}

function tokenGuide() {
  openSheet(`<h3>Lấy token GitHub</h3>
    <ol class="steps">
      <li>Tạo một repo mới ở chế độ <b>Private</b> để chứa dữ liệu, ví dụ <code>duanma-data</code>.</li>
      <li>Vào Settings, Developer settings, Personal access tokens, <b>Fine-grained tokens</b>, chọn Generate new token.</li>
      <li>Repository access: <b>Only select repositories</b>, chọn repo dữ liệu.</li>
      <li>Permissions, Repository: <b>Contents</b> chọn Read and write.</li>
      <li>Đặt thời hạn dài, ví dụ 1 năm, rồi sao chép token.</li>
    </ol>
    <div class="actions" style="margin-top:14px"><button class="btn" id="okg">Đã hiểu</button></div>`, (sh, close) => { $('#okg', sh).onclick = close; });
}

function renderCreate() {
  authShell(`
    <button class="icon-btn" id="bk">${I.back}</button>
    <h1>Thiết lập mới</h1>
    <p class="sub"><button class="link" id="guide">Cách lấy token</button></p>
    <div class="row">
      <label class="field"><span>Tài khoản GitHub</span><input class="input" id="owner" placeholder="ten-tai-khoan" autocapitalize="off" autocomplete="off"></label>
      <label class="field"><span>Tên repo</span><input class="input" id="repo" placeholder="duanma-data" autocapitalize="off" autocomplete="off"></label>
    </div>
    <label class="field"><span>Token GitHub</span><input class="input" id="token" placeholder="github_pat_..." autocapitalize="off" autocomplete="off"></label>
    <div class="row">
      <label class="field"><span>Tên người thứ nhất</span><input class="input" id="u1" placeholder="Minh"></label>
      <label class="field"><span>Tên người thứ hai</span><input class="input" id="u2" placeholder="Lan"></label>
    </div>
    <label class="field"><span>Mật khẩu chung</span><input class="input" id="pw" type="password" autocomplete="new-password"></label>
    <label class="field"><span>Nhập lại mật khẩu</span><input class="input" id="pw2" type="password" autocomplete="new-password"></label>
    <div class="err" id="err"></div>
    <button class="btn block" id="ok">Tạo mã cấu hình</button>
  `);
  root.onclick = null;
  $('#bk').onclick = renderWelcome;
  $('#guide').onclick = tokenGuide;
  $('#ok').onclick = async () => {
    const v = (id) => $('#' + id).value.trim();
    const err = (m) => ($('#err').textContent = m);
    let owner = v('owner'), repo = v('repo');
    const m = owner.match(/github\.com\/([^/]+)\/([^/#?]+)/);
    if (m) { owner = m[1]; repo = m[2].replace(/\.git$/, ''); }
    const cfg = { owner, repo, token: v('token'), users: [v('u1') || 'Người 1', v('u2') || 'Người 2'] };
    if (!cfg.owner || !cfg.repo || !cfg.token) return err('Vui lòng nhập đủ tài khoản, repo và token');
    if (cfg.users[0] === cfg.users[1]) return err('Hai tên phải khác nhau');
    if ($('#pw').value.length < 8) return err('Mật khẩu cần ít nhất 8 ký tự');
    if ($('#pw').value !== $('#pw2').value) return err('Mật khẩu nhập lại không khớp');
    const btn = $('#ok');
    btn.disabled = true; btn.textContent = 'Đang kiểm tra...';
    try {
      const st = new GitHubStore(cfg);
      const info = await st.init();
      cfg.branch = st.branch;
      if (!info.private && !confirm('Repo này đang công khai, ai cũng đọc được tin nhắn. Vẫn tiếp tục?')) throw new Error('Hãy chuyển repo sang Private');
      const code = await encryptConfig(cfg, $('#pw').value);
      LS.set('code', code);
      renderCodeShare(code, () => { S.cfg = cfg; LS.set('session', { cfg }); afterUnlock(); });
    } catch (e) {
      err(e.status === 401 ? 'Token không đúng hoặc đã hết hạn' : e.status === 404 ? 'Không tìm thấy repo, hãy kiểm tra tên repo và quyền của token' : e.message);
      btn.disabled = false; btn.textContent = 'Tạo mã cấu hình';
    }
  };
}

function renderCodeShare(code, next) {
  authShell(`
    ${brand('Đã tạo mã cấu hình')}
    <div class="code-box" id="cb">${esc(code)}</div>
    <div class="row" style="margin:12px 0 18px"><button class="btn ghost" id="cp">Sao chép mã</button>${navigator.share ? '<button class="btn ghost" id="sh">Chia sẻ</button>' : ''}</div>
    <button class="btn block" id="ok">Vào ứng dụng</button>
  `);
  root.onclick = null;
  $('#cp').onclick = () => copyText(code);
  if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: `Mã ${APP}`, text: code }).catch(() => {});
  $('#ok').onclick = next;
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Đã sao chép'); }
  catch {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Đã sao chép'); } catch { toast('Không sao chép được'); }
    ta.remove();
  }
}

function renderLogin() {
  authShell(`
    ${brand(APP, 'Nhập mật khẩu để tiếp tục.')}
    <form id="f">
      <label class="field"><span>Mật khẩu</span><input class="input" id="pw" type="password" autocomplete="current-password" autofocus></label>
      <label class="check"><input type="checkbox" id="rm" checked> Ghi nhớ trên thiết bị này</label>
      <div class="err" id="err"></div>
      <button class="btn block" id="ok">Đăng nhập</button>
    </form>
    <p style="text-align:center;margin-top:24px"><button class="link" id="reset">Dùng mã cấu hình khác</button></p>
  `);
  root.onclick = null;
  $('#reset').onclick = () => { if (confirm('Xoá mã cấu hình đã lưu trên thiết bị này?')) { LS.del('code'); renderWelcome(); } };
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('#ok');
    btn.disabled = true; btn.textContent = 'Đang mở...';
    try {
      const cfg = await decryptConfig(savedCode(), $('#pw').value);
      S.cfg = cfg;
      if ($('#rm').checked) LS.set('session', { cfg }); else SS.set({ cfg });
      afterUnlock();
    } catch (e2) {
      $('#err').textContent = e2.message || 'Sai mật khẩu';
      btn.disabled = false; btn.textContent = 'Đăng nhập';
    }
  };
}

async function renderWho() {
  if (!S.demo && !S.store) {
    S.store = new GitHubStore(S.cfg);
    try { await S.store.init(); await S.store.snapshot(); S.members = await S.store.readJson('members.json', {}); paintFaces(); } catch {}
  }
  authShell(`
    ${brand('Bạn là ai?', 'Chọn tên của bạn trên thiết bị này.')}
    <div class="who">
      ${UIDS.map((id) => `<button data-u="${id}">${avatar(id)}${esc(nameOf(id))}</button>`).join('')}
    </div>
  `);
  root.onclick = (e) => {
    const btn = e.target.closest('[data-u]');
    if (!btn) return;
    LS.set('me', btn.dataset.u);
    afterUnlock();
  };
}

function startDemo() {
  S.demo = true;
  S.cfg = { users: ['Minh', 'Lan'], owner: 'demo', repo: 'local' };
  S.store = new DemoStore();
  afterUnlock();
}

const cacheKey = () => `data:${S.cfg.owner}/${S.cfg.repo}`;
let saveTimer = null;
function saveCache() {
  if (S.demo || !S.restored) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const pending = [...S.pending.values()].map(({ localUrl, tried, ...p }) => p);
    idbSet(cacheKey(), {
      v: 1, at: Date.now(),
      store: S.store.exportState(),
      days: [...S.days], dayShas: [...S.dayShas], loadedDays: [...S.loadedDays], allDays: S.allDays,
      projects: S.projects, projSha: S.projSha,
      stickers: S.stickers, stickSha: S.stickSha,
      members: S.members, membersSha: S.membersSha,
      reads: S.reads, readShas: S.readShas,
      stories: S.stories, storyShas: S.storyShas,
      pet: S.pet, petSha: S.petSha, pins: S.pins, pinSha: S.pinSha, mood: S.mood, moodSha: S.moodSha, push: S.push, pushSha: S.pushSha, wire: S.wire, wireSha: S.wireSha, map: S.map, mapSha: S.mapSha, fast: [...S.fast],
      gifs: S.gifs, gifSha: S.gifSha, prefs: S.prefs, prefsSha: S.prefsSha,
      pending,
    });
  }, 600);
}

async function restoreCache() {
  if (S.demo) { S.restored = true; return false; }
  const c = await idbGet(cacheKey());
  S.restored = true;
  if (!c || c.v !== 1) return false;
  S.days = new Map(c.days); S.dayShas = new Map(c.dayShas);
  S.loadedDays = new Set(c.loadedDays); S.allDays = c.allDays || [];
  S.projects = c.projects || { projects: [] }; S.projSha = c.projSha;
  S.stickers = c.stickers || []; S.stickSha = c.stickSha;
  S.members = c.members || {}; S.membersSha = c.membersSha;
  paintFaces();
  S.reads = c.reads || {}; S.readShas = c.readShas || {};
  S.stories = c.stories || {}; S.storyShas = c.storyShas || {};
  S.pet = c.pet || null; S.petSha = c.petSha;
  S.pins = c.pins || []; S.pinSha = c.pinSha;
  S.mood = c.mood || {}; S.moodSha = c.moodSha; S._moodSeen = true;
  S.push = c.push || {}; S.pushSha = c.pushSha;
  S.wire = c.wire || {}; S.wireSha = c.wireSha; S.fast = new Map(c.fast || []);
  S.map = c.map || {}; S.mapSha = c.mapSha;
  S.gifs = c.gifs || []; S.gifSha = c.gifSha; S.prefs = c.prefs || {}; S.prefsSha = c.prefsSha;
  for (const p of c.pending || []) {
    const q = { ...p, status: 'sending' };
    if (q.upload && !q.upload.done) q.localUrl = `data:${q.upload.mime};base64,${q.upload.b64}`;
    S.pending.set(q.id, q);
  }
  const blobs = [];
  for (const [path, arr] of S.days) blobs.push([S.dayShas.get(path), arr]);
  blobs.push([S.projSha, S.projects], [S.stickSha, S.stickers], [S.membersSha, S.members]);
  for (const pid of Object.keys(S.stories)) blobs.push([S.storyShas[pid], S.stories[pid]]);
  blobs.push([S.gifSha, S.gifs], [S.prefsSha, S.prefs]);
  if (S.pinSha) blobs.push([S.pinSha, S.pins]);
  if (S.moodSha) blobs.push([S.moodSha, S.mood]);
  if (S.pushSha) blobs.push([S.pushSha, S.push]);
  if (S.wireSha) blobs.push([S.wireSha, S.wire]);
  if (S.mapSha) blobs.push([S.mapSha, S.map]);
  if (S.pet) blobs.push([S.petSha, S.pet]);
  S.store.seed(c.store, blobs);
  S.lastSync = c.at;
  return true;
}

async function afterUnlock() {
  const me = LS.get('me');
  if (!UIDS.includes(me)) return renderWho();
  S.me = me;
  if (LS.get('pinHash') && !S.demo) setTimeout(showLock, 0);
  S.other = UIDS.find((u) => u !== me);
  if (!S.store) S.store = new GitHubStore(S.cfg);
  pushHook();
  liveHook();
  S.notifiedTs = Date.now();
  renderShell();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await loadStoryQ();
  if (await restoreCache()) {
    S.ready = true;
    renderAll();
    scrollChatBottom();
    liveSync();
  }
  try {
    if (!S.demo && (!S.cfg.branch || !S.store.head)) await S.store.init();
    await sync(true);
    if (S.pending.size) flushOutbox();
    if (S.storyQ.size) flushStories();
    if (BG && !S.demo) {
      await bgConfigure();
      pushMood();
      if (!LS.get('bgAsked') && LS.get('bgMode', 'saver') !== 'off') { LS.set('bgAsked', 1); BG.requestNotifications().catch(() => {}); }
    }
    if (S.demo && !S.store.has('projects.json')) await seedDemo();
  } catch (e) {
    handleSyncError(e);
  }
  S.ready = true;
  renderAll();
  scrollChatBottom();
  scheduleSync();
  liveSync();
  pushStart();
  setTimeout(dailyBrief, 1500);
  setTimeout(upOffer, 4000);
}

const remOn = () => LS.get('remind', 1) !== 0;
const remTime = () => LS.get('remindAt', '08:00');

function tasksByDate() {
  const out = new Map();
  for (const p of (S.projects && S.projects.projects) || []) {
    if (p.archived) continue;
    for (const t of p.tasks || []) {
      if (t.done) continue;
      const dates = new Set();
      if (t.due) dates.add(t.due);
      const d = taskDay(p, t);
      if (d && p.start) dates.add(dayDate(p, d));
      for (const ds of dates) { if (!out.has(ds)) out.set(ds, []); out.get(ds).push({ p, t }); }
    }
  }
  return out;
}

function todayTasks() {
  const m = tasksByDate();
  const today = todayStr();
  const late = [];
  for (const [ds, l] of m) if (ds < today) late.push(...l.filter((x) => x.t.due === ds));
  return { list: m.get(today) || [], late };
}

let remSig = '';
function syncReminders() {
  if (!BG || S.demo || !S.ready) return;
  const items = [];
  if (remOn()) {
    const [hh, mm] = remTime().split(':').map(Number);
    const now = Date.now();
    const lim = now + 60 * 86400000;
    for (const [ds, list] of tasksByDate()) {
      const [y, mo, d] = ds.split('-').map(Number);
      const at = new Date(y, mo - 1, d, hh || 0, mm || 0).getTime();
      if (at <= now || at > lim) continue;
      items.push({ id: ds, at, title: `Hôm nay có ${list.length} việc`, body: list.slice(0, 8).map((x) => `${x.p.name}: ${x.t.title}`).join('\n') });
    }
  }
  items.push(...petReminders());
  items.sort((a, b) => a.at - b.at);
  const sig = JSON.stringify(items);
  if (sig === remSig) return;
  remSig = sig;
  BG.setReminders({ items: sig }).catch(() => { remSig = ''; });
}

const petRemOn = () => LS.get('petRemind', 1) !== 0;
function petReminders() {
  if (!petRemOn() || !S.pet || !S.pet.cat || S.pet.cat.sick) return [];
  const c = S.pet.cat;
  const rate = (c.sleeping ? 2 : 5) * petRates(S.pet).hunger;
  const base = c.at || Date.now();
  const day = (t) => {
    const d = new Date(Math.ceil(t / 60000) * 60000);
    if (d.getHours() >= 22) { d.setDate(d.getDate() + 1); d.setHours(7, 30, 0, 0); } else if (d.getHours() < 7) d.setHours(7, 30, 0, 0);
    return d.getTime();
  };
  const hungry = day(base + ((c.hunger - 25) / rate) * 3600000);
  const weak = day(base + (c.hunger / rate + SICK_HOURS - 4 - (c.starve || 0)) * 3600000);
  return [
    { id: 'pet-hungry', at: hungry, title: `${c.name} đang đói`, body: 'Vào nhà ăn cho mình ăn với nha 🍗' },
    { id: 'pet-weak', at: weak, title: `${c.name} sắp ốm rồi`, body: 'Mình đói lâu quá, cho mình ăn trước khi mình ốm nha 😿' },
  ].filter((x, i) => x.at > Date.now() && (i === 0 || x.at > hungry));
}

function dailyBrief() {
  if (!remOn() || !S.ready || S.locked) return;
  const key = todayStr();
  if (LS.get('briefDay') === key) return;
  const { list, late } = todayTasks();
  if (!list.length && !late.length) return;
  LS.set('briefDay', key);
  const parts = [];
  if (list.length) parts.push(`Hôm nay có ${list.length} việc: ${list.slice(0, 3).map((x) => x.t.title).join(', ')}${list.length > 3 ? '…' : ''}`);
  if (late.length) parts.push(`${late.length} việc đã quá hạn`);
  toast(parts.join(' · '), 7000);
}

function todayCardHtml() {
  const { list, late } = todayTasks();
  if (!list.length && !late.length) return '';
  const row = (x, cls) => `<button class="today-row ${cls}" data-open="${x.p.id}"><span>${esc(x.t.title)}</span><small>${esc(x.p.emoji || '📁')} ${esc(x.p.name)}</small></button>`;
  return `<div class="card today-card"><div class="today-h"><b>📅 Hôm nay</b><span class="muted">${list.length} việc${late.length ? ` · <span class="late">${late.length} quá hạn</span>` : ''}</span></div>
    ${late.slice(0, 3).map((x) => row(x, 'late')).join('')}${list.slice(0, 6).map((x) => row(x, '')).join('')}</div>`;
}

function maxSeenTs() {
  let mx = 0;
  for (const arr of S.days.values()) for (const m of arr) if (m.ts > mx) mx = m.ts;
  return mx || Date.now();
}

async function bgConfigure(mode) {
  if (!BG || S.demo || !S.cfg || !S.store) return null;
  if (mode) LS.set('bgMode', mode);
  mode = LS.get('bgMode', 'saver');
  S._bgNames = nameOf(S.me) + '|' + nameOf(S.other);
  try {
    S.bg = await BG.configure({
      mode, owner: S.cfg.owner, repo: S.cfg.repo, branch: S.store.branch || 'main', token: S.cfg.token,
      me: S.me, other: S.other, meName: nameOf(S.me), otherName: nameOf(S.other), live: S.wire.url ? spot(S.wire) : '',
      head: S.store.head || '', ts: String(maxSeenTs()),
    });
  } catch (e) { console.warn(e); }
  return S.bg;
}

let bgHead = null;
function bgSetHead() {
  if (!BG || S.demo || !S.store || !S.store.head) return;
  if (S._bgNames && S._bgNames !== nameOf(S.me) + '|' + nameOf(S.other)) bgConfigure();
  if (S.store.head === bgHead) return;
  bgHead = S.store.head;
  BG.setHead({ head: bgHead, ts: String(maxSeenTs()) }).catch(() => {});
}

async function seedDemo() {
  const now = Date.now();
  const st = S.store;
  await st.update(`${dayKey(now)}/u2.json`, () => [
    { id: uid(), from: 'u2', type: 'text', text: 'Chào Minh, đây là bản dùng thử Duanma.', ts: now - 600000 },
    { id: uid(), from: 'u2', type: 'sticker', sticker: 'b:chao', ts: now - 590000 },
  ], []);
  await st.update(`${dayKey(now)}/u1.json`, () => [
    { id: uid(), from: 'u1', type: 'text', text: 'Mở thêm một tab, chọn người còn lại để thử nhắn qua lại.', ts: now - 500000 },
  ], []);
  await st.update('projects.json', () => ({
    projects: [{
      id: uid(), name: 'Khai trương cửa hàng', emoji: '🏪', desc: 'Chuẩn bị trước ngày mở cửa', budget: 15000000, createdBy: 'u2', createdAt: now,
      tasks: [
        { id: uid(), title: 'Thiết kế biển hiệu', done: true, doneBy: 'u1', doneAt: now, assignee: 'u1', est: 2000000, actual: 1850000, createdAt: now },
        { id: uid(), title: 'In tờ rơi', done: false, assignee: 'u2', est: 800000, due: todayStr(), createdAt: now },
        { id: uid(), title: 'Đặt bàn ghế', done: false, assignee: 'both', est: 6500000, createdAt: now },
        { id: uid(), title: 'Đăng ký kinh doanh', done: false, assignee: '', est: 0, note: 'Mang theo CCCD bản gốc', createdAt: now },
      ],
    }, {
      id: uid(), name: 'Đà Lạt cuối tuần', emoji: '🏕️', desc: '', budget: 5000000, createdBy: 'u1', createdAt: now,
      tasks: [{ id: uid(), title: 'Săn mây Cầu Đất', done: true, doneBy: 'u1', doneAt: now - 864e5 * 20, assignee: 'both', est: 300000, actual: 250000, createdAt: now, paid: 1 }], paid: 1,
    }, {
      id: uid(), name: 'Hạ Long mùa hè', emoji: '✈️', desc: '', budget: 8000000, createdBy: 'u2', createdAt: now,
      tasks: [{ id: uid(), title: 'Đặt du thuyền', done: false, assignee: 'u2', est: 4200000, createdAt: now }],
    }],
  }), { projects: [] });
  await sync(true);
}

let syncTimer = null;
function scheduleSync(ms) {
  clearTimeout(syncTimer);
  const left = S.store && S.store.rateRemaining;
  const slow = left != null && left < 300 ? 6 : left != null && left < 1000 ? 3 : 1;
  const delay = ms ?? (document.hidden ? 30000 : (S.tab === 'chat' ? 2000 : 5000) * slow);
  syncTimer = setTimeout(async () => {
    try { await sync(); } catch (e) { handleSyncError(e); }
    scheduleSync();
  }, delay);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { LS.set('hiddenAt', Date.now()); return; }
  lockCheck();
  if (S._pin) { S._pin = 0; bgConfigure().then(pushMood); }
  if (live.on) live.on.wake();
  if (S.ready) { scheduleSync(50); markRead(); setTimeout(dailyBrief, 800); setTimeout(upOffer, 2500); for (const [id, a] of S.asks) if (a.err && !a.again) { a.again = 1; askMatcha(id); } }
});
window.addEventListener('online', () => { if (!S.ready) return; scheduleSync(50); if (live.on) live.on.connect(); flushOutbox(); });
window.addEventListener('storage', (e) => { if (S.demo && e.key === 'duanma_demo_db') scheduleSync(30); });

function handleSyncError(e) {
  console.warn(e);
  S.online = false;
  renderTopbar();
  if (e.status === 401) toast('Token GitHub không hợp lệ hoặc đã hết hạn. Hãy tạo mã cấu hình mới.', 5000);
  else if ((e.status === 404 || e.status === 409) && !S.demo) S.store.init().catch(() => {});
  else if (e.status === 403 || e.status === 429) { S.store.rateRemaining = 0; toast('Đã dùng hết lượt GitHub API trong giờ này, ứng dụng sẽ đồng bộ chậm lại', 5000); }
}

function freshNews(before) {
  const fresh = allMessages().filter((m) => !before.has(m.id) && m.from !== S.me && m.ts > S.notifiedTs);
  if (!fresh.length) return;
  S.notifiedTs = Math.max(...fresh.map((m) => m.ts));
  notifyIncoming(fresh[fresh.length - 1]);
}

const live = { on: null, sig: '', dev: uid(), typed: 0, seen: 0 };
const isLive = () => !!live.on && live.on.up;
const waits = (id) => { const p = S.pending.get(id); return !!p && !p.live; };
const plain = ({ status, localUrl, upload, live: a, tried, ...m }) => m;
const liveText = () => (!S.wire.url ? 'Chưa thiết lập' : isLive() ? 'Đã kết nối' : 'Chưa kết nối, đang dùng GitHub');
const liveSend = (o, quiet) => (isLive() ? live.on.send({ ...o, u: S.me, d: live.dev }, quiet) : Promise.reject(new Error('Chưa kết nối')));

function liveSync() {
  const c = S.demo ? {} : S.wire || {}, sig = c.url ? `${c.url}|${c.room}|${c.key}` : '';
  if (sig === live.sig) return;
  const first = live.sig;
  if (live.on) live.on.close();
  live.on = null;
  live.sig = sig;
  if (sig) {
    live.on = new Live(c, {
      since: () => Math.max(Date.now() - 864e5, LS.get('liveAt', 0) - 6e5),
      take: liveTake,
      state: (up) => {
        if (up) { LS.set('liveAt', Date.now()); flushOutbox(); scheduleSync(50); if (Date.now() - LS.get('liveTrim', 0) > 864e5) { LS.set('liveTrim', Date.now()); live.on.trim().catch(() => {}); } }
        const row = $('#live-st');
        if (row) row.textContent = liveText();
      },
    });
  }
  if (BG && (first || S.bg)) bgConfigure();
}

function liveTake(list) {
  const before = new Set(allMessages().map((m) => m.id));
  let chat = 0, bell = 0;
  for (const { o, at } of list) {
    if (!o || o.d === live.dev) continue;
    const late = Date.now() - at, m = o.m;
    if (o.k === 'msg' && m && m.id && m.ts) {
      if (!S.fast.has(m.id)) S.fast.set(m.id, { m, at });
      if (o.u === S.other) S.typing = 0;
      chat = 1;
    } else if (o.k === 'up' && m && m.id && late < 6e5 && (S.fast.has(m.id) || S.msgFile.has(m.id))) { S.fast.set(m.id, { m, at, up: 1 }); chat = 1; }
    else if (o.k === 'read' && UIDS.includes(o.u) && o.ts > (S.reads[o.u] || 0)) { S.reads[o.u] = o.ts; chat = 1; }
    else if (o.k === 'typing' && late < 15000 && o.u === S.other) { S.typing = Date.now() + 6000; clearTimeout(live.off); live.off = setTimeout(renderTopbar, 6100); }
    else if (o.k === 'bell' && late < 60000) bell = 1;
  }
  if (Date.now() - live.seen > 5000) { live.seen = Date.now(); LS.set('liveAt', live.seen); }
  if (!S.ready) return;
  renderTopbar();
  if (chat) {
    freshNews(before);
    if (S.tab === 'chat') renderChat(); else { updateBadge(); saveCache(); }
  }
  if (bell) scheduleSync(10);
}

function liveQueue() {
  if (!isLive()) return;
  for (const p of S.pending.values()) {
    if (p.live || p.tried || p.status !== 'sending' || (p.upload && !p.upload.done)) continue;
    p.tried = 1;
    const m = plain(p);
    liveSend({ k: 'msg', m }).then(() => { p.live = 1; if (p.status === 'error') { p.status = 'sending'; flushOutbox(); } pushMsgs([m]); if (S.tab === 'chat' && S.pending.has(p.id)) renderChat(); }).catch(() => {});
  }
}

function liveHook() {
  if (S.demo || S.store._rung) return;
  const up = S.store.update.bind(S.store);
  S.store._rung = 1;
  S.store.update = async (path, ...rest) => {
    const r = await up(path, ...rest);
    if (r && isLive() && !/^(chat|state)\/|^live\.json$/.test(path)) { clearTimeout(live.ring); live.ring = setTimeout(() => liveSend({ k: 'bell' }).catch(() => {}), 150); }
    return r;
  };
}

function liveTyping() {
  if (!isLive() || Date.now() - live.typed < 3500) return;
  live.typed = Date.now();
  liveSend({ k: 'typing' }, true).catch(() => {});
}

async function sync(force = false) {
  if (S.syncing) return;
  S.syncing = true;
  try {
    const st = S.store;
    const changed = await st.snapshot();
    S.online = true;
    S.lastSync = Date.now();
    if (!changed && !force) { renderTopbar(); return; }

    const chatFiles = st.list('chat/').filter((p) => p.endsWith('.json'));
    S.allDays = [...new Set(chatFiles.map(keyOfPath))].sort();
    if (S.loadedDays.size === 0) S.allDays.slice(-5).forEach((k) => S.loadedDays.add(k));
    S.allDays.slice(-2).forEach((k) => S.loadedDays.add(k));

    const jobs = [];
    const beforeIds = new Set(allMessages().map((m) => m.id));
    for (const p of chatFiles) {
      if (!S.loadedDays.has(keyOfPath(p))) continue;
      const sha = st.files.get(p);
      if (sha && sha !== S.dayShas.get(p)) jobs.push(st.readJson(p, []).then((arr) => { S.days.set(p, arr); S.dayShas.set(p, sha); }));
    }
    const watch = (path, shaKey, def, apply) => {
      const sha = st.files.get(path);
      if (sha !== S[shaKey]) jobs.push(st.readJson(path, def).then((d) => { apply(d); S[shaKey] = sha; }));
    };
    watch('projects.json', 'projSha', { projects: [] }, (d) => { S.projects = d; });
    watch('stickers.json', 'stickSha', [], (d) => { S.stickers = d; });
    for (const u of UIDS) {
      const path = `state/${u}.json`, sha = st.files.get(path);
      if (sha && sha !== S.readShas[u]) jobs.push(st.readJson(path, {}).then((d) => { S.reads[u] = Math.max(S.reads[u] || 0, d.lastRead || 0); S.readShas[u] = sha; }));
    }
    watch('members.json', 'membersSha', {}, (d) => { S.members = d || {}; });
    watch('gifs.json', 'gifSha', [], (d) => { S.gifs = d; });
    watch('pins.json', 'pinSha', [], (d) => { S.pins = d; });
    watch('live.json', 'wireSha', {}, (d) => { S.wire = d || {}; if (S.ready) liveSync(); });
    watch('push.json', 'pushSha', {}, (d) => { S.push = d || {}; });
    watch('map.json', 'mapSha', {}, (d) => { S.map = d || {}; });
    watch('mood.json', 'moodSha', {}, (d) => { const o = moodOf(S.mood, S.other), n = moodOf(d, S.other); S.mood = d || {}; pushMood(); if (S._moodSeen && n && (!o || o.at !== n.at)) moodNews(n); });
    watch('pet.json', 'petSha', null, (d) => { S.pet = d; });
    watch('prefs.json', 'prefsSha', {}, (d) => { S.prefs = d; });
    const storyIds = new Set(Object.values(S.stories).flat().map((x) => x.id));
    const seenP = new Set();
    for (const p of st.list('stories/')) {
      const m = p.match(/^stories\/([^/]+)\.json$/);
      if (!m) continue;
      const pid = m[1], sha = st.files.get(p);
      seenP.add(pid);
      if (sha !== S.storyShas[pid]) jobs.push(st.readJson(p, []).then((d) => { S.stories[pid] = d; S.storyShas[pid] = sha; }));
    }
    for (const pid of Object.keys(S.stories)) if (!seenP.has(pid)) { delete S.stories[pid]; delete S.storyShas[pid]; }
    await Promise.all(jobs);
    if (!force) {
      for (const [pid, arr] of Object.entries(S.stories)) {
        const nw = arr.filter((x) => !storyIds.has(x.id) && x.by !== S.me);
        const pr = findProject(pid);
        if (nw.length && pr) toast(`${nameOf(nw[0].by)} thêm ${nw.length} story vào ${pr.name}`);
      }
    }

    paintFaces();
    freshNews(beforeIds);
    S._moodSeen = true;
    if (S.ready) renderAll();
    bgSetHead();
  } finally {
    S.syncing = false;
  }
}

const brief = (m) => (m.type === 'text' ? m.text : m.type === 'poll' ? '📊 ' + ((m.poll && m.poll.q) || '') : m.type === 'image' ? `📷 ${m.text || 'Đã gửi một ảnh'}` : m.type === 'audio' ? '🎤 Đã gửi một tin nhắn thoại' : m.type === 'gif' ? 'Đã gửi một GIF' : String(m.sticker || '').startsWith('e:') ? m.sticker.slice(2) : 'Đã gửi một sticker');
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canPush = () => !isNative && !S.demo && window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushSubs = (u) => ((S.push || {}).subs || {})[u] || [];
const pushMine = () => pushSubs(S.me).find((x) => x.id === LS.get('pushId'));
const pushOn = () => canPush() && Notification.permission === 'granted' && !!pushMine();

async function savePush(fn, label) {
  S.push = await S.store.update('push.json', (d) => { fn(d); return d; }, {}, label);
  S.pushSha = S.store.files.get('push.json');
  saveCache();
}

async function pushJoin() {
  const reg = await navigator.serviceWorker.ready;
  if (!S.push.pub) { const k = await makeKeys(); await savePush((d) => { if (!d.pub) Object.assign(d, k); }, 'Thông báo: tạo khoá'); }
  let sub = await reg.pushManager.getSubscription();
  const was = sub && sub.options && sub.options.applicationServerKey;
  if (sub && was && b64u(was) !== S.push.pub) { await sub.unsubscribe(); sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(S.push.pub) });
  const j = sub.toJSON(), old = pushMine();
  if (!LS.get('pushId')) LS.set('pushId', uid());
  if (old && old.url === j.endpoint && old.p === j.keys.p256dh) return;
  const me = { id: LS.get('pushId'), url: j.endpoint, p: j.keys.p256dh, a: j.keys.auth, from: location.origin + location.pathname, ios: IOS ? 1 : 0, show: old ? old.show : 1, at: Date.now() };
  await savePush((d) => { d.subs = d.subs || {}; d.subs[S.me] = [me, ...(d.subs[S.me] || []).filter((x) => x.id !== me.id && x.url !== me.url)].slice(0, 4); }, 'Thông báo: bật');
}

async function pushLeave() {
  if (!canPush()) return;
  const id = LS.get('pushId'), reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription();
  LS.del('pushWant');
  if (sub) await sub.unsubscribe().catch(() => {});
  if (pushMine()) await savePush((d) => { if (d.subs && d.subs[S.me]) d.subs[S.me] = d.subs[S.me].filter((x) => x.id !== id); }, 'Thông báo: tắt');
}

async function pushEnable() {
  const r = await Notification.requestPermission();
  if (r !== 'granted') return toast(IOS ? 'Vào Cài đặt của iPhone, mục Thông báo, chọn Dự án ma rồi cho phép' : 'Trình duyệt đang chặn thông báo', 5000);
  LS.set('pushWant', 1);
  toast('Đang bật thông báo');
  try { await pushJoin(); toast('Đã bật thông báo'); } catch (e) { toast('Chưa bật được: ' + e.message, 5000); }
}

function pushSeen() {
  if (!canPush() || document.hidden) return;
  if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
  navigator.serviceWorker.getRegistration().then((r) => r && r.getNotifications()).then((l) => (l || []).forEach((n) => n.close())).catch(() => {});
}

function pushStart() {
  if (!canPush()) return;
  pushSeen();
  if (Notification.permission === 'granted' && (LS.get('pushWant') || pushMine())) return void pushJoin().catch((e) => console.warn(e));
  if (!IOS || Notification.permission !== 'default' || LS.get('pushAsked') || $('#overlay .sheet')) return;
  LS.set('pushAsked', 1);
  openSheet(`<h3>Nhận tin nhắn khi đã đóng ứng dụng</h3><div class="actions"><button class="btn ghost" id="cancel">Để sau</button><button class="btn" id="yes">Bật thông báo</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#yes', sh).onclick = () => { close(); pushEnable(); };
  });
}

async function pushTo(sub, n) {
  const note = sub.show || n.test ? { t: n.t, b: String(n.b).slice(0, 300), o: n.o, g: n.g, r: n.r } : { t: 'Dự án ma', b: n.o === 'projects' ? 'Có cập nhật mới' : 'Có tin nhắn mới', o: n.o, g: n.g, r: n.r };
  for (let k = 0; k < 3; k++) {
    let r = { status: 0 };
    try { r = await BG.pushSend(await parcel(note, sub, S.push)); } catch (e) { r = { status: 0, body: e.message }; }
    if (r.status === 404 || r.status === 410) await savePush((d) => { if (d.subs && d.subs[S.other]) d.subs[S.other] = d.subs[S.other].filter((x) => x.url !== sub.url); }, 'Thông báo: bỏ máy cũ').catch(() => {});
    if (r.status && r.status < 500) return r;
    if (k === 2 || n.test) return r;
    await new Promise((z) => setTimeout(z, 1500 * (k + 1)));
  }
}

function pushOut(n) {
  if (!BG || S.demo || !S.push.key) return Promise.resolve([]);
  return Promise.all(pushSubs(S.other).map((s) => pushTo(s, n)));
}

const pushed = new Set();
function pushMsgs(list) {
  for (const e of list) {
    if (pushed.has(e.id)) continue;
    pushed.add(e.id);
    const b = e.kind === 'react' ? e.emoji && `Đã bày tỏ ${e.emoji} về một tin nhắn` : e.kind ? '' : brief(e);
    if (b) pushOut({ t: nameOf(e.from), b, o: 'chat', g: e.id });
  }
}

const acts = { list: [], t: 0 };
function pushActs() {
  clearTimeout(acts.t);
  const l = acts.list.splice(0);
  if (l.length) pushOut({ t: 'Dự án', b: l.slice(-4).join('\n'), o: 'projects', g: 'duanma-act', r: 1 });
}

function pushHook() {
  if (!BG || S.demo || S.store._told) return;
  const up = S.store.update.bind(S.store);
  S.store._told = 1;
  S.store.update = async (path, fn, def, label) => {
    const r = await up(path, fn, def, label), me = `${nameOf(S.me)} `, mood = `${me}gửi trạng thái: `;
    if (!r || !String(label || '').startsWith(me) || label.endsWith(' đã xem')) return r;
    if (label.startsWith(mood)) pushOut({ t: nameOf(S.me), b: label.slice(mood.length), o: 'chat', g: 'duanma-mood', r: 1 });
    else if (path === 'projects.json' || path.startsWith('stories/')) { if (!acts.list.includes(label)) acts.list.push(label); clearTimeout(acts.t); acts.t = setTimeout(pushActs, 2500); }
    return r;
  };
}

document.addEventListener('visibilitychange', () => { if (document.hidden) pushActs(); else pushSeen(); });
if ('serviceWorker' in navigator && !isNative) navigator.serviceWorker.addEventListener('message', (e) => {
  const d = e.data || {};
  if (!S.ready) { if (d.go) S.tab = d.go; return; }
  if (d.go && d.go !== S.tab) switchTab(d.go);
  if (d.go || d.fresh) { S.store.dirty = true; scheduleSync(30); }
});

function notifyIncoming(m) {
  const body = brief(m);
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(nameOf(m.from), { body, icon: 'icons/icon-192.png', tag: m.id }); } catch {}
  } else if (!document.hidden && S.tab !== 'chat') {
    toast(`${nameOf(m.from)}: ${body.slice(0, 60)}`);
  }
  if (navigator.vibrate && !document.hidden) navigator.vibrate(60);
}

function allMessages() {
  const map = new Map();
  const reacts = [];
  const votes = [];
  const ids = new Set();
  S.msgFile.clear();
  for (const [path, arr] of S.days) {
    for (const m of arr) {
      ids.add(m.id);
      if (m.kind === 'react') reacts.push(m);
      else if (m.kind === 'vote') votes.push(m);
      else { map.set(m.id, m); S.msgFile.set(m.id, path); }
    }
  }
  for (const m of S.pending.values()) {
    if (m.kind === 'react') reacts.push(m);
    else if (m.kind === 'vote') votes.push(m);
    else if (!map.has(m.id)) map.set(m.id, m);
  }
  for (const [id, f] of S.fast) {
    const age = Date.now() - f.at;
    if (ids.has(id)) {
      if (!f.up || age > 6e5 || JSON.stringify(map.get(id)) === JSON.stringify(f.m)) S.fast.delete(id);
      else map.set(id, f.m);
    } else if (age > 1728e5) S.fast.delete(id);
    else if (f.m.kind === 'react') reacts.push(f.m);
    else if (f.m.kind === 'vote') votes.push(f.m);
    else map.set(id, f.m);
  }
  if (votes.length) {
    const seenV = new Set();
    votes.sort((a, b) => a.ts - b.ts).forEach((v) => {
      if (seenV.has(v.id)) return;
      seenV.add(v.id);
      const m = map.get(v.target);
      if (!m) return;
      map.set(v.target, { ...m, votes: { ...(m.votes || {}), [v.from]: v.choice || [] } });
    });
  }
  if (reacts.length) {
    const seen = new Set();
    const byTarget = new Map();
    reacts.sort((a, b) => a.ts - b.ts).forEach((r) => {
      if (seen.has(r.id)) return;
      seen.add(r.id);
      const o = byTarget.get(r.target) || {};
      o[r.from] = r.emoji || null;
      byTarget.set(r.target, o);
    });
    for (const [target, o] of byTarget) {
      const m = map.get(target);
      if (!m) continue;
      const reactions = { ...(m.reactions || {}) };
      for (const [u, e] of Object.entries(o)) { if (e) reactions[u] = e; else delete reactions[u]; }
      map.set(target, { ...m, reactions });
    }
  }
  return [...map.values()].sort((a, b) => a.ts - b.ts);
}

function unreadCount() {
  const last = Math.max(S.reads[S.me] || 0, LS.get('lastRead', 0));
  return allMessages().filter((m) => m.from !== S.me && m.ts > last && !m.deleted).length;
}

let readTimer = null;
function markRead() {
  if (S.tab !== 'chat' || document.hidden || !S.ready) return;
  const msgs = allMessages().filter((m) => m.from !== S.me);
  if (!msgs.length) return;
  const lastTs = msgs[msgs.length - 1].ts;
  if (lastTs <= LS.get('lastRead', 0)) { updateBadge(); return; }
  LS.set('lastRead', lastTs);
  updateBadge();
  liveSend({ k: 'read', ts: lastTs }, true).catch(() => {});
  clearTimeout(readTimer);
  const write = () => {
    if ((S.reads[S.me] || 0) >= lastTs || !msgs.some((m) => m.from === S.other && m.ts > (S.reads[S.me] || 0))) return;
    if (S.pending.size) { readTimer = setTimeout(write, 1500); return; }
    const wait = (S.lastReadWrite || 0) + (isLive() ? 60000 : 20000) - Date.now();
    if (wait > 0) { readTimer = setTimeout(write, wait); return; }
    S.lastReadWrite = Date.now();
    const path = `state/${S.me}.json`;
    S.store.update(path, (r) => { if ((r.lastRead || 0) >= lastTs) return undefined; r.lastRead = lastTs; return r; }, {}, `${nameOf(S.me)} đã xem`)
      .then((r) => { if (r) { S.reads[S.me] = r.lastRead; S.readShas[S.me] = S.store.files.get(path); } })
      .catch(() => {});
  };
  readTimer = setTimeout(write, 1200);
}

function renderShell() {
  root.onclick = null;
  root.innerHTML = `
    ${S.demo ? '<div class="demo-banner">Bản dùng thử</div>' : ''}
    <header class="topbar" id="topbar"></header>
    <div class="view" id="view"></div>
    <nav class="tabbar" id="tabbar">
      <button data-tab="chat">${I.chat}<span>Tin nhắn</span><span class="badge hidden" id="badge"></span></button>
      <button data-tab="projects">${I.list}<span>Dự án</span></button>
      <button data-tab="map">${I.map}<span>Bản đồ</span><span class="dot-new hidden" id="map-dot"></span></button>
      <button data-tab="pet">${I.paw}<span>Thú cưng</span></button>
      <button data-tab="settings">${I.gear}<span>Cài đặt</span></button>
    </nav>`;
  $('#tabbar').onclick = (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) switchTab(b.dataset.tab);
  };
  renderAll();
  clearTimeout(renderShell.t);
  renderShell.t = setTimeout(() => { const d = petNow(); cat.warm(wearOf(petWear(d)), petLook(d)); }, 2200);
}

function switchTab(tab) {
  if (rec) stopRecording(false);
  stopAudio();
  S.fromMap = false;
  if (S.tab === tab && tab === 'map') { pickProv(null); if (atlas) atlas.home(); return; }
  if (S.tab === tab && tab === 'projects') { if (S.openProject) S.openProject = null; else S.home = 'list'; }
  if (tab === 'map' && mapWaiting()) S.mapAt = null;
  S.tab = tab;
  S.picker = null;
  renderAll();
  if (tab === 'chat') { scrollChatBottom(); markRead(); }
  scheduleSync(tab === 'chat' ? 200 : undefined);
}

function renderAll() {
  if (!$('#view')) return;
  if (S.tab !== 'map') mapLeave();
  if (S.tab !== 'pet') petMusicStop();
  if (S.ready) petKibbleCheck();
  if (S.tab !== 'pet') { if (talk) petListenStop(); if (stealing) { clearTimeout(stealing.t); stealing = null; } }
  saveCache();
  syncReminders();
  $$('#tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
  renderTopbar();
  if (S.tab === 'chat') renderChat();
  else if (S.tab === 'projects') renderProjects();
  else if (S.tab === 'map') renderMap();
  else if (S.tab === 'pet') renderPet();
  else renderSettings();
  updateBadge();
}

function updateBadge() {
  const n = unreadCount();
  const b = $('#badge');
  if (b) { b.textContent = n > 99 ? '99+' : n; b.classList.toggle('hidden', !n || S.tab === 'chat'); }
  const md = $('#map-dot');
  if (md) md.classList.toggle('hidden', S.tab === 'map' || !mapWaiting());
  document.title = n && S.tab !== 'chat' ? `${n} tin mới · ${APP}` : APP;
}

function renderTopbar() {
  const tb = $('#topbar');
  if (!tb) return;
  const status = S.online ? `<span class="dot"></span>Đã đồng bộ ${S.lastSync ? hhmm(S.lastSync) : ''}` : '<span class="dot off"></span>Mất kết nối, đang thử lại';
  if (S.tab === 'chat') {
    const note = S.typing > Date.now() ? '<span class="dot"></span>Đang nhập…' : status;
    tb.innerHTML = `${avatar(S.other, 'button', '', ` id="tb-face" aria-label="${esc(nameOf(S.other))}"`)}
      <div class="title"><div class="who-row"><b>${esc(nameOf(S.other))}</b>${moodPill(moodOf(S.mood, S.other))}</div><small>${note}</small></div>
      <button class="icon-btn bot-btn" id="tb-bot" title="Matcha" aria-label="Matcha">${I.matcha}</button>
      <button class="icon-btn" id="tb-find" title="Tìm tin nhắn">${I.search}</button>
      <button class="icon-btn" id="tb-sync" title="Đồng bộ">${I.sync}</button>`;
  } else if (S.tab === 'pet') {
    const d = petNow();
    const lv = petLevel(d), pts = petProgress(d).points;
    const lo = lvNeed(lv), hi = lvNeed(lv + 1);
    tb.innerHTML = `<button class="lvl" id="pet-lvl" aria-label="Cấp ${lv}" style="--p:${Math.round(clamp(((pts - lo) / (hi - lo)) * 100))}%"><b>${lv}</b></button>
      <div class="title"><button id="pet-name">${esc(d.cat.name)}</button><small id="pet-mood">${S.online ? `Cấp ${lv} · ${petMood(d.cat)}` : status}</small></div>
      <button class="coin-pill" id="pet-coins">🪙 <b>${d.coins || 0}</b></button>`;
    $('#pet-lvl').onclick = openPetLevel;
    $('#pet-name').onclick = petRename;
    $('#pet-coins').onclick = () => openPetShop();
  } else if (S.tab === 'projects' && S.openProject) {
    const p = findProject(S.openProject);
    tb.innerHTML = `<button class="icon-btn" id="tb-back">${I.back}</button>
      <div class="title"><b>${esc(p ? (p.emoji || '📁') + ' ' + p.name : 'Dự án')}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-more">${I.more}</button>`;
  } else {
    tb.innerHTML = `<div class="title"><b>${{ projects: 'Dự án', map: 'Bản đồ', pet: 'Thú cưng' }[S.tab] || 'Cài đặt'}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-sync" title="Đồng bộ">${I.sync}</button>`;
  }
  const bt = $('#tb-bot');
  if (bt) bt.onclick = botMenu;
  const fc = $('#tb-face');
  if (fc) fc.onclick = () => seeFace(S.other);
  const mp = $('#tb-mood');
  if (mp) mp.onclick = () => moodForm();
  const fd = $('#tb-find');
  if (fd) fd.onclick = openSearch;
  const sb = $('#tb-sync');
  if (sb) sb.onclick = async () => { try { S.store.dirty = true; await sync(true); toast('Đã đồng bộ'); } catch (e) { handleSyncError(e); toast(e.message); } };
  const bk = $('#tb-back');
  if (bk) bk.onclick = leaveProject;
  const mo = $('#tb-more');
  if (mo) mo.onclick = () => projectMenu(S.openProject);
}

function renderChat() {
  const view = $('#view');
  let list = $('#msgs', view);
  if (!list) {
    view.innerHTML = `
      <div class="pin-bar hidden" id="pin-bar"></div>
      <div class="scroll" id="chat-scroll"><div class="messages" id="msgs"></div></div>
      <div class="composer-wrap" id="composer-wrap">
        <div class="reply-bar hidden" id="reply-bar"><div id="reply-text"></div><button class="icon-btn" id="reply-x">${I.x}</button></div>
        <button class="at-chip hidden" id="at-chip">${I.matcha}@matcha</button>
        <div class="composer">
          <button class="icon-btn" id="btn-img" title="Gửi ảnh">${I.image}</button>
          <button class="icon-btn" id="btn-stk" title="Sticker và emoji">${I.smile}</button>
          <textarea id="txt" rows="1" placeholder="Nhắn tin..." enterkeyhint="send"></textarea>
          <button class="send-btn" id="btn-send">${I.send}</button>
          <button class="send-btn mic" id="btn-mic" title="Ghi âm">${I.mic}</button>
        </div>
        <div class="recbar">
          <button class="icon-btn" id="rec-x" title="Huỷ">${I.trash}</button>
          <div class="rec-info"><span class="rec-dot"></span><span id="rec-t">0:00</span><div class="rec-lv" id="rec-lv"></div></div>
          <button class="send-btn" id="rec-send" title="Gửi">${I.send}</button>
        </div>
        <div id="picker"></div>
      </div>`;
    list = $('#msgs');
    bindComposer();
  }
  paintPinBar();
  const sc = $('#chat-scroll');
  const nearBottom = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 120;
  const prevH = sc.scrollHeight, prevTop = sc.scrollTop;

  const msgs = allMessages();
  S._msgIndex = new Map(msgs.map((x) => [x.id, x]));
  const olderAvail = S.allDays.some((p) => !S.loadedDays.has(p));
  let html = olderAvail ? '<button class="btn ghost small load-older" id="older">Xem tin nhắn cũ hơn</button>' : '';
  if (!msgs.length) html += `<div class="empty"><div class="big">💬</div>Chưa có tin nhắn nào</div>`;
  let lastDay = '', prev = null;
  const myLast = [...msgs].reverse().find((m) => m.from === S.me && !waits(m.id));
  const otherRead = S.reads[S.other] || 0;
  S._told = new Set(msgs.filter((m) => m.from === BOT && m.replyTo).map((m) => m.replyTo));
  for (const [i, m] of msgs.entries()) {
    const dl = dayLabel(m.ts), next = msgs[i + 1];
    if (dl !== lastDay) { html += `<div class="day-sep">${dl}</div>`; lastDay = dl; prev = null; }
    const mine = m.from === S.me;
    const cont = prev && prev.from === m.from && m.ts - prev.ts < 5 * 60000;
    const end = !next || next.from !== m.from || next.ts - m.ts >= 5 * 60000 || dayLabel(next.ts) !== dl;
    html += renderMsg(m, mine, cont, m === myLast && otherRead >= m.ts, m === myLast, prev && m.from === BOT && prev.id === m.replyTo, end);
    prev = m;
  }
  if ([...S.asks.values()].some((a) => a.wait)) html += `<div class="msg bot first-in-group"><div class="bot-name">Matcha</div><div class="mrow">${face(BOT)}<div class="bubble typing" aria-label="Matcha đang trả lời"><i></i><i></i><i></i></div></div></div>`;
  list.innerHTML = html;
  hydrateImages(list);
  if (player.id) paintAudio(player.id);
  const older = $('#older');
  if (older) older.onclick = loadOlder;

  if (nearBottom || !S._chatInit) { sc.scrollTop = sc.scrollHeight; S._chatInit = true; }
  else if (S._keepOlder) { sc.scrollTop = sc.scrollHeight - prevH + prevTop; S._keepOlder = false; }
  renderPicker();
  markRead();
  saveCache();
}

const face = (id) => (id === BOT ? `<button class="avatar mface bot" data-botset="1" aria-label="Matcha">${I.matcha}</button>` : avatar(id, 'button', ' mface', ` data-face="${id}" aria-label="${esc(nameOf(id))}"`));

function renderMsg(m, mine, cont, seen, last, near, end) {
  const bot = m.from === BOT;
  const cls = `msg ${mine ? 'mine' : ''} ${bot ? 'bot' : ''} ${cont ? 'cont' : 'first-in-group'}`;
  let inner = '';
  if (m.deleted) inner = '<div class="bubble deleted">Tin nhắn đã được thu hồi</div>';
  else if (m.type === 'image') {
    const p = S.pending.get(m.id);
    const ratio = m.img && m.img.w ? `aspect-ratio:${m.img.w}/${m.img.h};` : '';
    inner = p && p.localUrl
      ? `<img class="msg-img" src="${p.localUrl}" style="${ratio}" data-view="${p.localUrl}">`
      : `<img class="msg-img loading" data-path="${esc(m.img.path)}" style="${ratio}" alt="ảnh">`;
    if (m.text) inner += `<div class="bubble" style="margin-top:3px">${linkify(m.text)}</div>`;
  } else if (m.type === 'audio') {
    const a = m.audio || {};
    const w = a.wave && a.wave.length ? a.wave : Array(40).fill(3);
    inner = `<div class="bubble voice"><button class="vplay" data-play="${m.id}" aria-label="Phát">${I.playf}${I.pause}</button><div class="vwave" data-seek="${m.id}">${w.map((v) => `<i style="height:${18 + Math.min(9, v) * 9}%"></i>`).join('')}</div><span class="vtime">${fmtDur(a.dur)}</span></div>`;
  } else if (m.type === 'gif') {
    const g = m.gif || {};
    const ratio = g.w ? `aspect-ratio:${g.w}/${g.h};` : '';
    inner = g.url && /^https:\/\//.test(g.url)
      ? `<img class="msg-img msg-gif" src="${esc(g.url)}" style="${ratio}" data-view="${esc(g.url)}" alt="GIF">`
      : `<img class="msg-img msg-gif loading" data-path="${esc(g.path || '')}" style="${ratio}" alt="GIF">`;
  } else if (m.type === 'sticker') {
    const s = m.sticker || '';
    if (s.startsWith('b:')) inner = `<img class="msg-sticker" src="${builtinUrl(s.slice(2))}" alt="sticker">`;
    else if (s.startsWith('e:')) inner = `<div class="bubble big-emoji" style="font-size:84px">${esc(s.slice(2))}</div>`;
    else if (s.startsWith('c:')) inner = `<img class="msg-sticker" data-path="${esc(s.slice(2))}" alt="sticker">`;
  } else if (m.type === 'poll') {
    const pl = m.poll || { q: '', opts: [] };
    const votes = m.votes || {};
    const voters = UIDS.filter((u) => (votes[u] || []).length).length;
    inner = `<div class="bubble poll"><div class="poll-q">📊 ${esc(pl.q)}</div>${(pl.opts || []).map((o) => {
      const who = UIDS.filter((u) => (votes[u] || []).includes(o.id));
      return `<button class="poll-opt ${who.includes(S.me) ? 'on' : ''}" data-vote="${m.id}" data-opt="${o.id}"><span class="poll-bar" style="width:${who.length * 50}%"></span><span class="poll-t">${esc(o.t)}</span><span class="poll-who">${who.map((u) => `<i class="pv ${avatarCls(u)}">${esc(initials(nameOf(u)))}</i>`).join('')}</span></button>`;
    }).join('')}<div class="poll-foot">${pl.multi ? 'Chọn nhiều' : 'Chọn một'} · ${voters}/2 người đã chọn</div></div>`;
  } else {
    inner = `<div class="bubble ${onlyEmoji(m.text) ? 'big-emoji' : ''}">${paintTag(linkify(m.text))}${bot && m.src ? `<div class="bot-src">${m.src.filter((x) => /^https:\/\//.test(x[1])).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>` : ''}${bot && Array.isArray(m.go) ? m.go.filter(kind).map(goCard).join('') : ''}${bot && Array.isArray(m.act) ? m.act.map(actCard).join('') : ''}${m.edited ? '<span class="edited">đã sửa</span>' : ''}</div>`;
  }
  if (!mine && end) inner = `<div class="mrow">${face(m.from)}${inner}</div>`;
  let quote = '';
  if (m.replyTo && !m.deleted && !near) {
    const r = S._msgIndex && S._msgIndex.get(m.replyTo);
    quote = `<div class="reply-quote">↪ ${esc(r ? `${nameOf(r.from)}: ${msgPreview(r)}` : 'Tin nhắn')}</div>`;
  }
  const reacts = m.reactions && Object.keys(m.reactions).length && !m.deleted
    ? `<div class="reactions">${Object.values(m.reactions).map(esc).join('')}</div>` : '';
  const p = S.pending.get(m.id);
  let meta = '';
  if (p && p.status === 'error') meta = `<div class="meta err">Chưa gửi được · <button class="link" data-retry="${m.id}">Gửi lại</button> · <button class="link" data-drop="${m.id}">Bỏ</button></div>`;
  else if (p && !p.live) meta = '<div class="meta sending">Đang gửi</div>';
  else if (seen) meta = `<div class="meta">${hhmm(m.ts)} · Đã xem</div>`;
  else if (last) meta = `<div class="meta">${hhmm(m.ts)} · Đã gửi</div>`;
  else if (!cont || mine) meta = `<div class="meta">${hhmm(m.ts)}</div>`;
  if (bot && !m.deleted && !(p && !p.live)) meta = `<div class="meta">${hhmm(m.ts)} · <button class="link" data-rep="${m.id}">Trả lời</button></div>`;
  if (mine && !(p && p.status === 'error') && !S._told.has(m.id) && isAsk(m, S._msgIndex)) {
    const a = S.asks.get(m.id);
    if (a && a.nokey && !S.prefs.geminiKey) meta += '<div class="meta">Matcha cần khoá Gemini · <button class="link" data-gkey="1">Thêm khoá</button></div>';
    else if (a && a.err) meta += `<div class="meta err">${esc(a.err)} · <button class="link" data-ask="${m.id}">Hỏi lại</button></div>`;
    else if (!(a && a.wait) && (a || Date.now() - m.ts > 90000) && Date.now() - m.ts < 864e5) meta += `<div class="meta"><button class="link" data-ask="${m.id}">Hỏi Matcha</button></div>`;
  }
  if (isPinned(m.id)) meta = `<div class="meta pinned">📌 Đã ghim</div>${meta}`;
  return `<div class="${cls}" data-mid="${m.id}">${bot && !cont ? `<button class="bot-name" data-botset="1">Matcha</button>` : ''}${quote}${inner}${reacts}${meta}</div>`;
}

const msgPreview = (m) => (m.deleted ? 'Đã thu hồi' : m.type === 'poll' ? '📊 ' + ((m.poll && m.poll.q) || '') : m.type === 'image' ? '📷 Ảnh' : m.type === 'sticker' ? 'Sticker' : m.type === 'audio' ? '🎤 Tin nhắn thoại' : m.type === 'gif' ? 'GIF' : (m.text || '').slice(0, 80));

async function loadOlder() {
  const unloaded = S.allDays.filter((k) => !S.loadedDays.has(k));
  unloaded.slice(-5).forEach((k) => S.loadedDays.add(k));
  S._keepOlder = true;
  S.store.dirty = true;
  try { await sync(true); } catch (e) { handleSyncError(e); }
}

function scrollChatBottom() {
  const sc = $('#chat-scroll');
  if (sc) requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
}

function bindComposer() {
  const txt = $('#txt');
  const coarse = () => matchMedia('(pointer: coarse)').matches;
  const comp = $('.composer');
  const grow = () => { txt.style.height = 'auto'; txt.style.height = Math.min(txt.scrollHeight, 140) + 'px'; comp.classList.toggle('has-text', !!txt.value.trim()); };
  const chip = $('#at-chip'), atWord = () => { const m = txt.value.slice(0, txt.selectionStart).match(/(?:^|\s)@([a-z]*)$/i); return m && 'matcha'.startsWith(m[1].toLowerCase()) && m[1].length < 6 ? m[1] : null; };
  const offer = () => chip.classList.toggle('hidden', atWord() == null);
  txt.addEventListener('input', () => { grow(); offer(); if (txt.value.trim()) liveTyping(); });
  txt.addEventListener('blur', () => setTimeout(() => chip.classList.add('hidden'), 150));
  chip.onmousedown = (e) => e.preventDefault();
  chip.onclick = () => {
    const w = atWord();
    if (w == null) return;
    const at = txt.selectionStart, head = `${txt.value.slice(0, at - w.length)}matcha `;
    txt.value = head + txt.value.slice(at).replace(/^ /, '');
    txt.focus();
    txt.setSelectionRange(head.length, head.length);
    grow(); offer();
  };
  $('#btn-mic').onclick = () => startRecording();
  $('#rec-x').onclick = () => stopRecording(false);
  $('#rec-send').onclick = () => stopRecording(true);
  txt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !coarse()) { e.preventDefault(); doSend(); }
  });
  txt.addEventListener('focus', () => { if (coarse()) document.body.classList.add('kb'); S.picker = null; renderPicker(); setTimeout(scrollChatBottom, 250); });
  txt.addEventListener('blur', () => setTimeout(() => document.body.classList.remove('kb'), 120));
  const doSend = () => {
    const t = txt.value.trim();
    if (!t) return;
    txt.value = ''; grow(); offer();
    sendMessage({ type: 'text', text: t });
  };
  $('#btn-send').onmousedown = (e) => e.preventDefault();
  $('#btn-send').onclick = doSend;
  $('#btn-img').onclick = () => $('#file-image').click();
  $('#btn-stk').onclick = () => { S.picker = S.picker ? null : 'open'; txt.blur(); renderPicker(); scrollChatBottom(); };
  $('#reply-x').onclick = () => setReply(null);

  const list = $('#msgs');
  list.addEventListener('click', (e) => {
    const vt = e.target.closest('[data-vote]');
    if (vt) return vote(vt.dataset.vote, vt.dataset.opt);
    const pl = e.target.closest('[data-play]');
    if (pl) return toggleAudio(pl.dataset.play);
    const sk = e.target.closest('[data-seek]');
    if (sk) { const r = sk.getBoundingClientRect(); return toggleAudio(sk.dataset.seek, Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); }
    const v = e.target.closest('[data-view]');
    if (v) return openViewer(v.dataset.view);
    const r = e.target.closest('[data-retry]');
    if (r) return retrySend(r.dataset.retry);
    const d = e.target.closest('[data-drop]');
    if (d) { S.pending.delete(d.dataset.drop); return renderChat(); }
    const ak = e.target.closest('[data-ask]');
    if (ak) return askMatcha(ak.dataset.ask);
    if (e.target.closest('[data-gkey]')) return geminiForm();
    const op = e.target.closest('[data-openp]');
    if (op) return findProject(op.dataset.openp) ? (S.openProject = op.dataset.openp, S.filter = 'all', S.projView = 'tasks', switchTab('projects')) : toast('Dự án này không còn nữa');
    if (e.target.closest('[data-botset]')) return botMenu();
    const fa = e.target.closest('[data-face]');
    if (fa) return seeFace(fa.dataset.face);
    const rb = e.target.closest('[data-rep]');
    if (rb) return setReply(rb.dataset.rep);
    const msgEl = e.target.closest('[data-mid]');
    if (msgEl && !e.target.closest('a') && e.target.closest('.bubble,.msg-sticker,.reactions')) {
      if (window.getSelection && String(window.getSelection()).length) return;
      messageMenu(msgEl.dataset.mid);
    }
  });
  list.addEventListener('contextmenu', (e) => {
    const msgEl = e.target.closest('[data-mid]');
    if (msgEl) { e.preventDefault(); messageMenu(msgEl.dataset.mid); }
  });
}

function setReply(id) {
  S.replyTo = id;
  const bar = $('#reply-bar');
  if (!bar) return;
  if (!id) { bar.classList.add('hidden'); return; }
  const m = allMessages().find((x) => x.id === id);
  $('#reply-text').textContent = `Trả lời ${nameOf(m.from)}: ${msgPreview(m)}`;
  bar.classList.remove('hidden');
  $('#txt').focus();
}

async function sendMessage(partial, extra = {}) {
  const msg = { id: uid(), from: S.me, ts: Date.now(), ...partial };
  if (S.replyTo) { msg.replyTo = S.replyTo; setReply(null); }
  S.pending.set(msg.id, { ...msg, status: 'sending', ...extra });
  renderChat();
  scrollChatBottom();
  flushOutbox();
  if (isAsk(msg, S._msgIndex)) askMatcha(msg.id);
}

async function carryOut(a, seed) {
  const now = Date.now(), fresh = a.kind === 'new', pid = fresh ? `b${seed}` : a.pid;
  const list = a.tasks.map((t, i) => ({ id: `t${seed}-${i}`, title: t.title, done: false, assignee: t.who, est: t.est, note: t.note, day: t.day, createdBy: S.me, createdAt: now + i }));
  let gone = false;
  const d = await S.store.update('projects.json', (data) => {
    let p = data.projects.find((x) => x.id === pid);
    gone = !p && !fresh;
    if (gone) return undefined;
    if (!p) { p = { id: pid, name: a.name, emoji: a.emoji, desc: a.desc, budget: a.budget, days: a.days, start: a.start, tasks: [], createdBy: S.me, createdAt: now }; data.projects.unshift(p); }
    p.tasks = p.tasks || [];
    list.forEach((t) => { if (!p.tasks.some((k) => k.id === t.id)) p.tasks.push({ ...t }); });
    if (!fresh && projDays(p)) p.days = Math.min(60, Math.max(projDays(p), ...list.map((t) => t.day)));
    return data;
  }, { projects: [] }, fresh ? `${nameOf(S.me)} tạo dự án ${a.name}` : `${nameOf(S.me)} thêm ${list.length} việc vào ${a.name}`);
  if (gone) throw new Error('Dự án này không còn nữa');
  S.projects = d;
  S.projSha = S.store.files.get('projects.json');
  if (S.tab === 'projects') renderAll();
  return { pid, name: a.name, emoji: fresh ? a.emoji : (findProject(pid) || {}).emoji || '📁', n: list.length, sum: list.reduce((s, t) => s + t.est, 0), ...(fresh ? { days: a.days, start: a.start } : { add: 1 }) };
}

const goCard = (g) => `<a class="act-card" href="${esc(link(g))}" target="_blank" rel="noopener"><span>${kind(g)[0]}</span><div><b>${esc(g.q || kind(g)[1])}</b><small>${g.q ? kind(g)[1] : 'Mở ứng dụng'}</small></div><i>Mở</i></a>`;
const actCard = (a) => {
  const p = findProject(a.pid), bits = a.add ? [`Thêm ${a.n} việc`, a.sum && money(a.sum)] : [a.start && fmtDate(a.start), a.days > 1 && `${a.days} ngày`, a.n && `${a.n} việc`, a.sum && money(a.sum)];
  return `<button class="act-card" data-openp="${esc(a.pid)}"><span>${esc((p && p.emoji) || a.emoji || '📁')}</span><div><b>${esc((p && p.name) || a.name)}</b><small>${bits.filter(Boolean).map((x) => esc(x).replace(/ /g, '\u00a0')).join(' · ') || 'Dự án mới'}</small></div><i>Mở</i></button>`;
};

async function askMatcha(id) {
  const old = S.asks.get(id) || {};
  if (old.wait) return;
  const all = allMessages(), index = new Map(all.map((x) => [x.id, x])), m = index.get(id);
  if (!m || !isAsk(m, index)) return;
  const show = () => { if (S.tab === 'chat') renderChat(); };
  const projects = S.projects.projects.filter((p) => !p.archived).slice(0, 40).map(({ id, name }) => ({ id, name })), own = quick(m.text, projects), want = own ? null : seek(m.text);
  if (!S.prefs.geminiKey && !own && !want) { S.asks.set(id, { nokey: 1 }); show(); return scrollChatBottom(); }
  S.asks.set(id, { ...old, wait: 1, err: '' });
  show();
  scrollChatBottom();
  const c = new AbortController(), timer = setTimeout(() => c.abort(), 75000);
  try {
    const photo = async (x) => { const b = await (await fetch(await getImageUrl(x.img.path))).blob(); return { mimeType: b.type || 'image/jpeg', data: await blobToB64(b) }; };
    const line = thread(m, index, all), cfg = S.prefs.matcha || {};
    let r = own ? { text: told(own), src: [], acts: [own], go: [] } : want ? { text: say(want), src: [], acts: [], go: [want] } : null;
    if (S.prefs.geminiKey) r = await answer({ key: S.prefs.geminiKey, line, photo, signal: c.signal, cfg, recent: nearby(m, line, all, cfg.read), nameOf, projects, must: !!own }).catch((e) => { if (r) return r; throw e; });
    if (want && !r.go.length) r.go = [want];
    const now = allMessages().find((x) => x.id === id);
    if (!now || now.deleted) { S.asks.delete(id); return show(); }
    const act = [];
    for (const [k, a] of r.acts.entries()) act.push(await carryOut(a, k ? `${id}-${k}` : id));
    S.asks.delete(id);
    const msg = { id: uid(), from: BOT, by: S.me, type: 'text', text: r.text, ts: Math.max(Date.now(), m.ts + 1), replyTo: id };
    if (r.src.length) msg.src = r.src;
    if (act.length) msg.act = act;
    if (r.go.length) msg.go = r.go;
    S.pending.set(msg.id, { ...msg, status: 'sending' });
    if (S.tab === 'chat') renderChat(); else { updateBadge(); toast(`Matcha: ${r.text.slice(0, 60)}`); }
    flushOutbox();
  } catch (e) {
    S.asks.set(id, { ...old, err: c.signal.aborted ? 'Gemini trả lời quá lâu, thử lại nhé' : e.message });
    show();
  } finally { clearTimeout(timer); }
}

function applyFile(path, arr) {
  S.days.set(path, arr);
  S.dayShas.set(path, S.store.files.get(path));
  const k = keyOfPath(path);
  S.loadedDays.add(k);
  if (!S.allDays.includes(k)) { S.allDays.push(k); S.allDays.sort(); }
}

let flushing = false;
let later = 0;
async function flushOutbox() {
  liveQueue();
  if (flushing) return;
  flushing = true;
  try {
    for (;;) {
      const batch = [...S.pending.values()].filter((p) => p.status === 'sending');
      if (!batch.length) break;
      let failed = null, lost = 0;
      for (const p of batch) {
        if (!p.upload || p.upload.done) continue;
        try {
          const upath = p.upload.path || p.img.path;
          await S.store.putBinary(upath, p.upload.b64, `${nameOf(S.me)}: ${p.type === 'audio' ? 'ghi âm' : 'ảnh'}`, p.upload.mime);
          p.upload.done = true;
          liveQueue();
          if (p.localUrl) imgUrlCache.set(upath, p.localUrl);
        } catch (e) { p.status = 'error'; failed = e; lost = 1; }
      }
      const groups = new Map();
      for (const p of batch) {
        if (p.status !== 'sending') continue;
        const entry = plain(p);
        const path = `${dayKey(entry.ts)}/${S.me}.json`;
        if (!groups.has(path)) groups.set(path, []);
        groups.get(path).push(entry);
      }
      for (const [path, entries] of groups) {
        try {
          const arr = await S.store.update(path, (a) => { for (const e of entries) if (!a.some((x) => x.id === e.id)) a.push(e); return a; }, [], `${nameOf(S.me)}: tin nhắn`);
          applyFile(path, arr);
          entries.forEach((e) => S.pending.delete(e.id));
          pushMsgs(entries);
          petCountMsgs(entries.filter((e) => !e.kind && e.from !== BOT).length);
        } catch (e) {
          failed = e;
          entries.forEach((x) => { const p = S.pending.get(x.id); if (p && !p.live) { p.status = 'error'; lost = 1; } });
        }
      }
      if (failed) {
        console.warn(failed);
        if (lost) toast(failed.offline ? 'Không có mạng, tin nhắn chưa gửi được' : 'Gửi lỗi: ' + failed.message);
        clearTimeout(later);
        later = setTimeout(flushOutbox, 6000);
        [...S.pending.values()].filter((p) => (p.kind === 'react' || p.kind === 'vote') && p.status === 'error').forEach((p) => S.pending.delete(p.id));
      }
      if (S.tab === 'chat') renderChat();
      if (failed) break;
    }
  } finally {
    flushing = false;
  }
}

function retrySend(id) {
  const p = S.pending.get(id);
  if (!p) return;
  p.status = 'sending';
  p.tried = 0;
  renderChat();
  flushOutbox();
}

$('#file-image').addEventListener('change', async (e) => {
  const files = [...e.target.files];
  e.target.value = '';
  for (const f of files) {
    try {
      const c = await compressImage(f);
      const id = uid();
      const d = new Date();
      const path = `images/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${id}.${c.ext}`;
      await sendMessage({ type: 'image', img: { path, w: c.w, h: c.h } }, { localUrl: c.url, upload: { b64: c.b64, mime: c.mime } });
    } catch (err) {
      toast(err.message || 'Không gửi được ảnh');
    }
  }
});

async function updateMessage(id, fn, label) {
  allMessages();
  const soon = S.pending.get(id) || (S.fast.get(id) || {}).m;
  let path = S.msgFile.get(id);
  if (!path && !soon) return;
  const local = path ? S.days.get(path).find((x) => x.id === id) : soon;
  if (local) {
    fn(local);
    const m = JSON.parse(JSON.stringify(plain(local)));
    if (!path || S.fast.has(id)) S.fast.set(id, { m, at: Date.now(), up: 1 });
    liveSend({ k: 'up', m }, true).catch(() => {});
  }
  renderChat();
  for (let k = 0; !path && k < 60; k++) { await new Promise((z) => setTimeout(z, 500)); allMessages(); path = S.msgFile.get(id); }
  if (!path) return toast('Chưa lưu được thay đổi, thử lại sau nhé');
  try {
    const arr = await S.store.update(path, (a) => { const t = a.find((x) => x.id === id); if (t) fn(t); return a; }, [], label);
    applyFile(path, arr);
  } catch (e) { toast('Lỗi: ' + e.message); }
  renderChat();
}

function react(id, emoji) {
  const m = allMessages().find((x) => x.id === id);
  if (!m) return;
  const cur = m.reactions && m.reactions[S.me];
  const ev = { id: uid(), kind: 'react', target: id, emoji: cur === emoji ? null : emoji, from: S.me, ts: Date.now() };
  S.pending.set(ev.id, { ...ev, status: 'sending' });
  renderChat();
  flushOutbox();
}

function vote(id, opt) {
  const m = allMessages().find((x) => x.id === id);
  if (!m || !m.poll || waits(id)) return;
  const cur = (m.votes && m.votes[S.me]) || [];
  const next = m.poll.multi ? (cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt]) : (cur.includes(opt) ? [] : [opt]);
  if (navigator.vibrate) navigator.vibrate(10);
  const ev = { id: uid(), kind: 'vote', target: id, choice: next, from: S.me, ts: Date.now() };
  S.pending.set(ev.id, { ...ev, status: 'sending' });
  renderChat();
  flushOutbox();
}

function pollForm() {
  openSheet(`<h3>Bình chọn</h3>
    <label class="field"><span>Câu hỏi</span><input class="input" id="pq" placeholder="Đi ngày nào?" autocomplete="off"></label>
    <div class="field"><span>Lựa chọn</span><div id="popts"></div><button class="link" id="padd" style="margin-top:6px">＋ Thêm lựa chọn</button></div>
    <label class="check"><input type="checkbox" id="pmulti"> Cho chọn nhiều</label>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Gửi</button></div>`, (sh, close) => {
    const box = $('#popts', sh);
    const addOpt = (v = '') => {
      if (box.children.length >= 8) return;
      const i = document.createElement('input');
      i.className = 'input popt'; i.placeholder = `Lựa chọn ${box.children.length + 1}`; i.value = v; i.autocomplete = 'off';
      box.appendChild(i);
      return i;
    };
    addOpt(); addOpt();
    $('#padd', sh).onclick = () => { const i = addOpt(); if (i) i.focus(); };
    $('#cancel', sh).onclick = close;
    setTimeout(() => $('#pq', sh).focus(), 250);
    $('#save', sh).onclick = () => {
      const q = $('#pq', sh).value.trim();
      const opts = [...box.querySelectorAll('input')].map((x) => x.value.trim()).filter(Boolean);
      if (!q) return toast('Nhập câu hỏi');
      if (opts.length < 2) return toast('Cần ít nhất 2 lựa chọn');
      close();
      sendMessage({ type: 'poll', text: '📊 ' + q, poll: { q, multi: $('#pmulti', sh).checked, opts: opts.map((t) => ({ id: uid(), t })) } });
    };
  });
}

function editMessage(m) {
  openSheet(`<h3>Sửa tin nhắn</h3>
    <textarea class="input" id="et" rows="4">${esc(m.text || '')}</textarea>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    const t = $('#et', sh);
    setTimeout(() => { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }, 250);
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = () => {
      const v = t.value.trim();
      if (!v) return toast('Tin nhắn không được để trống');
      close();
      if (v === m.text) return;
      updateMessage(m.id, (x) => { x.text = v; x.edited = Date.now(); }, `${nameOf(S.me)} sửa tin nhắn`);
    };
  });
}

function messageMenu(id) {
  const m = allMessages().find((x) => x.id === id);
  if (!m || waits(id) || m.deleted) return;
  const mine = m.from === S.me;
  const R = ['👍', '❤️', '😂', '😮', '😢', '✅'];
  const my = m.reactions && m.reactions[S.me];
  openSheet(`
    <div class="react-row">${R.map((r) => `<button data-r="${r}" class="${my === r ? 'on' : ''}">${r}</button>`).join('')}${my && !R.includes(my) ? `<button data-r="${my}" class="on">${my}</button>` : ''}<button class="more" data-rmore="1" aria-label="Thêm cảm xúc">${I.plus}</button></div>
    <div class="react-all hidden"><div class="picker-grid emoji">${emojiGridHtml('data-r')}</div></div>
    <div class="menu-list card" style="padding:0 12px">
      <button data-a="reply">Trả lời</button>
      <button data-a="pin">${isPinned(id) ? 'Bỏ ghim' : 'Ghim tin nhắn'}</button>
      ${m.type === 'text' ? '<button data-a="copy">Sao chép</button>' : ''}
      ${mine && m.type === 'text' ? '<button data-a="edit">Sửa</button>' : ''}
      ${m.type === 'image' ? '<button data-a="view">Xem ảnh</button>' : ''}
      ${m.type === 'gif' ? '<button data-a="savegif">Lưu vào GIF đã lưu</button>' : ''}
      ${mine || m.from === BOT ? '<button data-a="del" class="danger">Thu hồi</button>' : ''}
    </div>
    <div style="text-align:center;margin-top:8px" class="muted">${dayLabel(m.ts)} lúc ${hhmm(m.ts)}</div>
  `, (sheet, close) => {
    sheet.onclick = async (e) => {
      if (e.target.closest('[data-rmore]')) {
        sheet.querySelector('.react-all').classList.remove('hidden');
        sheet.querySelector('.menu-list').classList.add('hidden');
        return;
      }
      const r = e.target.closest('[data-r]');
      if (r) {
        close();
        if (!R.includes(r.dataset.r)) pushRecentEmo(r.dataset.r);
        return react(id, r.dataset.r);
      }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      close();
      if (a.dataset.a === 'reply') setReply(id);
      if (a.dataset.a === 'pin') togglePin(m);
      if (a.dataset.a === 'copy') copyText(m.text);
      if (a.dataset.a === 'edit') editMessage(m);
      if (a.dataset.a === 'savegif') saveGif({ url: m.gif.url, path: m.gif.path, w: m.gif.w, h: m.gif.h });
      if (a.dataset.a === 'view') { const url = await getImageUrl(m.img.path); openViewer(url); }
      if (a.dataset.a === 'del' && confirm('Thu hồi tin nhắn này?')) {
        if (isPinned(id)) togglePin(m, true);
        updateMessage(id, (t) => { t.deleted = true; delete t.text; delete t.reactions; delete t.src; }, `${nameOf(S.me)} thu hồi tin nhắn`);
      }
    };
  });
}

const isPinned = (id) => (S.pins || []).some((x) => x.id === id);
async function togglePin(m, quiet = false) {
  const off = isPinned(m.id);
  const item = { id: m.id, k: keyOfPath(S.msgFile.get(m.id) || dayKey(m.ts)), ts: m.ts, from: m.from, by: S.me, at: Date.now(), text: msgPreview(m) };
  const fn = (a) => { const b = (a || []).filter((x) => x.id !== m.id); if (!off) b.push(item); return b.slice(-50); };
  S.pins = fn(S.pins);
  S.pinAt = 0;
  if (S.tab === 'chat') renderChat();
  if (!quiet) toast(off ? 'Đã bỏ ghim' : 'Đã ghim tin nhắn');
  try {
    S.pins = await S.store.update('pins.json', fn, [], `Ghim: ${nameOf(S.me)} ${off ? 'bỏ ghim' : 'ghim'} tin nhắn`);
    S.pinSha = S.store.files.get('pins.json');
  } catch (e) { toast('Chưa lưu được: ' + e.message); S.pinSha = null; S.store.dirty = true; scheduleSync(1500); }
  if (S.tab === 'chat') renderChat();
}

const pinList = () => [...(S.pins || [])].sort((a, b) => b.at - a.at);
function paintPinBar() {
  const bar = $('#pin-bar');
  if (!bar) return;
  const list = pinList();
  bar.classList.toggle('hidden', !list.length);
  if (!list.length) return;
  const i = (S.pinAt || 0) % list.length, x = list[i];
  bar.innerHTML = `<button class="pin-main" data-pin="1"><span>📌</span><div><b>${esc(nameOf(x.from))}</b><small>${esc(x.text)}</small></div></button>${list.length > 1 ? `<button class="pin-all" data-pinall="1">${i + 1}/${list.length}</button>` : ''}`;
  bar.onclick = (e) => {
    if (e.target.closest('[data-pinall]')) return openPins();
    S.pinAt = (i + 1) % list.length;
    gotoMessage(x.id, x.k);
  };
}

function openPins() {
  openSheet('<h3>Tin đã ghim</h3><div class="find-list" id="pins"></div>', (sh, close) => {
    const draw = () => {
      $('#pins', sh).innerHTML = pinList().map((x) => `<div class="find-row"><button class="find-main" data-go="${x.id}"><b>${esc(nameOf(x.from))}</b><span>${esc(x.text)}</span><small>${dayLabel(x.ts)} · ${hhmm(x.ts)}</small></button><button class="icon-btn" data-un="${x.id}" aria-label="Bỏ ghim">${I.x}</button></div>`).join('') || '<div class="empty">Chưa ghim tin nào</div>';
    };
    sh.onclick = (e) => {
      const g = e.target.closest('[data-go]');
      if (g) { const x = S.pins.find((q) => q.id === g.dataset.go); close(); return gotoMessage(x.id, x.k); }
      const u = e.target.closest('[data-un]');
      if (u) { togglePin({ id: u.dataset.un }); draw(); }
    };
    draw();
  });
}

async function gotoMessage(id, key) {
  if (S.tab !== 'chat') switchTab('chat');
  if (!allMessages().some((x) => x.id === id) && key) {
    const gap = S.allDays.filter((k) => k >= key && !S.loadedDays.has(k));
    const at = S.allDays.indexOf(key);
    (gap.length <= 40 ? gap : S.allDays.slice(Math.max(0, at - 1), at + 2)).forEach((k) => S.loadedDays.add(k));
    S._keepOlder = true;
    S.store.dirty = true;
    try { await sync(true); } catch (e) { handleSyncError(e); }
  }
  const row = $(`#msgs [data-mid="${id}"]`);
  if (!row) return toast('Không tìm thấy tin nhắn này');
  row.scrollIntoView({ block: 'center' });
  row.classList.add('flash');
  setTimeout(() => { const n = $(`#msgs [data-mid="${id}"]`); if (n) n.classList.remove('flash'); }, 1800);
}

const bare = (t) => t.normalize('NFC').toLowerCase().split('').map((c) => { const b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('đ', 'd'); return b.length === 1 ? b : c; }).join('');
function findMessages(q) {
  const strict = bare(q) !== q.normalize('NFC').toLowerCase();
  const fold = strict ? (t) => t.normalize('NFC').toLowerCase() : bare;
  const need = fold(q);
  const seen = new Set();
  const out = [];
  const scan = (m, k) => {
    if (m.kind || m.deleted || seen.has(m.id)) return;
    seen.add(m.id);
    const t = ((m.type === 'poll' ? m.poll && m.poll.q : m.text) || '').normalize('NFC');
    const low = fold(t);
    const at = low.length === t.length ? low.indexOf(need) : -1;
    if (at >= 0) out.push({ m, k, t, at, n: need.length });
  };
  allMessages().forEach((m) => scan(m, keyOfPath(S.msgFile.get(m.id) || '')));
  for (const [path, arr] of S.oldDays) arr.forEach((m) => scan(m, keyOfPath(path)));
  return out.sort((a, b) => b.m.ts - a.m.ts);
}

function openSearch() {
  const known = new Set([...S.oldDays.keys()].map(keyOfPath));
  const rest = () => S.allDays.filter((k) => !S.loadedDays.has(k) && !known.has(k));
  openSheet(`<div class="find-top"><input class="input" id="fq" type="search" placeholder="Tìm trong tin nhắn" autocomplete="off" enterkeyhint="search"><button class="icon-btn" id="fx" aria-label="Đóng">${I.x}</button></div>
    <div class="muted find-n" id="fn"></div><div class="find-list" id="fl"></div><button class="btn ghost block hidden" id="fo"></button>`, (sh, close) => {
    sh.classList.add('find-sheet');
    const inp = $('#fq', sh);
    const draw = () => {
      const q = inp.value.trim();
      const res = q ? findMessages(q) : [];
      $('#fn', sh).textContent = q ? (res.length ? `${res.length} tin nhắn` : 'Không có tin nhắn phù hợp') : '';
      $('#fl', sh).innerHTML = res.slice(0, 100).map(({ m, k, t, at, n }) => {
        const from = Math.max(0, at - 28);
        return `<button class="find-row find-main" data-go="${m.id}" data-k="${esc(k)}"><b>${esc(nameOf(m.from))}</b><span>${from ? '…' : ''}${esc(t.slice(from, at))}<mark>${esc(t.slice(at, at + n))}</mark>${esc(t.slice(at + n, at + n + 90))}</span><small>${dayLabel(m.ts)} · ${hhmm(m.ts)}</small></button>`;
      }).join('');
      const left = rest().length;
      const fo = $('#fo', sh);
      fo.classList.toggle('hidden', !q || !left);
      fo.textContent = `Tìm tiếp trong ${left} ngày cũ hơn`;
    };
    inp.oninput = draw;
    $('#fx', sh).onclick = close;
    $('#fl', sh).onclick = (e) => { const g = e.target.closest('[data-go]'); if (g) { close(); gotoMessage(g.dataset.go, g.dataset.k); } };
    $('#fo', sh).onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.textContent = 'Đang tìm…';
      const keys = new Set(rest().slice(-30));
      try {
        await Promise.all(S.store.list('chat/').filter((p) => p.endsWith('.json') && keys.has(keyOfPath(p))).map(async (p) => { S.oldDays.set(p, await S.store.readJson(p, [])); }));
        keys.forEach((k) => known.add(k));
      } catch (err) { toast(err.message); }
      b.disabled = false;
      draw();
    };
    setTimeout(() => inp.focus(), 250);
  });
}

const REC_MAX = 300;
let rec = null;
const player = { audio: null, id: null };

async function startRecording() {
  if (rec) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return toast('Thiết bị này chưa hỗ trợ ghi âm');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { return toast('Chưa được cấp quyền dùng micro'); }
  const types = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t));
  let mr;
  try { mr = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 64000 } : undefined); }
  catch { mr = new MediaRecorder(stream); }
  const chunks = [];
  mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  let ac = null, an = null;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    an = ac.createAnalyser();
    an.fftSize = 512;
    ac.createMediaStreamSource(stream).connect(an);
  } catch {}
  const buf = new Uint8Array(512);
  rec = { mr, stream, ac, chunks, levels: [], t0: Date.now() };
  mr.start(250);
  if (navigator.vibrate) navigator.vibrate(20);
  paintRecBar();
  rec.timer = setInterval(() => {
    let lvl = 0.3;
    if (an) {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) { const x = (v - 128) / 128; sum += x * x; }
      lvl = Math.min(1, Math.sqrt(sum / buf.length) * 5);
    }
    rec.levels.push(lvl);
    paintRecBar();
    if ((Date.now() - rec.t0) / 1000 >= REC_MAX) stopRecording(true);
  }, 100);
}

function stopRecording(send) {
  if (!rec) return;
  const r = rec;
  rec = null;
  clearInterval(r.timer);
  const dur = (Date.now() - r.t0) / 1000;
  r.mr.onstop = async () => {
    r.stream.getTracks().forEach((t) => t.stop());
    if (r.ac) r.ac.close().catch(() => {});
    if (!send) return;
    if (dur < 1) return toast('Tin nhắn thoại quá ngắn');
    const mime = (r.mr.mimeType || (r.chunks[0] && r.chunks[0].type) || 'audio/webm').split(';')[0];
    const blob = new Blob(r.chunks, { type: mime });
    const ext = mime.includes('mp4') || mime.includes('aac') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';
    const N = 40, L = r.levels, wave = [];
    for (let i = 0; i < N; i++) {
      const a = Math.floor((i * L.length) / N), b = Math.max(a + 1, Math.floor(((i + 1) * L.length) / N));
      const seg = L.slice(a, b);
      wave.push(Math.round(Math.min(1, seg.length ? Math.max(...seg) : 0) * 9));
    }
    const d = new Date();
    const path = `audio/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${uid()}.${ext}`;
    const b64 = await blobToB64(blob);
    sendMessage({ type: 'audio', audio: { path, mime, dur: Math.round(dur * 10) / 10, wave } }, { localUrl: URL.createObjectURL(blob), upload: { b64, mime, path } });
  };
  try { r.mr.requestData(); } catch {}
  r.mr.stop();
  paintRecBar();
}

function paintRecBar() {
  const wrap = $('#composer-wrap');
  if (!wrap) return;
  wrap.classList.toggle('recording', !!rec);
  if (!rec) return;
  const s = Math.floor((Date.now() - rec.t0) / 1000);
  $('#rec-t').textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
  const lv = rec.levels.slice(-48);
  $('#rec-lv').innerHTML = lv.map((v) => `<i style="height:${Math.max(8, v * 100)}%"></i>`).join('');
}

function paintAudio(id) {
  const el = document.querySelector(`[data-mid="${id}"] .voice`);
  if (!el) return;
  const m = S._msgIndex && S._msgIndex.get(id);
  const a = player.id === id ? player.audio : null;
  const dur = (a && isFinite(a.duration) && a.duration) || (m && m.audio && m.audio.dur) || 1;
  const pos = a ? a.currentTime : 0;
  const frac = Math.min(1, pos / dur);
  const bars = el.querySelectorAll('.vwave i');
  bars.forEach((b, i) => b.classList.toggle('on', a && i < frac * bars.length));
  el.classList.toggle('playing', !!(a && !a.paused));
  el.querySelector('.vtime').textContent = fmtDur(a && pos > 0 ? pos : dur);
}

function stopAudio() {
  if (!player.audio) return;
  const id = player.id;
  player.audio.pause();
  player.audio = null;
  player.id = null;
  paintAudio(id);
}

async function toggleAudio(id, seekFrac) {
  const m = S._msgIndex && S._msgIndex.get(id);
  if (!m || !m.audio) return;
  if (player.id === id && player.audio) {
    const a = player.audio;
    if (seekFrac != null) { if (isFinite(a.duration)) a.currentTime = seekFrac * a.duration; else a.currentTime = seekFrac * (m.audio.dur || 0); if (a.paused) a.play(); }
    else if (a.paused) a.play(); else a.pause();
    return;
  }
  stopAudio();
  const el = document.querySelector(`[data-mid="${id}"] .voice`);
  if (el) el.classList.add('busy');
  let url;
  try {
    const p = S.pending.get(id);
    url = p && p.localUrl ? p.localUrl : await getImageUrl(m.audio.path, m.audio.mime);
  } catch (e) {
    toast('Không tải được tin nhắn thoại');
    if (el) el.classList.remove('busy');
    return;
  }
  const a = new Audio(url);
  player.audio = a;
  player.id = id;
  a.ontimeupdate = () => paintAudio(id);
  a.onplay = a.onpause = () => paintAudio(id);
  a.onended = () => { if (player.id === id) { player.audio = null; player.id = null; } paintAudio(id); };
  a.onloadedmetadata = () => { if (seekFrac != null && isFinite(a.duration)) a.currentTime = seekFrac * a.duration; };
  try { await a.play(); } catch { toast('Thiết bị không phát được tin nhắn thoại này'); }
  const el2 = document.querySelector(`[data-mid="${id}"] .voice`);
  if (el2) el2.classList.remove('busy');
}

const recentEmo = () => LS.get('recentEmo', []);
function pushRecentEmo(e) { LS.set('recentEmo', [e, ...recentEmo().filter((x) => x !== e)].slice(0, 32)); }

function emojiGridHtml(attr = 'data-emo') {
  const rec2 = recentEmo();
  const secs = (rec2.length ? [{ id: 'recent', name: 'Gần đây', list: rec2 }] : []).concat(EMOJI_CATS);
  return secs.map((c) => `<div class="emo-sec" data-sec="${c.id}">${esc(c.name)}</div>${c.list.map((e) => `<button ${attr}="${e}">${e}</button>`).join('')}`).join('');
}
function emojiCatBar() {
  const rec2 = recentEmo();
  return `<div class="emo-cats">${rec2.length ? '<button data-cat="recent">🕘</button>' : ''}${EMOJI_CATS.map((c) => `<button data-cat="${c.id}" title="${esc(c.name)}">${c.icon}</button>`).join('')}</div>`;
}
function scrollToCat(grid, id) {
  const sec = grid.querySelector(`[data-sec="${id}"]`);
  if (sec) grid.scrollTop = sec.offsetTop - grid.offsetTop - 4;
}

let gifSeq = 0, gifTimer = null;
const gifCache = new Map();
async function searchGif(q) {
  const key = S.prefs.giphyKey;
  if (!key) return;
  q = (q || '').trim();
  if (gifCache.has(q)) { S.gifRes = gifCache.get(q); S.gifErr = ''; return paintGifGrid(); }
  const seq = ++gifSeq;
  S.gifRes = null;
  paintGifGrid();
  const base = 'https://api.giphy.com/v1/gifs/';
  const url = q
    ? `${base}search?api_key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&limit=36&rating=pg-13&lang=vi`
    : `${base}trending?api_key=${encodeURIComponent(key)}&limit=36&rating=pg-13`;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Khoá GIPHY không dùng được' : r.status === 429 ? 'Đã dùng hết lượt tìm GIF trong giờ này' : `GIPHY lỗi ${r.status}`);
    const j = await r.json();
    if (seq !== gifSeq) return;
    const res = (j.data || []).map((d) => {
      const im = d.images || {};
      const sm = im.fixed_width_small || im.fixed_width || {};
      const big = im.downsized || im.fixed_width || im.original || {};
      return { id: d.id, prev: sm.url, url: big.url, w: +big.width || 200, h: +big.height || 200 };
    }).filter((x) => x.url && x.prev && /^https:\/\//.test(x.url));
    gifCache.set(q, res);
    S.gifRes = res;
    S.gifErr = '';
  } catch (e) {
    if (seq !== gifSeq) return;
    S.gifRes = [];
    S.gifErr = e.message === 'Failed to fetch' ? 'Không có kết nối mạng' : e.message;
  }
  paintGifGrid();
}

function gifGridHtml() {
  const key = S.prefs.giphyKey;
  const saved = '<button class="add" id="add-gif" title="Thêm GIF từ máy">＋</button>' +
    S.gifs.map((g) => `<button data-gs="${g.id}"><img ${g.url ? `src="${esc(g.url)}" loading="lazy"` : `data-path="${esc(g.path)}"`} alt=""></button>`).join('');
  if (!key || S.gifSaved) return saved;
  if (S.gifRes == null) return '<div class="gif-hint">Đang tải…</div>';
  if (S.gifErr) return `<div class="gif-hint">${esc(S.gifErr)}</div>`;
  if (!S.gifRes.length) return '<div class="gif-hint">Không tìm thấy GIF nào</div>';
  return S.gifRes.map((g, i) => `<button data-gr="${i}"><img src="${esc(g.prev)}" loading="lazy" alt=""></button>`).join('');
}
function paintGifGrid() {
  const g = $('#picker .picker-grid.gif');
  if (!g) return;
  g.innerHTML = gifGridHtml();
  hydrateImages(g);
}

async function saveGif(g) {
  if (S.gifs.some((x) => (g.url && x.url === g.url) || (g.path && x.path === g.path))) return toast('GIF này đã có trong mục đã lưu');
  const item = { id: uid(), ...g, by: S.me, ts: Date.now() };
  S.gifs = [...S.gifs, item];
  try {
    S.gifs = await S.store.update('gifs.json', (a) => { a.push(item); return a; }, [], `${nameOf(S.me)} lưu GIF`);
    S.gifSha = S.store.files.get('gifs.json');
    toast('Đã lưu GIF');
  } catch (e) { toast('Lỗi: ' + e.message); }
}

async function removeGif(id) {
  S.gifs = S.gifs.filter((x) => x.id !== id);
  paintGifGrid();
  try {
    S.gifs = await S.store.update('gifs.json', (a) => a.filter((x) => x.id !== id), [], `${nameOf(S.me)} xoá GIF`);
    S.gifSha = S.store.files.get('gifs.json');
  } catch (e) { toast('Lỗi: ' + e.message); }
  paintGifGrid();
}

async function addGifFromDevice(f) {
  if (!f) return;
  if (f.type !== 'image/gif') return toast('Chọn một tệp GIF');
  if (f.size > 8 * 1024 * 1024) return toast('GIF tối đa 8 MB');
  try {
    toast('Đang tải GIF lên…');
    const url = URL.createObjectURL(f);
    const [w, h] = await new Promise((res) => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res([240, 240]); im.src = url; });
    const path = `gifs/${uid()}.gif`;
    await S.store.putBinary(path, await blobToB64(f), `${nameOf(S.me)} thêm GIF`, 'image/gif');
    cacheMedia(path, f);
    await saveGif({ path, w, h });
    paintGifGrid();
  } catch (e) { toast('Lỗi: ' + e.message); }
}

function giphyForm() {
  openSheet(`<h3>GIF trên mạng</h3>
    <label class="field"><span>Khoá GIPHY</span><input class="input" id="gk" autocapitalize="off" autocomplete="off" value="${esc(S.prefs.giphyKey || '')}"></label>
    <div class="err" id="err"></div>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = async () => {
      const k = $('#gk', sh).value.trim();
      if (k) {
        try {
          const r = await fetch(`https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(k)}&limit=1`);
          if (!r.ok) return ($('#err', sh).textContent = 'Khoá không dùng được');
        } catch { return ($('#err', sh).textContent = 'Không kiểm tra được khoá, hãy thử lại khi có mạng'); }
      }
      try {
        S.prefs = await S.store.update('prefs.json', (p) => { if (k) p.giphyKey = k; else delete p.giphyKey; return p; }, {}, `${nameOf(S.me)} cập nhật cài đặt`);
        S.prefsSha = S.store.files.get('prefs.json');
        gifCache.clear();
        S.gifRes = null;
        close();
        toast(k ? 'Đã lưu khoá GIPHY' : 'Đã xoá khoá GIPHY');
        renderAll();
      } catch (e) { $('#err', sh).textContent = e.message; }
    };
  });
}

function renderPicker() {
  const el = $('#picker');
  if (!el) return;
  if (!S.picker) { el.innerHTML = ''; el._sig = ''; return; }
  const tabs = [['emoji', 'Emoji'], ['builtin', 'Sticker'], ['gif', 'GIF'], ['emojistk', 'Emoji lớn'], ['custom', 'Bộ sưu tập'], ['poll', '📊 Bình chọn']];
  let grid = '', cls = '', head = '';
  if (S.pickerTab === 'builtin') grid = BUILTIN.map((s) => `<button data-stk="b:${s.id}" title="${esc(s.name)}"><img src="${builtinUrl(s.id)}" alt="${esc(s.name)}"></button>`).join('');
  else if (S.pickerTab === 'emojistk') grid = EMOJI_STICKERS.map((e) => `<button data-stk="e:${e}">${e}</button>`).join('');
  else if (S.pickerTab === 'custom') {
    grid = '<button class="add" id="add-stk" title="Thêm sticker">＋</button>' +
      S.stickers.map((s) => `<button data-stk="c:${esc(s.path)}" data-cid="${s.id}"><img data-path="${esc(s.path)}" alt=""></button>`).join('');
  } else if (S.pickerTab === 'gif') {
    cls = 'gif';
    const key = S.prefs.giphyKey;
    if (key) {
      head = `<div class="gif-top"><input class="input" id="gif-q" placeholder="Tìm trên GIPHY" autocomplete="off" enterkeyhint="search" value="${esc(S.gifQ || '')}"><button class="chip-btn ${S.gifSaved ? 'on' : ''}" id="gif-saved">Đã lưu</button></div>`;
      if (S.gifRes == null && !S.gifSaved) setTimeout(() => searchGif(S.gifQ), 0);
    }
    grid = gifGridHtml();
  } else { cls = 'emoji'; head = emojiCatBar(); grid = emojiGridHtml(); }
  const sig = [S.pickerTab, head.length, grid].join('|');
  if (el._sig === sig) return;
  if (document.activeElement && document.activeElement.id === 'gif-q' && el._sig && el._sig.startsWith('gif|')) return;
  const oldGrid = $('.picker-grid', el);
  const keep = oldGrid && el._tab === S.pickerTab ? oldGrid.scrollTop : 0;
  el._sig = sig;
  el._tab = S.pickerTab;
  el.innerHTML = `<div class="picker">
    <div class="picker-tabs">${tabs.map(([k, n]) => `<button data-pt="${k}" class="${S.pickerTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${head}<div class="picker-grid ${cls}">${grid}</div>
  </div>`;
  if (keep) $('.picker-grid', el).scrollTop = keep;
  hydrateImages(el);
  const q = $('#gif-q', el);
  if (q) {
    q.oninput = () => { S.gifQ = q.value; clearTimeout(gifTimer); gifTimer = setTimeout(() => { S.gifSaved = false; searchGif(S.gifQ); }, 450); };
    q.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(gifTimer); S.gifSaved = false; searchGif(S.gifQ); q.blur(); } };
  }
  el.onclick = (e) => {
    const t = e.target.closest('[data-pt]');
    if (t && t.dataset.pt === 'poll') { S.picker = null; renderPicker(); return pollForm(); }
    if (t) { S.pickerTab = t.dataset.pt; return renderPicker(); }
    const cat = e.target.closest('[data-cat]');
    if (cat) return scrollToCat($('.picker-grid', el), cat.dataset.cat);
    const s = e.target.closest('[data-stk]');
    if (s) { sendMessage({ type: 'sticker', sticker: s.dataset.stk }); return; }
    const em = e.target.closest('[data-emo]');
    if (em) { const tx = $('#txt'); tx.value += em.dataset.emo; tx.dispatchEvent(new Event('input')); pushRecentEmo(em.dataset.emo); return; }
    if (e.target.closest('#add-stk')) $('#file-sticker').click();
    if (e.target.closest('#gif-saved')) { S.gifSaved = !S.gifSaved; el._sig = ''; return renderPicker(); }
    if (e.target.closest('#add-gif')) {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/gif';
      inp.onchange = () => addGifFromDevice(inp.files[0]);
      return inp.click();
    }
    const gr = e.target.closest('[data-gr]');
    if (gr) { const g = S.gifRes[+gr.dataset.gr]; if (g) sendMessage({ type: 'gif', gif: { url: g.url, w: g.w, h: g.h } }); return; }
    const gs = e.target.closest('[data-gs]');
    if (gs) { const g = S.gifs.find((x) => x.id === gs.dataset.gs); if (g) sendMessage({ type: 'gif', gif: g.url ? { url: g.url, w: g.w, h: g.h } : { path: g.path, w: g.w, h: g.h } }); }
  };
  el.oncontextmenu = (e) => {
    const gr = e.target.closest('[data-gr]');
    if (gr) { e.preventDefault(); const g = S.gifRes[+gr.dataset.gr]; if (g) saveGif({ url: g.url, w: g.w, h: g.h }); return; }
    const gs = e.target.closest('[data-gs]');
    if (gs) { e.preventDefault(); if (confirm('Bỏ GIF này khỏi mục đã lưu?')) removeGif(gs.dataset.gs); return; }
    const s = e.target.closest('[data-cid]');
    if (!s) return;
    e.preventDefault();
    if (confirm('Xoá sticker này khỏi bộ sưu tập?')) {
      const id = s.dataset.cid;
      S.stickers = S.stickers.filter((x) => x.id !== id);
      renderPicker();
      S.store.update('stickers.json', (a) => a.filter((x) => x.id !== id), [], `${nameOf(S.me)} xoá sticker`)
        .then((a) => { S.stickers = a; S.stickSha = S.store.files.get('stickers.json'); }).catch((er) => toast(er.message));
    }
  };
}

$('#file-sticker').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    toast('Đang thêm sticker...');
    const c = await compressImage(f, 320, 0.9, f.type === 'image/gif' ? 'image/gif' : 'image/png');
    const id = uid();
    const path = `stickers/${id}.${c.ext}`;
    await S.store.putBinary(path, c.b64, `${nameOf(S.me)} thêm sticker`, c.mime);
    imgUrlCache.set(path, c.url);
    S.stickers = await S.store.update('stickers.json', (a) => { a.push({ id, path, by: S.me, ts: Date.now() }); return a; }, [], `${nameOf(S.me)} thêm sticker`);
    S.stickSha = S.store.files.get('stickers.json');
    renderPicker();
    toast('Đã thêm sticker');
  } catch (err) { toast('Lỗi: ' + err.message); }
});

const mediaKey = (path) => `https://duanma.local/${S.cfg.owner}/${S.cfg.repo}/${path}`;
async function getImageUrl(path, mime) {
  if (imgUrlCache.has(path)) return imgUrlCache.get(path);
  const p = (async () => {
    const key = mediaKey(path);
    let blob = null, cache = null;
    try { cache = await caches.open('duanma-img'); const r = await cache.match(key); if (r) blob = await r.blob(); } catch {}
    if (!blob) {
      blob = await S.store.fetchBinary(path);
      if (cache) cache.put(key, new Response(blob)).catch(() => {});
    }
    if (mime && blob.type !== mime) blob = new Blob([blob], { type: mime });
    return URL.createObjectURL(blob);
  })();
  imgUrlCache.set(path, p);
  try { const url = await p; imgUrlCache.set(path, url); return url; }
  catch (e) { imgUrlCache.delete(path); throw e; }
}

const picOf = (id) => { const p = ((S.members || {}).pic || {})[id]; return /^avatars\/[\w.-]+$/.test(p || '') ? p : ''; };
const shown = {};
function paintFaces() {
  for (const id of UIDS) {
    const k = avatarCls(id), path = picOf(id), el = document.documentElement;
    if ((shown[id] || '') === path) continue;
    shown[id] = path;
    if (!path) { el.classList.remove(`pic-${k}`); el.style.removeProperty(`--pic-${k}`); continue; }
    getImageUrl(path).then((u) => { if (shown[id] === path) { el.style.setProperty(`--pic-${k}`, `url("${u}")`); el.classList.add(`pic-${k}`); } }).catch(() => { if (shown[id] === path) shown[id] = null; });
  }
}
const avatar = (id, tag = 'div', more = '', extra = '') => `<${tag} class="avatar ${avatarCls(id)}${more}"${extra}>${esc(initials(nameOf(id)))}</${tag}>`;
async function seeFace(id) {
  if (!picOf(id)) return toast(`${nameOf(id)} chưa đặt ảnh đại diện`);
  try { openViewer(await getImageUrl(picOf(id))); } catch { toast('Chưa tải được ảnh'); }
}

async function saveFace(blob) {
  const was = S.members, old = picOf(S.me), path = blob ? `avatars/${S.me}-${uid()}.jpg` : '';
  const put = (m) => { const pic = { ...(m.pic || {}) }; if (path) pic[S.me] = path; else delete pic[S.me]; return { ...m, pic }; };
  if (blob) await cacheMedia(path, blob);
  S.members = put(S.members);
  paintFaces();
  renderAll();
  try {
    if (blob) await S.store.putBinary(path, await blobToB64(blob), 'Ảnh đại diện', 'image/jpeg');
    S.members = await S.store.update('members.json', (m) => put(m || {}), {}, blob ? `${nameOf(S.me)} đổi ảnh đại diện` : 'Gỡ ảnh đại diện');
    S.membersSha = S.demo ? null : S.store.files.get('members.json');
    saveCache();
    toast(blob ? 'Đã đổi ảnh đại diện' : 'Đã gỡ ảnh đại diện');
    if (old) { imgUrlCache.delete(old); caches.open('duanma-img').then((c) => c.delete(mediaKey(old))).catch(() => {}); S.store.deleteFile(old, 'Dọn ảnh đại diện cũ').catch(() => {}); }
  } catch (e) {
    S.members = was;
    toast('Chưa lưu được: ' + e.message);
  }
  paintFaces();
  renderAll();
}

function faceForm() {
  openSheet(`<h3>Ảnh đại diện</h3><div class="face-big">${avatar(S.me)}</div>
    <div class="actions">${picOf(S.me) ? '<button class="btn ghost" id="face-no">Gỡ ảnh</button>' : ''}<label class="btn">Chọn ảnh<input type="file" id="face-in" accept="image/*" hidden></label></div>`, (sh, close) => {
    if ($('#face-no', sh)) $('#face-no', sh).onclick = () => { close(); saveFace(null); };
    $('#face-in', sh).onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try { cropForm(await load(f)); } catch (x) { toast(x.message); }
    };
  });
}

function cropForm(im) {
  openSheet('<h3>Căn ảnh</h3><div class="crop" id="crop"></div><input type="range" class="crop-bar" id="crop-bar" aria-label="Phóng to"><div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>', (sh, close) => {
    const shot = cropper($('#crop', sh), im, $('#crop-bar', sh));
    const done = () => { URL.revokeObjectURL(im.src); close(); };
    $('#cancel', sh).onclick = done;
    $('#save', sh).onclick = async (e) => {
      e.target.disabled = true;
      try { const b = await shot(); done(); saveFace(b); } catch (x) { e.target.disabled = false; toast(x.message); }
    };
  });
}

async function hydrateImage(img) {
  try {
    const url = await getImageUrl(img.dataset.path);
    img.src = url;
    img.classList.remove('loading');
    if (img.classList.contains('msg-img')) img.dataset.view = url;
  } catch {
    img.classList.remove('loading');
    img.alt = 'Không tải được ảnh';
  }
}
function hydrateImages(container) {
  $$('img[data-path]', container).forEach(hydrateImage);
}
let lazy = null;
function lazyImages(container, root) {
  if (lazy) lazy.disconnect();
  lazy = new IntersectionObserver((l, o) => l.forEach((x) => { if (x.isIntersecting) { o.unobserve(x.target); hydrateImage(x.target); } }), { root, rootMargin: '600px 0px' });
  $$('img[data-path]', container).forEach((img) => lazy.observe(img));
}

function openViewer(url) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="viewer"><img src="${url}" alt=""><button class="icon-btn close">${I.x}</button>
    <a class="btn ghost small dl" href="${url}" download="duanma-${Date.now()}.jpg">Tải xuống</a></div>`;
  if (isNative) $('.dl', ov).onclick = (e) => { e.preventDefault(); e.stopPropagation(); saveToDevice(url, `duanma-${Date.now()}.jpg`); };
  $('.viewer', ov).onclick = (e) => { if (!e.target.closest('.dl')) closeOverlay(); };
}

let saving = false;
async function saveToDevice(url, name, mime) {
  if (!url || saving || !BG) return;
  saving = true;
  toast('Đang lưu về máy…', 1500);
  try {
    const blob = await (await fetch(url)).blob();
    const type = mime || blob.type || 'image/jpeg';
    const { id } = await BG.saveBegin({ name, mime: type });
    const step = 3 * 512 * 1024;
    for (let o = 0; o < blob.size; o += step) {
      await BG.saveChunk({ id, data: await blobToB64(blob.slice(o, o + step)) });
    }
    await BG.saveEnd({ id });
    toast(type.startsWith('video/') ? 'Đã lưu video vào thư viện' : 'Đã lưu ảnh vào thư viện');
  } catch (e) {
    toast('Chưa lưu được: ' + (e.message || e));
  } finally { saving = false; }
}

function openSheet(html, bind) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="backdrop"></div><div class="sheet"><div class="grab"></div>${html}</div>`;
  const close = () => closeOverlay();
  $('.backdrop', ov).onclick = close;
  if (bind) bind($('.sheet', ov), close);
}
function closeOverlay() { $('#overlay').innerHTML = ''; cat.thumbs([]); cat.show(); }
const overlayOpen = () => !!$('#overlay').children.length;

const findProject = (id) => S.projects.projects.find((p) => p.id === id);

const projDays = (p) => Math.max(0, Math.min(60, parseInt(p.days, 10) || 0));
const taskDay = (p, t) => { const n = projDays(p); const d = parseInt(t.day, 10) || 0; return d >= 1 && d <= n ? d : 0; };
const dayDate = (p, d) => { if (!p.start || !d) return ''; const [y, m, dd] = p.start.split('-').map(Number); const x = new Date(y, m - 1, dd + d - 1); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const dayName = (p, d) => (d ? `Ngày ${d}` : 'Chuẩn bị');
const daySelect = (p, cur, id) => `<select class="input day-sel" id="${id}">${Array.from({ length: projDays(p) + 1 }, (_, d) => `<option value="${d}" ${d === cur ? 'selected' : ''}>${dayName(p, d)}${dayDate(p, d) ? ' · ' + fmtDate(dayDate(p, d)).slice(0, 5) : ''}</option>`).join('')}</select>`;

function projStats(p) {
  const t = p.tasks || [];
  const done = t.filter((x) => x.done).length;
  const est = t.reduce((s, x) => s + (x.est || 0), 0);
  const actual = t.reduce((s, x) => s + (x.actual || 0), 0);
  const spentEst = t.filter((x) => x.done).reduce((s, x) => s + (x.actual || x.est || 0), 0);
  return { total: t.length, done, pct: t.length ? Math.round((done / t.length) * 100) : 0, est, actual, spentEst };
}

function markDone(pr, t, val) {
  const all = () => (pr.tasks || []).length > 0 && pr.tasks.every((x) => x.done);
  if (!val && all()) pr.paid = 1;
  if (val || t.done) t.paid = 1;
  t.done = val; t.doneBy = val ? S.me : null; t.doneAt = val ? Date.now() : null;
  if (all()) pr.paid = 1;
}
function doneReward(p, t, val) {
  if (!p || !t || !val) return { task: 0, proj: 0 };
  return { task: t.paid || t.done ? 0 : TASK_COIN, proj: !p.paid && p.tasks.every((x) => x.id === t.id || x.done) ? PROJ_COIN : 0 };
}
function payReward(w, pid) {
  const n = w.task + w.proj;
  if (w.proj && mapGift(pid)) setTimeout(() => { if (S.tab !== 'map') toast('Có vùng đất mới chờ mở trên bản đồ 🗺️', 3200); }, 2900);
  if (!n) return;
  SFX.coin(0.05);
  if (w.proj) SFX.sparkle();
  toast(w.proj ? `Hoàn thành dự án, thưởng ${n} xu 🎉` : `Xong một việc, thưởng ${n} xu 🪙`);
  mutatePet((x) => { x.coins = (x.coins || 0) + n; if (w.task) questBump(x, 'task'); }, 'reward');
}

async function mutateProjects(fn, label) {
  fn(S.projects);
  renderAll();
  try {
    const d = await S.store.update('projects.json', (data) => { fn(data); return data; }, { projects: [] }, label);
    S.projects = d;
    S.projSha = S.store.files.get('projects.json');
  } catch (e) {
    toast('Chưa lưu được: ' + e.message);
    S.projSha = null; S.store.dirty = true;
    scheduleSync(1500);
  }
  renderAll();
}

function memories() {
  const now = new Date();
  const out = [];
  for (const [pid, arr] of Object.entries(S.stories)) {
    const p = findProject(pid);
    if (!p) continue;
    for (const it of arr) {
      const d = new Date(it.ts);
      if (d.getMonth() === now.getMonth() && d.getDate() === now.getDate() && d.getFullYear() < now.getFullYear()) out.push({ it, p, y: now.getFullYear() - d.getFullYear() });
    }
  }
  return out.sort((a, b) => a.y - b.y || b.it.ts - a.it.ts);
}
function memoryHtml() {
  const list = memories();
  if (!list.length) return '';
  return `<div class="card mem-card"><b>🕰️ Ngày này năm trước</b><div class="mem-row">${list.slice(0, 20).map(({ it, p, y }) => `<button class="mem" data-mem="${it.id}" data-pid="${p.id}">${it.thumb || it.type === 'image' ? `<img class="loading" data-path="${esc(it.thumb || it.path)}" alt="">` : `<div class="snothumb">${I.play}</div>`}<span>${y} năm trước</span><small>${esc(p.name)}</small></button>`).join('')}</div></div>`;
}

function renderProjects() {
  if (S.dragging) return;
  const view = $('#view');
  if (S.openProject) {
    const p = findProject(S.openProject);
    if (!p) { S.openProject = null; return renderProjects(); }
    return renderProjectDetail(view, p);
  }
  const home = `<div class="seg"><button data-home="list" class="${S.home === 'lib' ? '' : 'on'}">Dự án</button><button data-home="lib" class="${S.home === 'lib' ? 'on' : ''}">Thư viện</button></div>`;
  if (S.home === 'lib') return renderLibrary(view, home);
  const ps = S.projects.projects;
  const isDone = (p) => { const st = projStats(p); return st.total > 0 && st.done === st.total; };
  const active = ps.filter((p) => !p.archived && !isDone(p)).map((p, i) => [p, i]).sort((a, b) => (projStats(b[0]).pct - projStats(a[0]).pct) || (a[1] - b[1])).map((x) => x[0]);
  const finished = ps.filter((p) => !p.archived && isDone(p));
  const archived = ps.filter((p) => p.archived);
  const card = (p) => {
    const s = projStats(p);
    return `<button class="card proj" data-open="${p.id}">
      <div class="proj-head"><div class="proj-emoji">${esc(p.emoji || '📁')}</div>
        <div style="min-width:0;flex:1"><div class="name">${esc(p.name)}</div>${p.desc ? `<div class="desc">${esc(p.desc)}</div>` : ''}</div>
        ${s.total && s.done === s.total ? '<span class="chip ok">Hoàn thành</span>' : ''}</div>
      <div class="progress"><div style="width:${s.pct}%"></div></div>
      <div class="proj-stats"><span>${projRating(p) ? `<span class="star-mini">★ ${String(projRating(p)).replace('.', ',')}</span> · ` : ''}${s.done}/${s.total} nhiệm vụ${projDays(p) ? ` · ${projDays(p)} ngày` : ''}${storyCount(p.id) ? ` · ${storyCount(p.id)} story` : ''}</span><span>Dự kiến ${money(s.est)}${p.budget ? ` / ${money(p.budget)}` : ''}</span></div>
    </button>`;
  };
  const totalEst = active.reduce((s, p) => s + projStats(p).est, 0);
  view.innerHTML = `<div class="scroll"><div class="list">
    ${home}
    ${todayCardHtml()}
    ${memoryHtml()}
    ${active.length ? `<div class="muted" style="font-size:13px;padding:0 4px">${active.length} dự án đang làm · Tổng dự kiến <b>${money(totalEst)}</b></div>` : ''}
    ${active.map(card).join('') || (finished.length ? '' : '<div class="empty"><div class="big">🗂️</div>Chưa có dự án nào</div>')}
    ${finished.length ? `<div class="section-title">Đã hoàn thành</div>${finished.map(card).join('')}` : ''}
    ${archived.length ? `<div class="section-title">Đã lưu trữ</div>${archived.map(card).join('')}` : ''}
  </div></div>
  <button class="fab" id="new-proj">${I.plus}Dự án mới</button>`;
  hydrateImages(view);
  view.onclick = (e) => {
    const h = e.target.closest('[data-home]');
    if (h) return goHome(h.dataset.home);
    const mm = e.target.closest('[data-mem]');
    if (mm) return openStory(mm.dataset.pid, mm.dataset.mem);
    const o = e.target.closest('[data-open]');
    if (o) openProj(o.dataset.open);
  };
  $('#new-proj').onclick = () => projectForm();
}

let atlas = null;
const mapKey = () => (S.demo ? 'mapDemo' : 'mapSeen');
const allDone = (p) => { const s = projStats(p); return s.total > 0 && s.done === s.total; };
const doneTime = (p) => Math.max(0, ...(p.tasks || []).map((t) => t.doneAt || 0));
function openProj(id, pane = 'tasks') {
  if (S.tab !== 'projects') { S.fromMap = S.tab === 'map'; S.tab = 'projects'; }
  S.openProject = id; S.filter = 'all'; S.projView = pane;
  renderAll();
  const sc = $('#view .scroll');
  if (sc && pane === 'tasks') sc.scrollTop = 0;
}
function leaveProject() {
  S.openProject = null;
  if (S.fromMap) switchTab('map'); else renderAll();
}
function openMap(id) {
  switchTab('map');
  pickProv(id);
}

function footprints() {
  const data = new Map(), had = LS.get(mapKey());
  const at = (id) => { if (!data.has(id)) data.set(id, { done: [], todo: [] }); return data.get(id); };
  for (const p of S.projects.projects) for (const id of provsOf(p)) if (provOf(id)) at(id)[allDone(p) ? 'done' : 'todo'].push(p);
  for (const [id, x] of Object.entries(S.map.seen || {})) if (provOf(id)) at(id).seen = x;
  for (const [id, o] of data) {
    const been = o.seen || o.todo.some((p) => storyCount(p.id));
    o.kind = o.done.length ? 2 : been ? 1 : 0;
    o.mark = o.kind === 1;
    o.lv = o.done.length || o.kind;
    o.plan = !o.kind && o.todo.some((p) => !p.archived);
    o.gift = !!had && o.kind === 2 && (had[id] || 0) < 2;
  }
  return data;
}
const mapReady = () => S.ready && (S.demo || !!S.projSha);
const mapCount = (data) => [...data.values()].filter((o) => o.lv && !o.gift).length;
function mapWaiting() {
  if (!mapReady()) return false;
  const first = !LS.get(mapKey());
  return [...footprints().values()].some((o) => o.gift || (first && o.kind));
}
function mapGift(pid) {
  const p = findProject(pid), had = LS.get(mapKey()) || {}, data = p && allDone(p) ? footprints() : null;
  return !!data && provsOf(p).some((id) => data.has(id) && (had[id] || 0) < 2);
}
const mapRank = (n) => { const i = RANKS.findLastIndex ? RANKS.findLastIndex((r) => r[0] <= n) : RANKS.filter((r) => r[0] <= n).length - 1; return [RANKS[i][1], RANKS[i + 1]]; };
const mapStories = (o) => [...o.done, ...o.todo].flatMap((p) => storyList(p.id).map((it) => ({ ...it, pid: p.id }))).sort((a, b) => b.ts - a.ts);

function mapLeave() {
  if (!atlas) return;
  S.mapView = { ...atlas.v };
  atlas.close();
  atlas = null;
}

function mapIntro(data) {
  const key = mapKey(), had = LS.get(key), ids = [...data.keys()].filter((id) => data.get(id).kind);
  if (!had) {
    LS.set(key, Object.fromEntries(ids.map((id) => [id, data.get(id).kind])));
    if (ids.length) { atlas.wave(ids); SFX.chime([523, 659, 784, 1047, 1319], 0.14, 0.07, 0.2); }
    return;
  }
  const soft = ids.filter((id) => data.get(id).kind === 1 && !had[id]), gone = Object.keys(had).filter((id) => had[id] === 1 && !ids.includes(id));
  if (!soft.length && !gone.length) return;
  for (const id of soft) had[id] = 1;
  for (const id of gone) delete had[id];
  LS.set(key, had);
  for (const id of soft) atlas.reveal(id);
  if (soft.length) SFX.sparkle();
}

const mapPix = new Set();
function mapPhoto(o) {
  const it = o.kind && mapStories(o).find((x) => !x.local && (x.thumb || x.type === 'image'));
  if (!it) return null;
  const path = it.thumb || it.path, url = imgUrlCache.get(path);
  if (typeof url === 'string') return url;
  if (!mapPix.has(path)) { mapPix.add(path); getImageUrl(path).then(() => { if (S.tab === 'map') renderMap(); }).catch(() => setTimeout(() => mapPix.delete(path), 30000)); }
  return null;
}

function renderMap() {
  const view = $('#view');
  if (!view || S.tab !== 'map') return;
  const fresh = !$('#atlas', view) || !atlas;
  if (fresh) {
    mapLeave();
    view.innerHTML = `<div class="atlas" id="atlas"><canvas id="at-cv"></canvas>
      <button class="at-top" data-at="list"><span class="at-num"><b id="at-n"></b><small>/63</small></span><span class="at-mid"><b id="at-rank"></b><small id="at-next"></small><i class="at-bar"><i id="at-bar"></i></i></span>${I.list}</button>
      <div class="at-zoom"><button data-at="in" aria-label="Phóng to">${I.plus}</button><button data-at="out" aria-label="Thu nhỏ">${I.minus}</button><button data-at="home" aria-label="Xem cả nước">${I.fit}</button></div>
      <div class="at-foot" id="at-foot"></div>
      <div class="at-card" id="at-card"></div></div>`;
    view.onclick = mapClick;
    atlas = new Atlas($('#at-cv'), { tap: (id) => { const o = id && footprints().get(id); if (o && o.gift) return scratchCard(id); pickProv(id === S.mapAt ? null : id); }, view: S.mapView });
    atlas.sel = S.mapAt;
  }
  const data = footprints(), hold = S.mapNew && data.get(S.mapNew);
  if (hold && overlayOpen()) hold.gift = true;
  for (const o of data.values()) o.photo = o.gift ? null : mapPhoto(o);
  atlas.set(data);
  if (mapReady()) mapIntro(data);
  if (hold && !overlayOpen()) mapShow();
  const n = mapCount(data), [rank, next] = mapRank(n), gifts = [...data.values()].filter((o) => o.gift).length;
  $('#at-n').textContent = n;
  $('#at-rank').textContent = rank;
  $('#at-next').textContent = next ? `Còn ${next[0] - n} tỉnh tới ${next[1]}` : 'Đã đi hết mọi miền';
  $('#at-bar').style.width = `${(n / 63) * 100}%`;
  const foot = S.mapAt ? '' : gifts ? `<button class="at-gift" data-at="gift"><span>🎁</span>${gifts} vùng đất mới chờ mở</button>` : mapReady() && !data.size ? '<button class="at-gift" data-at="new"><span>🧭</span>Tạo chuyến đi đầu tiên</button>' : '';
  if ($('#at-foot').dataset.h !== foot) { $('#at-foot').innerHTML = foot; $('#at-foot').dataset.h = foot; }
  provCard(data);
  if (fresh && gifts && !S.mapAt && mapReady()) setTimeout(() => { if (S.tab === 'map' && !overlayOpen() && !S.mapAt && !S.locked) nextGift(); }, 650);
}

function mapClick(e) {
  const b = e.target.closest('[data-at]');
  if (!b) return;
  const a = b.dataset.at, id = S.mapAt;
  if (a === 'in') return atlas.step(1.7);
  if (a === 'out') return atlas.step(1 / 1.7);
  if (a === 'home') { pickProv(null); return atlas.home(); }
  if (a === 'list') return mapList();
  if (a === 'gift') return nextGift();
  if (a === 'new') return projectForm(null, { emoji: '✈️' });
  if (a === 'close') return pickProv(null);
  if (a === 'open') return openProj(b.dataset.pid);
  if (a === 'pic') return openStory(null, b.dataset.id, mapStories(footprints().get(id)));
  if (a === 'make') return projectForm(null, { emoji: '✈️', prov: [id] });
  if (a === 'spot') return projectForm(null, { emoji: '✈️', name: `Đi ${b.dataset.name}`, prov: [id] });
  if (a === 'been') return markProv(id, true);
  if (a === 'unbeen') return markProv(id, false);
}

function pickProv(id) {
  S.mapAt = id;
  if (!atlas) return;
  atlas.pick(id);
  renderMap();
  if (id) atlas.focus(id, $('#at-card').offsetHeight);
}

function provCard(data) {
  const box = $('#at-card'), p = S.mapAt && provOf(S.mapAt);
  box.classList.toggle('on', !!p);
  if (!p) { box.dataset.h = ''; return; }
  const o = data.get(p.id) || { done: [], todo: [], kind: 0 }, pics = mapStories(o), todo = o.todo.filter((x) => !x.archived);
  const state = o.kind === 2 ? `${o.done.length} dự án đã hoàn thành` : o.kind ? 'Đã từng đến' : todo.length ? 'Đang lên kế hoạch' : 'Chưa khám phá';
  const row = (x) => {
    const s = projStats(x), over = allDone(x), t = doneTime(x), r = projRating(x);
    const bits = over ? [t ? new Date(t).toLocaleDateString('vi-VN') : '', r ? `★ ${String(r).replace('.', ',')}` : '', s.actual || s.est ? money(s.actual || s.est) : '', storyCount(x.id) ? `${storyCount(x.id)} story` : ''] : [`${s.done}/${s.total} nhiệm vụ`, x.start ? `từ ${fmtDate(x.start)}` : '', storyCount(x.id) ? `${storyCount(x.id)} story` : ''];
    return `<button class="at-row" data-at="open" data-pid="${x.id}"><span class="at-emo">${esc(x.emoji || '📁')}</span><span class="at-what"><b>${esc(x.name)}</b><small>${bits.filter(Boolean).join(' · ')}</small>${over ? '' : `<i class="at-bar"><i style="width:${s.pct}%"></i></i>`}</span><span class="at-go">${over ? '✓' : `${s.pct}%`}</span></button>`;
  };
  const html = `<div class="at-head"><div><b>${esc(p.n)}</b><small><em class="k${o.kind || (todo.length ? 'p' : 0)}"></em>${REGIONS[p.r]} · ${state}</small></div><button class="icon-btn" data-at="close" aria-label="Đóng">${I.x}</button></div>
    <div class="at-body">
    ${pics.length ? `<div class="at-pics">${pics.slice(0, 24).map((it) => storyTile(it).replace('<button class="stile"', `<button class="stile" data-at="pic" data-id="${it.id}"`)).join('')}</div>` : ''}
    ${[...o.done].sort((a, b) => doneTime(b) - doneTime(a)).map(row).join('')}
    ${todo.length ? `${o.done.length ? '<div class="section-title">Đang làm</div>' : ''}${todo.map(row).join('')}` : ''}
    <div class="section-title">Nơi nên ghé</div><div class="at-spots">${p.spots.map((x) => `<button data-at="spot" data-name="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="actions">${o.kind === 2 ? '' : o.seen ? '<button class="btn ghost" data-at="unbeen">Bỏ đánh dấu</button>' : o.kind ? '' : '<button class="btn ghost" data-at="been">Đã từng đến</button>'}<button class="btn" data-at="make">Tạo dự án ở đây</button></div></div>`;
  if (box.dataset.h === html) return;
  const same = box.dataset.p === p.id, top = same && $('.at-body', box) ? $('.at-body', box).scrollTop : 0, left = same && $('.at-pics', box) ? $('.at-pics', box).scrollLeft : 0;
  box.innerHTML = html;
  box.dataset.h = html;
  box.dataset.p = p.id;
  $('.at-body', box).scrollTop = top;
  if ($('.at-pics', box)) $('.at-pics', box).scrollLeft = left;
  hydrateImages(box);
}

async function markProv(id, on) {
  const fn = (m) => { m.seen = m.seen || {}; if (on) m.seen[id] = { by: S.me, at: Date.now() }; else delete m.seen[id]; return m; };
  S.map = fn(S.map);
  renderAll();
  try {
    S.map = await S.store.update('map.json', fn, {}, `${nameOf(S.me)} ${on ? 'đánh dấu đã đến' : 'bỏ đánh dấu'} ${provOf(id).n}`);
    S.mapSha = S.demo ? null : S.store.files.get('map.json');
  } catch (e) { toast('Chưa lưu được: ' + e.message); S.mapSha = null; S.store.dirty = true; scheduleSync(1500); }
  renderAll();
}

function mapList() {
  const data = footprints(), n = mapCount(data), on = (x) => { const o = data.get(x.id); return o && o.lv && !o.gift; };
  const look = (x) => { const o = data.get(x.id); return !o ? '' : o.gift ? 'gift' : o.kind === 2 ? 'lit' : o.kind ? 'soft' : o.plan ? 'plan' : ''; };
  openSheet(`<h3>${n}/63 tỉnh thành</h3>${Object.entries(REGIONS).map(([r, name]) => { const l = PROVINCES.filter((x) => x.r === r).sort((a, b) => a.n.localeCompare(b.n, 'vi')); return `<div class="day-head"><b>${name}</b><span class="day-count">${l.filter(on).length}/${l.length}</span></div><div class="at-provs">${l.map((x) => `<button data-p="${x.id}" class="${look(x)}">${look(x) === 'gift' ? '🎁 ' : ''}${esc(x.n)}</button>`).join('')}</div>`; }).join('')}`, (sh, close) => {
    sh.onclick = (e) => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      close();
      if (b.classList.contains('gift')) scratchCard(b.dataset.p); else pickProv(b.dataset.p);
    };
  });
}

function nextGift() {
  const id = [...footprints()].filter(([, o]) => o.gift).sort((a, b) => Math.max(...a[1].done.map(doneTime)) - Math.max(...b[1].done.map(doneTime))).map((x) => x[0])[0];
  if (id) scratchCard(id);
}

function mapShow() {
  const id = S.mapNew;
  S.mapNew = null;
  if (!id || !atlas) return;
  atlas.lamp.set(id, 0);
  atlas.fx.push({ id, kind: 'hold', at: performance.now(), ms: 700 });
  atlas.focus(id);
  setTimeout(() => { if (atlas) { atlas.reveal(id); SFX.chime([784, 988, 1319, 1568], 0.09, 0.07); } }, 600);
}

function scratchCard(id) {
  const data = footprints(), o = data.get(id), p = provOf(id);
  if (!o) return;
  pickProv(null);
  $('#toast').classList.remove('show');
  const n = mapCount(data) + 1, pr = [...o.done].sort((a, b) => doneTime(b) - doneTime(a))[0], pic = mapStories(o).find((x) => x.local || x.thumb || x.type === 'image');
  const ov = $('#overlay');
  ov.innerHTML = `<div class="viewer sc"><button class="icon-btn sclose" aria-label="Đóng">${I.x}</button><div class="sc-in"><small class="sc-sub">Vùng đất mới</small><b class="sc-name">? ? ?</b><div class="sc-box"><canvas class="sc-art"></canvas><canvas class="sc-foil"></canvas></div><div class="sc-from">${esc(`${pr.emoji || '📁'} ${pr.name}`)}</div><button class="btn block">Mở luôn</button></div></div>`;
  const box = $('.sc', ov), btn = $('.btn', box);
  let open = false, last = 0;
  shapeArt($('.sc-art', box), id, null);
  if (pic) (pic.local ? Promise.resolve(pic.localUrl) : getImageUrl(pic.thumb || pic.path)).then((u) => { if (box.isConnected) shapeArt($('.sc-art', box), id, u); }).catch(() => {});
  const leave = () => { closeOverlay(); if (S.tab === 'map') renderMap(); };
  const clear = foil($('.sc-foil', box), {
    rub: () => { const t = performance.now(); if (t - last > 75) { last = t; noise(0.09, { vol: 0.05, freq: 2600 + Math.random() * 1600, q: 0.9, attack: 0.01 }); } },
    done: () => {
      open = true;
      LS.set(mapKey(), { ...(LS.get(mapKey()) || {}), [id]: 2 });
      S.mapNew = id;
      box.classList.add('open');
      $('.sc-sub', box).textContent = `Vùng đất thứ ${n}`;
      $('.sc-name', box).textContent = p.n;
      btn.textContent = 'Xem trên bản đồ';
      SFX.sparkle();
      SFX.coin(0.3);
      if (navigator.vibrate) navigator.vibrate([20, 40, 30]);
    },
  });
  btn.onclick = () => (open ? leave() : clear());
  $('.sclose', box).onclick = leave;
}

const EMOJI_PROJ = ['📁', '🏠', '🏪', '✈️', '🏕️', '💼', '📈', '🛒', '🚗', '📚', '🎯', '🎂', '🎁', '🛠️', '💰', '🌱'];

function provField(sheet, p) {
  const box = $('#pv-in', sheet);
  let own = Array.isArray(p.prov) ? [...p.prov] : null;
  const list = () => (own || provsOf({ name: $('#pn', sheet).value, desc: $('#pd', sheet).value })).filter(provOf);
  const paint = () => {
    const on = list();
    box.innerHTML = `${on.map((id) => `<button type="button" class="prov-on" data-off="${id}">📍 ${esc(provOf(id).n)}${I.x}</button>`).join('')}<label class="prov-add">${I.plus}<span>Thêm</span><select aria-label="Thêm tỉnh thành"><option value=""></option>${Object.entries(REGIONS).map(([r, n]) => `<optgroup label="${n}">${PROVINCES.filter((x) => x.r === r && !on.includes(x.id)).sort((a, b) => a.n.localeCompare(b.n, 'vi')).map((x) => `<option value="${x.id}">${x.n}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    box.dataset.on = on.join();
  };
  box.onclick = (e) => { const b = e.target.closest('[data-off]'); if (!b) return; own = list().filter((x) => x !== b.dataset.off); paint(); };
  box.onchange = (e) => { if (!e.target.value) return; own = [...list(), e.target.value]; paint(); };
  const auto = () => { if (!own && list().join() !== box.dataset.on) paint(); };
  $('#pn', sheet).addEventListener('input', auto);
  $('#pd', sheet).addEventListener('input', auto);
  paint();
  return () => own;
}

function projectForm(p, pre) {
  const isNew = !p;
  p = p || { emoji: '📁', name: '', desc: '', budget: 0, days: 0, start: '', ...pre };
  openSheet(`
    <h3>${isNew ? 'Dự án mới' : 'Sửa dự án'}</h3>
    <div class="field"><span>Biểu tượng</span><div class="color-pick" id="emo">${EMOJI_PROJ.map((e) => `<button data-e="${e}" class="${e === p.emoji ? 'on' : ''}">${e}</button>`).join('')}</div></div>
    <label class="field"><span>Tên dự án</span><input class="input" id="pn" value="${esc(p.name)}" placeholder="Sửa văn phòng"></label>
    <div class="field"><span>Tỉnh thành</span><div class="prov-in" id="pv-in"></div></div>
    <label class="field"><span>Mô tả</span><textarea class="input" id="pd" rows="3">${esc(p.desc || '')}</textarea></label>
    <label class="field"><span>Ngân sách</span><input class="input" id="pb" inputmode="decimal" value="${moneyInput(p.budget)}" placeholder="5tr"></label>
    <div class="row">
      <label class="field"><span>Số ngày dự kiến</span><input class="input" id="pdays" type="number" min="0" max="60" inputmode="numeric" value="${projDays(p) || ''}" placeholder="3"></label>
      <label class="field"><span>Ngày bắt đầu</span><input class="input" id="pstart" type="date" value="${esc(p.start || '')}"></label>
    </div>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">${isNew ? 'Tạo dự án' : 'Lưu'}</button></div>
  `, (sheet, close) => {
    let emoji = p.emoji || '📁';
    const ownProv = provField(sheet, p);
    $('#emo', sheet).onclick = (e) => { const b = e.target.closest('[data-e]'); if (!b) return; emoji = b.dataset.e; $$('#emo button', sheet).forEach((x) => x.classList.toggle('on', x === b)); };
    $('#cancel', sheet).onclick = close;
    if (isNew) setTimeout(() => $('#pn', sheet).focus(), 250);
    $('#save', sheet).onclick = () => {
      const name = $('#pn', sheet).value.trim();
      if (!name) return toast('Nhập tên dự án');
      const vals = { name, emoji, desc: $('#pd', sheet).value.trim(), budget: parseMoney($('#pb', sheet).value), days: Math.max(0, Math.min(60, parseInt($('#pdays', sheet).value, 10) || 0)), start: $('#pstart', sheet).value || '' };
      if (ownProv()) vals.prov = ownProv();
      close();
      if (isNew) {
        if (S.tab === 'map') { S.tab = 'projects'; S.projView = 'tasks'; S.filter = 'all'; S.fromMap = true; }
        const np = { id: uid(), ...vals, tasks: [], createdBy: S.me, createdAt: Date.now() };
        S.openProject = np.id;
        mutateProjects((d) => { if (!d.projects.some((x) => x.id === np.id)) d.projects.unshift(np); }, `${nameOf(S.me)} tạo dự án ${name}`);
      } else {
        mutateProjects((d) => { const t = d.projects.find((x) => x.id === p.id); if (t) Object.assign(t, vals); }, `${nameOf(S.me)} sửa dự án ${name}`);
      }
    };
  });
}

function planProject(pid) {
  const p = findProject(pid);
  if (!p) return;
  const st = { turn: 0, place: '', days: Math.max(projDays(p), ...outline(p.desc).map((x) => x.day)) || daysFrom(`${p.name} ${p.desc || ''}`), res: null, off: new Set(), err: '', msg: '' };
  let ctl = null;
  openSheet(`<h3>Đề xuất cho ${esc(p.name)}</h3><div id="plan"></div>`, (sh, close) => {
    const box = $('#plan', sh), alive = () => box.isConnected;
    const left = () => { const q = findProject(pid) || p; return q.budget ? Math.max(0, q.budget - projStats(q).est) : 0; };
    const keep = () => { const a = $('#pl-at', box), b = $('#pl-n', box); if (a) st.place = a.value.trim(); if (b) st.days = Math.max(0, Math.min(60, parseInt(b.value, 10) || 0)); };
    const count = () => {
      const on = st.res.items.filter((_, i) => !st.off.has(i)), sum = on.reduce((s, x) => s + (x.est || 0), 0), b = $('#pl-ok', box);
      b.textContent = on.length ? `Thêm ${on.length} việc` : 'Chọn việc để thêm';
      b.disabled = !on.length;
      $('#pl-sum', box).textContent = sum ? `Dự kiến ${money(sum)}${left() ? ` · Ngân sách còn ${money(left())}` : ''}` : '';
      $('#pl-sum', box).classList.toggle('over', !!left() && sum > left());
    };
    const paint = () => {
      if (!alive()) return;
      if (ctl) { box.innerHTML = `<div class="plan-wait"><i></i><b>${esc(st.msg || 'Đang chuẩn bị')}</b></div><div class="actions"><button class="btn ghost" data-x="stop">Huỷ</button></div>`; return; }
      const r = st.res, trip = !r || r.trip || st.place;
      const form = `<div class="row">${trip ? `<label class="field" style="flex:2"><span>Địa điểm</span><input class="input" id="pl-at" value="${esc(st.place || (r ? r.places.join(', ') : ''))}" placeholder="Đà Lạt" autocomplete="off"></label>` : ''}<label class="field" style="flex:1"><span>Số ngày</span><input class="input" id="pl-n" type="number" min="1" max="60" inputmode="numeric" value="${st.days || ''}"></label></div>`;
      if (!r || !r.items.length) {
        box.innerHTML = `${form}<div class="plan-err">${esc(st.err || (r && r.ask ? 'Bạn muốn đi đâu?' : 'Chưa có đề xuất mới'))}</div><div class="actions"><button class="btn ghost" data-x="close">Đóng</button><button class="btn" data-x="again">Đề xuất</button></div>`;
        return;
      }
      const days = [...new Set(r.items.map((x) => x.day))], q = { ...p, days: st.days };
      box.innerHTML = `${form}${r.warn ? `<div class="plan-warn">${esc(r.warn)}</div>` : ''}${days.map((d) => `<div class="day-head"><b>${st.days ? dayName(q, d) : 'Việc cần làm'}</b>${dayDate(q, d) ? `<span>${fmtDate(dayDate(q, d))}</span>` : ''}</div><div class="plan-day">${r.items.map((x, i) => (x.day !== d ? '' : `<label class="plan-it"><input type="checkbox" data-i="${i}" ${st.off.has(i) ? '' : 'checked'}><span><b>${esc(x.title)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ''}</span>${x.est ? `<em>${money(x.est)}</em>` : ''}</label>`)).join('')}</div>`).join('')}
        ${r.src.length || r.by === 'gemini' ? `<div class="plan-src">${r.by === 'gemini' ? '<span>Gemini</span>' : ''}${r.src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>` : ''}
        <div class="plan-foot"><div id="pl-sum"></div><div class="actions"><button class="btn ghost" data-x="again">Đề xuất khác</button><button class="btn" id="pl-ok" data-x="add"></button></div></div>`;
      count();
    };
    const go = async () => {
      const c = ctl = new AbortController(), timer = setTimeout(() => { c.late = true; c.abort(); }, 170000);
      st.err = ''; st.msg = '';
      paint();
      try {
        const q = findProject(pid) || p;
        const r = await suggest({ project: q, days: st.days, money: left(), place: st.place, key: S.prefs.geminiKey, have: (q.tasks || []).map((t) => t.title), turn: st.turn, signal: c.signal, step: (m) => { st.msg = m; const b = $('.plan-wait b', box); if (b) b.textContent = m; } });
        if (ctl !== c) return;
        st.res = r; st.off = new Set(); st.days = r.days;
        
      } catch (e) {
        if (ctl !== c) return;
        st.res = null; st.err = c.late ? 'Mạng chậm quá, thử lại nhé' : e.message;
      } finally { clearTimeout(timer); }
      ctl = null;
      if (alive()) { paint(); $('#overlay .sheet').scrollTop = 0; }
    };
    box.onchange = (e) => { const i = e.target.dataset.i; if (i == null) return; if (e.target.checked) st.off.delete(+i); else st.off.add(+i); count(); };
    box.onclick = (e) => {
      const b = e.target.closest('[data-x]');
      if (!b) return;
      const x = b.dataset.x;
      if (x === 'close') return close();
      if (x === 'stop') { const c = ctl; ctl = null; c.abort(); return close(); }
      if (x === 'again') { const a = st.place, n = st.days, had = st.res && st.res.items.length, shown = st.res ? st.res.places.join(', ') : ''; keep(); if (!a && st.place === shown) st.place = ''; if (had && a === st.place && n === st.days) st.turn++; else st.turn = 0; return go(); }
      if (x !== 'add') return;
      keep();
      const now = Date.now(), n = st.res.days, list = st.res.items.filter((_, i) => !st.off.has(i)).map((it, i) => ({ id: uid(), title: it.title, done: false, assignee: '', est: it.est || 0, note: it.note || '', day: it.day, createdBy: S.me, createdAt: now + i }));
      close();
      mutateProjects((d) => {
        const pr = d.projects.find((y) => y.id === pid);
        if (!pr) return;
        pr.days = Math.max(projDays(pr), n);
        pr.tasks = pr.tasks || [];
        list.forEach((t) => { if (!pr.tasks.some((k) => k.id === t.id)) pr.tasks.push({ ...t }); });
      }, `${nameOf(S.me)} thêm ${list.length} việc đề xuất vào ${p.name}`);
      toast(`Đã thêm ${list.length} việc`);
    };
    go();
  });
}

function passGate(next) {
  openSheet(`<h3>Cài đặt Matcha</h3>
    <form id="gate"><label class="field"><span>Mật khẩu</span><input class="input" id="gp" type="password" autocomplete="off" autocapitalize="off"></label>
    <div class="err" id="err"></div>
    <div class="actions"><button type="button" class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="go">Mở</button></div></form>`, (sh, close) => {
    const inp = $('#gp', sh), b = $('#go', sh);
    setTimeout(() => inp.focus(), 250);
    $('#cancel', sh).onclick = close;
    $('#gate', sh).onsubmit = async (e) => {
      e.preventDefault();
      if (!inp.value || b.disabled) return;
      b.disabled = true; $('#err', sh).textContent = '';
      const ok = await unlock(inp.value).catch(() => false);
      b.disabled = false;
      if (!sh.isConnected) return;
      if (ok) return next();
      $('#err', sh).textContent = 'Sai mật khẩu';
      inp.select();
    };
  });
}

const moodPill = (m) => (m ? `<button class="mood-pill" id="tb-mood" style="background:${m.bg};color:${ink(m.bg)}">${esc(`${m.icon || ''} ${m.text}`.trim())}</button>` : '');
const moodTime = (at) => (!at ? '' : new Date(at).toDateString() === new Date().toDateString() ? hhmm(at) : `${pad(new Date(at).getDate())}/${pad(new Date(at).getMonth() + 1)}`);
const moodCard = (m, name, at) => `<div class="mw${[...m.text].length > 11 ? ' xs' : [...m.text].length > 8 ? ' sm' : ''}" style="background:${m.bg};color:${ink(m.bg)}">${m.icon ? `<span class="mw-i">${esc(m.icon)}</span>` : ''}<div><b>${esc(m.text)}</b><small>${esc(name)}${at ? ` · ${moodTime(at)}` : ''}</small></div></div>`;

function pushMood() {
  if (!BG || S.demo || !S.other) return;
  BG.setMood({ json: JSON.stringify(S.mood || {}), other: S.other, otherName: nameOf(S.other) }).catch(() => {});
}

function moodNews(m) {
  const body = `${m.icon || ''} ${m.text}`.trim();
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(nameOf(S.other), { body, icon: 'icons/icon-192.png', tag: 'duanma-mood' }); } catch {}
  } else if (!document.hidden) toast(`${nameOf(S.other)}: ${body}`);
}

async function mutateMood(fn, label) {
  S.mood = fn(JSON.parse(JSON.stringify(S.mood || {})));
  renderTopbar();
  try {
    S.mood = await S.store.update('mood.json', (d) => fn(d || {}), {}, label);
    S.moodSha = S.store.files.get('mood.json');
    saveCache();
    return true;
  } catch (e) { toast('Chưa gửi được: ' + e.message); S.moodSha = null; S.store.dirty = true; scheduleSync(1500); return false; }
}

function botMenu() {
  const my = moodOf(S.mood, S.me);
  openSheet(`<div class="bot-head"><span class="bot-face">${I.matcha}</span><div><b>Matcha</b><small>${my ? `Bạn đang để ${esc(`${my.icon || ''} ${my.text}`.trim())}` : 'Trợ lý của hai bạn'}</small></div></div>
    <button class="choice" data-b="mood"><span class="em">${I.smile}</span><div><b>Gửi widget</b></div></button>
    <button class="choice" data-b="widget"><span class="em">${I.plus}</span><div><b>Thêm widget</b></div></button>
    <button class="choice" data-b="ask"><span class="em">${I.chat}</span><div><b>Hỏi Matcha</b></div></button>
    <button class="choice" data-b="proj"><span class="em">${I.list}</span><div><b>Thêm dự án</b></div></button>
    <button class="choice" data-b="set"><span class="em">${I.gear}</span><div><b>Cài đặt Matcha</b></div></button>`, (sh, close) => {
    sh.onclick = (e) => {
      const b = e.target.closest('[data-b]');
      if (!b) return;
      const x = b.dataset.b;
      if (x === 'mood') return moodForm();
      if (x === 'widget') return widgetGuide();
      if (x === 'set') return passGate(matchaForm);
      close();
      const t = $('#txt');
      if (!t) return;
      if (x === 'proj') t.value = `@matcha thêm dự án ${t.value.replace(/@matcha\s*/gi, '')}`;
      else if (!/@matcha/i.test(t.value)) t.value = `@matcha ${t.value}`;
      t.focus(); t.setSelectionRange(t.value.length, t.value.length);
      t.dispatchEvent(new Event('input'));
    };
  });
}

function moodForm() {
  const my = moodOf(S.mood, S.me), cur = { ...(my || MOODS[0]) };
  openSheet(`<h3>Gửi trạng thái cho ${esc(nameOf(S.other))}</h3>
    <div class="mw-wrap" id="mw"></div>
    <div class="mood-grid" id="mg"></div>
    <div class="mood-edit"><button class="input mood-ic" id="mi" aria-label="Chọn icon"></button><input class="input" id="mx" maxlength="24" placeholder="Đang nghĩ gì" autocomplete="off"></div>
    <div class="mood-icons hidden" id="ml">${ICONS.map((e) => `<button data-e="${e}">${e}</button>`).join('')}<button data-e="" aria-label="Không có icon">${I.x}</button><input class="input" id="me" maxlength="12" placeholder="Khác" autocomplete="off"></div>
    <div class="mood-colors" id="mc">${COLORS.map((c) => `<button data-c="${c}" style="background:${c}" aria-label="Màu nền"></button>`).join('')}<label class="mood-any" aria-label="Màu khác"><input type="color" id="mk"></label></div>
    <div class="actions"><button class="btn ghost" id="keep">Lưu mẫu</button><button class="btn" id="send">Gửi</button></div>
    ${my ? '<button class="btn ghost block mood-off" id="off">Gỡ trạng thái của bạn</button>' : ''}`, (sh, close) => {
    const txt = $('#mx', sh), own = () => (S.mood && S.mood.own) || [];
    const val = () => ({ icon: cur.icon || '', text: txt.value.trim(), bg: okColor(cur.bg) });
    const paint = () => {
      const v = val();
      $('#mw', sh).innerHTML = moodCard({ ...v, text: v.text || 'Đang nghĩ gì' }, nameOf(S.me), Date.now());
      $('#mi', sh).textContent = v.icon || '＋';
      $$('[data-c]', sh).forEach((b) => b.classList.toggle('on', b.dataset.c.toLowerCase() === v.bg.toLowerCase()));
      $$('[data-m]', sh).forEach((b) => b.classList.toggle('on', sameMood(all()[+b.dataset.m], v)));
      $('#mk', sh).value = v.bg;
      $('#send', sh).disabled = !v.text;
      $('#keep', sh).disabled = !v.text || all().some((x) => sameMood(x, v));
    };
    const all = () => [...own().map((x) => ({ ...x, bg: okColor(x.bg) })), ...MOODS];
    const grid = () => { const n = own().length; $('#mg', sh).innerHTML = all().map((x, i) => `<div class="mood-t"><button data-m="${i}" style="background:${x.bg};color:${ink(x.bg)}"><span>${esc(x.icon || '')}</span><b>${esc(x.text)}</b></button>${i < n ? `<button class="mood-x" data-del="${esc(x.id)}" aria-label="Xoá mẫu">${I.x}</button>` : ''}</div>`).join(''); };
    txt.value = cur.text;
    grid(); paint();
    txt.oninput = paint;
    $('#mg', sh).onclick = (e) => {
      const d = e.target.closest('[data-del]');
      if (d) { const id = d.dataset.del; if (!confirm('Xoá mẫu này?')) return; mutateMood((x) => { x.own = (x.own || []).filter((y) => y.id !== id); return x; }, 'Trạng thái: xoá mẫu'); grid(); return paint(); }
      const b = e.target.closest('[data-m]');
      if (!b) return;
      const x = all()[+b.dataset.m];
      cur.icon = x.icon; cur.bg = x.bg; txt.value = x.text;
      paint();
    };
    $('#mi', sh).onclick = () => $('#ml', sh).classList.toggle('hidden');
    $('#ml', sh).onclick = (e) => { const b = e.target.closest('[data-e]'); if (!b) return; cur.icon = b.dataset.e; $('#ml', sh).classList.add('hidden'); paint(); };
    $('#me', sh).oninput = (e) => { const g = [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(e.target.value.trim())].pop(); if (g) { cur.icon = g.segment; paint(); } };
    $('#mc', sh).onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { cur.bg = b.dataset.c; paint(); } };
    $('#mk', sh).oninput = (e) => { cur.bg = e.target.value; paint(); };
    $('#keep', sh).onclick = () => { const v = { id: uid(), ...val() }; mutateMood((x) => { x.own = [v, ...(x.own || []).filter((y) => y.id !== v.id)].slice(0, 30); return x; }, 'Trạng thái: thêm mẫu'); grid(); paint(); toast('Đã lưu mẫu'); };
    const set = (v, label, done) => { close(); mutateMood((x) => { if (v) x[S.me] = v; else delete x[S.me]; return x; }, label).then((ok) => { if (ok) toast(done); }); };
    $('#send', sh).onclick = () => { const v = val(); if (v.text) set({ ...v, at: Date.now() }, `${nameOf(S.me)} gửi trạng thái: ${`${v.icon} ${v.text}`.trim()}`, `Đã gửi cho ${nameOf(S.other)}`); };
    if (my) $('#off', sh).onclick = () => set(null, 'Trạng thái: gỡ', 'Đã gỡ trạng thái');
  });
}

function widgetGuide(os) {
  const ios = IOS;
  const kind = os || (BG ? 'app' : ios ? 'ios' : 'android'), on = nameOf(S.other);
  const demo = moodOf(S.mood, S.other) || { ...MOODS[1], at: Date.now() };
  const tabs = BG ? '' : `<div class="seg" id="wos">${[['android', 'Android'], ['ios', 'iPhone']].map(([k, n]) => `<button data-os="${k}" class="${kind === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const step = (n, t, b = '') => `<div class="wstep"><i>${n}</i><div><p>${t}</p>${b}</div></div>`;
  const body = kind === 'ios' ? `${step(1, 'Cài ứng dụng Scriptable từ App Store', '<a class="btn ghost small" href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">Mở App Store</a>')}
    ${step(2, 'Chép mã widget. Trong Scriptable bấm dấu cộng, dán mã vào, đổi tên thành Duanma rồi bấm Done', '<button class="btn ghost small" id="wcopy">Chép mã widget</button>')}
    ${step(3, 'Bấm Kết nối, chọn cho phép dán khi được hỏi. Nếu Scriptable không tự chạy, mở Duanma trong Scriptable và bấm nút chạy', '<button class="btn small" id="wlink">Kết nối</button>')}
    ${step(4, 'Nhấn giữ màn hình chính, bấm Sửa, Thêm tiện ích, chọn Scriptable cỡ nhỏ nhất. Nhấn giữ widget, chọn Sửa tiện ích, mục Script chọn Duanma')}
    ${step(5, 'Muốn cỡ 2 ô ngang 1 ô dọc, thêm widget Scriptable chữ nhật vào màn hình khoá')}`
    : kind === 'app' ? `<button class="btn block" id="wpin">Thêm vào màn hình chính</button>
    <div class="wstep"><div><p>Hoặc nhấn giữ màn hình chính, chọn Tiện ích, tìm Dự án ma rồi kéo widget Trạng thái ra ngoài</p></div></div>`
    : `${step(1, 'Cài ứng dụng Android', '<a class="btn ghost small" href="https://github.com/VietanH1518/Duanma/releases/latest" target="_blank" rel="noopener">Tải Duanma.apk</a>')}
    ${step(2, 'Mở ứng dụng, vào Tin nhắn, bấm biểu tượng Matcha rồi chọn Thêm widget')}`;
  openSheet(`<h3>Thêm widget</h3>${tabs}<div class="mw-wrap">${moodCard(demo, on, demo.at)}</div>${body}<div class="actions"><button class="btn ghost" id="cancel">Đóng</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    const sg = $('#wos', sh);
    if (sg) sg.onclick = (e) => { const b = e.target.closest('[data-os]'); if (b && b.dataset.os !== kind) widgetGuide(b.dataset.os); };
    const pin = $('#wpin', sh);
    if (pin) pin.onclick = async () => { S._pin = 1; const r = await BG.pinWidget().catch(() => ({})); if (!r.ok) toast('Máy này cần thêm bằng cách nhấn giữ màn hình chính', 4000); };
    const cp = $('#wcopy', sh);
    if (cp) {
      let code = '';
      fetch('widget/duanma.js').then((r) => (r.ok ? r.text() : '')).then((t) => { code = t; }).catch(() => {});
      cp.onclick = () => (code ? copyText(code) : toast('Chưa tải được mã, thử lại nhé'));
      $('#wlink', sh).onclick = async () => {
        if (S.demo) return toast('Bản dùng thử không kết nối được widget');
        await copyText(linkCode({ owner: S.cfg.owner, repo: S.cfg.repo, branch: S.store.branch || 'main', token: S.cfg.token, other: S.other, name: on }));
        if (ios) location.href = 'scriptable:///run/Duanma';
      };
    }
  });
}

function matchaForm() {
  const v = { ...DEF, ...(S.prefs.matcha || {}) };
  const seg = (k, l) => `<div class="seg" data-seg="${k}">${l.map(([x, n]) => `<button data-v="${x}" class="${String(v[k]) === String(x) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  openSheet(`<h3>Trợ lý Matcha</h3>
    <label class="field"><span>Ngữ cảnh và kiến thức</span><textarea class="input" id="ma" rows="6" maxlength="8000" placeholder="Hai người làm chung văn phòng ở Hà Nội, một người không ăn được hải sản">${esc(v.about)}</textarea></label>
    <div class="field"><span>Giọng nói</span>${seg('tone', Object.entries(TONE).map(([k, x]) => [k, x[0]]))}</div>
    <div class="field"><span>Độ dài câu trả lời</span>${seg('size', Object.entries(SIZE).map(([k, x]) => [k, x[0]]))}</div>
    <div class="row"><label class="field"><span>Matcha xưng</span><input class="input" id="ms" maxlength="20" placeholder="${DEF.self}" value="${esc(v.self)}" autocapitalize="off" autocomplete="off"></label><label class="field"><span>Gọi hai bạn là</span><input class="input" id="my" maxlength="20" placeholder="${DEF.you}" value="${esc(v.you)}" autocapitalize="off" autocomplete="off"></label></div>
    <label class="field"><span>Yêu cầu khi trả lời</span><textarea class="input" id="mr" rows="3" maxlength="1000" placeholder="Luôn đưa ra ba lựa chọn kèm giá tiền">${esc(v.rule)}</textarea></label>
    <div class="field"><span>Đọc tin nhắn gần đây để hiểu chuyện</span>${seg('read', [[0, 'Không'], [10, '10 tin'], [30, '30 tin']])}</div>
    <div class="field"><span>Hỏi thử</span><div class="bot-try"><input class="input" id="mq" maxlength="300" value="Hôm nay ăn gì?" autocomplete="off"><button class="btn ghost" id="mt">Hỏi</button></div><div class="bot-out hidden" id="mo"></div></div>
    <div class="err" id="err"></div>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    const val = () => pack({ ...v, about: $('#ma', sh).value.trim(), rule: $('#mr', sh).value.trim(), self: $('#ms', sh).value.trim(), you: $('#my', sh).value.trim() });
    $$('[data-seg]', sh).forEach((g) => { g.onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; v[g.dataset.seg] = g.dataset.seg === 'read' ? +b.dataset.v : b.dataset.v; $$('button', g).forEach((x) => x.classList.toggle('on', x === b)); }; });
    $('#cancel', sh).onclick = close;
    $('#mt', sh).onclick = async () => {
      const q = $('#mq', sh).value.trim(), out = $('#mo', sh), b = $('#mt', sh);
      if (!q) return;
      out.classList.remove('hidden');
      if (!S.prefs.geminiKey) { out.textContent = 'Matcha cần khoá Gemini'; return; }
      b.disabled = true; out.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
      const c = new AbortController(), timer = setTimeout(() => c.abort(), 75000), m = { id: 'try', from: S.me, type: 'text', text: q, ts: Date.now() }, cfg = val();
      try { const r = await answer({ key: S.prefs.geminiKey, line: [m], signal: c.signal, cfg, recent: nearby(m, [m], allMessages(), cfg.read), nameOf }); out.textContent = r.text; } catch (e) { out.textContent = c.signal.aborted ? 'Gemini trả lời quá lâu, thử lại nhé' : e.message; }
      clearTimeout(timer); b.disabled = false;
      if (out.isConnected) out.scrollIntoView({ block: 'nearest' });
    };
    $('#save', sh).onclick = async () => {
      const x = val(), b = $('#save', sh);
      b.disabled = true;
      try {
        S.prefs = await S.store.update('prefs.json', (p) => { if (Object.keys(x).length) p.matcha = x; else delete p.matcha; return p; }, {}, `${nameOf(S.me)} cập nhật cài đặt`);
        S.prefsSha = S.store.files.get('prefs.json');
        close();
        toast('Đã lưu cài đặt Matcha');
        renderAll();
      } catch (e) { b.disabled = false; $('#err', sh).textContent = e.message; }
    };
  });
}

function wireForm() {
  const had = S.wire.url;
  openSheet(`<h3>Nhắn tin tức thì</h3>
    <label class="field"><span>Địa chỉ Realtime Database</span><input class="input" id="wu" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://ten-du-an.firebasedatabase.app" value="${esc(had || '')}"></label>
    <div class="field"><span>Quy tắc bảo mật, dán vào mục Rules</span><pre class="code-box rules">${esc(RULES)}</pre><button class="btn ghost small" id="wc">Chép quy tắc</button></div>
    <div class="note-ok hidden" id="fine"></div><div class="err" id="err"></div>
    <div class="actions">${had ? '<button class="btn ghost" id="woff">Tắt</button>' : '<button class="btn ghost" id="cancel">Huỷ</button>'}<button class="btn" id="save">${had ? 'Kiểm tra' : 'Kết nối'}</button></div>`, (sh, close) => {
    const err = $('#err', sh), fine = $('#fine', sh), go = $('#save', sh);
    const put = async (fn) => { S.wire = await S.store.update('live.json', fn, {}, 'Kết nối: cập nhật'); S.wireSha = S.store.files.get('live.json'); liveSync(); saveCache(); if (S.tab === 'settings') renderSettings(); };
    $('#wc', sh).onclick = () => copyText(RULES);
    const no = $('#cancel', sh), off = $('#woff', sh);
    if (no) no.onclick = close;
    if (off) off.onclick = async () => { if (!confirm('Tắt nhắn tin tức thì?')) return; try { await put(() => ({})); close(); toast('Đã tắt'); } catch (e) { err.textContent = e.message; } };
    go.onclick = async () => {
      const url = cleanUrl($('#wu', sh).value);
      err.textContent = '';
      fine.classList.add('hidden');
      if (!url) return (err.textContent = 'Địa chỉ cần có dạng https://ten-du-an.firebasedatabase.app');
      go.disabled = true;
      const c = { url, ...(S.wire.room ? { room: S.wire.room, key: S.wire.key } : newRoom()) };
      try {
        const r = await probe(c);
        if (!r.ok) return (err.textContent = r.why);
        if (S.wire.url !== url) await put((d) => (d.url === url ? d : { ...c, at: Date.now() }));
        fine.textContent = `Đã kết nối, ${r.ms} ms`;
        fine.classList.remove('hidden');
        if (no) { no.textContent = 'Xong'; go.textContent = 'Kiểm tra'; }
        if (r.open) err.textContent = 'Cơ sở dữ liệu đang mở cho mọi người, hãy dán quy tắc ở trên vào mục Rules rồi bấm Publish';
      } catch (e) { err.textContent = e.message; } finally { go.disabled = false; }
    };
  });
}

function geminiForm() {
  openSheet(`<h3>Khoá Gemini</h3>
    <label class="field"><span>Khoá Gemini</span><input class="input" id="gk" autocapitalize="off" autocomplete="off" value="${esc(S.prefs.geminiKey || '')}"></label>
    <div class="err" id="err"></div>
    <a class="plan-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Lấy khoá tại Google AI Studio</a>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = async () => {
      const k = $('#gk', sh).value.trim(), err = $('#err', sh);
      if (k) { try { if (!await checkKey(k)) return (err.textContent = 'Khoá không dùng được'); } catch { return (err.textContent = 'Không kiểm tra được khoá, hãy thử lại khi có mạng'); } }
      try {
        S.prefs = await S.store.update('prefs.json', (x) => { if (k) x.geminiKey = k; else delete x.geminiKey; return x; }, {}, `${nameOf(S.me)} cập nhật cài đặt`);
        S.prefsSha = S.store.files.get('prefs.json');
        close();
        toast(k ? 'Đã lưu khoá Gemini' : 'Đã xoá khoá Gemini');
        renderAll();
        if (k) for (const [id, a] of S.asks) if (a.nokey) { S.asks.delete(id); askMatcha(id); }
      } catch (e) { err.textContent = e.message; }
    };
  });
}

function projectMenu(id) {
  const p = findProject(id);
  if (!p) return;
  openSheet(`<h3>${esc(p.emoji || '📁')} ${esc(p.name)}</h3>
    <div class="menu-list card" style="padding:0 12px">
      <button data-a="edit">Sửa thông tin và ngân sách</button>
      <button data-a="share">Gửi tóm tắt vào tin nhắn</button>
      <button data-a="cleardone">Xoá các nhiệm vụ đã xong</button>
      <button data-a="archive">${p.archived ? 'Bỏ lưu trữ' : 'Lưu trữ dự án'}</button>
      <button data-a="del" class="danger">Xoá dự án</button>
    </div>`, (sheet, close) => {
    sheet.onclick = (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      close();
      const act = a.dataset.a;
      if (act === 'edit') projectForm(p);
      if (act === 'share') {
        const s = projStats(p);
        const left = (p.tasks || []).filter((t) => !t.done).slice(0, 8).map((t) => `☐ ${t.title}${t.est ? ` · ${money(t.est)}` : ''}`).join('\n');
        sendMessage({ type: 'text', text: `📋 ${p.name}: ${s.done}/${s.total} việc xong, ${s.pct}%\nDự kiến ${money(s.est)} · Đã chi ${money(s.actual)}${p.budget ? ` · Ngân sách ${money(p.budget)}` : ''}${left ? '\nCòn lại:\n' + left : ''}` });
        switchTab('chat');
      }
      if (act === 'cleardone' && confirm('Xoá tất cả nhiệm vụ đã hoàn thành?')) mutateProjects((d) => { const t = d.projects.find((x) => x.id === id); if (t) t.tasks = t.tasks.filter((k) => !k.done); }, `${nameOf(S.me)} dọn nhiệm vụ đã xong`);
      if (act === 'archive') mutateProjects((d) => { const t = d.projects.find((x) => x.id === id); if (t) t.archived = !t.archived; }, `${nameOf(S.me)} lưu trữ dự án`);
      if (act === 'del' && confirm(`Xoá dự án "${p.name}" và toàn bộ nhiệm vụ?`)) {
        S.openProject = null;
        mutateProjects((d) => { d.projects = d.projects.filter((x) => x.id !== id); }, `${nameOf(S.me)} xoá dự án ${p.name}`);
      }
    };
  });
}

function assigneeChip(a) {
  if (!a) return '';
  if (a === 'both') return '<span class="chip accent">Cả hai</span>';
  return `<span class="chip accent">${esc(nameOf(a))}</span>`;
}

const starRow = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
function projRating(p) {
  const v = Object.values(p.ratings || {}).filter((x) => x > 0);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0;
}
function rateCardHtml(p) {
  const r = p.ratings || {};
  const rv = p.reviews || {};
  const mine = r[S.me] || 0;
  const row = (u) => {
    const n = r[u] || 0;
    const t = rv[u] && rv[u].text;
    return `<div class="rv-row"><div class="rate-name"><b>${esc(nameOf(u))}</b>${n ? `<span class="rs">${starRow(n)}</span>` : '<span class="muted">chưa chấm</span>'}${n && rv[u] && rv[u].ts ? `<span class="muted rate-ts">${new Date(rv[u].ts).toLocaleDateString('vi-VN')}</span>` : ''}</div>${t ? `<div class="rate-text">${esc(t)}</div>` : ''}</div>`;
  };
  return `<div class="card rate-card">
    <div class="rate-top"><b>Đánh giá</b>${projRating(p) ? `<span class="muted">Trung bình ${String(projRating(p)).replace('.', ',')} ★</span>` : ''}</div>
    <div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button data-rate="${n}" class="${n <= mine ? 'on' : ''}" aria-label="${n} sao">★</button>`).join('')}</div>
    ${row(S.me)}${row(S.other)}
  </div>`;
}
const RATE_WORDS = ['', 'Chưa ổn', 'Tạm được', 'Khá ổn', 'Rất tốt', 'Tuyệt vời'];
function rateProject(p, n) {
  if (!(n >= 1 && n <= 5)) return;
  const had = (p.ratings || {})[S.me] || 0;
  const oldText = ((p.reviews || {})[S.me] || {}).text || '';
  let v = n;
  openSheet(`<h3>Đánh giá ${esc(p.name)}</h3>
    <div class="stars big" id="rs">${[1, 2, 3, 4, 5].map((k) => `<button data-k="${k}" aria-label="${k} sao">★</button>`).join('')}</div>
    <div class="rate-word" id="rw"></div>
    <textarea class="input" id="rt" rows="4" maxlength="500" placeholder="Viết vài dòng nhận xét">${esc(oldText)}</textarea>
    <div class="actions">${had ? '<button class="btn ghost" id="rdel">Bỏ đánh giá</button>' : '<button class="btn ghost" id="cancel">Huỷ</button>'}<button class="btn" id="rok">Xác nhận</button></div>`, (sh, close) => {
    const paint = () => {
      sh.querySelectorAll('#rs button').forEach((b) => b.classList.toggle('on', +b.dataset.k <= v));
      $('#rw', sh).textContent = RATE_WORDS[v];
    };
    paint();
    $('#rs', sh).onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { v = +b.dataset.k; paint(); } };
    if ($('#cancel', sh)) $('#cancel', sh).onclick = close;
    const save = (val, text) => {
      close();
      mutateProjects((d) => {
        const x = d.projects.find((q) => q.id === p.id);
        if (!x) return;
        x.ratings = x.ratings || {};
        x.reviews = x.reviews || {};
        if (val) { x.ratings[S.me] = val; x.reviews[S.me] = { text, ts: Date.now() }; } else { delete x.ratings[S.me]; delete x.reviews[S.me]; }
      }, val ? `${nameOf(S.me)} chấm ${val} sao cho ${p.name}` : `${nameOf(S.me)} bỏ đánh giá ${p.name}`);
      if (val === 5) heartBurst();
    };
    if ($('#rdel', sh)) $('#rdel', sh).onclick = () => { if (confirm('Bỏ đánh giá dự án này?')) save(0, ''); };
    $('#rok', sh).onclick = () => save(v, $('#rt', sh).value.trim());
  });
}
function heartBurst() {
  const old = document.querySelector('.heart-burst');
  if (old) old.remove();
  const box = document.createElement('div');
  box.className = 'heart-burst';
  const small = Array.from({ length: 14 }, () => {
    const x = 8 + Math.random() * 84, y = 12 + Math.random() * 76, d = Math.random() * 0.9, z = 18 + Math.random() * 26;
    return `<span class="hb-s" style="left:${x}%;top:${y}%;font-size:${z}px;animation-delay:${d.toFixed(2)}s">❤️</span>`;
  }).join('');
  box.innerHTML = `${small}<span class="hb-big">❤️</span>`;
  document.body.appendChild(box);
  box.onclick = () => box.remove();
  setTimeout(() => box.remove(), 2800);
}

function renderProjectDetail(view, p) {
  const s = projStats(p);
  const over = p.budget && s.est > p.budget;
  const today = todayStr();
  let tasks = p.tasks || [];
  const F = { all: 'Tất cả', todo: 'Chưa xong', done: 'Đã xong', me: nameOf(S.me), other: nameOf(S.other) };
  if (S.filter === 'todo') tasks = tasks.filter((t) => !t.done);
  if (S.filter === 'done') tasks = tasks.filter((t) => t.done);
  if (S.filter === 'me') tasks = tasks.filter((t) => t.assignee === S.me || t.assignee === 'both');
  if (S.filter === 'other') tasks = tasks.filter((t) => t.assignee === S.other || t.assignee === 'both');
  tasks = [...tasks].sort((a, b) => (a.done - b.done) || ((a.order ?? 1e6) - (b.order ?? 1e6)) || (a.createdAt - b.createdAt));
  const canDrag = S.filter === 'all';
  const nDays = projDays(p);
  if (S.addDay == null || S.addDayPid !== p.id || S.addDay > nDays) { S.addDay = 0; S.addDayPid = p.id; }
  const taskRow = (t) => {
      const late = !t.done && t.due && t.due < today;
      return `<div class="task ${t.done ? 'done' : ''}" data-tid="${t.id}">
        <button class="tick" data-tick="${t.id}" aria-label="Hoàn thành">${I.check}</button>
        <button class="task-body" data-edit="${t.id}">
          <div class="task-title">${esc(t.title)}</div>
          ${t.note ? `<div class="task-note">${esc(t.note)}</div>` : ''}
          <div class="task-meta">
            ${assigneeChip(t.assignee)}
            ${t.est ? `<span class="chip">Dự kiến ${money(t.est)}</span>` : ''}
            ${t.actual ? `<span class="chip ${t.est && t.actual > t.est ? 'danger' : 'ok'}">Đã chi ${money(t.actual)}</span>` : ''}
            ${t.due ? `<span class="chip ${late ? 'danger' : t.due === today ? 'warn' : ''}">Hạn ${fmtDate(t.due)}</span>` : ''}
            ${t.done && t.doneBy ? `<span class="chip ok">✓ ${esc(nameOf(t.doneBy))}</span>` : ''}
          </div>
        </button>${canDrag ? `<button class="grip" data-drag="${t.id}" aria-label="Kéo để sắp xếp">${I.grip}</button>` : ''}</div>`;
    };
  const groups = Array.from({ length: nDays + 1 }, (_, d) => [d, tasks.filter((t) => taskDay(p, t) === d)]).filter(([d, list]) => list.length || S.filter === 'all');
  const prevScroll = $('#view .scroll') ? $('#view .scroll').scrollTop : 0;
  const seg = `<div class="seg" id="pv"><button data-pv="tasks" class="${S.projView === 'tasks' ? 'on' : ''}">Nhiệm vụ</button><button data-pv="story" class="${S.projView === 'story' ? 'on' : ''}">Story${storyCount(p.id) ? ' · ' + storyCount(p.id) : ''}</button></div>`;
  if (S.projView === 'story') return renderStories(view, p, seg, prevScroll);
  view.innerHTML = `<div class="scroll"><div class="list">
    ${seg}
    <div class="card">
      ${p.desc ? `<div class="muted proj-desc">${esc(p.desc)}</div>` : ''}
      ${provsOf(p).some(provOf) ? `<div class="prov-row">${provsOf(p).filter(provOf).map((id) => `<button class="chip accent" data-prov="${id}">📍 ${esc(provOf(id).n)}</button>`).join('')}</div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:22px">${s.pct}%</b><span class="muted">${s.done}/${s.total} nhiệm vụ${nDays ? ` · ${nDays} ngày${p.start ? ` từ ${fmtDate(p.start)}` : ''}` : ''}</span></div>
      <div class="progress"><div style="width:${s.pct}%"></div></div>
      <div class="summary">
        <div class="stat ${over ? 'over' : ''}"><small>Chi phí dự kiến</small><b>${money(s.est)}</b></div>
        <div class="stat"><small>Đã chi</small><b>${money(s.actual)}</b></div>
        <div class="stat"><small>Ngân sách</small><b>${p.budget ? money(p.budget) : '—'}</b></div>
        <div class="stat ${p.budget && p.budget - s.actual < 0 ? 'over' : ''}"><small>${p.budget ? 'Ngân sách còn lại' : 'Còn phải chi'}</small><b>${p.budget ? money(p.budget - s.actual) : money(Math.max(0, s.est - s.spentEst))}</b></div>
      </div>
      ${over ? `<div class="chip danger" style="margin-top:10px">Dự kiến vượt ngân sách ${money(s.est - p.budget)}</div>` : ''}
    </div>
    ${rateCardHtml(p)}
    <button class="btn ghost block plan-btn" data-plan="1">✨ Tự động đề xuất</button>
    <form class="quick-add" id="qa">${nDays ? daySelect(p, S.addDay, 'qa-d') : ''}<input class="input" id="qa-t" placeholder="Thêm nhiệm vụ" autocomplete="off"><button class="btn" style="width:46px;padding:0">${I.plus}</button></form>
    <div class="filters">${Object.entries(F).map(([k, n]) => `<button data-f="${k}" class="${S.filter === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
    ${nDays ? groups.map(([d, list]) => `<div class="day-head"><b>${dayName(p, d)}</b>${dayDate(p, d) ? `<span>${fmtDate(dayDate(p, d))}</span>` : ''}<span class="day-count">${list.filter((t) => t.done).length}/${list.length}</span><button class="day-add" data-addday="${d}" aria-label="Thêm">${I.plus}</button></div><div class="tasks" data-group="${d}">${list.map(taskRow).join('')}</div>`).join('') : tasks.length ? `<div class="tasks" data-group="0">${tasks.map(taskRow).join('')}</div>` : `<div class="empty"><div class="big">📝</div>${(p.tasks || []).length ? 'Không có nhiệm vụ nào ở mục này' : 'Chưa có nhiệm vụ nào'}</div>`}
  </div></div>`;
  $('#view .scroll').scrollTop = prevScroll;
  view.onpointerdown = (e) => { const g = e.target.closest('[data-drag]'); if (g) { e.preventDefault(); startTaskDrag(e, g, p); } };
  if ($('#qa-d')) $('#qa-d').onchange = (e) => { S.addDay = parseInt(e.target.value, 10) || 0; };
  $('#qa').onsubmit = (e) => {
    e.preventDefault();
    const inp = $('#qa-t');
    let title = inp.value.trim();
    if (!title) return;
    let est = 0;
    const m = title.match(/\s(\d+(?:[.,]\d+)*\s?(?:k|tr|triệu|m|đ|₫|nghìn|ngàn)?)$/i);
    if (m && /[a-zđ₫]/i.test(m[1])) { est = parseMoney(m[1]); title = title.slice(0, m.index).trim(); }
    const t = { id: uid(), title, done: false, assignee: '', est, createdBy: S.me, createdAt: Date.now() };
    if (nDays && S.addDay) t.day = S.addDay;
    inp.value = '';
    mutateProjects((d) => { const pr = d.projects.find((x) => x.id === p.id); if (pr && !pr.tasks.some((k) => k.id === t.id)) pr.tasks.push(t); }, `${nameOf(S.me)} thêm nhiệm vụ: ${title}`);
    setTimeout(() => $('#qa-t') && $('#qa-t').focus(), 50);
  };
  view.onclick = (e) => {
    const pv = e.target.closest('[data-pv]');
    if (pv) { S.projView = pv.dataset.pv; renderAll(); return; }
    const pd = e.target.closest('.proj-desc');
    if (pd) { pd.classList.toggle('open'); return; }
    if (e.target.closest('[data-plan]')) return planProject(p.id);
    const pr0 = e.target.closest('[data-prov]');
    if (pr0) return openMap(pr0.dataset.prov);
    const rt = e.target.closest('[data-rate]');
    if (rt) { rateProject(p, parseInt(rt.dataset.rate, 10)); return; }
    const ad = e.target.closest('[data-addday]');
    if (ad) { S.addDay = parseInt(ad.dataset.addday, 10) || 0; if ($('#qa-d')) $('#qa-d').value = String(S.addDay); $('#view .scroll').scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => $('#qa-t') && $('#qa-t').focus(), 200); return; }
    const f = e.target.closest('[data-f]');
    if (f) { S.filter = f.dataset.f; return renderAll(); }
    const tk = e.target.closest('[data-tick]');
    if (tk) {
      const id = tk.dataset.tick;
      const cur = p.tasks.find((x) => x.id === id);
      const val = !(cur && cur.done);
      if (navigator.vibrate) navigator.vibrate(15);
      const win = doneReward(p, cur, val);
      mutateProjects((d) => {
        const pr = d.projects.find((x) => x.id === p.id);
        const t = pr?.tasks.find((x) => x.id === id);
        if (t) markDone(pr, t, val);
      }, `${nameOf(S.me)} ${val ? 'hoàn thành' : 'mở lại'}: ${cur ? cur.title : ''}`);
      return payReward(win, p.id);
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) taskForm(p.id, ed.dataset.edit);
  };
}

function startTaskDrag(e, grip, p) {
  const row = grip.closest('.task');
  const sc = $('#view .scroll');
  if (!row || !sc) return;
  const snap = () => $$('#view .tasks[data-group]').map((g) => g.dataset.group + ':' + [...g.querySelectorAll('.task[data-tid]')].map((x) => x.dataset.tid).join(',')).join('|');
  const before = snap();
  const r = row.getBoundingClientRect();
  const ghost = row.cloneNode(true);
  ghost.classList.add('drag-ghost');
  ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`;
  document.body.appendChild(ghost);
  row.classList.add('drag-src');
  document.body.classList.add('dragging');
  S.dragging = true;
  if (navigator.vibrate) navigator.vibrate(15);
  const offY = e.clientY - r.top;
  let y = e.clientY, raf = 0;
  const place = () => {
    ghost.style.top = (y - offY) + 'px';
    const el = document.elementFromPoint(r.left + r.width / 2, y);
    if (!el) return;
    const over = el.closest('.task');
    const grp = el.closest('.tasks[data-group]');
    const head = el.closest('.day-head');
    if (over && over !== row && !over.classList.contains('drag-ghost')) {
      const b = over.getBoundingClientRect();
      const ref = y < b.top + b.height / 2 ? over : over.nextSibling;
      if (ref !== row && row.nextSibling !== ref) over.parentNode.insertBefore(row, ref);
    } else if (grp && !over && row.parentNode !== grp) grp.appendChild(row);
    else if (head) {
      const g2 = head.nextElementSibling;
      if (g2 && g2.matches('.tasks[data-group]') && g2.firstChild !== row) g2.insertBefore(row, g2.firstChild);
    }
  };
  const tick = () => {
    const b = sc.getBoundingClientRect();
    if (y < b.top + 70) sc.scrollTop -= 9; else if (y > b.bottom - 70) sc.scrollTop += 9;
    place();
    raf = requestAnimationFrame(tick);
  };
  const move = (ev) => { y = ev.clientY; };
  const up = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    ghost.remove();
    row.classList.remove('drag-src');
    document.body.classList.remove('dragging');
    S.dragging = false;
    if (snap() === before) return renderAll();
    const order = {};
    $$('#view .tasks[data-group]').forEach((g) => {
      const d = parseInt(g.dataset.group, 10) || 0;
      [...g.querySelectorAll('.task[data-tid]')].forEach((x, i) => { order[x.dataset.tid] = { day: d, order: i }; });
    });
    const id = row.dataset.tid;
    const t = p.tasks.find((x) => x.id === id);
    const nd = projDays(p);
    const moved = nd && t && order[id] && taskDay(p, t) !== order[id].day;
    mutateProjects((d) => {
      const pr = d.projects.find((x) => x.id === p.id);
      if (!pr) return;
      pr.tasks.forEach((k) => { const o = order[k.id]; if (!o) return; k.order = o.order; if (nd) k.day = o.day; });
    }, `${nameOf(S.me)} ${moved ? `chuyển ${t.title} sang ${dayName(p, order[id].day)}` : 'sắp xếp nhiệm vụ'}`);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  raf = requestAnimationFrame(tick);
}

const STORY_MAX = 40 * 1024 * 1024;
const storyCount = (pid) => (S.stories[pid] || []).length + [...S.storyQ.values()].filter((q) => q.pid === pid).length;
const blobToB64 = (blob) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(',')[1] || '');
  r.onerror = () => rej(r.error);
  r.readAsDataURL(blob);
});
const fmtDur = (d) => { d = Math.round(d || 0); return `${Math.floor(d / 60)}:${pad(d % 60)}`; };
const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const fullDate = (ts) => { const d = new Date(ts); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${hhmm(ts)}`; };
const storyQKey = () => `stq:${S.cfg.owner}/${S.cfg.repo}`;

async function cacheMedia(path, blob) {
  imgUrlCache.set(path, URL.createObjectURL(blob));
  try { const c = await caches.open('duanma-img'); await c.put(mediaKey(path), new Response(blob)); } catch {}
}

function saveStoryQ() {
  idbSet(storyQKey(), [...S.storyQ.values()].map(({ localUrl, progress, status, err, ...q }) => q));
}
async function loadStoryQ() {
  const arr = (await idbGet(storyQKey())) || [];
  for (const q of arr) S.storyQ.set(q.id, { ...q, status: 'sending', progress: 0 });
}

function videoInfo(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    let done = false;
    const finish = (thumb) => {
      if (done) return;
      done = true;
      resolve({ thumb, w: v.videoWidth || 0, h: v.videoHeight || 0, dur: isFinite(v.duration) ? v.duration : 0 });
      v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url);
    };
    v.onloadedmetadata = () => { v.currentTime = Math.min(0.6, (v.duration || 1) / 3); };
    v.onseeked = async () => {
      try {
        const sc = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(v.videoWidth * sc); c.height = Math.round(v.videoHeight * sc);
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        finish(await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.75)));
      } catch { finish(null); }
    };
    v.onerror = () => finish(null);
    setTimeout(() => finish(null), 10000);
    v.src = url;
  });
}

async function prepareStory(pid, file, caption) {
  const id = uid();
  const base = { id, pid, caption, by: S.me, ts: Date.now() };
  if (file.type.startsWith('video/')) {
    const info = await videoInfo(file);
    const ext = (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
    return { ...base, type: 'video', ext, mime: file.type || 'video/mp4', w: info.w, h: info.h, dur: info.dur, media: file, thumb: info.thumb };
  }
  const big = await compressImage(file, 2048, 0.86);
  const small = await compressImage(file, 480, 0.75);
  const media = await (await fetch(big.url)).blob();
  const thumb = await (await fetch(small.url)).blob();
  return { ...base, type: 'image', ext: big.ext, mime: big.mime, w: big.w, h: big.h, media, thumb };
}

let storyBusy = false;
async function flushStories() {
  if (storyBusy) return;
  storyBusy = true;
  try {
    for (const q of [...S.storyQ.values()]) {
      if (!S.storyQ.has(q.id) || q.status === 'error') continue;
      q.status = 'sending';
      const base = `stories/${q.pid}/${q.id}`;
      const path = `${base}.${q.ext}`;
      const thumb = q.thumb ? `${base}-t.jpg` : null;
      const msg = `${nameOf(q.by)} thêm story`;
      try {
        if (thumb && !q.thumbDone) {
          await S.store.putBinary(thumb, await blobToB64(q.thumb), msg, 'image/jpeg');
          q.thumbDone = true; cacheMedia(thumb, q.thumb); saveStoryQ();
        }
        if (!q.mediaDone) {
          await S.store.putLarge(path, await blobToB64(q.media), msg, (f) => { q.progress = f; storyProgress(q); }, q.mime);
          q.mediaDone = true; cacheMedia(path, q.media); saveStoryQ();
        }
        if (!S.storyQ.has(q.id)) continue;
        const item = { id: q.id, type: q.type, path, thumb, mime: q.mime, w: q.w, h: q.h, caption: q.caption, by: q.by, ts: q.ts };
        if (q.type === 'video') item.dur = Math.round(q.dur || 0);
        const file = `stories/${q.pid}.json`;
        const arr = await S.store.update(file, (a) => (a.some((x) => x.id === q.id) ? undefined : (a.push(item), a)), [], msg);
        if (arr) { S.stories[q.pid] = arr; S.storyShas[q.pid] = S.store.files.get(file); }
        if (q.localUrl) URL.revokeObjectURL(q.localUrl);
        S.storyQ.delete(q.id);
        saveStoryQ();
      } catch (e) {
        q.status = 'error';
        q.err = e.message;
        toast('Chưa tải được story: ' + e.message, 4000);
      }
      renderAll();
    }
  } finally {
    storyBusy = false;
  }
}

function storyProgress(q) {
  const el = document.querySelector(`[data-sq="${q.id}"] .sprog`);
  if (el) el.firstElementChild.style.width = `${Math.round((q.progress || 0) * 100)}%`;
}

function storyList(pid) {
  const local = [...S.storyQ.values()].filter((q) => q.pid === pid).map((q) => {
    if (!q.localUrl) q.localUrl = URL.createObjectURL(q.thumb || q.media);
    return { ...q, local: true };
  });
  return [...(S.stories[pid] || []), ...local.filter((q) => !(S.stories[pid] || []).some((x) => x.id === q.id))].sort((a, b) => b.ts - a.ts);
}

function libraryList() {
  const ids = new Set([...Object.keys(S.stories), ...[...S.storyQ.values()].map((q) => q.pid)]);
  return [...ids].filter(findProject).flatMap((pid) => storyList(pid).map((it) => ({ ...it, pid }))).sort((a, b) => b.ts - a.ts);
}

function storyTile(it, mark = '') {
  const path = it.thumb || it.path, ready = !it.local && imgUrlCache.get(path);
  const img = it.local
    ? `<img src="${it.localUrl}" alt="">`
    : it.thumb || it.type === 'image' ? (typeof ready === 'string' ? `<img src="${ready}" alt="">` : `<img class="loading" data-path="${esc(path)}" alt="">`) : `<div class="snothumb">${I.play}</div>`;
  const state = it.local
    ? it.status === 'error' ? '<span class="sstate err">Lỗi, nhấn để thử lại</span>' : `<span class="sprog"><i style="width:${Math.round((it.progress || 0) * 100)}%"></i></span>`
    : '';
  return `<button class="stile" data-story="${it.id}" ${it.local ? `data-sq="${it.id}"` : ''}>${img}
      ${mark ? `<span class="sproj">${esc(mark)}</span>` : ''}${it.type === 'video' ? `<span class="sdur">${I.play}${it.dur ? fmtDur(it.dur) : ''}</span>` : ''}${state}</button>`;
}

function storyMonths(list, mark = () => '') {
  const groups = [];
  for (const it of list) {
    const d = new Date(it.ts);
    const label = `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
    if (!groups.length || groups[groups.length - 1].label !== label) groups.push({ label, items: [] });
    groups[groups.length - 1].items.push(it);
  }
  return groups.map((g) => `<div class="section-title">${g.label}</div><div class="sgrid">${g.items.map((it) => storyTile(it, mark(it))).join('')}</div>`).join('')
    || '<div class="empty"><div class="big">🎞️</div>Chưa có story nào</div>';
}

function storyTap(e, open) {
  const t = e.target.closest('[data-story]');
  if (!t) return;
  const q = S.storyQ.get(t.dataset.story);
  if (q && q.status === 'error') { q.status = 'sending'; renderAll(); flushStories(); return; }
  open(t.dataset.story);
}

function renderLibrary(view, seg) {
  const list = libraryList(), from = new Set(list.map((it) => it.pid)).size;
  view.innerHTML = `<div class="scroll"><div class="list" id="lib">
    ${seg}
    ${list.length ? `<div class="muted" style="font-size:13px;padding:0 4px">${list.length} story từ ${from} dự án</div>` : ''}
    ${storyMonths(list, (it) => findProject(it.pid).emoji || '📁')}
  </div></div>`;
  const sc = $('.scroll', view);
  sc.scrollTop = S.libTop || 0;
  sc.onscroll = () => { S.libTop = sc.scrollTop; };
  lazyImages(view, sc);
  view.onclick = (e) => {
    const h = e.target.closest('[data-home]');
    if (h) return goHome(h.dataset.home);
    storyTap(e, (id) => openStory(null, id));
  };
}

function goHome(home) {
  S.home = home;
  S.libTop = 0;
  renderAll();
}

function renderStories(view, p, seg, prevScroll) {
  view.innerHTML = `<div class="scroll"><div class="list">
    ${seg}
    <button class="card story-add" id="st-add">${I.plus}<div><b>Thêm ảnh hoặc video</b></div></button>
    ${storyMonths(storyList(p.id))}
  </div></div>`;
  $('#view .scroll').scrollTop = prevScroll;
  hydrateImages(view);
  $('#st-add').onclick = () => pickStory(p.id);
  view.onclick = (e) => {
    const pv = e.target.closest('[data-pv]');
    if (pv) { S.projView = pv.dataset.pv; renderAll(); return; }
    storyTap(e, (id) => openStory(p.id, id));
  };
}

function pickStory(pid) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*,video/*';
  inp.multiple = true;
  inp.onchange = () => { const files = [...inp.files]; if (files.length) composeStory(pid, files); };
  inp.click();
}

const VIDEO_SQUEEZE = 12 * 1024 * 1024;
async function compressVideo(file, onProgress) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
  const mime = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  if (!mime) return null;
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.playsInline = true; v.preload = 'auto'; v.src = url;
  let ac = null, raf = 0;
  try {
    await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = rej; setTimeout(rej, 15000); });
    const dur = v.duration;
    if (!isFinite(dur) || dur <= 0 || dur > 600) return null;
    const sc = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas');
    c.width = Math.round((v.videoWidth * sc) / 2) * 2; c.height = Math.round((v.videoHeight * sc) / 2) * 2;
    const g = c.getContext('2d');
    const stream = c.captureStream(30);
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const dst = ac.createMediaStreamDestination();
      ac.createMediaElementSource(v).connect(dst);
      dst.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch {}
    const rate = Math.min(2500000, Math.max(900000, (file.size * 8) / dur / 2));
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: rate, audioBitsPerSecond: 96000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((res) => { rec.onstop = res; });
    const ended = new Promise((res) => { v.onended = res; });
    g.drawImage(v, 0, 0, c.width, c.height);
    rec.start(1000);
    await v.play();
    const draw = () => { g.drawImage(v, 0, 0, c.width, c.height); if (onProgress) onProgress(Math.min(1, v.currentTime / dur)); raf = requestAnimationFrame(draw); };
    draw();
    await ended;
    cancelAnimationFrame(raf);
    rec.stop();
    await stopped;
    const type = mime.split(';')[0];
    const out = new Blob(chunks, { type });
    if (!out.size) return null;
    const name = file.name.replace(/\.[^.]+$/, '') + (type === 'video/mp4' ? '.mp4' : '.webm');
    return new File([out], name, { type });
  } catch {
    return null;
  } finally {
    cancelAnimationFrame(raf);
    if (ac) ac.close().catch(() => {});
    v.removeAttribute('src'); v.load();
    URL.revokeObjectURL(url);
  }
}

function composeStory(pid, files) {
  const tooBig = files.filter((f) => f.type.startsWith('video/') && f.size > STORY_MAX * 8);
  files = files.filter((f) => (f.type.startsWith('image/') || f.type.startsWith('video/')) && !tooBig.includes(f));
  if (tooBig.length) toast(`Đã bỏ qua ${tooBig.length} video quá lớn`, 4500);
  if (!files.length) return;
  const urls = files.map((f) => URL.createObjectURL(f));
  openSheet(`<h3>Thêm story</h3>
    <div class="spreview">${files.map((f, i) => (f.type.startsWith('video/') ? `<video src="${urls[i]}" muted playsinline preload="metadata"></video>` : `<img src="${urls[i]}" alt="">`)).join('')}</div>
    <label class="field"><span>Ghi chú</span><textarea class="input" id="sc" rows="2"></textarea></label>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="ok">Đăng ${files.length > 1 ? files.length + ' mục' : ''}</button></div>`, (sh, close) => {
    const done = () => { urls.forEach((u) => URL.revokeObjectURL(u)); close(); };
    $('#cancel', sh).onclick = done;
    $('#ok', sh).onclick = async () => {
      const btn = $('#ok', sh);
      btn.disabled = true; btn.textContent = 'Đang xử lý…';
      const caption = $('#sc', sh).value.trim();
      try {
        for (let f of files) {
          if (f.type.startsWith('video/') && f.size > VIDEO_SQUEEZE) {
            btn.textContent = 'Đang nén video 0%';
            const out = await compressVideo(f, (r) => { btn.textContent = `Đang nén video ${Math.round(r * 100)}%`; });
            if (out && out.size < f.size * 0.85) f = out;
            btn.textContent = 'Đang xử lý…';
          }
          if (f.type.startsWith('video/') && f.size > STORY_MAX) { toast(`Video vẫn lớn hơn ${fmtSize(STORY_MAX)} nên chưa đăng được`, 4500); continue; }
          const q = await prepareStory(pid, f, caption);
          q.status = 'sending'; q.progress = 0;
          S.storyQ.set(q.id, q);
        }
      } catch (e) { toast('Lỗi: ' + e.message); }
      saveStoryQ();
      done();
      S.projView = 'story';
      renderAll();
      flushStories();
    };
  });
}

function openStory(pid, id, some) {
  const list = some || (pid ? storyList(pid) : libraryList());
  let i = Math.max(0, list.findIndex((x) => x.id === id));
  const ov = $('#overlay');
  ov.innerHTML = `<div class="viewer sview">
    <div class="smedia"></div>
    <div class="stop"><div class="swho"></div>
      <a class="icon-btn sdl" title="Tải xuống"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></a>
      <button class="icon-btn sdel" title="Xoá"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
      <button class="icon-btn sclose">${I.x}</button></div>
    <button class="snav prev">${I.back}</button><button class="snav next">${I.back}</button>
    <div class="scap"></div>
  </div>`;
  const box = $('.sview', ov);
  const show = async () => {
    const it = list[i], from = pid ? null : findProject(it.pid);
    const media = $('.smedia', box);
    $('.swho', box).innerHTML = `<b>${esc(nameOf(it.by))}</b><small>${fullDate(it.ts)} · ${i + 1}/${list.length}</small>${from ? `<button class="sfrom">${esc(`${from.emoji || '📁'} ${from.name}`)}</button>` : ''}`;
    if (from) $('.sfrom', box).onclick = () => { closeOverlay(); openProj(from.id, 'story'); };
    $('.scap', box).textContent = it.caption || '';
    $('.scap', box).hidden = !it.caption;
    $('.prev', box).hidden = i === 0;
    $('.next', box).hidden = i === list.length - 1;
    const dl = $('.sdl', box);
    dl.removeAttribute('href');
    media.innerHTML = '<div class="sload">Đang tải…</div>';
    const want = it.id;
    try {
      let url;
      if (it.local) { const q = S.storyQ.get(it.id); url = q ? URL.createObjectURL(q.media) : it.localUrl; }
      else url = await getImageUrl(it.path, it.mime);
      if (list[i].id !== want) return;
      media.innerHTML = it.type === 'video'
        ? `<video src="${url}" controls playsinline autoplay></video>`
        : `<img src="${url}" alt="">`;
      dl.href = url;
      dl.download = `duanma-${it.id}.${it.ext || it.path.split('.').pop()}`;
      dl.onclick = isNative ? (e) => { e.preventDefault(); saveToDevice(url, dl.download, it.mime); } : null;
    } catch (e) {
      if (list[i].id === want) media.innerHTML = `<div class="sload">Không tải được: ${esc(e.message)}</div>`;
    }
  };
  const go = (d) => { const n = i + d; if (n < 0 || n >= list.length) return; i = n; show(); };
  $('.prev', box).onclick = () => go(-1);
  $('.next', box).onclick = () => go(1);
  $('.sclose', box).onclick = () => closeOverlay();
  $('.sdel', box).onclick = async () => {
    const it = list[i];
    if (!confirm('Xoá story này? Ảnh hoặc video sẽ bị xoá khỏi kho dữ liệu.')) return;
    closeOverlay();
    await deleteStory(pid || it.pid, it);
  };
  let sx = null, sy = 0;
  box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    else if (dy > 120 && Math.abs(dy) > Math.abs(dx) * 1.5) closeOverlay();
  });
  box.tabIndex = -1;
  box.onkeydown = (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
  box.focus();
  show();
}

async function deleteStory(pid, it) {
  if (it.local) {
    S.storyQ.delete(it.id);
    saveStoryQ();
  }
  const file = `stories/${pid}.json`;
  S.stories[pid] = (S.stories[pid] || []).filter((x) => x.id !== it.id);
  renderAll();
  try {
    if (S.store.has(file)) {
      const arr = await S.store.update(file, (a) => (a.some((x) => x.id === it.id) ? a.filter((x) => x.id !== it.id) : undefined), [], `${nameOf(S.me)} xoá story`);
      if (arr) { S.stories[pid] = arr; S.storyShas[pid] = S.store.files.get(file); }
    }
    const base = `stories/${pid}/${it.id}`;
    const paths = [it.path || `${base}.${it.ext}`, it.thumb || (it.local && it.thumbDone ? `${base}-t.jpg` : null)].filter(Boolean);
    for (const path of paths) {
      await S.store.deleteFile(path, `${nameOf(S.me)} xoá story`).catch(() => {});
      imgUrlCache.delete(path);
      caches.open('duanma-img').then((c) => c.delete(mediaKey(path))).catch(() => {});
    }
    toast('Đã xoá story');
  } catch (e) {
    toast('Chưa xoá được: ' + e.message);
    S.storyShas[pid] = null; S.store.dirty = true; scheduleSync(1500);
  }
  renderAll();
}

const PET_MAX_FISH = 100;
const clamp = (v) => Math.max(0, Math.min(100, v));
const PET_ACT = {
  feed: 'cho mèo ăn', pet: 'vuốt mèo', bath: 'tắm cho mèo', play: 'chơi với mèo', sleep: 'cho mèo đi ngủ', wake: 'đánh thức mèo', potty: 'cho mèo đi vệ sinh', buykib: 'mua hạt mèo',
  fishfeed: 'cho cá ăn', water: 'thay nước bể cá', catch: 'bắt được cá', rename: 'đổi tên', decor: 'trang trí',
  rates: 'chỉnh tốc độ thú cưng', guard: 'ngăn mèo bắt trộm cá', steal: 'để mèo bắt trộm cá', buy: 'mua cá mới',
  buyitem: 'mua đồ cho mèo', wear: 'thay đồ cho mèo',
  reward: 'nhận xu từ dự án', quest: 'nhận thưởng nhiệm vụ', checkin: 'điểm danh', cure: 'cho mèo uống thuốc', bug: 'bắt bướm cùng mèo', sun: 'phơi nắng cùng mèo',
  buyhome: 'mua nội thất', home: 'sắp xếp phòng', look: 'đổi dáng mèo',
};

const SND = { ctx: null, master: null, music: null };
const sndOn = () => LS.get('petSound', 1) !== 0;
function sndCtx() {
  if (!SND.ctx) {
    try {
      SND.ctx = new (window.AudioContext || window.webkitAudioContext)();
      SND.master = SND.ctx.createGain();
      SND.master.gain.value = 0.7;
      SND.master.connect(SND.ctx.destination);
    } catch { return null; }
  }
  if (SND.ctx.state === 'suspended') SND.ctx.resume().catch(() => {});
  return SND.ctx;
}
function tone(freq, dur, { type = 'sine', vol = 0.15, at = 0, glide = null, attack = 0.01, dest = null } = {}) {
  if (!sndOn()) return;
  const c = sndCtx();
  if (!c) return;
  const t0 = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest || SND.master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
let noiseBuf = null;
function noise(dur, { vol = 0.15, at = 0, type = 'bandpass', freq = 1000, q = 1, glide = null, attack = 0.01 } = {}) {
  if (!sndOn()) return;
  const c = sndCtx();
  if (!c) return;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t0 = c.currentTime + at;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = noiseBuf; src.loop = true;
  f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
  if (glide) f.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(SND.master);
  src.start(t0, Math.random()); src.stop(t0 + dur + 0.05);
}
const SFX = {
  meow(at = 0, pitch = 1) {
    if (!sndOn()) return;
    const c = sndCtx();
    if (!c) return;
    const t0 = c.currentTime + at;
    const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(480 * pitch, t0);
    o.frequency.linearRampToValueAtTime(760 * pitch, t0 + 0.16);
    o.frequency.linearRampToValueAtTime(620 * pitch, t0 + 0.34);
    o.frequency.exponentialRampToValueAtTime(380 * pitch, t0 + 0.55);
    f.type = 'bandpass'; f.Q.value = 2.2;
    f.frequency.setValueAtTime(900, t0); f.frequency.linearRampToValueAtTime(1700, t0 + 0.18); f.frequency.linearRampToValueAtTime(800, t0 + 0.55);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.05); g.gain.setValueAtTime(0.22, t0 + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.58);
    o.connect(f); f.connect(g); g.connect(SND.master);
    o.start(t0); o.stop(t0 + 0.62);
  },
  purr() {
    if (!sndOn()) return;
    const c = sndCtx();
    if (!c) return;
    const t0 = c.currentTime;
    for (let i = 0; i < 8; i++) noise(0.11, { vol: 0.12, at: i * 0.14, type: 'lowpass', freq: 220, attack: 0.04 });
  },
  bite() { for (let i = 0; i < 3; i++) noise(0.06, { vol: 0.15, at: i * 0.11 + Math.random() * 0.03, freq: 2600 + Math.random() * 900, q: 1.5, attack: 0.004 }); },
  clap(at = 0) { noise(0.09, { vol: 0.18, at, freq: 1500, q: 0.7, attack: 0.002 }); },
  crunch() { for (let i = 0; i < 6; i++) noise(0.06, { vol: 0.16, at: 0.1 + i * 0.16 + Math.random() * 0.04, freq: 2600 + Math.random() * 900, q: 1.5, attack: 0.004 }); },
  bubbles(n = 6, at = 0) { for (let i = 0; i < n; i++) { const f = 380 + Math.random() * 500; tone(f, 0.12, { vol: 0.08, at: at + i * 0.11 + Math.random() * 0.05, glide: f * 2.2 }); } },
  splash(at = 0) { noise(0.7, { vol: 0.2, at, freq: 1400, glide: 300, q: 0.8, attack: 0.01 }); },
  boing(at = 0) { tone(260, 0.22, { type: 'triangle', vol: 0.14, at, glide: 620 }); },
  chime(notes, gap = 0.16, vol = 0.1, at = 0) { notes.forEach((n, i) => tone(n, 0.9, { type: 'triangle', vol, at: at + i * gap, attack: 0.005 })); },
  pour() { noise(1.1, { vol: 0.12, type: 'lowpass', freq: 500, glide: 1800, attack: 0.15 }); },
  sprinkle() { for (let i = 0; i < 7; i++) tone(2200 + Math.random() * 1200, 0.05, { vol: 0.05, at: i * 0.07, attack: 0.003 }); },
  coin(at = 0) { tone(988, 0.09, { type: 'square', vol: 0.06, at, attack: 0.003 }); tone(1319, 0.35, { type: 'square', vol: 0.06, at: at + 0.08, attack: 0.003 }); },
  hiss() { noise(0.45, { vol: 0.14, type: 'highpass', freq: 3000, attack: 0.02 }); SFX.meow(0.2, 1.3); },
  sparkle() { SFX.chime([1319, 1568, 2093, 2637], 0.07, 0.06); },
  flap() { tone(420, 0.1, { vol: 0.07, glide: 820, attack: 0.005 }); },
  hit() { tone(200, 0.3, { type: 'triangle', vol: 0.2, glide: 60, attack: 0.005 }); noise(0.2, { vol: 0.12, type: 'lowpass', freq: 600 }); },
};

const MUSIC_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
function petMusicStart() {
  if (!sndOn() || SND.music || S.tab !== 'pet' || document.hidden || S.gameOn) return;
  const c = sndCtx();
  if (!c) return;
  const bus = c.createGain();
  bus.gain.value = 0.0001;
  bus.connect(SND.master);
  bus.gain.exponentialRampToValueAtTime(1, c.currentTime + 1.5);
  let idx = 2;
  const bar = () => {
    const base = c.currentTime + 0.05;
    for (let i = 0; i < 4; i++) {
      idx = Math.max(0, Math.min(MUSIC_NOTES.length - 1, idx + [-2, -1, 1, 2, 0][Math.floor(Math.random() * 5)]));
      tone(MUSIC_NOTES[idx], 1.6, { type: 'triangle', vol: 0.035, at: i * 0.6 + 0.05, attack: 0.02, dest: bus });
    }
    tone([130.81, 174.61, 196, 146.83][Math.floor(Math.random() * 4)], 2.4, { type: 'sine', vol: 0.03, at: 0.05, attack: 0.4, dest: bus });
    void base;
  };
  bar();
  SND.music = { bus, t: setInterval(bar, 2400) };
}
function petMusicStop() {
  const m = SND.music;
  if (!m) return;
  SND.music = null;
  clearInterval(m.t);
  try { m.bus.gain.cancelScheduledValues(SND.ctx.currentTime); m.bus.gain.setValueAtTime(m.bus.gain.value, SND.ctx.currentTime); m.bus.gain.exponentialRampToValueAtTime(0.0001, SND.ctx.currentTime + 0.6); } catch {}
  setTimeout(() => { try { m.bus.disconnect(); } catch {} }, 900);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) petMusicStop(); else if (S.tab === 'pet') setTimeout(petMusicStart, 300); });

const FISH_PRICE = 10;
const CURE_PRICE = 15;
const SICK_HOURS = 12;
const TASK_COIN = 2;
const PROJ_COIN = 20;
const NO_CARE = ['rename', 'decor', 'rates', 'steal', 'buykib', 'buyitem', 'wear', 'reward', 'quest', 'checkin', 'buyhome', 'home', 'look'];

const QUESTS = [
  ['feed2', '🍗', 'Cho mèo ăn 2 lần', 'feed', 2, 4], ['pet10', '✋', 'Vuốt ve mèo 10 cái', 'pet', 10, 3], ['bath1', '🛁', 'Tắm cho mèo', 'bath', 1, 3],
  ['play2', '🧶', 'Chơi với mèo 2 lần', 'play', 2, 4], ['potty1', '🚽', 'Dẫn mèo đi vệ sinh', 'potty', 1, 3], ['fish1', '🐟', 'Cho cá ăn', 'fishfeed', 1, 3],
  ['water1', '💧', 'Thay nước bể cá', 'water', 1, 3], ['game1', '🎮', 'Chơi 1 ván game', 'game', 1, 4], ['game3', '🕹️', 'Chơi 3 ván game', 'game', 3, 6],
  ['msg10', '💬', 'Nhắn 10 tin cho nhau', 'msg', 10, 4], ['task1', '✅', 'Xong 1 việc trong dự án', 'task', 1, 5],
];
const QUEST_ALL = 8;
const CHECKIN = [2, 3, 4, 5, 6, 8, 15];
function questsOf(day) {
  let h = 7;
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const left = [...QUESTS], out = [];
  while (out.length < 4) {
    h = (h * 1103515245 + 12345) >>> 0;
    const q = left.splice((h >>> 8) % left.length, 1)[0];
    if (!out.some((x) => x[3] === q[3])) out.push(q);
  }
  return out;
}
const questState = (d, day = todayStr()) => (d.quest && d.quest.day === day ? d.quest : { day, n: {}, got: [] });
function questBump(d, kind, n = 1) {
  if (!QUESTS.some((q) => q[3] === kind)) return;
  const q = questState(d);
  d.quest = { ...q, n: { ...q.n, [kind]: (q.n[kind] || 0) + n } };
}
function checkinState(d, u) {
  const c = (d.check || {})[u] || {};
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const done = c.day === todayStr();
  const n = done ? c.n : c.day === ymd(y) ? (c.n % CHECKIN.length) + 1 : 1;
  return { done, n };
}
function questReady(d) {
  if (!checkinState(d, S.me).done) return true;
  const st = questState(d), qs = questsOf(st.day);
  if (qs.some((q) => !st.got.includes(q[0]) && (st.n[q[3]] || 0) >= q[4])) return true;
  return qs.every((q) => st.got.includes(q[0])) && !st.got.includes('all');
}

const lvNeed = (l) => 10 * l * (l - 1);
function petLevel(d) {
  const pts = petProgress(d).points;
  let l = 1;
  while (lvNeed(l + 1) <= pts) l++;
  return Math.max(d.lvl || 1, l);
}
const UNLOCKS = [
  [1, 'pose', 'jump', '🦘', 'Nhảy cẫng'], [1, 'pose', 'thumbs', '👍', 'Giơ ngón cái'], [1, 'pose', 'peace', '✌️', 'Tạo dáng ngầu'], [1, 'pose', 'bow', '🙇', 'Cúi chào'], [1, 'pose', 'clap', '👏', 'Vỗ tay'], [1, 'pose', 'scratch', '🐾', 'Gãi tai'],
  [2, 'pose', 'wave', '👋', 'Vẫy tay'], [2, 'pose', 'music', '🎧', 'Nghe nhạc'], [2, 'pose', 'groom', '🧼', 'Rửa mặt'], [2, 'pose', 'sneeze', '🤧', 'Hắt xì'], [2, 'pose', 'sit', '🧸', 'Ngồi chơi'],
  [3, 'form', 'chub', '🐻', 'Mũm mĩm'], [3, 'pose', 'console', '🎮', 'Chơi máy'], [3, 'pose', 'spin', '🌀', 'Xoay vòng'], [3, 'pose', 'hips', '🎶', 'Lắc hông'],
  [4, 'room', 'garden', '🌳', 'Sân vườn'], [4, 'pose', 'skate', '🛹', 'Trượt ván'], [4, 'pose', 'ball', '⚽', 'Tâng bóng'],
  [5, 'pose', 'roll', '🤸', 'Lộn vòng'], [5, 'pose', 'yawn', '🥱', 'Ngáp ngủ'], [5, 'pose', 'star', '⭐', 'Nhảy dang tay'],
  [6, 'form', 'fluff', '🦊', 'Đuôi bông'], [6, 'pose', 'cheer', '🎉', 'Ăn mừng'], [6, 'pose', 'lift', '🏋️', 'Tập tạ'],
  [7, 'pose', 'dance', '💃', 'Nhảy múa'], [7, 'pose', 'moon', '🕺', 'Moonwalk'], [7, 'pose', 'guitar', '🎸', 'Đánh đàn'],
  [8, 'form', 'fold', '🐨', 'Tai cụp'], [8, 'pose', 'selfie', '🤳', 'Chụp ảnh'], [8, 'pose', 'ninja', '🥋', 'Võ mèo'],
  [9, 'pose', 'love', '💗', 'Làm duyên'], [10, 'form', 'slim', '🐆', 'Thon gọn'], [10, 'pose', 'floss', '🔥', 'Quẩy tung'], [12, 'form', 'glow', '✨', 'Toả sáng'],
];
const UNLOCK_KIND = { pose: 'Động tác', form: 'Kiểu dáng', room: 'Phòng mới' };
const petForms = (d) => (d && d.look) || [];
function petLook(d, hat = wearOf(petWear(d)).hat) {
  const f = petForms(d), c = d.cat, st = {};
  for (const k of ['chub', 'fluff', 'fold', 'slim', 'glow']) if (f.includes(k)) st[k] = 1;
  if (c.sick) st.sick = 1;
  if (c.clean < 40) st.dirty = 1;
  const dec = ['bow', 'flower', 'party', 'crown'].find((k) => decorOn(d, k));
  if (dec && !hat) st.dec = dec;
  return st;
}
function applyForms(svg, d) { for (const u of UNLOCKS) if (u[1] === 'form') svg.classList.toggle('form-' + u[2], petForms(d).includes(u[2])); }

const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function petStreak(d) {
  const set = new Set(d.days || []);
  const dt = new Date();
  if (!set.has(ymd(dt))) dt.setDate(dt.getDate() - 1);
  let n = 0;
  while (set.has(ymd(dt))) { n++; dt.setDate(dt.getDate() - 1); }
  return n;
}
function petProgress(d) {
  let tasks = 0;
  for (const p of (S.projects && S.projects.projects) || []) for (const t of p.tasks || []) if (t.done) tasks++;
  const acts = d.acts || 0, catches = d.catches || 0;
  const streak = petStreak(d);
  return { acts, catches, tasks, streak, best: Math.max(d.best || 0, streak), points: acts + catches * 10 + tasks * 3 };
}
const BADGES = [
  ['first', '🐾', 'Lần đầu chăm', (x) => x.acts >= 1],
  ['s3', '🔥', '3 ngày liền', (x) => x.best >= 3],
  ['s7', '🌟', '7 ngày liền', (x) => x.best >= 7],
  ['s30', '🏆', '30 ngày liền', (x) => x.best >= 30],
  ['c1', '🐟', 'Bắt cá đầu tiên', (x) => x.catches >= 1],
  ['c5', '🎣', 'Mèo săn cá', (x) => x.catches >= 5],
  ['c10', '👑', 'Vua bể cá', (x) => x.catches >= 10],
  ['a50', '💛', '50 lần chăm', (x) => x.acts >= 50],
  ['a200', '💖', '200 lần chăm', (x) => x.acts >= 200],
  ['t10', '✅', '10 việc xong', (x) => x.tasks >= 10],
  ['t50', '🚀', '50 việc xong', (x) => x.tasks >= 50],
  ['p500', '💎', '500 điểm', (x) => x.points >= 500],
];
const DECOR = [
  ['bow', 'hat', '🎀', 'Nơ hồng', 20], ['flower', 'hat', '🌼', 'Hoa cài', 40], ['party', 'hat', '🥳', 'Mũ tiệc', 80], ['crown', 'hat', '👑', 'Vương miện', 160],
  ['shell', 'tank', '🐚', 'Vỏ sò', 25], ['castle', 'tank', '🏰', 'Lâu đài', 70], ['chest', 'tank', '🪙', 'Rương báu', 120], ['friend', 'tank', '🐠', 'Cá bạn', 200],
  ['plant', 'room', '🪴', 'Chậu cây', 30], ['rug', 'room', '🟣', 'Thảm tròn', 60], ['frame', 'room', '🖼️', 'Tranh treo', 100], ['lamp', 'room', '💡', 'Đèn treo', 140],
];
const decorOn = (d, id) => { const x = d.decor || {}; return x.hat === id || (x.on || []).includes(id); };

const KIB_START = 5;
const kibble = (d) => Math.max(0, (d && d.kib0 != null ? d.kib0 : KIB_START) + Math.floor(((d && d.msgs) || 0) / 10) + ((d && d.bought) || 0) - ((d && d.used) || 0));
const KIB_PRICE = 3;
const kibNext = (d) => 10 - (((d && d.msgs) || 0) % 10);

function petDefault(now = Date.now()) {
  return {
    kib0: KIB_START, msgs: 0, used: 0, coins: 0,
    lvl: 1,
    cat: { name: 'Mướp', hunger: 70, fun: 70, clean: 85, energy: 80, sleeping: false, at: now },
    fish: { name: 'Cá Vàng', food: 60, size: 12, water: 90, gen: 1, at: now },
    catches: 0, lastCatch: null, log: [],
  };
}

const PET_RATE_DEF = { hunger: 1, fun: 1, clean: 1, sleep: 1, potty: 1, food: 1, water: 1, grow: 1 };
const PET_RATE_STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6, 8, 10];
const PET_RATE_UI = [
  ['Mèo', [['hunger', 'Đói bụng'], ['fun', 'Buồn chán'], ['clean', 'Bẩn đi'], ['sleep', 'Hồi năng lượng khi ngủ'], ['potty', 'Mắc vệ sinh']]],
  ['Cá', [['food', 'Đói bụng'], ['water', 'Nước bẩn đi'], ['grow', 'Lớn lên mỗi lần ăn']]],
];
const petRates = (d) => ({ ...PET_RATE_DEF, ...((d && d.rates) || {}) });

function petSettle(d, now = Date.now()) {
  const c = d.cat, f = d.fish;
  const r = petRates(d);
  const h = Math.max(0, (now - (c.at || now)) / 3600000);
  const hr = (c.sleeping ? 2 : 5) * r.hunger, h0 = c.hunger;
  c.starve = h0 > 0 && h0 >= hr * h ? 0 : (h0 > 0 ? 0 : c.starve || 0) + (h0 > 0 ? h - h0 / hr : h);
  if (c.starve >= SICK_HOURS) c.sick = true;
  if (c.sleeping) {
    c.hunger = clamp(c.hunger - 2 * r.hunger * h); c.fun = clamp(c.fun - 1 * r.fun * h); c.clean = clamp(c.clean - 1 * r.clean * h); c.energy = clamp(c.energy + 14 * r.sleep * h);
  } else {
    c.hunger = clamp(c.hunger - 5 * r.hunger * h); c.fun = clamp(c.fun - 4 * r.fun * h); c.clean = clamp(c.clean - 1.5 * r.clean * h); c.energy = clamp(c.energy - 4 * h);
  }
  if (c.potty == null) c.potty = 100;
  const pt0 = c.potty;
  c.potty = clamp(c.potty - (c.sleeping ? 1.5 : 4) * r.potty * h);
  if (c.potty <= 0) {
    const hz = pt0 > 0 ? Math.max(0, h - pt0 / ((c.sleeping ? 1.5 : 4) * r.potty)) : h;
    c.clean = clamp(c.clean - 6 * hz);
  }
  c.at = now;
  const hf = Math.max(0, (now - (f.at || now)) / 3600000);
  f.food = clamp(f.food - 6 * r.food * hf); f.water = clamp(f.water - 2 * r.water * hf);
  f.at = now;
  return d;
}

const petNow = () => petSettle(JSON.parse(JSON.stringify(S.pet || petDefault())));

function petMood(c) {
  if (c.sick) return 'đang ốm';
  if (c.sleeping) return 'đang ngủ';
  if ((c.potty ?? 100) < 25) return 'mắc vệ sinh';
  if (c.hunger < 30) return 'đang đói';
  if (c.energy < 25) return 'buồn ngủ';
  if (c.clean < 30) return 'cần được tắm';
  if (c.fun < 30) return 'đang buồn';
  if ((c.hunger + c.fun + c.clean + c.energy) / 4 > 75) return 'rất vui';
  return 'bình thường';
}
function petNeed(c) {
  if (c.sleeping) return '';
  if (c.sick) return '💊';
  if ((c.potty ?? 100) < 25) return '🚽';
  if (c.hunger < 30) return '🍗';
  if (c.energy < 25) return '💤';
  if (c.clean < 30) return '🛁';
  if (c.fun < 30) return '🧶';
  return '';
}

let room = LS.get('petRoom', 'living');
let swipeAt = 0;
function petPoint(x, y, still) {
  const st = $('#pet-stage'), a = $('#p-actor'), svg = $('#pet-svg');
  if (!st || !a) return { x: 0, y: 0, w: 0, h: 0 };
  if (cat.live && !still && !svg.classList.contains('away')) return cat.actor.spot(x, y);
  const b = st.getBoundingClientRect(), m = a.getScreenCTM();
  return { x: x * m.a + y * m.c + m.e - b.left, y: x * m.b + y * m.d + m.f - b.top, w: b.width, h: b.height };
}
function petPlace() {
  const need = $('#pet-need'), say = $('#pet-say'), svg = $('#pet-svg');
  if (!need || !svg) return;
  const away = svg.classList.contains('away'), q = petPoint(115, svg.classList.contains('has-hat') ? 8 : 26);
  const p = away ? { x: q.w / 2, y: 120, w: q.w } : q;
  need.style.transform = `translate(${Math.round(Math.max(6, Math.min(p.w - 100, p.x + 34)))}px, ${Math.round(Math.max(6, p.y - 20))}px)`;
  if (!say._w) { say._w = say.offsetWidth; say._h = say.offsetHeight; }
  const w = say._w, left = Math.max(10, Math.min(p.w - w - 62, p.x - w / 2));
  say.style.translate = `${Math.round(left)}px ${Math.round(Math.max(8, p.y - say._h - 12))}px`;
  say.style.setProperty('--tail', `${Math.round(Math.max(18, Math.min(w - 18, p.x - left)))}px`);
}

window.addEventListener('resize', () => { const say = $('#pet-say'); if (say) { say._w = 0; petPlace(); } });

function goRoom(id, quiet = false) {
  const r = ROOM[id];
  if (!r || id === room) return;
  if (r.lock && petLevel(petNow()) < r.lock) { petSay(`${r.name} mở ở cấp ${r.lock} nha`); return; }
  const dir = ROOMS.indexOf(r) > ROOMS.findIndex((x) => x.id === room) ? 1 : -1;
  petStealCancel();
  room = id;
  LS.set('petRoom', id);
  if (!quiet) tone(520, 0.12, { vol: 0.05, glide: 760 });
  cat.enter(id, dir);
  renderPet();
  const world = $('#pet-world');
  if (world && world.animate) world.animate([{ transform: `translateX(${dir * 34}%)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.8,.3,1)' });
  const c = petNow().cat;
  if (!c.sleeping && !c.sick) {
    const line = { kitchen: c.hunger < 60 ? 'Hôm nay ăn gì vậy ta 🍗' : 'Mùi gì thơm thế meo', bath: c.clean < 50 ? 'Tắm cho mình với 🛁' : 'Phòng này mát ghê', bed: c.energy < 40 ? 'Buồn ngủ quá… 💤' : 'Giường êm quá meo', game: 'Chơi game kiếm xu nào 🎮', garden: isNight() ? 'Đom đóm kìa 🌟' : 'Có bướm kìa 🦋', living: 'Cá bơi vui ghê 🐟' }[id];
    if (!quiet && Math.random() < 0.6) setTimeout(() => petSay(line, 2400), 420);
  }
  setTimeout(petCheckCatch, 700);
}
function stepRoom(k) {
  const lv = petLevel(petNow());
  const open = ROOMS.filter((r) => !r.lock || lv >= r.lock);
  const i = open.findIndex((r) => r.id === room) + k;
  if (open[i]) goRoom(open[i].id);
}

function petFx(emoji, x, y, n = 1, cls = '') {
  const box = $('#pet-fx');
  if (!box) return;
  const at = petPoint(x * 3.6, y * 2.6, x >= 55);
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'pfx ' + cls;
    s.textContent = emoji;
    s.style.left = `${at.x + (Math.random() - 0.5) * 40 - 12}px`;
    s.style.top = `${at.y + (Math.random() - 0.5) * 22 - 16}px`;
    s.style.animationDelay = `${i * 0.12}s`;
    box.appendChild(s);
    setTimeout(() => s.remove(), 1900 + i * 120);
  }
}

function petAnim(cls, ms) {
  const svg = $('#pet-svg');
  if (!svg) return;
  svg.classList.remove(cls);
  void svg.getBBox();
  svg.classList.add(cls);
  clearTimeout(svg['_t' + cls]);
  svg['_t' + cls] = setTimeout(() => svg.classList.remove(cls), ms);
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const PET_LINES = {
  feed: ['Ngon quá meo! 😋', 'Măm măm măm…', 'Cảm ơn nha, đói nãy giờ', 'Hạt hôm nay thơm ghê'],
  pet: ['Rừ rừ… 💕', 'Thích quá meo~', 'Gãi chỗ cằm nữa đi', 'Rừ rừ rừ…'],
  bath: ['Meo! Ướt hết rồi 😾', 'Lạnh quá trời ơi', 'Thơm tho rồi nè 🫧'],
  play: ['Bắt được rồi!', 'Chơi nữa đi meo!', 'Cuộn len là của mình 😼'],
  sleep: ['Chúc ngủ ngon meo… 💤', 'Mình đi ngủ đây'],
  wake: ['Meo… sáng rồi hả?', 'Ngủ đã quá 😸', 'Ai gọi mình đó?'],
  fishfeed: ['Ăn nhiều mau lớn nha cá 😼', 'Lớn nhanh lên nào…', 'Nhìn ngon ghê…'],
  water: ['Nước trong veo luôn', 'Bể sạch đẹp quá'],
  rename: ['Tên mới hay đó meo'],
  cure: ['Đắng quá… nhưng khoẻ rồi meo 💊', 'Cảm ơn nha, mình thấy khoẻ hơn rồi'],
  bug: ['Suýt bắt được rồi! 🦋', 'Bướm bay nhanh quá meo'],
  fly: ['Suýt bắt được rồi! 🌟', 'Đom đóm bay nhanh quá meo', 'Nó sáng nhấp nháy kìa'],
  sun: ['Nắng ấm ghê, thích quá', 'Nằm đây cả ngày cũng được'],
  stars: ['Nhiều sao quá kìa ✨', 'Ngôi sao kia giống con cá ghê', 'Đêm nay mát thật đó meo'],
  potty: ['Nhẹ cả người meo 😌', 'Phù… thoải mái quá', 'Xong rồi, mình lấp cát kỹ lắm nha'],
  belly: ['Nhột quá hihi 😹', 'Haha đừng cù nữa', 'Bụng mình đó nha meo'],
  foot: ['Ui, giẫm lên chân mình rồi', 'Đau chân mình meo 🙀', 'Chân mình bé lắm đó'],
  tail: ['Ơ, đừng kéo đuôi mình 😾', 'Đuôi của mình mà!', 'Ai nghịch đuôi mình vậy?'],
  five: ['Đập tay nè! 🖐️', 'Hai đứa mình hợp ghê', 'Thêm cái nữa đi meo'],
  dizzy: ['Chóng mặt quá… 😵‍💫', 'Ôi, sao bay vòng vòng', 'Từ từ thôi mà meo'],
};
const PET_REMOTE = {
  feed: 'vừa cho mình ăn đó', pet: 'vừa vuốt ve mình', bath: 'vừa tắm cho mình', play: 'vừa chơi với mình',
  sleep: 'vừa cho mình đi ngủ', wake: 'vừa đánh thức mình', fishfeed: 'vừa cho cá ăn', water: 'vừa thay nước bể cá', rename: 'vừa đặt tên mới', potty: 'vừa dẫn mình đi vệ sinh', buykib: 'vừa mua thêm hạt cho mình 🥫',
  decor: 'vừa trang trí lại cho mình nè ✨',
  rates: 'vừa chỉnh lại tốc độ của mình và cá',
  guard: 'vừa ngăn mình bắt trộm cá 😿',
  buy: 'vừa mua cá mới thả vào bể nè 🐟',
  buyitem: 'vừa mua đồ mới cho mình nè 🛍️',
  wear: 'vừa thay đồ cho mình, xinh không? ✨',
  reward: 'vừa làm xong việc, nhà mình có thêm xu 🪙', quest: 'vừa nhận thưởng nhiệm vụ 🎁', checkin: 'vừa điểm danh nhận xu 🎁', cure: 'vừa cho mình uống thuốc 💊',
  bug: 'vừa rủ mình đi bắt bướm 🦋', sun: 'vừa ra vườn với mình', buyhome: 'vừa mua đồ mới cho nhà mình 🛋️', home: 'vừa sắp lại phòng', look: 'vừa đổi dáng cho mình',
};

function petSay(text, ms = 3200) {
  const el = $('#pet-say');
  if (!el) return toast(text, ms);
  el.textContent = text;
  el.classList.remove('show');
  el._w = el.offsetWidth;
  el._h = el.offsetHeight;
  el.classList.add('show');
  clearTimeout(petSay._t);
  petSay._t = setTimeout(() => el.classList.remove('show'), ms);
  petPlace();
  petSay.until = Date.now() + ms;
  const need = $('#pet-need');
  if (need) need.classList.add('hide');
  setTimeout(() => { if (Date.now() >= (petSay.until || 0) && need) need.classList.remove('hide'); }, ms + 50);
}

function petGreet(c) {
  if (c.sleeping) return 'Khò khò… 💤';
  if (c.sick) return pick(['Mình ốm rồi… mua thuốc cho mình với 💊', 'Người mình nóng quá…']);
  if ((c.potty ?? 100) < 25) return pick(['Mắc quá… cho mình đi vệ sinh với 🚽', 'Khay cát đâu rồi, gấp lắm meo']);
  if (c.hunger < 30) return pick(['Đói quá meo… cho mình ăn với 🍗', 'Bụng kêu ọc ọc rồi nè']);
  if (c.energy < 25) return pick(['Buồn ngủ quá…', 'Cho mình đi ngủ được không']);
  if (c.clean < 30) return pick(['Mình cần tắm rồi 🛁', 'Người mình hơi hôi…']);
  if (c.fun < 30) return pick(['Chán quá, chơi với mình đi 🧶', 'Không ai chơi với mình hết…']);
  return pick([`Chào ${nameOf(S.me)} meo!`, `${nameOf(S.me)} tới rồi! 😸`, 'Hôm nay vui ghê', 'Meo~']);
}

function petSfx(a) {
  if (a === 'feed') { SFX.crunch(); SFX.meow(1.2, 1.1); }
  if (a === 'pet') SFX.purr();
  if (a === 'bath') { SFX.splash(); SFX.bubbles(8, 0.3); SFX.meow(1.4, 1.25); }
  if (a === 'play') { SFX.boing(0); SFX.boing(0.6); SFX.boing(1.2); }
  if (a === 'sleep') SFX.chime([784, 659, 523, 392], 0.32, 0.08);
  if (a === 'wake') { SFX.chime([523, 659, 784], 0.12, 0.08); SFX.meow(0.5); }
  if (a === 'fishfeed') { SFX.sprinkle(); SFX.bubbles(5, 0.6); }
  if (a === 'water') { SFX.pour(); SFX.bubbles(6, 0.8); }
  if (a === 'catch') { SFX.splash(1.2); SFX.meow(2.4, 0.95); }
  if (a === 'decor') SFX.sparkle();
  if (a === 'potty') { for (let i = 0; i < 8; i++) noise(0.09, { vol: 0.1, at: 1.2 + i * 0.22 + Math.random() * 0.05, type: 'bandpass', freq: 3200 + Math.random() * 1500, q: 0.8, attack: 0.01 }); SFX.chime([659, 880], 0.14, 0.06, 3.4); }
  if (a === 'buykib') { SFX.coin(); for (let i = 0; i < 4; i++) noise(0.05, { vol: 0.1, at: 0.35 + i * 0.07, freq: 3000, q: 1.5, attack: 0.004 }); }
  if (a === 'buy') { SFX.coin(); SFX.splash(0.3); SFX.bubbles(6, 0.5); }
  if (a === 'buyitem') { SFX.coin(); SFX.sparkle(0.25); }
  if (a === 'wear' || a === 'home' || a === 'look') SFX.sparkle();
  if (a === 'buyhome' || a === 'quest' || a === 'checkin') { SFX.coin(); SFX.chime([784, 988, 1319], 0.09, 0.07, 0.2); }
  if (a === 'cure') { SFX.bubbles(4); SFX.chime([523, 659, 784, 1047], 0.12, 0.08, 0.5); }
  if (a === 'bug') { SFX.boing(0); SFX.boing(0.7); SFX.meow(1.3, 1.2); }
  if (a === 'sun') SFX.purr();
}

const CUES = {
  crunch: () => SFX.bite(),
  yum: () => { SFX.meow(0.1, 1.1); petFx('😋', 34, 40, 2); },
  spoon: () => SFX.bubbles(3),
  bitter: () => { SFX.meow(0.1, 0.8); petFx('💊', 32, 46); },
  better: () => { SFX.chime([523, 659, 784, 1047], 0.12, 0.08); petFx('💚', 32, 30, 3); petLate(); },
  splash: () => { SFX.splash(); SFX.bubbles(8, 0.3); petFx('💧', 30, 60, 3); },
  scrub: () => { SFX.bubbles(8, 0.2); petFx('🫧', 32, 40, 4); },
  shake: () => { SFX.splash(); petFx('💦', 32, 40, 3); },
  clean: () => { SFX.sparkle(); SFX.meow(0.3, 1.25); },
  dig: () => { for (let i = 0; i < 5; i++) noise(0.09, { vol: 0.1, at: i * 0.17 + Math.random() * 0.05, type: 'bandpass', freq: 3200 + Math.random() * 1500, q: 0.8, attack: 0.01 }); },
  relief: () => { SFX.chime([659, 880], 0.14, 0.06); petFx('✨', 66, 66, 3); petLate(); },
  toss: () => { for (let i = 0; i < 6; i++) SFX.boing(0.1 + i * 0.62); },
  hop: () => SFX.boing(0),
  miss: () => { SFX.meow(0, 1.2); petFx(isNight() ? '🌟' : '🦋', 40, 22, 2); },
  calm: () => { SFX.purr(); petFx(isNight() ? '🌙' : '☀️', 32, 22, 2); },
  flakes: () => {
    SFX.sprinkle(); SFX.bubbles(5, 0.6);
    const g = $('#p-flakes');
    if (!g) return;
    g.innerHTML = Array.from({ length: 9 }, (_, i) => `<rect x="${214 + i * 6 + Math.random() * 5}" y="76" width="3" height="3" rx="1" class="p-flake" style="animation-delay:${((i * 5) % 9) * 0.14}s"/>`).join('');
    setTimeout(() => { g.innerHTML = ''; }, 3900);
  },
  pour: () => { SFX.pour(); SFX.bubbles(6, 0.8); petFx('🫧', 75, 40, 4); },
  dip: () => SFX.bubbles(4),
  catch: () => { SFX.splash(); petFx('🐟', 62, 30); },
  tasty: () => { SFX.meow(0, 0.95); petFx('😋', 32, 34); },
};
const petLate = () => { const t = petPlay.late; petPlay.late = ''; if (t) petSay(t); };
cat.setup({ cue: (n) => CUES[n] && CUES[n](), quiet: () => S.gameOn || S.locked || S.tab !== 'pet', revive: () => { const r = $('#pet-root'); if (r) { r.remove(); renderPet(); } } });
function petPlay(a, spot) {
  const kind = a === 'pet' && spot ? (spot.stroke ? a : cat.tap(spot.area, spot.side)) : cat.act(a) ? a : '';
  if (!kind) {
    petSfx(a);
    if (a === 'feed') petFx('😋', 34, 40);
    if (a === 'bath') { petFx('🫧', 32, 40, 5); petFx('💧', 30, 60, 3); }
    if (a === 'play') petFx('✨', 48, 66, 3);
    if (a === 'cure') { petFx('💊', 32, 46); petFx('💚', 32, 30, 3); }
    if (a === 'water') petFx('🫧', 75, 40, 4);
  }
  if (a === 'pet') {
    if (kind === 'belly') { SFX.meow(0, 1.5); SFX.meow(0.32, 1.65); petFx('😹', 32, 46, 2); }
    else if (kind === 'foot') { SFX.boing(0); SFX.meow(0.12, 1.35); petFx('💢', 34, 60); }
    else if (kind === 'tail') { SFX.hiss(); petFx('💢', 34, 40); }
    else if (kind === 'five') { SFX.clap(0.28); petFx('✨', 34, 34, 2); }
    else if (kind === 'dizzy') SFX.chime([988, 784, 988, 784, 659], 0.16, 0.06);
    else { if (kind) SFX.purr(); petFx('❤️', 32, 30, 3); }
  }
  if (a === 'sleep') petFx('💤', 40, 24, 2);
  if (a === 'wake') petFx('☀️', 32, 24);
  const lines = PET_LINES[a === 'pet' && PET_LINES[kind] ? kind : isNight() ? { sun: 'stars', bug: 'fly' }[a] || a : a];
  petPlay.late = '';
  if (lines && !petPlay.silent && ['cure', 'potty'].includes(kind)) petPlay.late = pick(lines);
  else if (lines && !petPlay.silent && !(kind === 'dizzy' && petPlay.last === 'dizzy' && Date.now() < petSay.until)) setTimeout(() => petSay(pick(lines)), a === 'feed' ? 1500 : 300);
  petPlay.last = kind;
  if (a === 'catch') setTimeout(() => petSay(pick(['Bể trống trơn rồi… chơi game kiếm xu mua cá mới nha 🐟', 'Hết cá rồi, mua con mới bằng xu nha'])), 6200);
}

let petTaps = 0, petTapTimer = null;
function petAction(a, spot) {
  const d = petNow();
  const c = d.cat, f = d.fish;
  const refuse = (t, m = 'no') => { cat.react(m); petSay(t); };
  const asleep = c.sleeping && ['feed', 'pet', 'bath', 'play', 'potty', 'bug', 'sun', 'cure'].includes(a);
  if (asleep) return petSay(pick(['Zzz… để mình ngủ thêm chút', 'Khò khò… 💤', 'Ưm… đang mơ thấy cá mà']));
  if (a === 'cure') {
    if (!c.sick) return refuse('Mình khoẻ mà, không cần thuốc đâu');
    if ((d.coins || 0) < CURE_PRICE) return petSay(`Thuốc giá ${CURE_PRICE} xu, còn thiếu ${CURE_PRICE - (d.coins || 0)} xu. Chơi game kiếm thêm nha`, 3800);
  }
  if (c.sick && ['play', 'bug'].includes(a)) return refuse(pick(['Mình đang ốm, không chơi nổi đâu…', 'Cho mình uống thuốc đã nha 💊']), 'sneeze');
  if (a === 'bug' && c.energy < 15) return refuse('Mệt quá, chạy không nổi nữa', 'yawn');
  if (a === 'sun' && c.energy >= 90) return refuse(isNight() ? 'Ngắm sao đủ rồi meo' : 'Phơi nắng đủ rồi meo');
  if (a === 'feed' && kibble(d) <= 0) return petSay(pick([`Hết hạt rồi 😿 Nhắn thêm ${kibNext(d)} tin hoặc mua bằng ${KIB_PRICE} xu nha`, `Túi hạt trống trơn… mua 1 gói ${KIB_PRICE} xu hoặc nhắn thêm ${kibNext(d)} tin nha`]), 4200);
  if (a === 'potty' && (c.potty ?? 100) >= 85) return refuse(pick(['Chưa mắc đâu meo', 'Mình mới đi rồi mà 😼']));
  if (a === 'feed' && c.hunger >= 90) return refuse(pick(['No căng bụng rồi meo', 'Hết chỗ chứa rồi 🙀', 'Để lát nữa ăn tiếp nha']));
  if (a === 'bath' && c.clean >= 90) return refuse(pick(['Mình sạch bóng rồi mà 😾', 'Không tắm nữa đâu meo!']));
  if (a === 'play' && c.energy < 15) return refuse(pick(['Mệt quá, cho mình nghỉ chút', 'Hết pin rồi meo…']), 'yawn');
  if (a === 'sleep' && c.energy >= 90) return refuse(pick(['Chưa buồn ngủ đâu meo', 'Còn sung sức lắm nè 😼']));
  if ((a === 'fishfeed') && f.gone) return petSay(pick(['Bể trống trơn… mua cá mới bằng xu nha 🐟', `Cá giá ${FISH_PRICE} xu một con, vào phòng game để kiếm xu nha`]));
  if (a === 'fishfeed' && f.food > 60) return petSay(`${f.name} còn no mà, cho nhiều nó đau bụng đó`);
  if (a === 'water' && f.water >= 90) return petSay('Nước còn trong veo luôn');
  if (navigator.vibrate) navigator.vibrate(12);
  if (a === 'pet') {
    petPlay('pet', spot);
    petTaps++;
    S.pet = petNow();
    S.pet.cat.fun = clamp(S.pet.cat.fun + 6);
    renderPet();
    clearTimeout(petTapTimer);
    petTapTimer = setTimeout(() => {
      const n = petTaps;
      petTaps = 0;
      mutatePet((x) => { x.cat.fun = clamp(x.cat.fun + 6 * n); }, 'pet', false, n);
    }, 1200);
    return;
  }
  const ops = {
    feed: (x) => { if (kibble(x) <= 0) return; x.cat.hunger = clamp(x.cat.hunger + 40); x.cat.potty = clamp((x.cat.potty ?? 100) - 15); x.used = (x.used || 0) + 1; },
    potty: (x) => { x.cat.potty = 100; },
    bath: (x) => { x.cat.clean = 100; x.cat.fun = clamp(x.cat.fun - 8); },
    play: (x) => { x.cat.fun = clamp(x.cat.fun + 25); x.cat.energy = clamp(x.cat.energy - 12); x.cat.hunger = clamp(x.cat.hunger - 5); },
    sleep: (x) => { x.cat.sleeping = true; },
    wake: (x) => { x.cat.sleeping = false; },
    cure: (x) => { if (!x.cat.sick || (x.coins || 0) < CURE_PRICE) return; x.coins -= CURE_PRICE; x.cat.sick = false; x.cat.starve = 0; x.cat.hunger = Math.max(x.cat.hunger, 30); },
    bug: (x) => { x.cat.fun = clamp(x.cat.fun + 22); x.cat.energy = clamp(x.cat.energy - 10); },
    sun: (x) => { x.cat.energy = clamp(x.cat.energy + 10); x.cat.fun = clamp(x.cat.fun + 6); },
    fishfeed: (x) => { x.fish.food = clamp(x.fish.food + 45); x.fish.size = Math.min(PET_MAX_FISH, x.fish.size + (x.fish.water >= 40 ? 12 : 4) * petRates(x).grow); },
    water: (x) => { x.fish.water = 100; },
  };
  petPlay(a);
  mutatePet(ops[a], a);
}

async function mutatePet(fn, act, local = true, times = 1) {
  const now = Date.now();
  const entry = { by: S.me, a: act, ts: now };
  const apply = (d) => {
    d = d && d.cat ? d : petDefault(now);
    petSettle(d, now);
    if (d.lvl == null) d.lvl = petLevel(d);
    fn(d);
    if (!NO_CARE.includes(act)) {
      questBump(d, act === 'bug' ? 'play' : act, times);
      d.acts = (d.acts || 0) + 1;
      const k = ymd(new Date(now));
      const days = d.days || [];
      if (days[days.length - 1] !== k) d.days = [...days, k].slice(-60);
      d.best = Math.max(d.best || 0, petStreak(d));
    }
    const lv = petLevel(d);
    if (lv > d.lvl) { d.coins = (d.coins || 0) + 10 * (lv - d.lvl); d.lvl = lv; }
    d.log = [...(d.log || []), entry].slice(-10);
    return d;
  };
  if (local) { S.pet = apply(petNow()); renderPet(); }
  S._petSeen = now;
  try {
    S.pet = await S.store.update('pet.json', (d) => apply(d), null, `Thú cưng: ${nameOf(S.me)} ${PET_ACT[act] || act}`);
    S.petSha = S.store.files.get('pet.json');
  } catch (e) {
    toast('Chưa lưu được: ' + e.message);
    S.petSha = null; S.store.dirty = true; scheduleSync(1500);
  }
  renderPet();
  petCheckCatch();
}

let catching = false;
async function petCheckCatch() {
  if (S.tab !== 'pet' || room !== 'living' || catching || !S.pet) return;
  const d = petNow();
  if (d.fish.gone || d.fish.size < PET_MAX_FISH || d.cat.sleeping) return;
  catching = true;
  const gen = d.fish.gen;
  petPlay('catch');
  await sleep(2400);
  const now = Date.now();
  try {
    S.pet = await S.store.update('pet.json', (x) => {
      if (!x || !x.cat || x.fish.gone || x.fish.gen !== gen || x.fish.size < PET_MAX_FISH) return undefined;
      petSettle(x, now);
      x.cat.hunger = 100; x.cat.fun = clamp(x.cat.fun + 20);
      x.fish = { ...x.fish, food: 0, size: 0, gone: true, at: now };
      x.catches = (x.catches || 0) + 1;
      x.lastCatch = { ts: now, gen, by: S.me };
      x.log = [...(x.log || []), { by: 'cat', a: 'catch', ts: now }].slice(-10);
      return x;
    }, null, `Thú cưng: ${petNow().cat.name} bắt được cá`) || S.pet;
    S.petSha = S.store.files.get('pet.json');
    LS.set('catchSeen', now);
    petSay(pick([`Bắt được ${d.fish.name} rồi! Ngon tuyệt meo 🐟`, 'Măm măm… cá to quá trời 😻', 'Cảm ơn hai bạn đã nuôi cá cho mình nha!']), 4000);
  } catch (e) { console.warn(e); }
  catching = false;
  renderPet();
}

let msgCountTimer = null;
function petCountMsgs(n) {
  if (!n) return;
  LS.set('msgPend', LS.get('msgPend', 0) + n);
  clearTimeout(msgCountTimer);
  msgCountTimer = setTimeout(flushMsgCount, LS.get('msgPend', 0) >= 10 ? 1500 : 6000);
}

async function flushMsgCount() {
  const n = LS.get('msgPend', 0);
  if (!n || !S.store) return;
  LS.set('msgPend', 0);
  try {
    S.pet = await S.store.update('pet.json', (d) => {
      d = d && d.cat ? d : petDefault();
      d.msgs = (d.msgs || 0) + n;
      questBump(d, 'msg', n);
      return d;
    }, null, `Thú cưng: ${nameOf(S.me)} nhắn ${n} tin`);
    S.petSha = S.store.files.get('pet.json');
    petKibbleCheck();
    renderPet();
  } catch {
    LS.set('msgPend', LS.get('msgPend', 0) + n);
    msgCountTimer = setTimeout(flushMsgCount, 15000);
  }
}

function petKibbleCheck() {
  if (!S.pet || !S.pet.cat) return;
  const k = kibble(S.pet);
  const m = S.pet.msgs || 0;
  const lastM = LS.get('kibMsgs');
  if (lastM != null && Math.floor(m / 10) > Math.floor(lastM / 10)) {
    const add = Math.floor(m / 10) - Math.floor(lastM / 10);
    toast(`Hai bạn nhắn tin chăm quá, ${petNow().cat.name} được thêm ${add} gói hạt 🥫 Giờ có ${k} gói`, 4200);
  }
  LS.set('kibMsgs', m);
}

function petBuyKibble() {
  const d = petNow();
  if ((d.coins || 0) < KIB_PRICE) return petSay(`Cần ${KIB_PRICE} xu một gói, mới có ${d.coins || 0} xu. Vào phòng game kiếm thêm nha 🎮`, 3800);
  mutatePet((x) => {
    if ((x.coins || 0) < KIB_PRICE) return;
    x.coins -= KIB_PRICE;
    x.bought = (x.bought || 0) + 1;
  }, 'buykib');
  petSfx('buykib');
  petFx('🥫', 20, 60);
  setTimeout(() => petSay(pick(['Có hạt mới rồi, cảm ơn nha 😻', 'Thêm một gói hạt thơm phức', 'Túi hạt đầy lên rồi meo'])), 400);
}

function petBuyFish() {
  const d = petNow();
  if (!d.fish.gone) return petSay('Bể đang có cá rồi mà');
  if ((d.coins || 0) < FISH_PRICE) return petSay(`Cần ${FISH_PRICE} xu, mới có ${d.coins || 0} xu. Vào phòng game kiếm thêm nha 🎮`, 3800);
  mutatePet((x) => {
    if (!x.fish.gone || (x.coins || 0) < FISH_PRICE) return;
    x.coins -= FISH_PRICE;
    x.fish = { name: x.fish.name, food: 70, size: 12, water: x.fish.water, gen: (x.fish.gen || 1) + 1, at: Date.now() };
  }, 'buy');
  petSfx('buy');
  petAnim('newfish', 1800);
  petFx('🫧', 75, 30, 4);
  setTimeout(() => petSay(pick(['Cá mới xinh quá 🐟', 'Có bạn mới trong bể rồi kìa', 'Lần này mình hứa sẽ… cố không ăn 😼'])), 900);
}

function openCatGame() {
  if (S.gameOn) return;
  if (stealing) { clearTimeout(stealing.t); stealing = null; const sv = $('#pet-svg'); if (sv) sv.classList.remove('stealing'); }
  if (talk) petListenStop();
  S.gameOn = true;
  petMusicStop();
  sndCtx();
  const el = document.createElement('div');
  el.className = 'game';
  el.innerHTML = `<canvas></canvas><button class="game-x" aria-label="Thoát">${I.x}</button><div class="game-msg hidden"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), msg = el.querySelector('.game-msg');
  let W = 0, H = 0;
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = el.clientWidth; H = el.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  window.addEventListener('resize', fit);
  const img = new Image();
  img.src = HEAD_IMG;
  const GROUND = 64, R = 19;
  let state = 'ready', cat, pipes, score, coins, raf = 0, last = 0, tt = 0, overAt = 0, scroll = 0;
  const gapH = () => Math.max(150, Math.min(205, H * 0.26));
  const reset = () => {
    cat = { x: Math.round(W * 0.3), y: H * 0.42, vy: 0 };
    pipes = []; score = 0; coins = 0; state = 'ready'; tt = 0;
    msg.classList.add('hidden');
  };
  reset();
  const spawn = () => {
    const gh = gapH();
    const top = 70 + gh / 2, bot = H - GROUND - 50 - gh / 2;
    pipes.push({ x: W + 30, y: top + Math.random() * Math.max(10, bot - top), gap: gh, passed: false, coin: true });
  };
  const flap = () => {
    if (state === 'over') { if (Date.now() - overAt > 650) { reset(); } return; }
    if (state === 'ready') { state = 'play'; spawn(); }
    cat.vy = -440;
    SFX.flap();
  };
  const end = async () => {
    state = 'over'; overAt = Date.now();
    SFX.hit(); SFX.meow(0.3, 1.2);
    if (navigator.vibrate) navigator.vibrate(60);
    const d = petNow();
    const prevBest = (d.gameBest && d.gameBest.score) || 0;
    msg.innerHTML = `<div class="gm-card"><div class="gm-t">${score > prevBest && score > 0 ? '🏆 Kỷ lục mới!' : 'Mèo té rồi 🙀'}</div>
      <div class="gm-s"><div><b>${score}</b><small>điểm</small></div><div><b>+${coins}</b><small>xu</small></div><div><b>${Math.max(score, prevBest)}</b><small>kỷ lục</small></div></div>
      <div class="gm-b"><button class="btn ghost" data-g="exit">Về</button><button class="btn" data-g="again">Chơi lại</button></div></div>`;
    msg.classList.remove('hidden');
    if (coins > 0) SFX.coin(0.5);
    {
      const sc = score, cn = coins;
      try {
        S.pet = await S.store.update('pet.json', (x) => {
          x = x && x.cat ? x : petDefault();
          x.coins = (x.coins || 0) + cn;
          questBump(x, 'game');
          if (sc > ((x.gameBest && x.gameBest.score) || 0)) x.gameBest = { score: sc, by: S.me, ts: Date.now() };
          return x;
        }, null, `Thú cưng: ${nameOf(S.me)} chơi Mèo bay được ${cn} xu`);
        S.petSha = S.store.files.get('pet.json');
      } catch (e) { toast('Chưa lưu được xu: ' + e.message); }
    }
  };
  const hitPipe = (p) => {
    const pw = 64;
    if (cat.x + R - 4 < p.x || cat.x - R + 4 > p.x + pw) return false;
    return cat.y - R + 4 < p.y - p.gap / 2 || cat.y + R - 4 > p.y + p.gap / 2;
  };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const post = (x, y1, y2, capAtBottom) => {
    const pw = 64;
    g.fillStyle = '#d8b48a'; g.fillRect(x + 6, y1, pw - 12, y2 - y1);
    g.strokeStyle = 'rgba(140,100,60,.45)'; g.lineWidth = 2;
    for (let yy = y1 - ((y1 % 10) + 10) ; yy < y2; yy += 10) { if (yy < y1) continue; g.beginPath(); g.moveTo(x + 6, yy); g.lineTo(x + pw - 6, yy + 6); g.stroke(); }
    g.fillStyle = '#8d6e4f';
    rr(x, capAtBottom ? y2 - 16 : y1, pw, 16, 6); g.fill();
  };
  const draw = () => {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(1, '#fff3dd');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 4; i++) { const cx = ((i * 190 - scroll * 0.25) % (W + 200) + W + 200) % (W + 200) - 100, cy = 90 + (i % 2) * 70; g.beginPath(); g.ellipse(cx, cy, 46, 18, 0, 0, Math.PI * 2); g.ellipse(cx + 28, cy - 10, 30, 16, 0, 0, Math.PI * 2); g.fill(); }
    for (const p of pipes) {
      post(p.x, -10, p.y - p.gap / 2, true);
      post(p.x, p.y + p.gap / 2, H - GROUND, false);
      if (p.coin) {
        const cx = p.x + 32, cy = p.y, s = Math.abs(Math.cos(tt * 4));
        g.fillStyle = '#ffc83d'; g.beginPath(); g.ellipse(cx, cy, 11 * Math.max(0.25, s), 11, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#e0a100'; g.lineWidth = 2; g.stroke();
      }
    }
    g.fillStyle = '#e6c79c'; g.fillRect(0, H - GROUND, W, GROUND);
    g.fillStyle = '#7cc46a'; g.fillRect(0, H - GROUND, W, 10);
    g.strokeStyle = 'rgba(160,110,60,.35)'; g.lineWidth = 3;
    for (let x = -(scroll % 28); x < W; x += 28) { g.beginPath(); g.moveTo(x, H - GROUND + 22); g.lineTo(x + 14, H - GROUND + 40); g.stroke(); }
    g.save();
    g.translate(cat.x, cat.y);
    g.rotate(Math.max(-0.5, Math.min(1.1, cat.vy / 700)));
    if (img.complete && img.naturalWidth) g.drawImage(img, -26, -26, 52, 52);
    else { g.fillStyle = '#6b676c'; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 6; g.textAlign = 'center';
    g.font = '800 44px system-ui, sans-serif';
    if (state !== 'ready') { g.strokeText(String(score), W / 2, 92); g.fillText(String(score), W / 2, 92); }
    g.font = '700 18px system-ui, sans-serif'; g.textAlign = 'left'; g.lineWidth = 4;
    g.strokeText(`🪙 ${coins}`, 16, 34); g.fillText(`🪙 ${coins}`, 16, 34);
    if (state === 'ready') {
      g.textAlign = 'center'; g.font = '800 30px system-ui, sans-serif'; g.lineWidth = 6;
      g.lineJoin = 'round';
      g.strokeText('Mèo bay', W / 2, H * 0.24); g.fillText('Mèo bay', W / 2, H * 0.24);
      g.font = '600 17px system-ui, sans-serif'; g.lineWidth = 4;
      g.strokeText('Chạm để bay, nhặt xu giữa các cột', W / 2, H * 0.24 + 34); g.fillText('Chạm để bay, nhặt xu giữa các cột', W / 2, H * 0.24 + 34);
    }
  };
  const step = (ts) => {
    const dt = Math.min(0.033, last ? (ts - last) / 1000 : 0.016);
    last = ts; tt += dt;
    if (state === 'ready') { cat.y = H * 0.42 + Math.sin(tt * 3) * 8; scroll += 90 * dt; }
    if (state === 'play') {
      const sp = 165 + Math.min(80, score * 2.5);
      scroll += sp * dt;
      cat.vy = Math.min(720, cat.vy + 1500 * dt);
      cat.y += cat.vy * dt;
      for (const p of pipes) {
        p.x -= sp * dt;
        if (!p.passed && p.x + 64 < cat.x - R) { p.passed = true; score++; tone(880, 0.08, { vol: 0.05 }); }
        if (p.coin && Math.hypot(cat.x - (p.x + 32), cat.y - p.y) < R + 13) { p.coin = false; coins++; SFX.coin(); }
        if (hitPipe(p)) { end(); break; }
      }
      pipes = pipes.filter((p) => p.x > -80);
      if (!pipes.length || pipes[pipes.length - 1].x < W - 230) spawn();
      if (state === 'play' && (cat.y + R > H - GROUND || cat.y - R < -40)) { cat.y = Math.min(cat.y, H - GROUND - R); end(); }
    }
    if (state === 'over' && cat.y + R < H - GROUND) { cat.vy = Math.min(720, cat.vy + 1500 * dt); cat.y = Math.min(H - GROUND - R, cat.y + cat.vy * dt); }
    draw();
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  const onDown = (e) => { if (e.target.closest('.game-x, .game-msg')) return; e.preventDefault(); flap(); };
  const onKey = (e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } };
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('keydown', onKey);
  const close = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', fit);
    window.removeEventListener('keydown', onKey);
    el.remove();
    S.gameOn = false; S.gameClose = null;
    renderPet();
    petMusicStart();
    const d = petNow();
    if (d.fish.gone && (d.coins || 0) >= FISH_PRICE) setTimeout(() => petSay(`Đủ ${FISH_PRICE} xu rồi, mua cá mới đi 🐟`), 500);
  };
  S.gameClose = close;
  el.querySelector('.game-x').onclick = close;
  msg.onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; if (b.dataset.g === 'exit') close(); else reset(); };
}

const GAMES = [
  ['fly', '🐱', 'Mèo bay', 'Chạm để bay qua cột'],
  ['catch', '🐟', 'Hứng cá', 'Hứng cá, né giày cũ'],
  ['mole', '🐭', 'Đập chuột', 'Chạm chuột thật nhanh'],
  ['memo', '🃏', 'Lật thẻ', 'Tìm cặp thẻ giống nhau'],
];
const gameBestOf = (d, k) => (k === 'fly' ? d.gameBest : (d.games || {})[k]) || null;
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

function openGame(k) {
  if (k === 'catch') return openCatchGame();
  if (k === 'mole') return openMoleGame();
  if (k === 'memo') return openMemoGame();
  return openCatGame();
}

function gameFrame(key, title) {
  if (S.gameOn) return null;
  if (stealing) { clearTimeout(stealing.t); stealing = null; const sv = $('#pet-svg'); if (sv) sv.classList.remove('stealing'); }
  if (talk) petListenStop();
  S.gameOn = true;
  petMusicStop();
  sndCtx();
  const el = document.createElement('div');
  el.className = 'game';
  el.innerHTML = `<canvas></canvas><button class="game-x" aria-label="Thoát">${I.x}</button><div class="game-msg hidden"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), msg = el.querySelector('.game-msg');
  const F = { el, cv, g, msg, W: 0, H: 0, raf: 0, later: [] };
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    F.W = el.clientWidth; F.H = el.clientHeight;
    cv.width = F.W * dpr; cv.height = F.H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  window.addEventListener('resize', fit);
  F.img = new Image();
  F.img.src = HEAD_IMG;
  F.pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  F.after = (s, fn) => F.later.push({ t: s, fn });
  F.loop = (fn) => {
    let last = 0;
    const step = (ts) => {
      const dt = Math.min(0.033, last ? (ts - last) / 1000 : 0.016);
      last = ts;
      F.later = F.later.filter((l) => { l.t -= dt; if (l.t <= 0) { l.fn(); return false; } return true; });
      fn(dt);
      F.raf = requestAnimationFrame(step);
    };
    F.raf = requestAnimationFrame(step);
  };
  F.text = (t, x, y, size, align = 'center', weight = 800) => {
    g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'alphabetic';
    g.lineWidth = Math.max(3, size / 7); g.strokeStyle = 'rgba(0,0,0,.28)'; g.fillStyle = '#fff'; g.lineJoin = 'round';
    g.strokeText(t, x, y); g.fillText(t, x, y);
  };
  F.emoji = (e, x, y, size) => { g.font = `${size}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, x, y); g.textBaseline = 'alphabetic'; };
  F.coin = (x, y, r, t) => {
    const s = Math.max(0.25, Math.abs(Math.cos(t * 4)));
    g.fillStyle = '#ffc83d'; g.beginPath(); g.ellipse(x, y, r * s, r, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e0a100'; g.lineWidth = 2; g.stroke();
  };
  F.rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  F.intro = (name, line) => {
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, F.W, F.H);
    F.text(name, F.W / 2, F.H * 0.3, 34);
    F.text(line, F.W / 2, F.H * 0.3 + 36, 17, 'center', 600);
    F.text('Chạm để bắt đầu', F.W / 2, F.H * 0.3 + 70, 17, 'center', 700);
  };
  F.hud = (score, coins) => {
    F.text(String(score), F.W / 2, 64 + (window.visualViewport ? 0 : 0), 40);
    F.text(`🪙 ${coins}`, 16, 34, 18, 'left', 700);
  };
  F.close = () => {
    cancelAnimationFrame(F.raf);
    window.removeEventListener('resize', fit);
    el.remove();
    S.gameOn = false; S.gameClose = null;
    renderPet();
    petMusicStart();
    const d = petNow();
    if (d.fish.gone && (d.coins || 0) >= FISH_PRICE) setTimeout(() => petSay(`Đủ ${FISH_PRICE} xu rồi, mua cá mới đi 🐟`), 500);
  };
  S.gameClose = F.close;
  el.querySelector('.game-x').onclick = F.close;
  F.finish = async (head, score, coins) => {
    if (navigator.vibrate) navigator.vibrate(60);
    const d = petNow();
    const prevBest = (gameBestOf(d, key) || {}).score || 0;
    msg.innerHTML = `<div class="gm-card"><div class="gm-t">${score > prevBest && score > 0 ? '🏆 Kỷ lục mới!' : head}</div>
      <div class="gm-s"><div><b>${score}</b><small>điểm</small></div><div><b>+${coins}</b><small>xu</small></div><div><b>${Math.max(score, prevBest)}</b><small>kỷ lục</small></div></div>
      <div class="gm-b"><button class="btn ghost" data-g="exit">Về</button><button class="btn" data-g="again">Chơi lại</button></div></div>`;
    msg.classList.remove('hidden');
    if (coins > 0) SFX.coin(0.4);
    {
      try {
        S.pet = await S.store.update('pet.json', (x) => {
          x = x && x.cat ? x : petDefault();
          x.coins = (x.coins || 0) + coins;
          questBump(x, 'game');
          x.games = x.games || {};
          if (score > ((x.games[key] && x.games[key].score) || 0)) x.games[key] = { score, by: S.me, ts: Date.now() };
          return x;
        }, null, `Thú cưng: ${nameOf(S.me)} chơi ${title} được ${coins} xu`);
        S.petSha = S.store.files.get('pet.json');
      } catch (e) { toast('Chưa lưu được xu: ' + e.message); }
    }
  };
  msg.onclick = (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    if (b.dataset.g === 'exit') return F.close();
    msg.classList.add('hidden');
    F.later = [];
    F.again();
  };
  return F;
}

function openCatchGame() {
  const F = gameFrame('catch', 'Hứng cá');
  if (!F) return;
  const g = F.g;
  let state, cat, tx, items, score, coins, lives, t, spawnT, hurt, pops;
  const reset = () => { state = 'ready'; cat = { x: F.W / 2 }; tx = F.W / 2; items = []; score = 0; coins = 0; lives = 3; t = 0; spawnT = 0.5; hurt = 0; pops = []; };
  F.again = reset;
  reset();
  const catY = () => F.H - 120;
  const total = () => coins + Math.floor(score / 15);
  const spawn = () => {
    const lvl = Math.min(1, t / 80), r = Math.random();
    const kind = r < 0.09 ? 'coin' : r < 0.09 + 0.17 + lvl * 0.13 ? 'boot' : r < 0.38 + lvl * 0.13 ? 'big' : 'fish';
    items.push({ kind, x: 34 + Math.random() * (F.W - 68), y: -30, vy: 150 + Math.random() * 70 + lvl * 190, rot: (Math.random() - 0.5) * 2, vr: (Math.random() - 0.5) * 4 });
  };
  const pop = (txt, x, y, col) => pops.push({ txt, x, y, t: 0, col });
  F.loop((dt) => {
    cat.x += (tx - cat.x) * Math.min(1, dt * 16);
    if (state === 'play') {
      t += dt;
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = Math.max(0.3, 0.8 - t * 0.006) * (0.7 + Math.random() * 0.6); }
      for (const it of items) {
        it.y += it.vy * dt; it.rot += it.vr * dt;
        if (!it.gone && Math.abs(it.x - cat.x) < 46 && it.y > catY() - 46 && it.y < catY() + 10) {
          it.gone = true;
          if (it.kind === 'fish') { score += 1; tone(660 + (score % 5) * 70, 0.08, { vol: 0.06 }); pop('+1', it.x, it.y, '#fff'); }
          if (it.kind === 'big') { score += 3; SFX.chime([880, 1175], 0.06, 0.06); pop('+3', it.x, it.y, '#ffe066'); }
          if (it.kind === 'coin') { coins += 1; SFX.coin(); pop('+🪙', it.x, it.y, '#ffd43b'); }
          if (it.kind === 'boot') { lives -= 1; hurt = 0.5; SFX.hit(); if (navigator.vibrate) navigator.vibrate(40); pop('💥', it.x, it.y, '#fff'); }
          if (lives <= 0) { state = 'over'; SFX.meow(0.2, 1.2); F.finish('Hết mạng rồi 🙀', score, total()); }
        }
      }
      items = items.filter((it) => !it.gone && it.y < F.H + 40);
    }
    hurt = Math.max(0, hurt - dt);
    pops = pops.filter((p) => (p.t += dt) < 0.8);
    const sky = g.createLinearGradient(0, 0, 0, F.H);
    sky.addColorStop(0, '#7fd1ff'); sky.addColorStop(0.7, '#c9efff'); sky.addColorStop(1, '#ffe8c2');
    g.fillStyle = sky; g.fillRect(0, 0, F.W, F.H);
    g.fillStyle = '#e6c79c'; g.fillRect(0, F.H - 70, F.W, 70);
    g.fillStyle = '#7cc46a'; g.fillRect(0, F.H - 70, F.W, 9);
    for (const it of items) {
      g.save(); g.translate(it.x, it.y); g.rotate(it.rot);
      if (it.kind === 'coin') F.coin(0, 0, 13, t);
      else F.emoji(it.kind === 'fish' ? '🐟' : it.kind === 'big' ? '🐠' : '👢', 0, 0, it.kind === 'big' ? 44 : 36);
      g.restore();
    }
    const cy = catY();
    g.fillStyle = '#b07a46'; g.beginPath(); g.ellipse(cat.x, cy + 30, 50, 16, 0, 0, Math.PI * 2); g.fill();
    g.save();
    if (hurt > 0) g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(hurt * 30));
    if (F.img.complete && F.img.naturalWidth) g.drawImage(F.img, cat.x - 40, cy - 46, 80, 80);
    g.restore();
    g.fillStyle = '#8d5a3b'; F.rr(cat.x - 46, cy + 18, 92, 26, 10); g.fill();
    g.strokeStyle = '#6b412a'; g.lineWidth = 2; for (let i = -36; i <= 36; i += 12) { g.beginPath(); g.moveTo(cat.x + i, cy + 20); g.lineTo(cat.x + i, cy + 42); g.stroke(); }
    for (const p of pops) { g.globalAlpha = 1 - p.t / 0.8; F.text(p.txt, p.x, p.y - p.t * 50, 22); g.globalAlpha = 1; }
    F.hud(score, total());
    g.font = `20px ${EMOJI_FONT}`; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText('❤️'.repeat(lives) + '🤍'.repeat(3 - lives), F.W - 64, 30); g.textBaseline = 'alphabetic';
    if (state === 'ready') F.intro('Hứng cá', 'Kéo qua lại để hứng cá, né giày cũ');
  });
  F.el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.game-x, .game-msg')) return;
    e.preventDefault();
    tx = F.pos(e).x;
    if (state === 'ready') { state = 'play'; SFX.meow(0, 1.1); }
  });
  F.el.addEventListener('pointermove', (e) => { if (state === 'play') tx = Math.max(40, Math.min(F.W - 40, F.pos(e).x)); });
}

function openMoleGame() {
  const F = gameFrame('mole', 'Đập chuột');
  if (!F) return;
  const g = F.g;
  const DUR = 40;
  let state, holes, score, coins, left, spawnT, pops, t, stun = 0;
  const reset = () => { stun = 0; state = 'ready'; holes = Array.from({ length: 9 }, () => ({ kind: null, t: 0, life: 1, hit: false })); score = 0; coins = 0; left = DUR; spawnT = 0.4; pops = []; t = 0; };
  F.again = reset;
  reset();
  const geo = () => {
    const gw = Math.min(F.W - 28, (F.H - 220) * 0.95, 460);
    const cell = gw / 3;
    return { cell, ox: (F.W - gw) / 2, oy: 120 + Math.max(0, (F.H - 180 - gw) / 2) };
  };
  const total = () => coins + Math.floor(score / 10);
  F.loop((dt) => {
    t += dt;
    if (state === 'play') {
      left -= dt;
      const el = DUR - left;
      spawnT -= dt;
      if (spawnT <= 0) {
        const free = holes.filter((h) => !h.kind);
        if (free.length) {
          const h = free[Math.floor(Math.random() * free.length)];
          const r = Math.random();
          h.kind = r < 0.07 ? 'gold' : r < 0.21 ? 'dog' : 'mouse';
          h.t = 0; h.hit = false; h.life = Math.max(0.5, 1.2 - el * 0.016) * (0.85 + Math.random() * 0.3);
        }
        spawnT = Math.max(0.25, 0.7 - el * 0.011) * (0.6 + Math.random() * 0.8);
      }
      for (const h of holes) if (h.kind) { h.t += dt; if (h.t > h.life + 0.2) h.kind = null; }
      if (left <= 0) { left = 0; state = 'over'; SFX.chime([784, 659, 523], 0.12, 0.08); F.finish('Hết giờ ⏰', score, total()); }
    }
    pops = pops.filter((p) => (p.t += dt) < 0.8);
    const bg = g.createLinearGradient(0, 0, 0, F.H);
    bg.addColorStop(0, '#bfe9a8'); bg.addColorStop(1, '#7cc46a');
    g.fillStyle = bg; g.fillRect(0, 0, F.W, F.H);
    const { cell, ox, oy } = geo();
    holes.forEach((h, i) => {
      const cx = ox + (i % 3) * cell + cell / 2, cy = oy + Math.floor(i / 3) * cell + cell * 0.66;
      const rx = cell * 0.38, ry = cell * 0.13;
      g.fillStyle = '#5b3a24'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3b2416'; g.beginPath(); g.ellipse(cx, cy + 2, rx * 0.86, ry * 0.75, 0, 0, Math.PI * 2); g.fill();
      if (h.kind) {
        const up = h.t < 0.12 ? h.t / 0.12 : h.t > h.life ? Math.max(0, 1 - (h.t - h.life) / 0.2) : 1;
        const sz = cell * 0.5;
        g.save();
        g.beginPath(); g.rect(cx - cell / 2, cy - cell, cell, cell); g.clip();
        const yy = cy - sz * 0.55 * up - 2 + (1 - up) * sz * 0.8;
        if (h.kind === 'gold') { g.fillStyle = 'rgba(255,214,61,.55)'; g.beginPath(); g.arc(cx, yy, sz * 0.6, 0, Math.PI * 2); g.fill(); }
        F.emoji(h.kind === 'dog' ? '🐶' : '🐭', cx, yy, sz);
        if (h.hit) F.emoji('💫', cx, yy - sz * 0.5, sz * 0.5);
        g.restore();
      }
      g.fillStyle = '#6fb85c'; g.beginPath(); g.ellipse(cx, cy + ry * 0.9, rx * 1.05, ry * 0.5, 0, 0, Math.PI); g.fill();
    });
    for (const p of pops) { g.globalAlpha = 1 - p.t / 0.8; F.text(p.txt, p.x, p.y - p.t * 40, 24); g.globalAlpha = 1; }
    F.hud(score, total());
    const bw = Math.min(F.W - 140, 260), bx = (F.W - bw) / 2;
    g.fillStyle = 'rgba(255,255,255,.6)'; F.rr(bx, 82, bw, 10, 5); g.fill();
    g.fillStyle = left < 8 ? '#e5484d' : '#ff9f1c'; F.rr(bx, 82, Math.max(0, bw * left / DUR), 10, 5); g.fill();
    if (state === 'ready') F.intro('Đập chuột', 'Chạm chuột, chuột vàng có xu, tránh cún');
  });
  F.el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.game-x, .game-msg')) return;
    e.preventDefault();
    if (state === 'ready') { state = 'play'; return; }
    if (state !== 'play' || t < stun) return;
    const { x, y } = F.pos(e);
    const { cell, ox, oy } = geo();
    const c = Math.floor((x - ox) / cell), r = Math.floor((y - oy) / cell);
    if (c < 0 || c > 2 || r < 0 || r > 2) return;
    const h = holes[r * 3 + c];
    const cx = ox + c * cell + cell / 2, cy = oy + r * cell + cell * 0.3;
    if (!h.kind || h.hit || h.t > h.life + 0.05) { stun = t + 0.4; noise(0.06, { vol: 0.08, type: 'lowpass', freq: 400 }); return; }
    h.hit = true; h.t = Math.max(h.t, h.life);
    if (h.kind === 'mouse') { score += 1; tone(520, 0.07, { type: 'square', vol: 0.05, glide: 900 }); pops.push({ txt: '+1', x: cx, y: cy, t: 0 }); }
    if (h.kind === 'gold') { score += 3; coins += 1; SFX.coin(); pops.push({ txt: '+🪙', x: cx, y: cy, t: 0 }); }
    if (h.kind === 'dog') { left = Math.max(0, left - 3); SFX.hit(); if (navigator.vibrate) navigator.vibrate(40); pops.push({ txt: '-3 giây', x: cx, y: cy, t: 0 }); }
  });
}

function openMemoGame() {
  const F = gameFrame('memo', 'Lật thẻ');
  if (!F) return;
  const g = F.g;
  const EMO = ['🐟', '🐭', '🧶', '🐱', '🥛', '🍗', '🐠', '🦴', '🌸', '⭐', '🎀', '🍩', '🐦', '🦋'];
  const DUR = 60;
  let state, cards, open, lock, score, coins, left, board, rows, pops, t;
  const deal = () => {
    board += 1;
    const pairs = board === 1 ? 6 : 8;
    rows = (pairs * 2) / 4;
    const pool = [...EMO].sort(() => Math.random() - 0.5).slice(0, pairs);
    cards = [...pool, ...pool].sort(() => Math.random() - 0.5).map((e) => ({ e, up: false, done: false, f: 0 }));
    open = []; lock = false;
  };
  const reset = () => { state = 'ready'; score = 0; coins = 0; left = DUR; board = 0; pops = []; t = 0; deal(); };
  F.again = reset;
  reset();
  const geo = () => {
    const gap = 10, top = 120, avail = F.H - top - 40;
    const cw = Math.min((F.W - 32 - 3 * gap) / 4, (avail - (rows - 1) * gap) / rows / 1.25, 110);
    const ch = cw * 1.25;
    return { gap, cw, ch, ox: (F.W - (4 * cw + 3 * gap)) / 2, oy: top + Math.max(0, (avail - (rows * ch + (rows - 1) * gap)) / 2) };
  };
  const total = () => coins + Math.floor(score / 4);
  F.loop((dt) => {
    t += dt;
    if (state === 'play') {
      left -= dt;
      if (left <= 0) { left = 0; state = 'over'; SFX.chime([784, 659, 523], 0.12, 0.08); F.finish('Hết giờ ⏰', score, total()); }
    }
    for (const c of cards) c.f += ((c.up || c.done ? 1 : 0) - c.f) * Math.min(1, dt * 14);
    pops = pops.filter((p) => (p.t += dt) < 1);
    const bg = g.createLinearGradient(0, 0, 0, F.H);
    bg.addColorStop(0, '#ffe3ef'); bg.addColorStop(1, '#d7c9ff');
    g.fillStyle = bg; g.fillRect(0, 0, F.W, F.H);
    const { gap, cw, ch, ox, oy } = geo();
    cards.forEach((c, i) => {
      const x = ox + (i % 4) * (cw + gap), y = oy + Math.floor(i / 4) * (ch + gap);
      const sx = Math.max(0.04, Math.abs(Math.cos(c.f * Math.PI)));
      const face = c.f > 0.5;
      g.save(); g.translate(x + cw / 2, y + ch / 2); g.scale(sx, 1);
      g.fillStyle = 'rgba(0,0,0,.12)'; F.rr(-cw / 2 + 2, -ch / 2 + 4, cw, ch, 12); g.fill();
      g.fillStyle = face ? (c.done ? '#e9fbe5' : '#fff') : '#8b5cf6'; F.rr(-cw / 2, -ch / 2, cw, ch, 12); g.fill();
      if (face) { if (c.done) g.globalAlpha = 0.75; F.emoji(c.e, 0, 2, cw * 0.5); g.globalAlpha = 1; }
      else { g.fillStyle = 'rgba(255,255,255,.25)'; F.emoji('🐾', 0, 2, cw * 0.36); }
      g.restore();
    });
    for (const p of pops) { g.globalAlpha = 1 - p.t; F.text(p.txt, F.W / 2, F.H / 2 - p.t * 40, 30); g.globalAlpha = 1; }
    F.hud(score, total());
    const bw = Math.min(F.W - 140, 260), bx = (F.W - bw) / 2;
    g.fillStyle = 'rgba(255,255,255,.7)'; F.rr(bx, 82, bw, 10, 5); g.fill();
    g.fillStyle = left < 10 ? '#e5484d' : '#8b5cf6'; F.rr(bx, 82, Math.max(0, bw * Math.min(1, left / DUR)), 10, 5); g.fill();
    if (state === 'ready') F.intro('Lật thẻ', 'Tìm cặp giống nhau trước khi hết giờ');
  });
  F.el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.game-x, .game-msg')) return;
    e.preventDefault();
    if (state === 'ready') { state = 'play'; return; }
    if (state !== 'play' || lock) return;
    const { x, y } = F.pos(e);
    const { gap, cw, ch, ox, oy } = geo();
    const c = Math.floor((x - ox) / (cw + gap)), r = Math.floor((y - oy) / (ch + gap));
    if (c < 0 || c > 3 || r < 0 || r >= rows) return;
    if (x - ox - c * (cw + gap) > cw || y - oy - r * (ch + gap) > ch) return;
    const card = cards[r * 4 + c];
    if (!card || card.up || card.done) return;
    card.up = true; open.push(card);
    tone(700, 0.05, { type: 'triangle', vol: 0.05 });
    if (open.length < 2) return;
    const [a, b] = open;
    open = [];
    if (a.e === b.e) {
      a.done = b.done = true; score += 1;
      SFX.chime([988, 1319], 0.07, 0.07);
      if (cards.every((k) => k.done)) {
        coins += 3; left = Math.min(DUR, left + 6);
        SFX.coin(); pops.push({ txt: '+3 🪙  +6 giây', t: 0 });
        lock = true;
        F.after(0.9, () => { if (state === 'play') deal(); });
      }
    } else {
      lock = true;
      F.after(0.65, () => { a.up = false; b.up = false; lock = false; });
    }
  });
}

function petRatesForm() {
  const r = petRates(S.pet);
  const idx = (v) => { let best = 0; PET_RATE_STEPS.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(PET_RATE_STEPS[best] - v)) best = i; }); return best; };
  const fmt = (v) => `x${String(v).replace('.', ',')}`;
  openSheet(`<h3>Tốc độ thú cưng</h3>
    ${PET_RATE_UI.map(([g, rows]) => `<div class="rate-g">${g}</div>${rows.map(([k, n]) => `<div class="rate-row"><span>${n}</span><input type="range" min="0" max="${PET_RATE_STEPS.length - 1}" step="1" value="${idx(r[k])}" data-rate="${k}"><b id="rv-${k}">${fmt(r[k])}</b></div>`).join('')}`).join('')}
    <div class="actions"><button class="btn ghost" id="rdef">Mặc định</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    sh.addEventListener('input', (e) => { const i = e.target.closest('[data-rate]'); if (i) $(`#rv-${i.dataset.rate}`, sh).textContent = fmt(PET_RATE_STEPS[+i.value]); });
    $('#rdef', sh).onclick = () => $$('[data-rate]', sh).forEach((i) => { i.value = idx(1); $(`#rv-${i.dataset.rate}`, sh).textContent = fmt(1); });
    $('#save', sh).onclick = () => {
      const vals = {};
      $$('[data-rate]', sh).forEach((i) => { vals[i.dataset.rate] = PET_RATE_STEPS[+i.value]; });
      close();
      mutatePet((x) => { x.rates = vals; }, 'rates');
      toast('Đã lưu tốc độ thú cưng');
    };
  });
}

let stealing = null;
function petStealTick() {
  if (S.tab !== 'pet' || room !== 'living' || document.hidden || stealing || catching || talk || S.gameOn || S.locked || overlayOpen() || !S.pet || !$('#pet-svg')) return;
  const d = petNow();
  if (d.cat.sleeping || d.cat.sick || d.fish.gone) return;
  const chance = 0.16 + (d.cat.hunger < 40 ? 0.14 : 0) + (d.fish.size > 60 ? 0.06 : 0);
  if (Math.random() < chance && !cat.busy) petStealStart();
}
setInterval(petStealTick, 20000);

function petStealCancel() {
  if (!stealing) return;
  clearTimeout(stealing.t);
  stealing = null;
  cat.stop();
}
function petStealStart() {
  if (!$('#pet-svg') || stealing || cat.locked) return;
  stealing = { gen: petNow().fish.gen, t: setTimeout(petStealDone, 5000) };
  cat.act('steal');
  setTimeout(() => { if (stealing) petSay(pick(['Cá ơi… lại đây nào 😼', 'Suỵt… không ai thấy đâu', 'Chỉ nếm thử một miếng thôi…', 'Nhìn ngon quá đi mất…']), 2600); }, 300);
}

function petStealStop() {
  if (!stealing) return;
  clearTimeout(stealing.t);
  stealing = null;
  cat.act('busted');
  SFX.hiss();
  petFx('🙀', 30, 28);
  if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
  petSay(pick(['Ơ… bị bắt quả tang rồi 🙀', 'Mình chỉ ngắm cá thôi mà…', 'Hứ, lần sau sẽ nhanh hơn 😾', 'Đâu có, mình đâu có định ăn đâu…']));
  mutatePet(() => {}, 'guard');
}

async function petStealDone() {
  if (!stealing) return;
  const { gen } = stealing;
  stealing = null;
  if (S.tab !== 'pet' || !$('#pet-svg')) return;
  catching = true;
  if (!cat.act('snatch')) { SFX.splash(0.3); SFX.meow(1.1, 0.95); setTimeout(() => petFx('😋', 32, 34), 900); }
  const name = petNow().fish.name;
  const now = Date.now();
  try {
    S.pet = await S.store.update('pet.json', (x) => {
      if (!x || !x.cat || x.fish.gone || x.fish.gen !== gen) return undefined;
      petSettle(x, now);
      x.cat.hunger = clamp(x.cat.hunger + 30);
      x.fish = { ...x.fish, food: 0, size: 0, gone: true, at: now };
      x.catches = (x.catches || 0) + 1;
      x.lastCatch = { ts: now, gen, by: S.me, steal: true };
      x.log = [...(x.log || []), { by: 'cat', a: 'steal', ts: now }].slice(-10);
      return x;
    }, null, `Thú cưng: ${petNow().cat.name} bắt trộm cá`) || S.pet;
    S.petSha = S.store.files.get('pet.json');
    LS.set('catchSeen', now);
  } catch (e) { console.warn(e); }
  await sleep(1500);
  catching = false;
  renderPet();
  petSay(pick([`Hehe, ăn mất ${name} rồi 😹`, 'Không ai cản nên mình ăn luôn nha 😼', 'Ngon ghê, lần sau nhớ canh mình đó']), 3200);
  setTimeout(() => petSay('Bể trống rồi… chơi game kiếm xu mua cá mới nha 🐟', 3600), 3600);
}

let talk = null;
let talkStarting = false;
function petEar(k) {
  const svg = $('#pet-svg');
  if (svg) for (const [c, on] of [['listening', k], ['hearing', k === 'hear'], ['talking', k === 'talk']]) svg.classList.toggle(c, !!on);
  cat.hold(k);
}
async function petListenToggle() {
  if (talk) return petListenStop();
  if (talkStarting) return;
  if (petNow().cat.sleeping) return petSay('Khò khò… đánh thức mình dậy đã nha');
  if (stealing) petStealStop();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return petSay('Máy này chưa cho mình dùng micro');
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const warm = ac.createBufferSource();
  warm.buffer = ac.createBuffer(1, 1, ac.sampleRate);
  warm.connect(ac.destination);
  try { warm.start(0); } catch {}
  ac.resume().catch(() => {});
  talkStarting = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
  } catch {
    talkStarting = false;
    ac.close().catch(() => {});
    return petSay('Mình chưa được dùng micro, cho phép giúp mình nha');
  }
  talkStarting = false;
  if (S.tab !== 'pet') { stream.getTracks().forEach((x) => x.stop()); ac.close().catch(() => {}); return; }
  if (ac.state !== 'running') { try { await ac.resume(); } catch {} }
  const src = ac.createMediaStreamSource(stream);
  const proc = ac.createScriptProcessor(2048, 1, 1);
  const mute = ac.createGain();
  mute.gain.value = 0;
  src.connect(proc); proc.connect(mute); mute.connect(ac.destination);
  const t = { stream, ac, src, proc, mute, state: 'wait', chunks: [], pre: [], silent: 0, idleSince: Date.now(), noise: 0.004, raf: 0, hinted: false, frames: 0 };
  talk = t;
  proc.onaudioprocess = (e) => petHear(t, e.inputBuffer.getChannelData(0));
  petEar('listen');
  const b = $('#pet-mic');
  if (b) b.classList.add('on');
  petSay(pick(['Nói gì đi, mình nghe nè 👂', 'Mình đang vểnh tai nghe đây', 'Nói đi, mình nhại lại cho nghe']), 2200);
}

function petHear(t, buf) {
  if (talk !== t || t.state === 'play') return;
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  const rms = Math.sqrt(sum / buf.length);
  const copy = new Float32Array(buf);
  t.frames++;
  const thr = Math.max(0.006, t.noise * 2.6);
  const sec = buf.length / t.ac.sampleRate;
  if (t.state === 'wait') {
    t.pre.push(copy);
    if (t.pre.length > 8) t.pre.shift();
    if (rms > thr && t.frames > 4) {
      t.state = 'rec'; t.chunks = [...t.pre]; t.silent = 0; t.loud = 0;
      petEar('hear');
    } else {
      t.noise = t.noise * 0.92 + Math.min(rms, 0.05) * 0.08;
      const idle = Date.now() - t.idleSince;
      if (idle > 8000 && !t.hinted) { t.hinted = true; petSay('Mình chưa nghe thấy gì, nói to hơn chút nha 👂', 3000); }
      if (idle > 30000) petListenStop(true);
    }
  } else if (t.state === 'rec') {
    t.chunks.push(copy);
    if (rms > thr) t.loud = (t.loud || 0) + sec;
    t.silent = rms < thr * 0.6 ? t.silent + sec : 0;
    if (t.silent > 0.9 || t.chunks.length * sec > 10) {
      if ((t.loud || 0) < 0.25) { t.state = 'wait'; t.chunks = []; t.pre = []; petEar('listen'); return; }
      petRepeat(t);
    }
  }
}

function petRepeat(t) {
  t.state = 'play';
  const sr = t.ac.sampleRate;
  const total = t.chunks.reduce((n, c) => n + c.length, 0) - Math.floor(t.silent * sr * 0.8);
  if (total < sr * 0.35) { t.state = 'wait'; t.pre = []; t.chunks = []; petEar('listen'); return; }
  const ab = t.ac.createBuffer(1, total, sr);
  const ch = ab.getChannelData(0);
  let o = 0;
  for (const c of t.chunks) { const n = Math.min(c.length, total - o); if (n <= 0) break; ch.set(c.subarray(0, n), o); o += n; }
  let peak = 0;
  for (let i = 0; i < total; i++) peak = Math.max(peak, Math.abs(ch[i]));
  if (peak > 0) { const g = Math.min(6, 0.92 / peak); for (let i = 0; i < total; i++) ch[i] *= g; }
  const s = t.ac.createBufferSource();
  s.buffer = ab;
  s.playbackRate.value = 1.55;
  const an = t.ac.createAnalyser();
  an.fftSize = 512;
  s.connect(an); an.connect(t.ac.destination);
  petEar('talk');
  t.hinted = true;
  const mouth = $('#pet-svg .p-mouth-talk');
  const data = new Uint8Array(an.fftSize);
  const loop = () => {
    an.getByteTimeDomainData(data);
    let q = 0;
    for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; q += v * v; }
    const lv = Math.min(1, Math.sqrt(q / data.length) * 5);
    cat.voice(lv);
    if (!cat.live && mouth) mouth.setAttribute('ry', (1 + lv * 7).toFixed(2));
    t.raf = requestAnimationFrame(loop);
  };
  loop();
  s.onended = () => {
    cancelAnimationFrame(t.raf);
    cat.voice(0);
    if (mouth) mouth.setAttribute('ry', '1');
    if (talk === t) petEar('listen');
    t.chunks = []; t.pre = [];
    setTimeout(() => { if (talk === t) { t.state = 'wait'; t.idleSince = Date.now(); } }, 350);
  };
  s.start();
}

function petListenStop(idle) {
  const t = talk;
  if (!t) return;
  talk = null;
  cancelAnimationFrame(t.raf);
  try { t.proc.onaudioprocess = null; t.src.disconnect(); t.proc.disconnect(); } catch {}
  t.stream.getTracks().forEach((x) => x.stop());
  t.ac.close().catch(() => {});
  petEar('');
  const b = $('#pet-mic');
  if (b) b.classList.remove('on');
  if (idle) petSay('Không nghe ai nói nữa, mình nghỉ tai chút nha');
}

const petWear = (d) => ({ ...((d && d.wardrobe && d.wardrobe.wear) || {}) });
const petOwned = (d) => (d && d.wardrobe && d.wardrobe.own) || [];
const petHas = (d, id) => (ITEM[id] && !ITEM[id].price) || petOwned(d).includes(id);

let thumbSee = null;
function fillGrid(grid, list, draw, card, empty = '') {
  const ids = list.map((x) => x.id).join();
  if (grid._ids !== ids) {
    grid._ids = ids;
    if (thumbSee) thumbSee.disconnect();
    grid.innerHTML = list.map((x) => `<button class="shop-item" data-item="${x.id}"><i class="th"></i><b>${esc(x.name)}</b><small></small></button>`).join('') || empty;
    const by = Object.fromEntries(list.map((x) => [x.id, x]));
    thumbSee = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      thumbSee.unobserve(e.target);
      e.target.firstElementChild.innerHTML = draw(by[e.target.dataset.item]);
    }), { root: grid, rootMargin: '140px' });
    grid.querySelectorAll('.shop-item').forEach((n) => thumbSee.observe(n));
  }
  list.forEach((x, i) => {
    const n = grid.children[i], [on, sel, note] = card(x);
    n.classList.toggle('on', !!on);
    n.classList.toggle('sel', !!sel);
    n.lastElementChild.textContent = note;
  });
}

function openPetShop() {
  let tab = LS.get('shopTab') || 'top';
  if (tab !== 'own' && !SHOP_CATS.some((x) => x[0] === tab)) tab = 'top';
  let sel = null;
  openSheet(`<div class="shop">
    <div class="shop-top"><div class="shop-prev">${cat.ready ? '<canvas class="shop-cat"></canvas>' : `<svg viewBox="28 -10 174 226" class="pet-svg shop-cat">${CAT_BODY}</svg>`}</div>
      <button class="icon-btn sh-close" aria-label="Đóng">${I.x}</button><div class="shop-info"><div class="seg shop-seg"><button class="on">Trang phục</button><button data-homeshop="1">Nội thất</button></div><div class="shop-coins" id="sh-coins"></div><div class="muted" id="sh-own"></div></div></div>
    <div class="shop-tabs" id="sh-tabs"></div>
    <div class="shop-grid" id="sh-grid"></div>
    <div class="shop-bar" id="sh-bar"></div>
  </div>`, (sh, close) => {
    sh.classList.add('shop-sheet');
    const prev = $('.shop-cat', sh), show = cat.ready ? cat.preview(prev) : null;
    let tried = null;
    const draw = () => {
      const d = petNow();
      const wear = wearOf(petWear(d));
      const look = { ...wear };
      const it = sel && ITEM[sel];
      if (it) look[it.cat] = it.id;
      if (show) { const k = JSON.stringify(look); show(look, petLook(d, look.hat), tried && tried !== k ? pick(['spin', 'peace', 'thumbs', 'star', 'bow']) : null); tried = k; }
      else { applyOutfit(prev, look); applyForms(prev, d); }
      $('#sh-coins', sh).textContent = `🪙 ${d.coins || 0} xu`;
      $('#sh-own', sh).textContent = `Đã có ${ITEMS.filter((x) => petHas(d, x.id)).length}/${ITEMS.length} món`;
      const tabs = [...SHOP_CATS, ['own', 'Tủ đồ', '🧺']];
      $('#sh-tabs', sh).innerHTML = tabs.map(([k, n, e]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${e} ${n}</button>`).join('');
      const list = tab === 'own' ? ITEMS.filter((x) => petHas(d, x.id)) : ITEMS.filter((x) => x.cat === tab);
      fillGrid($('#sh-grid', sh), list, thumbSvg, (x) => {
        const has = petHas(d, x.id), on = wear[x.cat] === x.id;
        return [on, sel === x.id, on ? 'Đang mặc' : has ? 'Đã có' : `🪙 ${x.price}`];
      }, '<div class="empty">Chưa có món nào</div>');
      const bar = $('#sh-bar', sh);
      if (!it) { bar.innerHTML = '<span class="muted">Chạm vào một món để thử</span>'; return; }
      const has = petHas(d, it.id), on = wear[it.cat] === it.id;
      const short = (d.coins || 0) < it.price;
      bar.innerHTML = `<div class="sb-name"><b>${esc(it.name)}</b><small>${has ? (on ? 'Đang mặc' : 'Đã có') : `🪙 ${it.price} xu`}</small></div>`
        + (has ? (on ? (FIXED.includes(it.cat) ? '<button class="btn small" disabled>Đang dùng</button>' : '<button class="btn small ghost" data-off="1">Cởi ra</button>') : '<button class="btn small" data-on="1">Mặc</button>')
          : `<button class="btn small" data-buyit="1" ${short ? 'disabled' : ''}>${short ? `Thiếu ${it.price - (d.coins || 0)} xu` : `Mua · ${it.price} xu`}</button>`);
    };
    sh.onclick = async (e) => {
      if (e.target.closest('.sh-close')) return close();
      if (e.target.closest('[data-homeshop]')) { close(); return openHomeShop(); }
      const tb = e.target.closest('[data-tab]');
      if (tb) { tab = tb.dataset.tab; LS.set('shopTab', tab); sel = null; draw(); $('#sh-grid', sh).scrollTop = 0; return; }
      const ib = e.target.closest('[data-item]');
      if (ib) { sel = sel === ib.dataset.item ? null : ib.dataset.item; SFX.pop && SFX.pop(); draw(); return; }
      const it = sel && ITEM[sel];
      if (!it) return;
      if (e.target.closest('[data-buyit]')) {
        const d = petNow();
        if ((d.coins || 0) < it.price) return toast(`Cần ${it.price} xu, chơi game để kiếm thêm nhé`);
        await mutatePet((x) => {
          if ((x.coins || 0) < it.price) return;
          const w = x.wardrobe = { own: [], wear: {}, ...(x.wardrobe || {}) };
          if (w.own.includes(it.id)) return;
          x.coins = (x.coins || 0) - it.price;
          w.own = [...w.own, it.id];
          w.wear = { ...wearOf(w.wear), [it.cat]: it.id };
        }, 'buyitem');
        petSfx('buyitem');
        toast(`Đã mua ${it.name}`);
        draw();
        return;
      }
      const on = !!e.target.closest('[data-on]'), off = !!e.target.closest('[data-off]');
      if (on || off) {
        await mutatePet((x) => {
          const w = x.wardrobe = { own: [], wear: {}, ...(x.wardrobe || {}) };
          w.wear = { ...wearOf(w.wear), [it.cat]: on ? it.id : null };
        }, 'wear');
        petSfx('wear');
        if (off) sel = null;
        draw();
      }
    };
    draw();
  });
}

function openHomeShop(cat) {
  let at = room, tab = cat || LS.get('homeTab') || 'wall';
  let sel = null;
  if (!ROOM_CATS[at].includes(tab)) { if (cat && HOME_CATS[cat]) at = ROOMS.find((r) => ROOM_CATS[r.id].includes(cat)).id; else tab = ROOM_CATS[at][0]; }
  openSheet(`<div class="shop">
    <div class="shop-top"><div class="shop-prev home-prev" id="hm-prev"></div>
      <button class="icon-btn sh-close" aria-label="Đóng">${I.x}</button><div class="shop-info"><div class="seg shop-seg"><button data-wearshop="1">Trang phục</button><button class="on">Nội thất</button></div><div class="shop-coins" id="sh-coins"></div><div class="muted" id="sh-own"></div></div></div>
    <div class="shop-rooms" id="sh-rooms"></div>
    <div class="shop-tabs" id="sh-tabs"></div>
    <div class="shop-grid" id="sh-grid"></div>
    <div class="shop-bar" id="sh-bar"></div>
  </div>`, (sh, close) => {
    sh.classList.add('shop-sheet');
    const draw = () => {
      const d = petNow();
      const h = d.home || {}, own = h.own || [];
      const has = (x) => !x.price || own.includes(x.id);
      const rm = at, cur = homeOn(h, tab, rm), it = sel && HOME[sel];
      const show = { on: { ...(h.on || {}), ...(it ? { [homeKey(it.cat, rm)]: it.id } : {}) } };
      const pv = $('#hm-prev', sh);
      pv.innerHTML = homePreview(rm, show);
      applyOutfit(pv.firstElementChild, petWear(d));
      applyForms(pv.firstElementChild, d);
      $('#sh-coins', sh).textContent = `🪙 ${d.coins || 0} xu`;
      $('#sh-own', sh).textContent = ROOM[rm].name;
      $('#sh-rooms', sh).innerHTML = ROOMS.map((r) => `<button data-at="${r.id}" aria-label="${r.name}" class="${r.id === rm ? 'on' : ''}" ${r.lock && petLevel(d) < r.lock ? 'disabled' : ''}>${r.icon}</button>`).join('');
      $('#sh-tabs', sh).innerHTML = ROOM_CATS[rm].map((k) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${HOME_CATS[k][1]} ${HOME_CATS[k][0]}</button>`).join('');
      fillGrid($('#sh-grid', sh), HOME_ITEMS.filter((x) => x.cat === tab), homeThumb, (x) => {
        const on = cur && cur.id === x.id;
        return [on, sel === x.id, on ? 'Đang dùng' : x.price ? (has(x) ? 'Đã có' : `🪙 ${x.price}`) : 'Miễn phí'];
      });
      const bar = $('#sh-bar', sh);
      if (!it) { bar.innerHTML = '<span class="muted">Chạm vào một món để xem thử</span>'; return; }
      const on = cur && cur.id === it.id, short = (d.coins || 0) < it.price;
      bar.innerHTML = `<div class="sb-name"><b>${esc(it.name)}</b><small>${on ? 'Đang dùng' : has(it) ? 'Đã có' : `🪙 ${it.price} xu`}</small></div>`
        + (on ? (HOME_OPT.includes(tab) ? '<button class="btn small ghost" data-off="1">Cất đi</button>' : '<button class="btn small" disabled>Đang dùng</button>') : has(it) ? '<button class="btn small" data-on="1">Đặt vào phòng</button>'
          : `<button class="btn small" data-buyit="1" ${short ? 'disabled' : ''}>${short ? `Thiếu ${it.price - (d.coins || 0)} xu` : `Mua · ${it.price} xu`}</button>`);
    };
    sh.onclick = async (e) => {
      if (e.target.closest('.sh-close')) return close();
      if (e.target.closest('[data-wearshop]')) { close(); return openPetShop(); }
      const tb = e.target.closest('[data-tab]');
      const ab = e.target.closest('[data-at]');
      if (ab) { if (ab.disabled) return; at = ab.dataset.at; if (!ROOM_CATS[at].includes(tab)) tab = ROOM_CATS[at][0]; sel = null; draw(); $('#sh-tabs', sh).scrollLeft = 0; return; }
      if (tb) { tab = tb.dataset.tab; LS.set('homeTab', tab); sel = null; draw(); $('#sh-grid', sh).scrollTop = 0; return; }
      const ib = e.target.closest('[data-item]');
      if (ib) { sel = sel === ib.dataset.item ? null : ib.dataset.item; draw(); return; }
      const it = sel && HOME[sel];
      if (!it) return;
      const key = homeKey(it.cat, at);
      const put = (x, id) => { x.home = { own: [], ...(x.home || {}) }; x.home.on = { ...(x.home.on || {}), [key]: id }; };
      if (e.target.closest('[data-buyit]')) {
        petSfx('buyhome');
        await mutatePet((x) => {
          const own = (x.home && x.home.own) || [];
          if ((x.coins || 0) < it.price || own.includes(it.id)) return;
          x.coins -= it.price;
          put(x, it.id);
          x.home.own = [...own, it.id];
        }, 'buyhome');
        toast(`Đã mua ${it.name}`);
        return draw();
      }
      const on = !!e.target.closest('[data-on]'), off = !!e.target.closest('[data-off]');
      if (on || off) {
        petSfx('home');
        if (off) sel = null;
        await mutatePet((x) => put(x, on ? it.id : null), 'home');
        draw();
      }
    };
    draw();
  });
}

function openQuests() {
  openSheet('<div id="qs"></div>', (sh, close) => {
    const draw = () => {
      const d = petNow();
      const st = questState(d), qs = questsOf(st.day), ck = checkinState(d, S.me);
      const all = qs.every((q) => st.got.includes(q[0]));
      const btn = (id, coin, ready, got) => (got ? '<span class="q-ok">Đã nhận</span>' : `<button class="btn small" data-q="${id}" ${ready ? '' : 'disabled'}>🪙 ${coin}</button>`);
      $('#qs', sh).innerHTML = `<div class="q-head"><h3>Điểm danh</h3><button class="icon-btn" data-x="1" aria-label="Đóng">${I.x}</button></div>
        <div class="ck-row">${CHECKIN.map((c, i) => `<div class="ck ${i + 1 < ck.n || (i + 1 === ck.n && ck.done) ? 'got' : ''} ${i + 1 === ck.n && !ck.done ? 'now' : ''}"><small>Ngày ${i + 1}</small><b>🪙${c}</b></div>`).join('')}</div>
        <button class="btn block" data-ck="1" ${ck.done ? 'disabled' : ''}>${ck.done ? 'Mai quay lại nha' : `Nhận ${CHECKIN[ck.n - 1]} xu`}</button>
        <h3 class="q-t">Nhiệm vụ hôm nay</h3>
        ${qs.map(([id, e, n, kind, need, coin]) => { const v = Math.min(need, st.n[kind] || 0); return `<div class="q-row"><span class="q-e">${e}</span><div class="q-m"><b>${n}</b><div class="q-bar"><i style="width:${(v / need) * 100}%"></i></div><small>${v}/${need}</small></div>${btn(id, coin, v >= need, st.got.includes(id))}</div>`; }).join('')}
        <div class="q-row"><span class="q-e">🏆</span><div class="q-m"><b>Xong cả 4 nhiệm vụ</b><small>${qs.filter((q) => st.got.includes(q[0])).length}/4</small></div>${btn('all', QUEST_ALL, all, st.got.includes('all'))}</div>`;
    };
    sh.onclick = async (e) => {
      if (e.target.closest('[data-x]')) return close();
      if (e.target.closest('[data-ck]')) {
        petSfx('checkin');
        const p = mutatePet((x) => {
          const c = checkinState(x, S.me);
          if (c.done) return;
          x.check = { ...(x.check || {}), [S.me]: { day: todayStr(), n: c.n } };
          x.coins = (x.coins || 0) + CHECKIN[c.n - 1];
        }, 'checkin');
        draw();
        await p;
        return draw();
      }
      const b = e.target.closest('[data-q]');
      if (!b || b.disabled) return;
      const id = b.dataset.q;
      petSfx('quest');
      const p = mutatePet((x) => {
        const st = questState(x), qs = questsOf(st.day);
        if (st.got.includes(id)) return;
        const q = qs.find((y) => y[0] === id);
        if (id === 'all' ? !qs.every((y) => st.got.includes(y[0])) : !q || (st.n[q[3]] || 0) < q[4]) return;
        x.quest = { ...st, got: [...st.got, id] };
        x.coins = (x.coins || 0) + (id === 'all' ? QUEST_ALL : q[5]);
      }, 'quest');
      draw();
      await p;
      draw();
    };
    draw();
  });
}

function petPose(id) {
  const c = petNow().cat;
  if (c.sleeping) return petSay('Zzz… để mình ngủ thêm chút');
  if (c.sick) return petSay('Mình đang ốm mà…');
  if (!cat.pose(id, [[0, () => poseFx(id)]])) poseFx(id);
}
const POSE_FX = {
  jump: () => { SFX.boing(0.1); SFX.boing(0.62); SFX.boing(1.14); },
  wave: () => { SFX.meow(0.1, 1.15); petSay('Chào nha 👋'); },
  roll: () => { SFX.boing(0.1); SFX.meow(1.3, 1.2); petFx('💫', 32, 34, 3); },
  dance: () => { SFX.chime([523, 659, 784, 659, 880, 784, 659, 523, 659, 784, 988], 0.42, 0.09); petFx('🎵', 32, 24, 5); },
  love: () => { SFX.purr(); petFx('💗', 32, 26, 6); },
  thumbs: () => { SFX.chime([659, 880], 0.14, 0.07); petSay('Tuyệt vời luôn 👍'); },
  peace: () => { SFX.meow(0.1, 1.2); petFx('✨', 44, 24, 3); },
  music: () => { SFX.chime([523, 659, 784, 988, 784, 659, 784, 988, 1175, 988, 784, 659], 0.4, 0.07); petFx('🎵', 32, 20, 4); },
  console: () => { for (let i = 0; i < 14; i++) tone(620 + ((i * 7) % 5) * 90, 0.05, { type: 'square', vol: 0.025, at: 0.4 + i * 0.24 }); SFX.coin(4); petSay('Sắp qua màn rồi 🎮'); },
  skate: () => { noise(2.6, { vol: 0.05, type: 'lowpass', freq: 500, at: 0.2, attack: 0.2 }); SFX.boing(1.25); SFX.boing(4.25); petSay('Đi trượt ván không 🛹'); },
  yawn: () => { SFX.meow(0.5, 0.7); petSay('Oáp… buồn ngủ ghê'); },
  cheer: () => { SFX.sparkle(); petFx('🎉', 32, 22, 6); },
  bow: () => { SFX.chime([784, 659], 0.2, 0.06, 0.3); petSay('Xin chào ạ 🙇'); },
  clap: () => { for (let i = 0; i < 9; i++) SFX.clap(0.2 + i * 0.25); petSay('Giỏi quá đi 👏'); },
  scratch: () => SFX.purr(),
  groom: () => { SFX.bubbles(4, 0.4); petSay('Rửa mặt cho xinh nào'); },
  sneeze: () => { noise(0.3, { vol: 0.2, freq: 2400, glide: 700, q: 0.6, at: 1.45, attack: 0.01 }); SFX.meow(1.45, 1.5); },
  sit: () => petSay('Ngồi nghỉ xíu nha'),
  spin: () => { SFX.boing(0.3); SFX.sparkle(); },
  hips: () => { SFX.chime([392, 523, 392, 587, 392, 523, 392, 659, 523], 0.37, 0.08); petFx('🎶', 32, 24, 4); },
  ball: () => { for (let i = 0; i < 6; i++) tone(180, 0.1, { type: 'triangle', vol: 0.16, at: i * 0.68, glide: 110 }); SFX.chime([784, 1047], 0.12, 0.07, 4.1); },
  star: () => { for (let i = 0; i < 6; i++) SFX.boing(i * 0.62); petSay('Một hai, một hai…'); },
  lift: () => { petSay('Nặng quá… hự!'); SFX.chime([523, 659, 784], 0.12, 0.08, 3.6); },
  moon: () => { SFX.chime([330, 392, 440, 392, 330, 392, 440, 523, 440], 0.4, 0.08); petFx('✨', 32, 40, 3); },
  guitar: () => { SFX.chime([330, 392, 494, 587, 494, 392, 330, 440, 523, 659, 523, 440, 392, 494, 587, 784], 0.34, 0.09, 0.2); petFx('🎵', 32, 22, 5); },
  selfie: () => { for (const t of [1.1, 2.4, 3.6]) tone(1800, 0.05, { type: 'square', vol: 0.05, at: t }); petSay('Cười lên nào 🤳'); },
  ninja: () => { for (const t of [0.5, 1.1, 1.8, 2.5]) noise(0.16, { vol: 0.12, at: t, freq: 1200, glide: 3200, q: 0.8 }); SFX.meow(2.5, 1.4); petSay('Hây da! 🥋'); },
  floss: () => { SFX.chime([523, 523, 659, 523, 784, 698, 659, 523, 523, 659, 523, 880, 784], 0.32, 0.08); petFx('🎵', 32, 24, 5); },
};
const poseFx = (id) => { if (POSE_FX[id]) POSE_FX[id](); };

function openPoses() {
  const d = petNow(), lv = petLevel(d), list = UNLOCKS.filter((u) => u[1] === 'pose');
  openSheet(`<h3>Động tác</h3><div class="decor poses">${list.map(([l, , id, e, n]) => `<button class="dec-item ${lv >= l ? '' : 'locked'}" data-act="${id}">${cat.ready ? '<canvas></canvas>' : `<span>${e}</span>`}<b>${n}</b><small>${lv >= l ? 'Diễn' : `🔒 Cấp ${l}`}</small></button>`).join('')}</div>`, (sh, close) => {
    if (cat.ready) {
      const r = Math.min(2, window.devicePixelRatio || 1), all = new Map();
      const seen = window.IntersectionObserver && new IntersectionObserver((es) => es.forEach((x) => { all.get(x.target).on = x.isIntersecting; }), { root: $('.poses', sh) });
      $$('canvas', sh).forEach((c, i) => {
        c.width = Math.round((c.clientWidth || 100) * r);
        c.height = Math.round((c.clientHeight || 120) * r);
        all.set(c, { c, g: c.getContext('2d'), n: list[i][2], o: i * 0.37, on: !seen, tall: 1330 });
        if (seen) seen.observe(c);
      });
      cat.thumbs([...all.values()]);
    }
    sh.onclick = (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.classList.contains('locked')) return toast('Chăm mèo thêm để lên cấp nha');
      close();
      setTimeout(() => petPose(b.dataset.act), 150);
    };
  });
}

function badgesHtml(pg) {
  const earned = BADGES.filter((b) => b[3](pg));
  return `<div class="ach-top"><div><b>🔥 ${pg.streak}</b><small>ngày liền</small></div><div><b>🏅 ${pg.best}</b><small>kỷ lục</small></div><div><b>⭐ ${pg.points}</b><small>điểm</small></div><div><b>${earned.length}/${BADGES.length}</b><small>huy hiệu</small></div></div>
    <div class="pbadges">${BADGES.map((b) => `<button class="pbadge ${earned.includes(b) ? 'got' : ''}" data-badge="${b[0]}"><span>${b[1]}</span><small>${esc(b[2])}</small></button>`).join('')}</div>`;
}

function openPetLevel() {
  openSheet('<div id="lv"></div>', (sh, close) => {
    const draw = () => {
      const d = petNow(), c = d.cat, pg = petProgress(d), lv = petLevel(d);
      const lo = lvNeed(lv), hi = lvNeed(lv + 1);
      $('#lv', sh).innerHTML = `<div class="q-head"><h3>${esc(c.name)} · Cấp ${lv}</h3><button class="icon-btn" data-x="1" aria-label="Đóng">${I.x}</button></div>
        <div class="q-bar big"><i style="width:${clamp(((pg.points - lo) / (hi - lo)) * 100)}%"></i></div>
        <div class="muted lv-n">${pg.points}/${hi} điểm để lên cấp ${lv + 1}</div>
        <div class="card pet-stats">${petBar('No bụng', c.hunger)}${petBar('Vui vẻ', c.fun)}${petBar('Sạch sẽ', c.clean)}${petBar('Năng lượng', c.energy)}${petBar('Vệ sinh', c.potty ?? 100)}</div>
        <h3 class="q-t">Mở khoá theo cấp</h3>
        <div class="lv-list">${UNLOCKS.map(([l, kind, id, e, n]) => {
          const open = lv >= l, on = kind === 'form' && petForms(d).includes(id);
          return `<div class="lv-row ${open ? '' : 'locked'}"><span class="q-e">${e}</span><div class="q-m"><b>${n}</b><small>${UNLOCK_KIND[kind]}</small></div>${open ? `<button class="btn small ${on ? '' : 'ghost'}" data-un="${kind}:${id}">${kind === 'form' ? (on ? 'Đang dùng' : 'Dùng') : kind === 'pose' ? 'Diễn' : 'Vào'}</button>` : `<span class="muted">🔒 Cấp ${l}</span>`}</div>`;
        }).join('')}</div>
        <h3 class="q-t">Thành tích</h3>${badgesHtml(pg)}`;
    };
    sh.onclick = async (e) => {
      if (e.target.closest('[data-x]')) return close();
      const bd = e.target.closest('[data-badge]');
      if (bd) { const b = BADGES.find((x) => x[0] === bd.dataset.badge); return toast(bd.classList.contains('got') ? `Đã có huy hiệu ${b[1]} ${b[2]}` : `Chưa có huy hiệu ${b[2]}`); }
      const u = e.target.closest('[data-un]');
      if (!u) return;
      const [kind, id] = u.dataset.un.split(':');
      if (kind === 'pose') { close(); return setTimeout(() => petPose(id), 150); }
      if (kind === 'room') { close(); return goRoom(id); }
      petSfx('look');
      const p = mutatePet((x) => {
        const f = petForms(x);
        x.look = f.includes(id) ? f.filter((k) => k !== id) : [...f.filter((k) => !(['chub', 'slim'].includes(id) && ['chub', 'slim'].includes(k))), id];
      }, 'look');
      draw();
      await p;
      draw();
    };
    draw();
  });
}

function openDecor() {
  openSheet('<div class="q-head"><h3>Trang trí</h3><button class="btn small" data-homeshop="1">🛋️ Nội thất</button></div><div class="decor" id="dcl"></div>', (sh, close) => {
    const draw = () => {
      const d = petNow(), pg = petProgress(d);
      $('#dcl', sh).innerHTML = DECOR.map(([id, , e, n, cost]) => { const on = decorOn(d, id), open = pg.points >= cost; return `<button class="dec-item ${on ? 'on' : ''} ${open ? '' : 'locked'}" data-dec="${id}"><span>${e}</span><b>${esc(n)}</b><small>${on ? 'Đang dùng' : open ? 'Dùng' : `🔒 ${cost} điểm`}</small></button>`; }).join('');
    };
    sh.onclick = (e) => {
      if (e.target.closest('[data-homeshop]')) { close(); return openHomeShop(); }
      const b = e.target.closest('[data-dec]');
      if (!b) return;
      if (b.classList.contains('locked')) return toast('Chăm mèo thêm để đủ điểm nha');
      petDecor(b.dataset.dec);
      draw();
    };
    draw();
  });
}

function petDecor(id) {
  const it = DECOR.find((x) => x[0] === id);
  if (!it) return;
  const d = petNow();
  const pg = petProgress(d);
  if (pg.points < it[4]) return petSay(`Cần ${it[4]} điểm mới mở được ${it[3]}, còn thiếu ${it[4] - pg.points} điểm`);
  const on = decorOn(d, id);
  mutatePet((x) => {
    const dc = { hat: null, on: [], ...(x.decor || {}) };
    if (it[1] === 'hat') dc.hat = on ? null : id;
    else dc.on = on ? dc.on.filter((k) => k !== id) : [...dc.on, id];
    x.decor = dc;
  }, 'decor');
  petFx(it[2], 32, 40, 2);
  setTimeout(() => petSay(on ? 'Cất đi cũng được meo' : pick(['Đẹp quá đi meo ✨', 'Thích cái này ghê 😻', 'Phòng xinh hơn hẳn luôn'])), 300);
}

function petRename() {
  const d = petNow();
  openSheet(`<h3>Đặt tên</h3>
    <label class="field"><span>Mèo</span><input class="input" id="pn-c" value="${esc(d.cat.name)}" maxlength="24"></label>
    <label class="field"><span>Cá</span><input class="input" id="pn-f" value="${esc(d.fish.name)}" maxlength="24"></label>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = () => {
      const cn = $('#pn-c', sh).value.trim() || 'Mướp', fn = $('#pn-f', sh).value.trim() || 'Cá Vàng';
      close();
      mutatePet((x) => { x.cat.name = cn; x.fish.name = fn; }, 'rename');
    };
  });
}

function petBar(label, v, cls = '') {
  return `<div class="pbar ${cls} ${v < 30 ? 'low' : ''}"><span>${label}</span><div><i style="width:${Math.round(v)}%"></i></div><b>${Math.round(v)}</b></div>`;
}

const setHtml = (n, h) => { if (n && n._h !== h) { n._h = h; n.innerHTML = h; } };
const pact = (attr, e, n, tag = '', cls = '') => `<button class="pact ${cls}" ${attr}><span>${e}</span><b>${n}</b>${tag !== '' ? `<i class="pact-n ${tag === 0 ? 'zero' : ''}">${tag}</i>` : ''}</button>`;
function roomPanel(d) {
  const c = d.cat, f = d.fish, kb = kibble(d);
  const night = isNight();
  if (room === 'living') return [f.gone ? `<div class="fish-empty">Bể đang trống</div>${petBar('Nước sạch', f.water, 'fish')}` : `${petBar(`${esc(f.name)} no`, f.food, 'fish')}${petBar('Nước sạch', f.water, 'fish')}${petBar('Cá lớn', f.size, 'fish grow')}`,
    pact('data-pa="pet"', '✋', 'Vuốt ve') + (f.gone ? pact('data-buy="1"', '🐟', 'Mua cá', `${FISH_PRICE}🪙`) : pact('data-pa="fishfeed"', '🐟', 'Cho cá ăn')) + pact('data-pa="water"', '💧', 'Thay nước') + pact('data-decor="1"', '🖼️', 'Trang trí')];
  if (room === 'kitchen') return [`${petBar('No bụng', c.hunger)}<div class="kib-row"><span>🥫 <b>${kb}</b> gói hạt</span><small>Thêm 1 gói sau ${kibNext(d)} tin nhắn</small><div class="kib-bar"><i style="width:${(10 - kibNext(d)) * 10}%"></i></div></div>`,
    pact('data-pa="feed"', '🍗', 'Cho ăn', kb) + pact('data-buykib="1"', '🥫', 'Mua hạt', `${KIB_PRICE}🪙`) + (c.sick ? pact('data-pa="cure"', '💊', 'Uống thuốc', `${CURE_PRICE}🪙`, 'hot') : '') + pact('data-home="table"', '🍽️', 'Nội thất')];
  if (room === 'bath') return [petBar('Sạch sẽ', c.clean) + petBar('Vệ sinh', c.potty ?? 100), pact('data-pa="bath"', '🛁', 'Tắm') + pact('data-pa="potty"', '🚽', 'Đi vệ sinh') + pact('data-home="tub"', '🖼️', 'Nội thất')];
  if (room === 'bed') return [petBar('Năng lượng', c.energy), pact('data-pa="sleep"', c.sleeping ? '☀️' : '😴', c.sleeping ? 'Đánh thức' : 'Đi ngủ') + pact('data-home="bed"', '🛏️', 'Nội thất')];
  if (room === 'garden') return [petBar('Vui vẻ', c.fun) + petBar('Năng lượng', c.energy), pact('data-pa="bug"', night ? '🌟' : '🦋', night ? 'Bắt đom đóm' : 'Bắt bướm') + pact('data-pa="sun"', night ? '🌙' : '☀️', night ? 'Ngắm sao' : 'Phơi nắng') + pact('data-pa="pet"', '✋', 'Vuốt ve') + pact('data-home="gard"', '⛲', 'Trang trí')];
  return [petBar('Vui vẻ', c.fun), pact('data-pa="play"', '🧶', 'Chơi len') + GAMES.map(([k, e, n]) => { const b = gameBestOf(d, k); return `<button class="pact game-item" data-game="${k}"><span>${e}</span><b>${n}</b><small>${b && b.score ? `🏆 ${b.score}` : 'Kiếm xu'}</small></button>`; }).join('') + pact('data-home="tree"', '🌵', 'Nội thất')];
}
const isNight = () => { const h = new Date().getHours(); return h < 6 || h >= 19; };
const roomLevel = (d, id) => ({ living: d.fish.gone ? 0 : Math.min(d.fish.food, d.fish.water), kitchen: d.cat.hunger, bath: Math.min(d.cat.clean, d.cat.potty ?? 100), bed: d.cat.energy, game: d.cat.fun }[id] ?? 100);

function petFloor(e) {
  if (!cat.ready || !e.target.closest('#pet-world')) return false;
  const [x, y] = cat.actor.scene(e.clientX, e.clientY);
  return cat.floor(x, y);
}
function bindStage(st) {
  let sx = 0, sy = 0, down = false, t0 = 0, on = null, len = 0, lx = 0, dir = 0, turns = 0, rub = 0;
  const aim = (e) => { const b = st.getBoundingClientRect(), p = petPoint(115, 68); cat.look((e.clientX - b.left - p.x) / (p.w * 0.45), (e.clientY - b.top - p.y) / (p.h * 0.45), 2600); };
  st.addEventListener('pointerdown', (e) => {
    sx = lx = e.clientX; sy = e.clientY; down = true; t0 = Date.now(); len = dir = turns = rub = 0;
    on = e.target.closest('button') || talk || stealing || catching || petNow().cat.sleeping ? null : cat.hit(e.clientX, e.clientY);
    aim(e);
  });
  st.addEventListener('pointermove', (e) => {
    if (down && e.pointerType === 'mouse' && !e.buttons) { down = false; if (rub) { rub = 0; cat.unstroke(); } }
    if (down || e.pointerType === 'mouse') aim(e);
    if (!down || !on) return;
    const dx = e.clientX - lx;
    if (Math.abs(dx) > 5) { const s = Math.sign(dx); if (dir && s !== dir) turns++; dir = s; len += Math.abs(dx); lx = e.clientX; }
    if (!rub && (turns > 0 ? len > 40 : len > 24 && Date.now() - t0 > 420)) rub = 1;
    if (!rub) return;
    const p = petPoint(115, 90);
    cat.stroke((e.clientX - st.getBoundingClientRect().left - p.x) / (p.w * 0.16));
    if (Date.now() - (petAction.rub || 0) > 900) { petAction.rub = Date.now(); petAction('pet', { stroke: true }); }
  });
  const up = (e) => {
    if (!down) return;
    down = false;
    if (rub) { rub = 0; swipeAt = Date.now(); cat.unstroke(); return; }
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (e.type === 'pointerup' && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { swipeAt = Date.now(); stepRoom(dx < 0 ? 1 : -1); }
  };
  st.addEventListener('pointerup', up);
  st.addEventListener('pointercancel', up);
}

function renderPet() {
  const view = $('#view');
  if (!view || S.tab !== 'pet') return;
  const d = petNow();
  const c = d.cat, f = d.fish;
  renderTopbar();
  if (!$('#pet-root', view)) {
    mountDefs();
    if (!ROOM[room] || (ROOM[room].lock && petLevel(d) < ROOM[room].lock)) room = 'living';
    if (c.sleeping) room = 'bed';
    view.innerHTML = `<div class="pet-room" id="pet-root">
      <div class="pet-stage" id="pet-stage"><div class="pet-world" id="pet-world">${SCENE}</div><div class="pet-need" id="pet-need"></div><div class="pet-say" id="pet-say"></div><div id="pet-fx"></div>
        <button class="pet-away hidden" id="pet-away" data-room="bed"></button>
        <div class="room-title" id="room-title"></div>
        <div class="pet-side"><button data-side="quest" id="pet-quest" aria-label="Nhiệm vụ">🎁</button><button data-side="shop" aria-label="Cửa hàng">🛍️</button><button data-side="pose" aria-label="Động tác">🤸</button><button data-side="level" aria-label="Thành tích">🏅</button></div>
        <button class="pet-mic ${talk ? 'on' : ''}" id="pet-mic" aria-label="Nói chuyện với mèo">${I.mic}</button><button class="pet-snd" id="pet-snd" aria-label="Âm thanh">${sndOn() ? '🔊' : '🔇'}</button></div>
      <div class="pet-panel"><div class="room-stats" id="pet-stats"></div><div class="pet-actions" id="pet-actions"></div></div>
      <div class="room-nav" id="room-nav"></div>
    </div>`;
    bindStage($('#pet-stage'));
    const back = $('#pet-svg'), front = $('#pet-top'), same = () => { front.setAttribute('class', `${back.getAttribute('class')} pet-top`); };
    new MutationObserver(same).observe(back, { attributes: true, attributeFilter: ['class'] });
    cat.mount();
    cat.enter(room, 0);
    if (cat.actor) cat.actor.on.move = petPlace;
    view.onclick = (e) => {
      if (Date.now() - swipeAt < 350) return;
      const rm = e.target.closest('[data-room]');
      if (rm) return goRoom(rm.dataset.room);
      const sd = e.target.closest('[data-side]');
      if (sd) return { quest: openQuests, shop: openPetShop, pose: openPoses, level: openPetLevel }[sd.dataset.side]();
      if (e.target.closest('[data-decor]')) return openDecor();
      const hm = e.target.closest('[data-home]');
      if (hm) return openHomeShop(hm.dataset.home);
      const b = e.target.closest('[data-pa]');
      if (e.target.closest('[data-buykib]')) return petBuyKibble();
      if (b) { let a = b.dataset.pa; if (a === 'sleep' && petNow().cat.sleeping) a = 'wake'; return petAction(a); }
      const spot = e.target.closest('#pet-world') && (cat.live ? cat.hit(e.clientX, e.clientY) : e.target.closest('#p-cat') && 'head');
      if (stealing && (spot || e.target.closest('#p-tank'))) return petStealStop();
      if (e.target.closest('#pet-mic')) return petListenToggle();
      if (e.target.closest('#pet-snd')) { LS.set('petSound', sndOn() ? 0 : 1); e.target.closest('#pet-snd').textContent = sndOn() ? '🔊' : '🔇'; if (sndOn()) { petMusicStart(); SFX.meow(); } else petMusicStop(); return; }
      const gb = e.target.closest('[data-game]');
      if (gb) return openGame(gb.dataset.game);
      if (e.target.closest('[data-buy]')) return petBuyFish();
      if (spot) { if (talk) return; return petAction('pet', cat.live ? { area: spot, side: e.clientX > petPoint(115, 100).x + $('#pet-stage').getBoundingClientRect().left ? 1 : -1 } : null); }
      if (e.target.closest('#p-tank') && petNow().fish.food <= 60) return petAction('fishfeed');
      if (!talk && !stealing && !catching) petFloor(e);
    };
    setTimeout(() => { petPlace(); petSay(petGreet(petNow().cat)); const g = petNow().cat; if (!g.sleeping) SFX.meow(0.1); if (!g.sleeping && !g.sick && $('#pet-svg') && !$('#pet-svg').classList.contains('sad')) cat.react('wave'); }, 500);
    petMusicStart();
  }
  const svg = $('#pet-svg');
  drawRoom(svg, room, d.home);
  setActor(svg, room, c.sleeping);
  const away = c.sleeping && room !== 'bed', wear = wearOf(petWear(d));
  svg.classList.toggle('away', !!away);
  svg.classList.toggle('sick', !!c.sick);
  svg.classList.toggle('dirty', c.clean < 40);
  svg.classList.toggle('sad', !c.sleeping && Math.min(c.hunger, c.fun) < 30);
  svg.classList.toggle('happy', !c.sleeping && !c.sick && (c.hunger + c.fun + c.clean + c.energy) / 4 > 75);
  svg.classList.toggle('murky', f.water < 40);
  svg.classList.toggle('full', c.hunger > 85);
  svg.classList.toggle('night', isNight());
  svg.classList.toggle('nofish', !!f.gone);
  if (f.gone || !cat.locked) svg.classList.remove('grabbed');
  svg.classList.toggle('has-hat', !!wear.hat);
  const sc = 0.55 + (f.size / PET_MAX_FISH) * 1.1;
  $('#p-fish').setAttribute('transform', `scale(${sc.toFixed(3)})`);
  $('#p-swim').style.setProperty('--sw', `${Math.round(42 - sc * 12)}px`);
  if (!cat.live) { applyForms(svg, d); applyOutfit(svg, petWear(d)); }
  tint($('#pet-world'), wear);
  cat.dress(wear, petLook(d));
  cat.mood(c.sick ? 'sick' : svg.classList.contains('sad') ? 'sad' : c.energy < 25 ? 'tired' : svg.classList.contains('happy') ? 'happy' : '');
  cat.state(!!c.sleeping);
  DECOR.forEach(([id]) => svg.classList.toggle('d-' + id, decorOn(d, id)));
  setHtml($('#pet-need'), petNeed(c));
  setHtml($('#room-title'), ROOM[room].name);
  const aw = $('#pet-away');
  aw.classList.toggle('hidden', !away);
  if (away) setHtml(aw, `💤 ${esc(c.name)} đang ngủ ở phòng ngủ`);
  const [stats, acts] = roomPanel(d);
  setHtml($('#pet-stats'), stats);
  setHtml($('#pet-actions'), acts);
  $('#pet-actions').classList.toggle('many', room === 'game');
  $('#pet-quest').classList.toggle('dot', questReady(d));
  const lv = petLevel(d);
  setHtml($('#room-nav'), ROOMS.map((r) => { const v = Math.round(roomLevel(d, r.id)), shut = r.lock && lv < r.lock; return `<button class="rnav ${room === r.id ? 'on' : ''} ${v < 30 ? 'low' : ''} ${shut ? 'shut' : ''}" data-room="${r.id}" aria-label="${r.name}" style="--v:${v}%"><span>${shut ? '🔒' : r.icon}</span></button>`; }).join(''));
  petPlace();
  const seenLv = LS.get('lvSeen');
  if (seenLv != null && lv > seenLv) {
    const got = UNLOCKS.filter((u) => u[0] > seenLv && u[0] <= lv);
    SFX.sparkle(); petFx('🎉', 32, 30, 5); cat.react('cheer');
    setTimeout(() => petSay(`Lên cấp ${lv} rồi!${got.length ? ` Mở khoá ${got.map((u) => `${u[3]} ${u[4]}`).join(', ')}` : ''}`, 5000), 700);
  }
  if (seenLv !== lv) LS.set('lvSeen', lv);
  const pg = petProgress(d);
  const earned = BADGES.filter((b) => b[3](pg));
  const seenB = LS.get('badgesSeen');
  const ids = earned.map((b) => b[0]);
  if (!Array.isArray(seenB)) LS.set('badgesSeen', ids);
  else {
    const nb = earned.filter((b) => !seenB.includes(b[0]));
    if (nb.length) { LS.set('badgesSeen', [...new Set([...seenB, ...ids])]); setTimeout(() => { petFx('🏅', 30, 30, 3); petSay(`Hai bạn vừa nhận huy hiệu ${nb[0][1]} ${nb[0][2]}! 🎉`, 4500); }, 1800); }
  }
  const fresh = (d.log || []).filter((l) => l.ts > (S._petSeen || 0) && l.by !== S.me && l.by !== 'cat' && Date.now() - l.ts < 120000);
  if (S._petSeen && fresh.length) {
    const last = fresh[fresh.length - 1];
    const at = { feed: 'kitchen', bath: 'bath', potty: 'bath', fishfeed: 'living', water: 'living', buy: 'living' }[last.a];
    if (!at || at === room) { petPlay.silent = true; petPlay(last.a); petPlay.silent = false; }
    setTimeout(() => petSay(`${nameOf(last.by)} ${PET_REMOTE[last.a] || ''}`), 400);
  }
  S._petSeen = Math.max(S._petSeen || 0, ...(d.log || []).map((l) => l.ts), Date.now() - 1);
  if (d.lastCatch && d.lastCatch.ts > (LS.get('catchSeen', 0) || 0) && !catching) {
    LS.set('catchSeen', d.lastCatch.ts);
    if (d.lastCatch.by !== S.me && Date.now() - d.lastCatch.ts < 7 * 86400000) { if (room === 'living') petPlay('catch'); setTimeout(() => petSay(`Lúc nãy mình bắt được cá đó, ngon lắm 😻`, 4000), 2600); }
  }
  setTimeout(petCheckCatch, 600);
}

function taskForm(pid, tid) {
  const p = findProject(pid);
  const t = p && p.tasks.find((x) => x.id === tid);
  if (!t) return;
  const opts = [['', 'Chưa giao'], ['u1', nameOf('u1')], ['u2', nameOf('u2')], ['both', 'Cả hai']];
  openSheet(`
    <h3>Chi tiết nhiệm vụ</h3>
    <label class="field"><span>Nhiệm vụ</span><input class="input" id="tt" value="${esc(t.title)}"></label>
    <div class="field"><span>Người làm</span><div class="seg" id="ta">${opts.map(([v, n]) => `<button data-v="${v}" class="${(t.assignee || '') === v ? 'on' : ''}">${esc(n)}</button>`).join('')}</div></div>
    <div class="row">
      <label class="field"><span>Chi phí dự kiến</span><input class="input" id="te" inputmode="decimal" value="${moneyInput(t.est)}" placeholder="500k"></label>
      <label class="field"><span>Đã chi</span><input class="input" id="tc" inputmode="decimal" value="${moneyInput(t.actual)}" placeholder="450k"></label>
    </div>
    ${projDays(p) ? `<label class="field"><span>Thuộc phần</span>${daySelect(p, taskDay(p, t), 'tday')}</label>` : ''}
    <label class="field"><span>Hạn chót</span><input class="input" id="td" type="date" value="${esc(t.due || '')}"></label>
    <label class="field"><span>Ghi chú</span><textarea class="input" id="tn" rows="3">${esc(t.note || '')}</textarea></label>
    <label class="check"><input type="checkbox" id="tdone" ${t.done ? 'checked' : ''}> Đã hoàn thành${t.done && t.doneBy ? ` · ${esc(nameOf(t.doneBy))}` : ''}</label>
    <div class="actions"><button class="btn danger" id="tdel" style="flex:0 0 auto">Xoá</button><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>
    <div class="muted" style="font-size:12px;margin-top:10px">Tạo bởi ${esc(nameOf(t.createdBy))} · ${t.createdAt ? dayLabel(t.createdAt) : ''}</div>
  `, (sheet, close) => {
    let assignee = t.assignee || '';
    $('#ta', sheet).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; assignee = b.dataset.v; $$('#ta button', sheet).forEach((x) => x.classList.toggle('on', x === b)); };
    $('#cancel', sheet).onclick = close;
    $('#tdel', sheet).onclick = () => {
      if (!confirm('Xoá nhiệm vụ này?')) return;
      close();
      mutateProjects((d) => { const pr = d.projects.find((x) => x.id === pid); if (pr) pr.tasks = pr.tasks.filter((x) => x.id !== tid); }, `${nameOf(S.me)} xoá nhiệm vụ: ${t.title}`);
    };
    $('#save', sheet).onclick = () => {
      const title = $('#tt', sheet).value.trim();
      if (!title) return toast('Nhập tên nhiệm vụ');
      const done = $('#tdone', sheet).checked;
      const vals = { title, assignee, est: parseMoney($('#te', sheet).value), actual: parseMoney($('#tc', sheet).value), due: $('#td', sheet).value || null, note: $('#tn', sheet).value.trim() };
      if ($('#tday', sheet)) vals.day = parseInt($('#tday', sheet).value, 10) || 0;
      close();
      const cp = findProject(pid), ct = cp && cp.tasks.find((q) => q.id === tid);
      const win = doneReward(cp, ct, done && !(ct && ct.done));
      mutateProjects((d) => {
        const pr = d.projects.find((q) => q.id === pid);
        const x = pr?.tasks.find((q) => q.id === tid);
        if (!x) return;
        Object.assign(x, vals);
        if (done !== !!x.done) markDone(pr, x, done);
      }, `${nameOf(S.me)} sửa nhiệm vụ: ${title}`);
      payReward(win, pid);
    };
  });
}

function namesForm() {
  openSheet(`<h3>Tên hiển thị</h3>
    <label class="field"><span>Tên của bạn</span><input class="input" id="n-me" value="${esc(nameOf(S.me))}"></label>
    <label class="field"><span>Tên người còn lại</span><input class="input" id="n-other" value="${esc(nameOf(S.other))}"></label>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = async () => {
      const a = $('#n-me', sh).value.trim(), b = $('#n-other', sh).value.trim();
      if (!a || !b) return toast('Tên không được để trống');
      if (a === b) return toast('Hai tên phải khác nhau');
      close();
      S.members = { ...S.members, [S.me]: a, [S.other]: b };
      renderAll();
      try {
        S.members = await S.store.update('members.json', (m) => ({ ...m, [S.me]: a, [S.other]: b }), {}, 'Đổi tên hiển thị');
        S.membersSha = S.store.files.get('members.json');
        toast('Đã lưu');
      } catch (e) { toast('Chưa lưu được: ' + e.message); }
      renderAll();
    };
  });
}

const HOME_REPO = 'VietanH1518/Duanma';
const up = { me: null, on: null, step: '', p: 0, text: '', wait: false, at: 0 };
const upLabel = () => (!up.on ? 'Mới nhất' : up.on.same ? `Có bản ${up.on.v}` : `Có bản ${up.on.v}, cần gỡ rồi cài lại`);
const upMe = async () => { const x = await BG.updateInfo().catch(() => null); if (x && x.code) up.me = x; return up.me; };
async function findUpdate(force) {
  if (!BG) return null;
  if (!up.me) await upMe();
  if (!up.me || (!force && Date.now() - up.at < 36e5)) return up.on;
  const r = await fetch(`https://api.github.com/repos/${HOME_REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
  if (!r.ok) throw new Error('Chưa kiểm tra được bản mới');
  const d = await r.json(), code = +(String(d.tag_name).match(/\.(\d+)$/) || [])[1] || 0, a = (d.assets || []).find((x) => /\.apk$/.test(x.name)), lines = String(d.body || '').split('\n').map((x) => x.trim()).filter(Boolean);
  up.at = Date.now();
  up.on = code > up.me.code && a ? { v: String(d.tag_name).replace(/^v/, ''), url: a.browser_download_url, page: `https://github.com/${HOME_REPO}/releases/latest`, same: !!up.me.cert && lines.includes(up.me.cert), what: lines.find((x) => !/^[0-9a-f]{64}$/.test(x)) || '' } : null;
  return up.on;
}
function upPaint() {
  const b = $('#up-box');
  if (!b) return;
  const busy = up.step === 'load' || up.step === 'install' || up.step === 'ask';
  $('#up-bar', b).style.width = `${up.step === 'load' ? up.p : busy ? 100 : 0}%`;
  $('.up-bar', b).hidden = !busy;
  $('#up-msg', b).textContent = up.step === 'load' ? `Đang tải ${up.p}%` : up.step === 'install' ? 'Đang cài, ứng dụng sẽ tự đóng' : up.step === 'ask' ? 'Bấm Cập nhật trong bảng vừa hiện' : up.step === 'allow' ? 'Bật Cho phép từ nguồn này rồi quay lại đây' : up.text;
  $('#up-msg', b).classList.toggle('bad', up.step === 'fail');
  $('#up-go', b).disabled = busy;
  $('#up-go', b).textContent = up.step === 'fail' ? 'Thử lại' : 'Cập nhật';
}
async function upRun() {
  if (!up.on) return;
  Object.assign(up, { step: 'load', p: 0, text: '', wait: false });
  upPaint();
  try {
    up.me = await BG.updateInfo();
    if (!up.me.may) { up.step = 'allow'; up.wait = true; LS.set('upWait', Date.now()); upPaint(); await BG.updateAllow(); return; }
    LS.del('upWait');
    await BG.updateStart({ url: up.on.url });
  } catch (e) { Object.assign(up, { step: 'fail', text: e.message, wait: false }); upPaint(); }
}
function upSheet() {
  if (!up.on) return;
  if (up.step === 'fail') up.step = up.text = '';
  if (!up.on.same) return window.open(up.on.page, '_blank');
  openSheet(`<h3>Bản mới ${esc(up.on.v)}</h3><div id="up-box">${up.on.what ? `<p class="up-what">${esc(up.on.what)}</p>` : ''}<div class="up-bar" hidden><i id="up-bar"></i></div><p class="up-msg" id="up-msg"></p><div class="actions"><button class="btn ghost" id="up-no">Để sau</button><button class="btn" id="up-go">Cập nhật</button></div></div>`, (sh, close) => {
    $('#up-no', sh).onclick = () => { LS.set('upSkip', up.on.v); LS.del('upWait'); up.wait = false; close(); };
    $('#up-go', sh).onclick = upRun;
    upPaint();
  });
}
async function upOffer() {
  const back = Date.now() - LS.get('upWait', 0) < 6e5, on = await findUpdate().catch(() => null);
  if (!on || !on.same || up.shown === on.v || (!back && LS.get('upSkip') === on.v)) return;
  if (overlayOpen() || S.locked || S.gameOn || document.hidden || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return;
  up.shown = on.v;
  upSheet();
  if (back && up.me.may) upRun();
}
if (BG) {
  upMe();
  BG.addListener('update', (d) => { Object.assign(up, { step: d.step, p: d.p, text: d.text || '' }); upPaint(); if (d.step === 'fail' && !$('#up-box')) toast(up.text); });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || !up.wait) return;
    const me = await BG.updateInfo().catch(() => null);
    if (me && me.may && up.wait) upRun();
  });
}

function renderSettings() {
  const view = $('#view');
  const theme = LS.get('theme', 'auto');
  const notif = 'Notification' in window && !isNative ? Notification.permission : 'na';
  view.innerHTML = `<div class="scroll"><div class="settings">
    <div class="set-group">
      <button class="set-item" data-a="face"><div class="face-me">${avatar(S.me)}<i>${I.cam}</i></div><div class="lbl"><b>${esc(nameOf(S.me))}</b><small>Đang trò chuyện với ${esc(nameOf(S.other))}</small></div></button>
      <button class="set-item" data-a="face"><div class="lbl">Ảnh đại diện</div></button>
      <button class="set-item" data-a="names"><div class="lbl">Tên hiển thị</div></button>
      <button class="set-item" data-a="switch"><div class="lbl">Đổi người dùng trên thiết bị này</div></button>
    </div>
    <div class="set-group">
      <div class="set-item"><div class="lbl">Giao diện</div>
        <div class="seg" style="width:190px" id="theme">${[['auto', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']].map(([k, n]) => `<button data-t="${k}" class="${theme === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <button class="set-item" data-a="petrates"><div class="lbl">Tốc độ thú cưng</div></button>
      <button class="set-item" data-a="giphy"><div class="lbl">GIF trên mạng<small>${S.prefs.giphyKey ? 'Đã có khoá GIPHY' : 'Chưa có khoá GIPHY'}</small></div></button>
      <button class="set-item" data-a="matcha"><div class="lbl">Trợ lý Matcha<small>${TONE[(S.prefs.matcha || {}).tone || DEF.tone][0]} · ${SIZE[(S.prefs.matcha || {}).size || DEF.size][0]}</small></div></button>
      ${S.demo ? '' : `<button class="set-item" data-a="wire"><div class="lbl">Nhắn tin tức thì<small id="live-st">${liveText()}</small></div></button>`}
      <button class="set-item" data-a="gemini"><div class="lbl">Khoá Gemini<small>${S.prefs.geminiKey ? 'Đã có khoá Gemini' : 'Chưa có khoá Gemini'}</small></div></button>
      <div class="set-item"><div class="lbl">Nhắc việc mỗi ngày</div>
        ${remOn() ? `<input class="input rem-time" id="remt" type="time" value="${esc(remTime())}">` : ''}
        <div class="seg" style="width:110px" id="remon">${[[0, 'Tắt'], [1, 'Bật']].map(([k, n]) => `<button data-r="${k}" class="${+remOn() === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${BG && !S.demo ? `<div class="set-item"><div class="lbl">Báo khi mèo đói</div><div class="seg" style="width:110px" id="petrem">${[[0, 'Tắt'], [1, 'Bật']].map(([k, n]) => `<button data-r="${k}" class="${+petRemOn() === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>` : ''}
      ${pushRows(notif)}
    </div>
    ${BG && !S.demo ? bgSettingsHtml() : ''}
    ${up.me ? `<div class="set-group"><button class="set-item" data-a="update"><div class="lbl">Phiên bản ${esc(up.me.version)}<small>${upLabel()}</small></div></button></div>` : ''}
    <div class="set-group">
      <div class="set-item"><div class="lbl">Kho dữ liệu<small>${S.demo ? 'Trên thiết bị này' : `github.com/${esc(S.cfg.owner)}/${esc(S.cfg.repo)}`}</small></div></div>
      ${S.demo ? '' : '<button class="set-item" data-a="storage"><div class="lbl">Dung lượng</div></button>'}
      <div class="set-item"><div class="lbl">Đồng bộ<small>${S.lastSync ? 'Lần cuối ' + hhmm(S.lastSync) : '—'}${S.store.rateRemaining != null ? ` · Còn ${S.store.rateRemaining} lượt API trong giờ` : ''}</small></div></div>
      ${S.demo ? '' : `<button class="set-item" data-a="code"><div class="lbl">Mã cấu hình</div></button>
      <button class="set-item" data-a="chpw"><div class="lbl">Đổi mật khẩu hoặc token</div></button>`}
    </div>
    <div class="set-group">
      ${S.demo ? '<button class="set-item danger" data-a="exitdemo"><div class="lbl">Thoát bản dùng thử</div></button><button class="set-item danger" data-a="wipedemo"><div class="lbl">Xoá dữ liệu dùng thử</div></button>'
    : `<button class="set-item" data-a="lock"><div class="lbl">Khoá ứng dụng<small>${LS.get('pinHash') ? 'Đang bật mã PIN' : 'Chưa đặt mã PIN'}</small></div></button>
      <button class="set-item danger" data-a="forget"><div class="lbl">Đăng xuất khỏi thiết bị này</div></button>`}
    </div>
    <p class="muted" style="text-align:center;font-size:12px">${APP} 4.5</p>
  </div></div>`;
  const pr = $('#petrem');
  if (pr) pr.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { LS.set('petRemind', +b.dataset.r); syncReminders(); renderSettings(); } };
  const psw = $('#pushsw'), psh = $('#pushshow');
  const again = () => { if (S.tab === 'settings') renderSettings(); };
  if (psw) psw.onclick = async (e) => {
    const b = e.target.closest('[data-v]');
    if (!b || b.classList.contains('on')) return;
    if (+b.dataset.v) await pushEnable(); else try { await pushLeave(); toast('Đã tắt thông báo'); } catch (x) { toast('Chưa tắt được: ' + x.message); }
    again();
  };
  if (psh) psh.onclick = async (e) => {
    const b = e.target.closest('[data-v]'), id = LS.get('pushId');
    if (!b || b.classList.contains('on')) return;
    await savePush((d) => { const x = ((d.subs || {})[S.me] || []).find((y) => y.id === id); if (x) x.show = +b.dataset.v; }, 'Thông báo: cài đặt').catch((x) => toast('Chưa lưu được: ' + x.message));
    again();
  };
  const bgm = $('#bgmode');
  if (bgm) bgm.onclick = async (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    await bgConfigure(b.dataset.m);
    if (b.dataset.m !== 'off' && S.bg && !S.bg.notifications) await BG.requestNotifications().catch(() => {});
    renderSettings();
  };
  $('#remon').onclick = (e) => { const b = e.target.closest('[data-r]'); if (!b) return; LS.set('remind', +b.dataset.r); remSig = ''; syncReminders(); if (+b.dataset.r && BG) BG.requestNotifications().catch(() => {}); renderSettings(); };
  if ($('#remt')) $('#remt').onchange = (e) => { if (e.target.value) { LS.set('remindAt', e.target.value); syncReminders(); toast(`Sẽ nhắc lúc ${e.target.value} mỗi ngày`); } };
  $('#theme').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; LS.set('theme', b.dataset.t); applyTheme(b.dataset.t); renderSettings(); };
  view.onclick = async (e) => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const act = a.dataset.a;
    if (act === 'names') namesForm();
    if (act === 'face') faceForm();
    if (act === 'update') { if (!up.on) { try { await findUpdate(true); } catch (x) { return toast(x.message); } again(); if (!up.on) return toast('Đang dùng bản mới nhất'); } upSheet(); }
    if (act === 'giphy') giphyForm();
    if (act === 'wire') wireForm();
    if (act === 'gemini') geminiForm();
    if (act === 'matcha') passGate(matchaForm);
    if (act === 'petrates') petRatesForm();
    if (act === 'bgnotif') {
      if (LS.get('notifAsked')) await BG.openNotificationSettings().catch(() => {});
      else { LS.set('notifAsked', 1); await BG.requestNotifications().catch(() => {}); }
      setTimeout(async () => { S.bg = await BG.getStatus().catch(() => S.bg); if (S.tab === 'settings') renderSettings(); }, 1500);
    }
    if (act === 'bgbatt') await BG.openBatterySettings().catch(() => {});
    if (act === 'switch' && confirm('Đổi người dùng?')) { await pushLeave().catch(() => {}); LS.del('me'); LS.del('lastRead'); location.reload(); }
    if (act === 'pushtest') { toast('Đang gửi thử'); const r = (await pushOut({ t: nameOf(S.me), b: 'Thông báo thử từ Dự án ma', o: 'chat', g: `thu-${Date.now()}`, test: 1 }))[0] || {}; toast(r.status >= 200 && r.status < 300 ? `Đã gửi tới máy của ${nameOf(S.other)}` : r.status === 404 || r.status === 410 ? `Máy của ${nameOf(S.other)} cần bật lại thông báo` : `Chưa gửi được${r.status ? `, mã ${r.status} ${String(r.body || '').slice(0, 60)}` : ', kiểm tra mạng'}`, 5000); if (S.tab === 'settings') renderSettings(); }
    if (act === 'pushhow') openSheet('<h3>Bật thông báo trên iPhone</h3><div class="wstep"><i>1</i><div><p>Mở trang này bằng Safari, bấm Chia sẻ, chọn Thêm vào MH chính</p></div></div><div class="wstep"><i>2</i><div><p>Mở Dự án ma từ biểu tượng vừa thêm</p></div></div><div class="wstep"><i>3</i><div><p>Vào Cài đặt, bật Thông báo khi đóng ứng dụng</p></div></div><div class="wstep"><i>4</i><div><p>Nếu chưa thấy nút bật, cập nhật iPhone lên iOS 16.4 trở lên</p></div></div>');
    if (act === 'notif') { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Đã bật thông báo' : 'Chưa bật thông báo'); renderSettings(); }
    if (act === 'code') openSheet(`<h3>Mã cấu hình</h3><div class="code-box">${esc(savedCode() || '')}</div><div class="actions" style="margin-top:12px"><button class="btn" id="cp">Sao chép</button></div>`, (sh) => { $('#cp', sh).onclick = () => copyText(savedCode()); });
    if (act === 'chpw') changePassword();
    if (act === 'lock') lockSettings();
    if (act === 'storage') storageSheet();
    if (act === 'forget' && confirm('Đăng xuất và xoá mã cấu hình khỏi thiết bị này? Dữ liệu trên GitHub vẫn được giữ nguyên.')) { if (BG) await BG.configure({ mode: 'off', wipe: true }).catch(() => {}); else await pushLeave().catch(() => {}); ['session', 'code', 'me', 'lastRead'].forEach(LS.del); SS.del(); caches.delete('duanma-img').catch(() => {}); idbClear().finally(() => location.reload()); }
    if (act === 'exitdemo') { LS.del('session'); LS.del('me'); location.reload(); }
    if (act === 'wipedemo' && confirm('Xoá toàn bộ dữ liệu dùng thử?')) { localStorage.removeItem('duanma_demo_db'); ['session', 'me', 'lastRead'].forEach(LS.del); location.reload(); }
  };
}

const REPO_SOFT = 1024 * 1024 * 1024;
async function storageSheet() {
  openSheet(`<h3>Dung lượng</h3><div id="stg"><div class="muted">Đang tính…</div></div>`, async (sh) => {
    const box = $('#stg', sh);
    try {
      const repo = await S.store.req('');
      const tree = await S.store.req(`/git/trees/${S.store.head || S.store.branch}?recursive=1`);
      const cats = [['chat/', 'Tin nhắn', '💬'], ['images/', 'Ảnh', '📷'], ['stories/', 'Story', '🎞️'], ['audio/', 'Ghi âm', '🎤'], ['gifs/', 'GIF', '🎬'], ['stickers/', 'Sticker', '😺']];
      const sum = new Map(cats.map((c) => [c[0], 0]));
      let other = 0, cur = 0;
      for (const t of tree.tree || []) {
        if (t.type !== 'blob') continue;
        cur += t.size || 0;
        const c = cats.find((x) => t.path.startsWith(x[0]));
        if (c) sum.set(c[0], sum.get(c[0]) + (t.size || 0)); else other += t.size || 0;
      }
      const total = Math.max((repo.size || 0) * 1024, cur);
      const pct = Math.min(100, (total / REPO_SOFT) * 100);
      const lvl = pct > 85 ? 'danger' : pct > 65 ? 'warn' : 'ok';
      const max = Math.max(1, ...sum.values(), other);
      const line = (ico, n, v) => `<div class="stg-row"><span>${ico} ${n}</span><div class="stg-bar"><i style="width:${(v / max) * 100}%"></i></div><b>${fmtSize(v)}</b></div>`;
      box.innerHTML = `<div class="stg-total ${lvl}"><b>${fmtSize(total)}</b><span>/ 1 GB</span></div>
        <div class="progress stg-prog ${lvl}"><div style="width:${pct.toFixed(1)}%"></div></div>
        <div class="muted" style="font-size:13px;margin:6px 0 14px">${pct > 85 ? 'Kho sắp đầy, nên tạo kho mới cho dữ liệu sau này' : pct > 65 ? 'Kho đã dùng khá nhiều, hạn chế gửi video dài' : 'Còn nhiều chỗ trống'}</div>
        ${cats.map((c) => line(c[2], c[1], sum.get(c[0]))).join('')}${line('📦', 'Khác', other)}`;
    } catch (e) {
      box.innerHTML = `<div class="err">Chưa lấy được dung lượng: ${esc(e.message)}</div>`;
    }
  });
}

const sha256 = async (str) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)))].map((x) => x.toString(16).padStart(2, '0')).join('');
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const FP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 11v3a8 8 0 0 1-1.6 4.8M8.5 20.5A11 11 0 0 0 9 14v-2a3 3 0 0 1 6 0v1M15 17.5V20M18.7 17A18 18 0 0 0 19 14v-2a7 7 0 0 0-11.9-5M5 9.5A7 7 0 0 0 5 12v2a12 12 0 0 1-.6 3.7"/></svg>';

async function bioAvailable() {
  try {
    if (BG) return !!(await BG.canBiometric()).available;
    return !!(window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  } catch { return false; }
}

async function bioEnroll() {
  if (BG) return !!(await BG.biometric({ title: 'Bật mở khoá sinh trắc học' })).ok;
  const cred = await navigator.credentials.create({ publicKey: {
    challenge: crypto.getRandomValues(new Uint8Array(32)),
    rp: { name: APP },
    user: { id: crypto.getRandomValues(new Uint8Array(16)), name: nameOf(S.me), displayName: nameOf(S.me) },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
    timeout: 60000,
  } });
  if (!cred) return false;
  LS.set('bioCred', b64u(cred.rawId));
  return true;
}

async function bioVerify() {
  try {
    if (BG) return !!(await BG.biometric({ title: `Mở khoá ${APP}` })).ok;
    const id = LS.get('bioCred');
    if (!id) return false;
    const r = await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb64u(id) }], userVerification: 'required', timeout: 60000 } });
    return !!r;
  } catch { return false; }
}

function pinPad({ title, len, onPin, bio, onForgot, onCancel, foot }) {
  const el = document.createElement('div');
  el.className = 'lock';
  const draw = () => {
    el.innerHTML = `<div class="lock-in">${CAT_HEAD}<h2>${esc(title)}</h2><div class="pin-dots">${Array.from({ length: len }, (_, i) => `<i class="${i < val.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="lock-err">${esc(err)}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="bio" class="kp-x">${bio ? FP : ''}</button><button data-k="0">0</button><button data-k="del" class="kp-x">⌫</button></div>
      <div class="lock-foot">${onForgot ? '<button class="link" data-k="forgot">Quên mã PIN</button>' : ''}${onCancel ? '<button class="link" data-k="cancel">Huỷ</button>' : ''}${foot || ''}</div></div>`;
  };
  let val = '', err = '', busy = false;
  draw();
  const press = async (k) => {
    if (busy) return;
    if (k === 'forgot') return onForgot();
    if (k === 'cancel') { el.remove(); return onCancel(); }
    if (k === 'bio') { if (bio) bio(); return; }
    if (k === 'del') { val = val.slice(0, -1); err = ''; return draw(); }
    if (!/^\d$/.test(k) || val.length >= len) return;
    val += k; err = '';
    if (navigator.vibrate) navigator.vibrate(8);
    draw();
    if (val.length === len) {
      busy = true;
      const r = await onPin(val);
      busy = false;
      if (r === true) return;
      err = typeof r === 'string' ? r : 'Mã PIN không đúng';
      val = '';
      draw();
      el.querySelector('.pin-dots').classList.add('shake');
    }
  };
  el.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
  el.addEventListener('keydown', (e) => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('del'); });
  el.tabIndex = -1;
  document.body.appendChild(el);
  setTimeout(() => el.focus(), 50);
  el.setTitle = (t) => { title = t; draw(); };
  el.setLen = (n) => { len = n; val = ''; draw(); };
  return el;
}

function lockCheck() {
  if (!LS.get('pinHash') || S.locked || S.demo || !S.me) return;
  const at = LS.get('hiddenAt', 0);
  if (at && Date.now() - at >= LS.get('lockDelay', 60000)) showLock();
}

function showLock() {
  if (!LS.get('pinHash') || S.locked) return;
  S.locked = true;
  if (document.activeElement) document.activeElement.blur();
  let fails = 0, until = 0;
  const bioOn = !!LS.get('bioOn');
  const unlock = () => { S.locked = false; LS.del('hiddenAt'); el.classList.add('out'); setTimeout(() => el.remove(), 250); setTimeout(dailyBrief, 600); };
  const tryBio = async () => { if (await bioVerify()) unlock(); };
  const el = pinPad({
    title: 'Nhập mã PIN', len: LS.get('pinLen', 4),
    bio: bioOn ? tryBio : null,
    onPin: async (pin) => {
      if (Date.now() < until) return `Thử lại sau ${Math.ceil((until - Date.now()) / 1000)} giây`;
      if (await sha256(LS.get('pinSalt') + pin) === LS.get('pinHash')) { unlock(); return true; }
      fails++;
      if (fails % 5 === 0) { until = Date.now() + 30000; return 'Sai quá nhiều lần, thử lại sau 30 giây'; }
      return 'Mã PIN không đúng';
    },
    onForgot: () => {
      if (!confirm('Đăng nhập lại bằng mật khẩu chung để đặt lại mã PIN?')) return;
      ['pinHash', 'pinSalt', 'pinLen', 'bioOn', 'bioCred', 'session'].forEach(LS.del);
      SS.del();
      location.reload();
    },
  });
  el.classList.add('lock-main');
  if (bioOn) setTimeout(tryBio, 350);
}

function pinSetup(done) {
  let first = null, len = 4;
  const el = pinPad({
    title: 'Đặt mã PIN mới', len,
    foot: '<button class="link" data-k="len">Dùng mã 6 số</button>',
    onCancel: () => done && done(false),
    onPin: async (pin) => {
      if (!first) { first = pin; el.setTitle('Nhập lại mã PIN'); el.setLen(len); return true; }
      if (pin !== first) { first = null; el.setTitle('Đặt mã PIN mới'); return 'Hai lần nhập không khớp'; }
      const salt = b64u(crypto.getRandomValues(new Uint8Array(16)));
      LS.set('pinSalt', salt); LS.set('pinLen', len); LS.set('pinHash', await sha256(salt + pin));
      el.remove();
      toast('Đã đặt mã PIN');
      if (done) done(true);
      return true;
    },
  });
  el.addEventListener('click', (e) => {
    if (!e.target.closest('[data-k="len"]')) return;
    len = len === 4 ? 6 : 4; first = null;
    el.setLen(len);
    el.querySelector('[data-k="len"]').textContent = len === 4 ? 'Dùng mã 6 số' : 'Dùng mã 4 số';
  }, true);
}

async function lockSettings() {
  const has = !!LS.get('pinHash');
  const canBio = has && await bioAvailable();
  const delay = LS.get('lockDelay', 60000);
  openSheet(`<h3>Khoá ứng dụng</h3>
    <div class="menu-list card" style="padding:0 12px">
      ${has ? `<button data-a="pinchange">Đổi mã PIN</button>
      <div class="set-row"><span>Tự khoá sau</span><div class="seg" id="ldelay">${[[30000, '30 giây'], [60000, '1 phút'], [300000, '5 phút']].map(([k, n]) => `<button data-d="${k}" class="${delay === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${canBio ? `<div class="set-row"><span>Vân tay hoặc khuôn mặt</span><div class="seg" id="lbio" style="width:110px">${[[0, 'Tắt'], [1, 'Bật']].map(([k, n]) => `<button data-b="${k}" class="${+!!LS.get('bioOn') === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>` : ''}
      <button data-a="locknow">Khoá ngay</button>
      <button data-a="pinoff" class="danger">Tắt mã PIN</button>`
    : `<button data-a="pinset">Đặt mã PIN</button>
      <button data-a="logout">Khoá bằng mật khẩu chung</button>`}
    </div>`, (sh, close) => {
    const dl = $('#ldelay', sh);
    if (dl) dl.onclick = (e) => { const b = e.target.closest('[data-d]'); if (!b) return; LS.set('lockDelay', +b.dataset.d); $$('#ldelay button', sh).forEach((x) => x.classList.toggle('on', x === b)); };
    const lb = $('#lbio', sh);
    if (lb) lb.onclick = async (e) => {
      const b = e.target.closest('[data-b]');
      if (!b) return;
      if (+b.dataset.b) {
        let ok = false;
        try { ok = await bioEnroll(); } catch {}
        if (!ok) return toast('Chưa bật được mở khoá sinh trắc học');
        LS.set('bioOn', 1);
      } else { LS.del('bioOn'); LS.del('bioCred'); }
      $$('#lbio button', sh).forEach((x) => x.classList.toggle('on', x === b));
    };
    sh.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      const act = a.dataset.a;
      close();
      if (act === 'pinset' || act === 'pinchange') pinSetup(() => { if (S.tab === 'settings') renderSettings(); });
      if (act === 'pinoff' && confirm('Tắt mã PIN trên thiết bị này?')) { ['pinHash', 'pinSalt', 'pinLen', 'bioOn', 'bioCred'].forEach(LS.del); renderSettings(); }
      if (act === 'locknow') showLock();
      if (act === 'logout') { LS.del('session'); SS.del(); location.reload(); }
    });
  });
}

function pushRows(notif) {
  if (isNative || S.demo) return '';
  const sw = (id, on, l) => `<div class="seg" style="width:120px" id="${id}">${l.map((n, k) => `<button data-v="${k}" class="${!!k === !!on ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (canPush()) return `<div class="set-item"><div class="lbl">Thông báo khi đóng ứng dụng${notif === 'denied' ? '<small>Đang bị chặn</small>' : ''}</div>${sw('pushsw', pushOn(), ['Tắt', 'Bật'])}</div>
      ${pushOn() ? `<div class="set-item"><div class="lbl">Nội dung trong thông báo</div>${sw('pushshow', pushMine().show, ['Ẩn', 'Hiện'])}</div>` : ''}`;
  if (IOS) return '<button class="set-item" data-a="pushhow"><div class="lbl">Thông báo khi đóng ứng dụng<small>Cần thêm vào màn hình chính</small></div></button>';
  return notif !== 'na' ? `<button class="set-item" data-a="notif"><div class="lbl">Thông báo tin nhắn mới<small>${notif === 'granted' ? 'Đã bật' : notif === 'denied' ? 'Đang bị chặn' : 'Đang tắt'}</small></div></button>` : '';
}

function bgSettingsHtml() {
  const mode = LS.get('bgMode', 'saver');
  const st = S.bg || {};
  return `<div class="set-group">
    <div class="set-item" style="flex-direction:column;align-items:stretch;gap:10px"><div class="lbl">Thông báo khi đóng ứng dụng</div>
      <div class="seg" id="bgmode">${[['off', 'Tắt'], ['saver', 'Tiết kiệm pin'], ['fast', 'Tức thì']].map(([k, n]) => `<button data-m="${k}" class="${mode === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    ${mode !== 'off' && st.notifications === false ? '<button class="set-item" data-a="bgnotif"><div class="lbl">Bật quyền thông báo</div></button>' : ''}
    ${mode !== 'off' && st.unrestricted === false ? '<button class="set-item" data-a="bgbatt"><div class="lbl">Cho phép chạy nền không giới hạn</div></button>' : ''}
    ${pushSubs(S.other).length ? `<button class="set-item" data-a="pushtest"><div class="lbl">Gửi thử thông báo cho ${esc(nameOf(S.other))}<small>${pushSubs(S.other).some((x) => x.ios) ? 'iPhone đã bật nhận thông báo' : 'Đã bật nhận thông báo'}</small></div></button>` : ''}
  </div>`;
}

function changePassword() {
  openSheet(`<h3>Đổi mật khẩu hoặc token</h3>
    <label class="field"><span>Token GitHub mới</span><input class="input" id="nt" autocapitalize="off" autocomplete="off" placeholder="Để trống nếu giữ token cũ"></label>
    <label class="field"><span>Mật khẩu mới</span><input class="input" id="np" type="password" autocomplete="new-password"></label>
    <label class="field"><span>Nhập lại mật khẩu</span><input class="input" id="np2" type="password" autocomplete="new-password"></label>
    <div class="err" id="err"></div>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Tạo mã mới</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = async () => {
      const pw = $('#np', sh).value;
      if (pw.length < 8) return ($('#err', sh).textContent = 'Mật khẩu cần ít nhất 8 ký tự');
      if (pw !== $('#np2', sh).value) return ($('#err', sh).textContent = 'Mật khẩu nhập lại không khớp');
      const cfg = { ...S.cfg, users: UIDS.map(nameOf) };
      const nt = $('#nt', sh).value.trim();
      if (nt) {
        cfg.token = nt;
        try { await new GitHubStore(cfg).init(); } catch (e) { return ($('#err', sh).textContent = 'Token mới không dùng được: ' + e.message); }
      }
      const code = await encryptConfig(cfg, pw);
      LS.set('code', code);
      S.cfg = cfg;
      S.store.cfg = cfg;
      if (LS.get('session')) LS.set('session', { cfg });
      close();
      openSheet(`<h3>Mã cấu hình mới</h3><div class="code-box">${esc(code)}</div><div class="actions" style="margin-top:12px"><button class="btn" id="cp">Sao chép</button></div>`, (s2) => { $('#cp', s2).onclick = () => copyText(code); });
    };
  });
}

function handleBack() {
  if (S.locked) return true;
  if (S.gameOn && S.gameClose) { S.gameClose(); return true; }
  if (rec) { stopRecording(false); return true; }
  if (overlayOpen()) { closeOverlay(); return true; }
  if (S.picker) { S.picker = null; renderPicker(); return true; }
  if (S.tab === 'projects' && S.openProject && S.projView === 'story') { S.projView = 'tasks'; renderAll(); return true; }
  if (S.tab === 'projects' && S.openProject) { leaveProject(); return true; }
  if (S.tab === 'projects' && S.home === 'lib') { goHome('list'); return true; }
  if (S.tab === 'map' && S.mapAt) { pickProv(null); return true; }
  if (S.tab !== 'chat' && S.ready) { switchTab('chat'); return true; }
  return false;
}
if (AppPlugin) {
  const App = AppPlugin;
  App.addListener('backButton', () => { if (!handleBack()) App.minimizeApp().catch(() => App.exitApp()); });
  App.addListener('pause', () => LS.set('hiddenAt', Date.now()));
  App.addListener('resume', () => {
    lockCheck();
    if (S.ready) scheduleSync(50);
    if (BG && !S.demo) BG.getStatus().then((st) => { S.bg = st; if (S.tab === 'settings') renderSettings(); }).catch(() => {});
  });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') handleBack(); });

boot();
