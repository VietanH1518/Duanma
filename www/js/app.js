import { encryptConfig, decryptConfig, isConfigCode, bytesToB64 } from './crypto.js';
import { GitHubStore, DemoStore } from './store.js';
import { BUILTIN, EMOJI_STICKERS, EMOJI_CATS, builtinUrl } from './stickers.js';
import { idbGet, idbSet, idbClear } from './cache.js';

const APP = 'Duanma';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = (n) => String(n).padStart(2, '0');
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
const BG = isNative && window.Capacitor.registerPlugin ? window.Capacitor.registerPlugin('BgSync') : null;

const I = {
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  playf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  logo: '<svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f6bff"/><stop offset="1" stop-color="#14b8a6"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#lg)"/><svg x="5" y="5" width="54" height="54" viewBox="12 12 76 76"><rect x="20" y="14" width="60" height="72" rx="10" fill="#ffffff"/><rect x="26" y="21" width="48" height="20" rx="4" fill="#0f3d5e"/><text x="70" y="36.5" text-anchor="end" font-family="DejaVu Sans Mono,monospace" font-weight="700" font-size="12" fill="#7dd3fc">123</text><rect x="25" y="48" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="38" y="48" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="51" y="48" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="64" y="48" width="10" height="8" rx="2.2" fill="#ff9f1c"/><rect x="25" y="59" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="38" y="59" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="51" y="59" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="64" y="59" width="10" height="8" rx="2.2" fill="#ff9f1c"/><rect x="25" y="70" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="38" y="70" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="51" y="70" width="10" height="8" rx="2.2" fill="#d6dde8"/><rect x="64" y="70" width="10" height="8" rx="2.2" fill="#ff9f1c"/><rect x="25" y="81" width="50" height="1" fill="none"/></svg></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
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

function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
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
  openProject: null, filter: 'all', projView: 'tasks',
  stories: {}, storyShas: {}, storyQ: new Map(),
  replyTo: null, picker: null, pickerTab: 'emoji',
  gifs: [], gifSha: null, prefs: {}, prefsSha: null, gifRes: null, gifErr: '', gifSaved: false,
  online: true, lastSync: 0, syncing: false, ready: false,
  notifiedTs: 0,
};
const imgUrlCache = new Map();

const nameOf = (id) => S.members[id] || (S.cfg && S.cfg.users[UIDS.indexOf(id)]) || id || '?';
const avatarCls = (id) => (id === 'u2' ? 'b' : '');

const root = $('#root');
applyTheme(LS.get('theme', 'auto'));

function applyTheme(t) {
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}

function savedCode() { return LS.get('code') || (isConfigCode(window.DUANMA_CONFIG) ? window.DUANMA_CONFIG.trim() : null); }

async function boot() {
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
    ${brand(APP, 'Nhắn tin và quản lý dự án chung.')}
    <button class="choice" data-go="import"><span class="em">${I.key}</span><span><b>Nhập mã cấu hình</b><small>Đã có mã từ người cùng dùng</small></span></button>
    <button class="choice" data-go="create"><span class="em">${I.tool}</span><span><b>Thiết lập mới</b><small>Kết nối kho dữ liệu GitHub</small></span></button>
    <button class="choice" data-go="demo"><span class="em">${I.play}</span><span><b>Dùng thử</b><small>Dữ liệu lưu trên thiết bị này</small></span></button>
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
    <p class="sub">Chỉ một người cần làm bước này. <button class="link" id="guide">Cách lấy token</button></p>
    <div class="row">
      <label class="field"><span>Tài khoản GitHub</span><input class="input" id="owner" placeholder="ten-tai-khoan" autocapitalize="off" autocomplete="off"></label>
      <label class="field"><span>Tên repo</span><input class="input" id="repo" placeholder="duanma-data" autocapitalize="off" autocomplete="off"></label>
    </div>
    <label class="field"><span>Token GitHub</span><input class="input" id="token" placeholder="github_pat_..." autocapitalize="off" autocomplete="off"></label>
    <div class="row">
      <label class="field"><span>Tên người thứ nhất</span><input class="input" id="u1" placeholder="Minh"></label>
      <label class="field"><span>Tên người thứ hai</span><input class="input" id="u2" placeholder="Lan"></label>
    </div>
    <label class="field"><span>Mật khẩu chung</span><input class="input" id="pw" type="password" autocomplete="new-password" placeholder="Ít nhất 8 ký tự"></label>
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
    ${brand('Đã tạo mã cấu hình', 'Gửi mã này và mật khẩu chung cho người còn lại.')}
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
    try { await S.store.init(); await S.store.snapshot(); S.members = await S.store.readJson('members.json', {}); } catch {}
  }
  authShell(`
    ${brand('Bạn là ai?', 'Chọn tên của bạn trên thiết bị này.')}
    <div class="who">
      ${UIDS.map((id) => `<button data-u="${id}"><div class="avatar ${avatarCls(id)}">${esc(initials(nameOf(id)))}</div>${esc(nameOf(id))}</button>`).join('')}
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
    const pending = [...S.pending.values()].map(({ localUrl, ...p }) => p);
    idbSet(cacheKey(), {
      v: 1, at: Date.now(),
      store: S.store.exportState(),
      days: [...S.days], dayShas: [...S.dayShas], loadedDays: [...S.loadedDays], allDays: S.allDays,
      projects: S.projects, projSha: S.projSha,
      stickers: S.stickers, stickSha: S.stickSha,
      members: S.members, membersSha: S.membersSha,
      reads: S.reads, readShas: S.readShas,
      stories: S.stories, storyShas: S.storyShas,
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
  S.reads = c.reads || {}; S.readShas = c.readShas || {};
  S.stories = c.stories || {}; S.storyShas = c.storyShas || {};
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
  S.store.seed(c.store, blobs);
  S.lastSync = c.at;
  return true;
}

async function afterUnlock() {
  const me = LS.get('me');
  if (!UIDS.includes(me)) return renderWho();
  S.me = me;
  S.other = UIDS.find((u) => u !== me);
  if (!S.store) S.store = new GitHubStore(S.cfg);
  S.notifiedTs = Date.now();
  renderShell();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await loadStoryQ();
  if (await restoreCache()) {
    S.ready = true;
    renderAll();
    scrollChatBottom();
  }
  try {
    if (!S.demo && (!S.cfg.branch || !S.store.head)) await S.store.init();
    await sync(true);
    if (S.pending.size) flushOutbox();
    if (S.storyQ.size) flushStories();
    if (BG && !S.demo) {
      await bgConfigure();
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
      me: S.me, other: S.other, meName: nameOf(S.me), otherName: nameOf(S.other),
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
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ready) { scheduleSync(50); markRead(); } });
window.addEventListener('online', () => S.ready && scheduleSync(50));
window.addEventListener('storage', (e) => { if (S.demo && e.key === 'duanma_demo_db') scheduleSync(30); });

function handleSyncError(e) {
  console.warn(e);
  S.online = false;
  renderTopbar();
  if (e.status === 401) toast('Token GitHub không hợp lệ hoặc đã hết hạn. Hãy tạo mã cấu hình mới.', 5000);
  else if ((e.status === 404 || e.status === 409) && !S.demo) S.store.init().catch(() => {});
  else if (e.status === 403 || e.status === 429) { S.store.rateRemaining = 0; toast('Đã dùng hết lượt GitHub API trong giờ này, ứng dụng sẽ đồng bộ chậm lại', 5000); }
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
      if (sha && sha !== S.readShas[u]) jobs.push(st.readJson(path, {}).then((d) => { S.reads[u] = d.lastRead || 0; S.readShas[u] = sha; }));
    }
    watch('members.json', 'membersSha', {}, (d) => { S.members = d; });
    watch('gifs.json', 'gifSha', [], (d) => { S.gifs = d; });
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

    const fresh = allMessages().filter((m) => !beforeIds.has(m.id) && m.from !== S.me && m.ts > S.notifiedTs);
    if (fresh.length) {
      S.notifiedTs = Math.max(...fresh.map((m) => m.ts));
      notifyIncoming(fresh[fresh.length - 1]);
    }
    if (S.ready) renderAll();
    bgSetHead();
  } finally {
    S.syncing = false;
  }
}

function notifyIncoming(m) {
  const body = m.type === 'text' ? m.text : m.type === 'image' ? '📷 Đã gửi một ảnh' : m.type === 'audio' ? '🎤 Đã gửi một tin nhắn thoại' : m.type === 'gif' ? 'Đã gửi một GIF' : 'Đã gửi một sticker';
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(nameOf(m.from), { body, icon: 'icons/icon-192.png', tag: 'duanma' }); } catch {}
  } else if (!document.hidden && S.tab !== 'chat') {
    toast(`${nameOf(m.from)}: ${body.slice(0, 60)}`);
  }
  if (navigator.vibrate && !document.hidden) navigator.vibrate(60);
}

function allMessages() {
  const map = new Map();
  const reacts = [];
  S.msgFile.clear();
  for (const [path, arr] of S.days) {
    for (const m of arr) {
      if (m.kind === 'react') reacts.push(m);
      else { map.set(m.id, m); S.msgFile.set(m.id, path); }
    }
  }
  for (const m of S.pending.values()) {
    if (m.kind === 'react') reacts.push(m);
    else if (!map.has(m.id)) map.set(m.id, m);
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
  clearTimeout(readTimer);
  const write = () => {
    if ((S.reads[S.me] || 0) >= lastTs) return;
    if (S.pending.size) { readTimer = setTimeout(write, 1500); return; }
    const wait = (S.lastReadWrite || 0) + 20000 - Date.now();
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
      <button data-tab="settings">${I.gear}<span>Cài đặt</span></button>
    </nav>`;
  $('#tabbar').onclick = (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) switchTab(b.dataset.tab);
  };
  renderAll();
}

function switchTab(tab) {
  if (rec) stopRecording(false);
  stopAudio();
  if (S.tab === tab && tab === 'projects' && S.openProject) S.openProject = null;
  S.tab = tab;
  S.picker = null;
  renderAll();
  if (tab === 'chat') { scrollChatBottom(); markRead(); }
  scheduleSync(tab === 'chat' ? 200 : undefined);
}

function renderAll() {
  if (!$('#view')) return;
  saveCache();
  $$('#tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
  renderTopbar();
  if (S.tab === 'chat') renderChat();
  else if (S.tab === 'projects') renderProjects();
  else renderSettings();
  updateBadge();
}

function updateBadge() {
  const n = unreadCount();
  const b = $('#badge');
  if (b) { b.textContent = n > 99 ? '99+' : n; b.classList.toggle('hidden', !n || S.tab === 'chat'); }
  document.title = n && S.tab !== 'chat' ? `${n} tin mới · ${APP}` : APP;
}

function renderTopbar() {
  const tb = $('#topbar');
  if (!tb) return;
  const status = S.online ? `<span class="dot"></span>Đã đồng bộ ${S.lastSync ? hhmm(S.lastSync) : ''}` : '<span class="dot off"></span>Mất kết nối, đang thử lại';
  if (S.tab === 'chat') {
    tb.innerHTML = `<div class="avatar ${avatarCls(S.other)}">${esc(initials(nameOf(S.other)))}</div>
      <div class="title"><b>${esc(nameOf(S.other))}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-sync" title="Đồng bộ">${I.sync}</button>`;
  } else if (S.tab === 'projects' && S.openProject) {
    const p = findProject(S.openProject);
    tb.innerHTML = `<button class="icon-btn" id="tb-back">${I.back}</button>
      <div class="title"><b>${esc(p ? (p.emoji || '📁') + ' ' + p.name : 'Dự án')}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-more">${I.more}</button>`;
  } else {
    tb.innerHTML = `<div class="title"><b>${S.tab === 'projects' ? 'Dự án' : 'Cài đặt'}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-sync" title="Đồng bộ">${I.sync}</button>`;
  }
  const sb = $('#tb-sync');
  if (sb) sb.onclick = async () => { try { S.store.dirty = true; await sync(true); toast('Đã đồng bộ'); } catch (e) { handleSyncError(e); toast(e.message); } };
  const bk = $('#tb-back');
  if (bk) bk.onclick = () => { S.openProject = null; renderAll(); };
  const mo = $('#tb-more');
  if (mo) mo.onclick = () => projectMenu(S.openProject);
}

function renderChat() {
  const view = $('#view');
  let list = $('#msgs', view);
  if (!list) {
    view.innerHTML = `
      <div class="scroll" id="chat-scroll"><div class="messages" id="msgs"></div></div>
      <div class="composer-wrap" id="composer-wrap">
        <div class="reply-bar hidden" id="reply-bar"><div id="reply-text"></div><button class="icon-btn" id="reply-x">${I.x}</button></div>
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
  const sc = $('#chat-scroll');
  const nearBottom = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 120;
  const prevH = sc.scrollHeight, prevTop = sc.scrollTop;

  const msgs = allMessages();
  S._msgIndex = new Map(msgs.map((x) => [x.id, x]));
  const olderAvail = S.allDays.some((p) => !S.loadedDays.has(p));
  let html = olderAvail ? '<button class="btn ghost small load-older" id="older">Xem tin nhắn cũ hơn</button>' : '';
  if (!msgs.length) html += `<div class="empty"><div class="big">💬</div>Chưa có tin nhắn nào.<br>Hãy gửi tin đầu tiên cho ${esc(nameOf(S.other))}.</div>`;
  let lastDay = '', prev = null;
  const myLast = [...msgs].reverse().find((m) => m.from === S.me && !S.pending.has(m.id));
  const otherRead = S.reads[S.other] || 0;
  for (const m of msgs) {
    const dl = dayLabel(m.ts);
    if (dl !== lastDay) { html += `<div class="day-sep">${dl}</div>`; lastDay = dl; prev = null; }
    const mine = m.from === S.me;
    const cont = prev && prev.from === m.from && m.ts - prev.ts < 5 * 60000;
    html += renderMsg(m, mine, cont, m === myLast && otherRead >= m.ts, m === myLast);
    prev = m;
  }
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

function renderMsg(m, mine, cont, seen, last) {
  const cls = `msg ${mine ? 'mine' : ''} ${cont ? 'cont' : 'first-in-group'}`;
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
  } else {
    inner = `<div class="bubble ${onlyEmoji(m.text) ? 'big-emoji' : ''}">${linkify(m.text)}</div>`;
  }
  let quote = '';
  if (m.replyTo && !m.deleted) {
    const r = S._msgIndex && S._msgIndex.get(m.replyTo);
    quote = `<div class="reply-quote">↪ ${esc(r ? `${nameOf(r.from)}: ${msgPreview(r)}` : 'Tin nhắn')}</div>`;
  }
  const reacts = m.reactions && Object.keys(m.reactions).length && !m.deleted
    ? `<div class="reactions">${Object.values(m.reactions).map(esc).join('')}</div>` : '';
  const p = S.pending.get(m.id);
  let meta = '';
  if (p && p.status === 'error') meta = `<div class="meta err">Chưa gửi được · <button class="link" data-retry="${m.id}">Gửi lại</button> · <button class="link" data-drop="${m.id}">Bỏ</button></div>`;
  else if (p) meta = '<div class="meta sending">Đang gửi</div>';
  else if (seen) meta = `<div class="meta">${hhmm(m.ts)} · Đã xem</div>`;
  else if (last) meta = `<div class="meta">${hhmm(m.ts)} · Đã gửi</div>`;
  else if (!cont || mine) meta = `<div class="meta">${hhmm(m.ts)}</div>`;
  return `<div class="${cls}" data-mid="${m.id}">${quote}${inner}${reacts}${meta}</div>`;
}

const msgPreview = (m) => (m.deleted ? 'Đã thu hồi' : m.type === 'image' ? '📷 Ảnh' : m.type === 'sticker' ? 'Sticker' : m.type === 'audio' ? '🎤 Tin nhắn thoại' : m.type === 'gif' ? 'GIF' : (m.text || '').slice(0, 80));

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
  txt.addEventListener('input', grow);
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
    txt.value = ''; grow();
    sendMessage({ type: 'text', text: t });
  };
  $('#btn-send').onmousedown = (e) => e.preventDefault();
  $('#btn-send').onclick = doSend;
  $('#btn-img').onclick = () => $('#file-image').click();
  $('#btn-stk').onclick = () => { S.picker = S.picker ? null : 'open'; txt.blur(); renderPicker(); scrollChatBottom(); };
  $('#reply-x').onclick = () => setReply(null);

  const list = $('#msgs');
  list.addEventListener('click', (e) => {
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
}

function applyFile(path, arr) {
  S.days.set(path, arr);
  S.dayShas.set(path, S.store.files.get(path));
  const k = keyOfPath(path);
  S.loadedDays.add(k);
  if (!S.allDays.includes(k)) { S.allDays.push(k); S.allDays.sort(); }
}

let flushing = false;
async function flushOutbox() {
  if (flushing) return;
  flushing = true;
  try {
    for (;;) {
      const batch = [...S.pending.values()].filter((p) => p.status === 'sending');
      if (!batch.length) break;
      let failed = null;
      for (const p of batch) {
        if (!p.upload || p.upload.done) continue;
        try {
          const upath = p.upload.path || p.img.path;
          await S.store.putBinary(upath, p.upload.b64, `${nameOf(S.me)}: ${p.type === 'audio' ? 'ghi âm' : 'ảnh'}`, p.upload.mime);
          p.upload.done = true;
          if (p.localUrl) imgUrlCache.set(upath, p.localUrl);
        } catch (e) { p.status = 'error'; failed = e; }
      }
      const groups = new Map();
      for (const p of batch) {
        if (p.status !== 'sending') continue;
        const { status, localUrl, upload, ...entry } = p;
        const path = `${dayKey(entry.ts)}/${S.me}.json`;
        if (!groups.has(path)) groups.set(path, []);
        groups.get(path).push(entry);
      }
      for (const [path, entries] of groups) {
        try {
          const arr = await S.store.update(path, (a) => { for (const e of entries) if (!a.some((x) => x.id === e.id)) a.push(e); return a; }, [], `${nameOf(S.me)}: tin nhắn`);
          applyFile(path, arr);
          entries.forEach((e) => S.pending.delete(e.id));
        } catch (e) {
          failed = e;
          entries.forEach((x) => { const p = S.pending.get(x.id); if (p) p.status = 'error'; });
        }
      }
      if (failed) {
        console.warn(failed);
        toast(failed.offline ? 'Không có mạng, tin nhắn chưa gửi được' : 'Gửi lỗi: ' + failed.message);
        [...S.pending.values()].filter((p) => p.kind === 'react' && p.status === 'error').forEach((p) => S.pending.delete(p.id));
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
  const path = S.msgFile.get(id);
  if (!path) return;
  const local = S.days.get(path).find((x) => x.id === id);
  if (local) fn(local);
  renderChat();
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

function messageMenu(id) {
  const m = allMessages().find((x) => x.id === id);
  if (!m || S.pending.has(id) || m.deleted) return;
  const mine = m.from === S.me;
  const R = ['👍', '❤️', '😂', '😮', '😢', '✅'];
  const my = m.reactions && m.reactions[S.me];
  openSheet(`
    <div class="react-row">${R.map((r) => `<button data-r="${r}" class="${my === r ? 'on' : ''}">${r}</button>`).join('')}${my && !R.includes(my) ? `<button data-r="${my}" class="on">${my}</button>` : ''}<button class="more" data-rmore="1" aria-label="Thêm cảm xúc">${I.plus}</button></div>
    <div class="react-all hidden"><div class="picker-grid emoji">${emojiGridHtml('data-r')}</div></div>
    <div class="menu-list card" style="padding:0 12px">
      <button data-a="reply">Trả lời</button>
      ${m.type === 'text' ? '<button data-a="copy">Sao chép</button>' : ''}
      ${m.type === 'image' ? '<button data-a="view">Xem ảnh</button>' : ''}
      ${m.type === 'gif' ? '<button data-a="savegif">Lưu vào GIF đã lưu</button>' : ''}
      ${mine ? '<button data-a="del" class="danger">Thu hồi</button>' : ''}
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
      if (a.dataset.a === 'copy') copyText(m.text);
      if (a.dataset.a === 'savegif') saveGif({ url: m.gif.url, path: m.gif.path, w: m.gif.w, h: m.gif.h });
      if (a.dataset.a === 'view') { const url = await getImageUrl(m.img.path); openViewer(url); }
      if (a.dataset.a === 'del' && confirm('Thu hồi tin nhắn này?')) updateMessage(id, (t) => { t.deleted = true; delete t.text; delete t.reactions; }, `${nameOf(S.me)} thu hồi tin nhắn`);
    };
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
  if (!key) return saved + '<div class="gif-hint">Muốn tìm GIF trên mạng, thêm khoá GIPHY trong Cài đặt.</div>';
  if (S.gifSaved) return saved + (S.gifs.length ? '' : '<div class="gif-hint">Nhấn giữ một GIF trong kết quả tìm kiếm để lưu vào đây.</div>');
  if (S.gifRes == null) return '<div class="gif-hint">Đang tải…</div>';
  if (S.gifErr) return `<div class="gif-hint">${esc(S.gifErr)}</div>`;
  if (!S.gifRes.length) return '<div class="gif-hint">Không tìm thấy GIF nào</div>';
  return S.gifRes.map((g, i) => `<button data-gr="${i}"><img src="${esc(g.prev)}" loading="lazy" alt=""></button>`).join('') + '<div class="gif-hint giphy">Nguồn GIPHY</div>';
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
    <p class="muted">Ứng dụng dùng GIPHY để tìm GIF. Cần một khoá miễn phí, dùng chung cho cả hai người.</p>
    <ol class="muted steps"><li>Vào developers.giphy.com, đăng nhập hoặc tạo tài khoản</li><li>Chọn Create an API Key, chọn loại API, đặt tên tuỳ ý</li><li>Sao chép khoá và dán vào ô bên dưới</li></ol>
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
  const tabs = [['emoji', 'Emoji'], ['builtin', 'Sticker'], ['gif', 'GIF'], ['emojistk', 'Emoji lớn'], ['custom', 'Bộ sưu tập']];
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
      head = `<div class="gif-top"><input class="input" id="gif-q" placeholder="Tìm GIF" autocomplete="off" enterkeyhint="search" value="${esc(S.gifQ || '')}"><button class="chip-btn ${S.gifSaved ? 'on' : ''}" id="gif-saved">Đã lưu</button></div>`;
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

function hydrateImages(container) {
  $$('img[data-path]', container).forEach(async (img) => {
    try {
      const url = await getImageUrl(img.dataset.path);
      img.src = url;
      img.classList.remove('loading');
      if (img.classList.contains('msg-img')) img.dataset.view = url;
    } catch {
      img.classList.remove('loading');
      img.alt = 'Không tải được ảnh';
    }
  });
}

function openViewer(url) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="viewer"><img src="${url}" alt=""><button class="icon-btn close">${I.x}</button>
    ${isNative ? '' : `<a class="btn ghost small dl" href="${url}" download="duanma-${Date.now()}.jpg">Tải xuống</a>`}</div>`;
  $('.viewer', ov).onclick = (e) => { if (!e.target.closest('.dl')) closeOverlay(); };
}

function openSheet(html, bind) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="backdrop"></div><div class="sheet"><div class="grab"></div>${html}</div>`;
  const close = () => closeOverlay();
  $('.backdrop', ov).onclick = close;
  if (bind) bind($('.sheet', ov), close);
}
function closeOverlay() { $('#overlay').innerHTML = ''; }
const overlayOpen = () => !!$('#overlay').children.length;

const findProject = (id) => S.projects.projects.find((p) => p.id === id);

function projStats(p) {
  const t = p.tasks || [];
  const done = t.filter((x) => x.done).length;
  const est = t.reduce((s, x) => s + (x.est || 0), 0);
  const actual = t.reduce((s, x) => s + (x.actual || 0), 0);
  const spentEst = t.filter((x) => x.done).reduce((s, x) => s + (x.actual || x.est || 0), 0);
  return { total: t.length, done, pct: t.length ? Math.round((done / t.length) * 100) : 0, est, actual, spentEst };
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

function renderProjects() {
  const view = $('#view');
  if (S.openProject) {
    const p = findProject(S.openProject);
    if (!p) { S.openProject = null; return renderProjects(); }
    return renderProjectDetail(view, p);
  }
  const ps = S.projects.projects;
  const active = ps.filter((p) => !p.archived);
  const archived = ps.filter((p) => p.archived);
  const card = (p) => {
    const s = projStats(p);
    return `<button class="card proj" data-open="${p.id}">
      <div class="proj-head"><div class="proj-emoji">${esc(p.emoji || '📁')}</div>
        <div style="min-width:0;flex:1"><div class="name">${esc(p.name)}</div>${p.desc ? `<div class="desc">${esc(p.desc)}</div>` : ''}</div>
        ${s.total && s.done === s.total ? '<span class="chip ok">Hoàn thành</span>' : ''}</div>
      <div class="progress"><div style="width:${s.pct}%"></div></div>
      <div class="proj-stats"><span>${s.done}/${s.total} nhiệm vụ${storyCount(p.id) ? ` · ${storyCount(p.id)} story` : ''}</span><span>Dự kiến ${money(s.est)}${p.budget ? ` / ${money(p.budget)}` : ''}</span></div>
    </button>`;
  };
  const totalEst = active.reduce((s, p) => s + projStats(p).est, 0);
  view.innerHTML = `<div class="scroll"><div class="list">
    ${active.length ? `<div class="muted" style="font-size:13px;padding:0 4px">${active.length} dự án đang làm · Tổng dự kiến <b>${money(totalEst)}</b></div>` : ''}
    ${active.map(card).join('') || '<div class="empty"><div class="big">🗂️</div>Chưa có dự án nào.</div>'}
    ${archived.length ? `<div class="section-title">Đã lưu trữ</div>${archived.map(card).join('')}` : ''}
  </div></div>
  <button class="fab" id="new-proj">${I.plus}Dự án mới</button>`;
  view.onclick = (e) => {
    const o = e.target.closest('[data-open]');
    if (o) { S.openProject = o.dataset.open; S.filter = 'all'; S.projView = 'tasks'; renderAll(); const sc = $('#view .scroll'); if (sc) sc.scrollTop = 0; }
  };
  $('#new-proj').onclick = () => projectForm();
}

const EMOJI_PROJ = ['📁', '🏠', '🏪', '✈️', '🏕️', '💼', '📈', '🛒', '🚗', '📚', '🎯', '🎂', '🎁', '🛠️', '💰', '🌱'];

function projectForm(p) {
  const isNew = !p;
  p = p || { emoji: '📁', name: '', desc: '', budget: 0 };
  openSheet(`
    <h3>${isNew ? 'Dự án mới' : 'Sửa dự án'}</h3>
    <div class="field"><span>Biểu tượng</span><div class="color-pick" id="emo">${EMOJI_PROJ.map((e) => `<button data-e="${e}" class="${e === p.emoji ? 'on' : ''}">${e}</button>`).join('')}</div></div>
    <label class="field"><span>Tên dự án</span><input class="input" id="pn" value="${esc(p.name)}" placeholder="Ví dụ: Sửa văn phòng"></label>
    <label class="field"><span>Mô tả</span><input class="input" id="pd" value="${esc(p.desc || '')}"></label>
    <label class="field"><span>Ngân sách</span><input class="input" id="pb" inputmode="decimal" value="${moneyInput(p.budget)}" placeholder="Ví dụ: 5tr, 500k, 5000000"></label>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">${isNew ? 'Tạo dự án' : 'Lưu'}</button></div>
  `, (sheet, close) => {
    let emoji = p.emoji || '📁';
    $('#emo', sheet).onclick = (e) => { const b = e.target.closest('[data-e]'); if (!b) return; emoji = b.dataset.e; $$('#emo button', sheet).forEach((x) => x.classList.toggle('on', x === b)); };
    $('#cancel', sheet).onclick = close;
    if (isNew) setTimeout(() => $('#pn', sheet).focus(), 250);
    $('#save', sheet).onclick = () => {
      const name = $('#pn', sheet).value.trim();
      if (!name) return toast('Nhập tên dự án');
      const vals = { name, emoji, desc: $('#pd', sheet).value.trim(), budget: parseMoney($('#pb', sheet).value) };
      close();
      if (isNew) {
        const np = { id: uid(), ...vals, tasks: [], createdBy: S.me, createdAt: Date.now() };
        S.openProject = np.id;
        mutateProjects((d) => { if (!d.projects.some((x) => x.id === np.id)) d.projects.unshift(np); }, `${nameOf(S.me)} tạo dự án ${name}`);
      } else {
        mutateProjects((d) => { const t = d.projects.find((x) => x.id === p.id); if (t) Object.assign(t, vals); }, `${nameOf(S.me)} sửa dự án ${name}`);
      }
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
  tasks = [...tasks].sort((a, b) => (a.done - b.done) || (a.createdAt - b.createdAt));
  const prevScroll = $('#view .scroll') ? $('#view .scroll').scrollTop : 0;
  const seg = `<div class="seg" id="pv"><button data-pv="tasks" class="${S.projView === 'tasks' ? 'on' : ''}">Nhiệm vụ</button><button data-pv="story" class="${S.projView === 'story' ? 'on' : ''}">Story${storyCount(p.id) ? ' · ' + storyCount(p.id) : ''}</button></div>`;
  if (S.projView === 'story') return renderStories(view, p, seg, prevScroll);
  view.innerHTML = `<div class="scroll"><div class="list">
    ${seg}
    <div class="card">
      ${p.desc ? `<div class="muted" style="margin-bottom:8px">${esc(p.desc)}</div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:22px">${s.pct}%</b><span class="muted">${s.done}/${s.total} nhiệm vụ</span></div>
      <div class="progress"><div style="width:${s.pct}%"></div></div>
      <div class="summary">
        <div class="stat ${over ? 'over' : ''}"><small>Chi phí dự kiến</small><b>${money(s.est)}</b></div>
        <div class="stat"><small>Đã chi</small><b>${money(s.actual)}</b></div>
        <div class="stat"><small>Ngân sách</small><b>${p.budget ? money(p.budget) : '—'}</b></div>
        <div class="stat ${p.budget && p.budget - s.actual < 0 ? 'over' : ''}"><small>${p.budget ? 'Ngân sách còn lại' : 'Còn phải chi'}</small><b>${p.budget ? money(p.budget - s.actual) : money(Math.max(0, s.est - s.spentEst))}</b></div>
      </div>
      ${over ? `<div class="chip danger" style="margin-top:10px">Dự kiến vượt ngân sách ${money(s.est - p.budget)}</div>` : ''}
    </div>
    <form class="quick-add" id="qa"><input class="input" id="qa-t" placeholder="Thêm nhiệm vụ, ví dụ: Mua sơn 1.2tr" autocomplete="off"><button class="btn" style="width:46px;padding:0">${I.plus}</button></form>
    <div class="filters">${Object.entries(F).map(([k, n]) => `<button data-f="${k}" class="${S.filter === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
    ${tasks.length ? `<div class="tasks">${tasks.map((t) => {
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
        </button></div>`;
    }).join('')}</div>` : `<div class="empty"><div class="big">📝</div>${(p.tasks || []).length ? 'Không có nhiệm vụ nào ở mục này' : 'Chưa có nhiệm vụ nào.'}</div>`}
  </div></div>`;
  $('#view .scroll').scrollTop = prevScroll;
  $('#qa').onsubmit = (e) => {
    e.preventDefault();
    const inp = $('#qa-t');
    let title = inp.value.trim();
    if (!title) return;
    let est = 0;
    const m = title.match(/\s(\d+(?:[.,]\d+)*\s?(?:k|tr|triệu|m|đ|₫|nghìn|ngàn)?)$/i);
    if (m && /[a-zđ₫]/i.test(m[1])) { est = parseMoney(m[1]); title = title.slice(0, m.index).trim(); }
    const t = { id: uid(), title, done: false, assignee: '', est, createdBy: S.me, createdAt: Date.now() };
    inp.value = '';
    mutateProjects((d) => { const pr = d.projects.find((x) => x.id === p.id); if (pr && !pr.tasks.some((k) => k.id === t.id)) pr.tasks.push(t); }, `${nameOf(S.me)} thêm nhiệm vụ: ${title}`);
    setTimeout(() => $('#qa-t') && $('#qa-t').focus(), 50);
  };
  view.onclick = (e) => {
    const pv = e.target.closest('[data-pv]');
    if (pv) { S.projView = pv.dataset.pv; renderAll(); return; }
    const f = e.target.closest('[data-f]');
    if (f) { S.filter = f.dataset.f; return renderAll(); }
    const tk = e.target.closest('[data-tick]');
    if (tk) {
      const id = tk.dataset.tick;
      const cur = p.tasks.find((x) => x.id === id);
      const val = !(cur && cur.done);
      if (navigator.vibrate) navigator.vibrate(15);
      return mutateProjects((d) => {
        const t = d.projects.find((x) => x.id === p.id)?.tasks.find((x) => x.id === id);
        if (t) { t.done = val; t.doneBy = val ? S.me : null; t.doneAt = val ? Date.now() : null; }
      }, `${nameOf(S.me)} ${val ? 'hoàn thành' : 'mở lại'}: ${cur ? cur.title : ''}`);
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) taskForm(p.id, ed.dataset.edit);
  };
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

function renderStories(view, p, seg, prevScroll) {
  const list = storyList(p.id);
  const groups = [];
  for (const it of list) {
    const d = new Date(it.ts);
    const label = `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
    if (!groups.length || groups[groups.length - 1].label !== label) groups.push({ label, items: [] });
    groups[groups.length - 1].items.push(it);
  }
  const tile = (it) => {
    const img = it.local
      ? `<img src="${it.localUrl}" alt="">`
      : it.thumb || it.type === 'image' ? `<img class="loading" data-path="${esc(it.thumb || it.path)}" alt="">` : `<div class="snothumb">${I.play}</div>`;
    const state = it.local
      ? it.status === 'error' ? '<span class="sstate err">Lỗi, nhấn để thử lại</span>' : `<span class="sprog"><i style="width:${Math.round((it.progress || 0) * 100)}%"></i></span>`
      : '';
    return `<button class="stile" data-story="${it.id}" ${it.local ? `data-sq="${it.id}"` : ''}>${img}
      ${it.type === 'video' ? `<span class="sdur">${I.play}${it.dur ? fmtDur(it.dur) : ''}</span>` : ''}${state}</button>`;
  };
  view.innerHTML = `<div class="scroll"><div class="list">
    ${seg}
    <button class="card story-add" id="st-add">${I.plus}<div><b>Thêm ảnh hoặc video</b><small>Lưu trên máy và trong kho GitHub</small></div></button>
    ${groups.length ? groups.map((g) => `<div class="section-title">${g.label}</div><div class="sgrid">${g.items.map(tile).join('')}</div>`).join('')
    : '<div class="empty"><div class="big">🎞️</div>Chưa có story nào.<br>Lưu lại những khoảnh khắc của dự án ở đây.</div>'}
  </div></div>`;
  $('#view .scroll').scrollTop = prevScroll;
  hydrateImages(view);
  $('#st-add').onclick = () => pickStory(p.id);
  view.onclick = (e) => {
    const pv = e.target.closest('[data-pv]');
    if (pv) { S.projView = pv.dataset.pv; renderAll(); return; }
    const t = e.target.closest('[data-story]');
    if (!t) return;
    const q = S.storyQ.get(t.dataset.story);
    if (q && q.status === 'error') { q.status = 'sending'; renderAll(); flushStories(); return; }
    openStory(p.id, t.dataset.story);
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

function composeStory(pid, files) {
  const tooBig = files.filter((f) => f.type.startsWith('video/') && f.size > STORY_MAX);
  files = files.filter((f) => (f.type.startsWith('image/') || f.type.startsWith('video/')) && !tooBig.includes(f));
  if (tooBig.length) toast(`Video tối đa ${fmtSize(STORY_MAX)}, đã bỏ qua ${tooBig.length} tệp quá lớn`, 4500);
  if (!files.length) return;
  const urls = files.map((f) => URL.createObjectURL(f));
  const total = files.reduce((s, f) => s + (f.type.startsWith('video/') ? f.size : 0), 0);
  openSheet(`<h3>Thêm story</h3>
    <div class="spreview">${files.map((f, i) => (f.type.startsWith('video/') ? `<video src="${urls[i]}" muted playsinline preload="metadata"></video>` : `<img src="${urls[i]}" alt="">`)).join('')}</div>
    <label class="field"><span>Ghi chú</span><textarea class="input" id="sc" rows="2" placeholder="Viết vài dòng cho kỷ niệm này"></textarea></label>
    ${total ? `<p class="muted" style="font-size:13px">Video ${fmtSize(total)} sẽ được tải lên trong nền.</p>` : ''}
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="ok">Đăng ${files.length > 1 ? files.length + ' mục' : ''}</button></div>`, (sh, close) => {
    const done = () => { urls.forEach((u) => URL.revokeObjectURL(u)); close(); };
    $('#cancel', sh).onclick = done;
    $('#ok', sh).onclick = async () => {
      const btn = $('#ok', sh);
      btn.disabled = true; btn.textContent = 'Đang xử lý…';
      const caption = $('#sc', sh).value.trim();
      try {
        for (const f of files) {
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

function openStory(pid, id) {
  const list = storyList(pid);
  let i = Math.max(0, list.findIndex((x) => x.id === id));
  const ov = $('#overlay');
  ov.innerHTML = `<div class="viewer sview">
    <div class="smedia"></div>
    <div class="stop"><div class="swho"></div>
      <a class="icon-btn sdl" title="Tải xuống" ${isNative ? 'hidden' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></a>
      <button class="icon-btn sdel" title="Xoá"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
      <button class="icon-btn sclose">${I.x}</button></div>
    <button class="snav prev">${I.back}</button><button class="snav next">${I.back}</button>
    <div class="scap"></div>
  </div>`;
  const box = $('.sview', ov);
  const show = async () => {
    const it = list[i];
    const media = $('.smedia', box);
    $('.swho', box).innerHTML = `<b>${esc(nameOf(it.by))}</b><small>${fullDate(it.ts)} · ${i + 1}/${list.length}</small>`;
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
    await deleteStory(pid, it);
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
      close();
      mutateProjects((d) => {
        const x = d.projects.find((q) => q.id === pid)?.tasks.find((q) => q.id === tid);
        if (!x) return;
        Object.assign(x, vals);
        if (done !== !!x.done) { x.done = done; x.doneBy = done ? S.me : null; x.doneAt = done ? Date.now() : null; }
      }, `${nameOf(S.me)} sửa nhiệm vụ: ${title}`);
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

function renderSettings() {
  const view = $('#view');
  const theme = LS.get('theme', 'auto');
  const notif = 'Notification' in window && !isNative ? Notification.permission : 'na';
  view.innerHTML = `<div class="scroll"><div class="settings">
    <div class="set-group">
      <div class="set-item"><div class="avatar ${avatarCls(S.me)}">${esc(initials(nameOf(S.me)))}</div><div class="lbl"><b>${esc(nameOf(S.me))}</b><small>Đang trò chuyện với ${esc(nameOf(S.other))}</small></div></div>
      <button class="set-item" data-a="names"><div class="lbl">Tên hiển thị<small>Đổi cách gọi của hai người</small></div></button>
      <button class="set-item" data-a="switch"><div class="lbl">Đổi người dùng trên thiết bị này</div></button>
    </div>
    <div class="set-group">
      <div class="set-item"><div class="lbl">Giao diện</div>
        <div class="seg" style="width:190px" id="theme">${[['auto', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']].map(([k, n]) => `<button data-t="${k}" class="${theme === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <button class="set-item" data-a="giphy"><div class="lbl">GIF trên mạng<small>${S.prefs.giphyKey ? 'Đã có khoá GIPHY' : 'Chưa có khoá GIPHY, nhấn để thêm'}</small></div></button>
      ${notif !== 'na' ? `<button class="set-item" data-a="notif"><div class="lbl">Thông báo tin nhắn mới<small>${notif === 'granted' ? 'Đã bật' : notif === 'denied' ? 'Đang bị chặn trong cài đặt trình duyệt' : 'Nhấn để bật'}</small></div></button>` : ''}
    </div>
    ${BG && !S.demo ? bgSettingsHtml() : ''}
    <div class="set-group">
      <div class="set-item"><div class="lbl">Kho dữ liệu<small>${S.demo ? 'Trên thiết bị này' : `github.com/${esc(S.cfg.owner)}/${esc(S.cfg.repo)}`}</small></div></div>
      <div class="set-item"><div class="lbl">Đồng bộ<small>${S.lastSync ? 'Lần cuối ' + hhmm(S.lastSync) : '—'}${S.store.rateRemaining != null ? ` · Còn ${S.store.rateRemaining} lượt API trong giờ` : ''}</small></div></div>
      ${S.demo ? '' : `<button class="set-item" data-a="code"><div class="lbl">Mã cấu hình<small>Dùng để đăng nhập trên thiết bị khác</small></div></button>
      <button class="set-item" data-a="chpw"><div class="lbl">Đổi mật khẩu hoặc token</div></button>`}
    </div>
    <div class="set-group">
      ${S.demo ? '<button class="set-item danger" data-a="exitdemo"><div class="lbl">Thoát bản dùng thử</div></button><button class="set-item danger" data-a="wipedemo"><div class="lbl">Xoá dữ liệu dùng thử</div></button>'
    : `<button class="set-item" data-a="lock"><div class="lbl">Khoá ứng dụng</div></button>
      <button class="set-item danger" data-a="forget"><div class="lbl">Đăng xuất khỏi thiết bị này</div></button>`}
    </div>
    <p class="muted" style="text-align:center;font-size:12px">${APP} 1.5</p>
  </div></div>`;
  const bgm = $('#bgmode');
  if (bgm) bgm.onclick = async (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    await bgConfigure(b.dataset.m);
    if (b.dataset.m !== 'off' && S.bg && !S.bg.notifications) await BG.requestNotifications().catch(() => {});
    renderSettings();
  };
  $('#theme').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; LS.set('theme', b.dataset.t); applyTheme(b.dataset.t); renderSettings(); };
  view.onclick = async (e) => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const act = a.dataset.a;
    if (act === 'names') namesForm();
    if (act === 'giphy') giphyForm();
    if (act === 'bgnotif') {
      if (LS.get('notifAsked')) await BG.openNotificationSettings().catch(() => {});
      else { LS.set('notifAsked', 1); await BG.requestNotifications().catch(() => {}); }
      setTimeout(async () => { S.bg = await BG.getStatus().catch(() => S.bg); if (S.tab === 'settings') renderSettings(); }, 1500);
    }
    if (act === 'bgbatt') await BG.openBatterySettings().catch(() => {});
    if (act === 'switch' && confirm('Đổi người dùng?')) { LS.del('me'); LS.del('lastRead'); location.reload(); }
    if (act === 'notif') { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Đã bật thông báo' : 'Chưa bật thông báo'); renderSettings(); }
    if (act === 'code') openSheet(`<h3>Mã cấu hình</h3><div class="code-box">${esc(savedCode() || '')}</div><div class="actions" style="margin-top:12px"><button class="btn" id="cp">Sao chép</button></div>`, (sh) => { $('#cp', sh).onclick = () => copyText(savedCode()); });
    if (act === 'chpw') changePassword();
    if (act === 'lock') { LS.del('session'); SS.del(); location.reload(); }
    if (act === 'forget' && confirm('Đăng xuất và xoá mã cấu hình khỏi thiết bị này? Dữ liệu trên GitHub vẫn được giữ nguyên.')) { if (BG) await BG.configure({ mode: 'off' }).catch(() => {}); ['session', 'code', 'me', 'lastRead'].forEach(LS.del); SS.del(); caches.delete('duanma-img').catch(() => {}); idbClear().finally(() => location.reload()); }
    if (act === 'exitdemo') { LS.del('session'); LS.del('me'); location.reload(); }
    if (act === 'wipedemo' && confirm('Xoá toàn bộ dữ liệu dùng thử?')) { localStorage.removeItem('duanma_demo_db'); ['session', 'me', 'lastRead'].forEach(LS.del); location.reload(); }
  };
}

function bgSettingsHtml() {
  const mode = LS.get('bgMode', 'saver');
  const desc = { off: 'Chỉ nhận tin mới khi đang mở ứng dụng', saver: 'Kiểm tra khoảng 15 phút một lần, gần như không tốn pin', fast: 'Kiểm tra mỗi 30 giây khi điện thoại đang dùng, có một biểu tượng nhỏ cố định trên thanh thông báo' }[mode];
  const st = S.bg || {};
  return `<div class="set-group">
    <div class="set-item" style="flex-direction:column;align-items:stretch;gap:10px"><div class="lbl">Thông báo khi đóng ứng dụng<small>${desc}</small></div>
      <div class="seg" id="bgmode">${[['off', 'Tắt'], ['saver', 'Tiết kiệm pin'], ['fast', 'Tức thì']].map(([k, n]) => `<button data-m="${k}" class="${mode === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    ${mode !== 'off' && st.notifications === false ? '<button class="set-item" data-a="bgnotif"><div class="lbl">Bật quyền thông báo<small>Ứng dụng đang bị chặn hiện thông báo, nhấn để cho phép</small></div></button>' : ''}
    ${mode !== 'off' && st.unrestricted === false ? '<button class="set-item" data-a="bgbatt"><div class="lbl">Cho phép chạy nền không giới hạn<small>Giúp thông báo đến đúng lúc khi máy để yên lâu</small></div></button>' : ''}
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
      openSheet(`<h3>Mã cấu hình mới</h3><p class="muted">Gửi mã này cho người còn lại.</p><div class="code-box">${esc(code)}</div><div class="actions" style="margin-top:12px"><button class="btn" id="cp">Sao chép</button></div>`, (s2) => { $('#cp', s2).onclick = () => copyText(code); });
    };
  });
}

function handleBack() {
  if (rec) { stopRecording(false); return true; }
  if (overlayOpen()) { closeOverlay(); return true; }
  if (S.picker) { S.picker = null; renderPicker(); return true; }
  if (S.tab === 'projects' && S.openProject && S.projView === 'story') { S.projView = 'tasks'; renderAll(); return true; }
  if (S.tab === 'projects' && S.openProject) { S.openProject = null; renderAll(); return true; }
  if (S.tab !== 'chat' && S.ready) { switchTab('chat'); return true; }
  return false;
}
if (isNative && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  const App = window.Capacitor.Plugins.App;
  App.addListener('backButton', () => { if (!handleBack()) App.minimizeApp ? App.minimizeApp() : App.exitApp(); });
  App.addListener('resume', () => {
    if (S.ready) scheduleSync(50);
    if (BG && !S.demo) BG.getStatus().then((st) => { S.bg = st; if (S.tab === 'settings') renderSettings(); }).catch(() => {});
  });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') handleBack(); });

boot();
