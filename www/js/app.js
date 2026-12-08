import { encryptConfig, decryptConfig, isConfigCode, bytesToB64 } from './crypto.js';
import { GitHubStore, DemoStore } from './store.js';
import { BUILTIN, EMOJI_STICKERS, EMOJIS, builtinUrl } from './stickers.js';

// ======================= Tiện ích =======================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = (n) => String(n).padStart(2, '0');
const LS = {
  get: (k, d = null) => { try { const v = localStorage.getItem('haita_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set: (k, v) => localStorage.setItem('haita_' + k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem('haita_' + k),
};
const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

const I = {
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
  let mul = 1;
  const m = s.match(/(k|nghìn|ngàn|tr|triệu|m|tỷ|ty|b)$/);
  if (m) {
    mul = { k: 1e3, 'nghìn': 1e3, 'ngàn': 1e3, tr: 1e6, 'triệu': 1e6, m: 1e6, 'tỷ': 1e9, ty: 1e9, b: 1e9 }[m[1]];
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
const dayPath = (ts) => { const d = new Date(ts); return `chat/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}.json`; };
const fmtDate = (s) => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
function linkify(text) {
  return esc(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
}
const onlyEmoji = (t) => t && t.length <= 12 && /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f|\s)+$/u.test(t) && !/^[\d#*\s]+$/.test(t);
const initials = (name) => (name || '?').trim().split(/\s+/).map((w) => w[0]).slice(-2).join('').toUpperCase();

// Nén ảnh trước khi tải lên GitHub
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
  return { b64, w, h, ext: mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg', mime, url: URL.createObjectURL(blob) };
}

// ======================= Trạng thái =======================
const S = {
  cfg: null, store: null, demo: false,
  me: null, other: null,
  tab: 'chat',
  days: new Map(), dayShas: new Map(), loadedDays: new Set(), allDays: [],
  pending: new Map(),
  projects: { projects: [] }, projSha: null,
  stickers: [], stickSha: null,
  reads: {}, readsSha: null,
  openProject: null, filter: 'all',
  replyTo: null, picker: null, pickerTab: 'builtin',
  online: true, lastSync: 0, syncing: false, ready: false,
  notifiedTs: 0,
};
const imgUrlCache = new Map();

// ======================= Khởi động =======================
const root = $('#root');
applyTheme(LS.get('theme', 'auto'));

function applyTheme(t) {
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
}

function savedCode() { return LS.get('code') || (isConfigCode(window.HAITA_CONFIG) ? window.HAITA_CONFIG.trim() : null); }

async function boot() {
  if ('serviceWorker' in navigator && !isNative && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  const sess = LS.get('session') || JSON.parse(sessionStorage.getItem('haita_session') || 'null');
  if (sess && sess.demo) return startDemo();
  if (sess && sess.cfg) {
    S.cfg = sess.cfg;
    return afterUnlock();
  }
  if (savedCode()) return renderLogin();
  renderWelcome();
}

// ======================= Màn hình thiết lập / đăng nhập =======================
function authShell(inner) {
  root.innerHTML = `<div class="auth"><div class="auth-inner">${inner}</div></div>`;
}

function renderWelcome() {
  authShell(`
    <div class="logo">💞</div>
    <h1>HaiTa</h1>
    <p class="sub">Nhắn tin & checklist dự án riêng cho hai người. Dữ liệu lưu trong repo GitHub riêng tư của bạn.</p>
    <button class="choice" data-go="import"><span class="em">🔑</span><span><b>Nhập mã cấu hình</b><small>Người kia đã tạo sẵn, gửi mã cho bạn</small></span></button>
    <button class="choice" data-go="create"><span class="em">🛠️</span><span><b>Thiết lập lần đầu</b><small>Kết nối repo GitHub và đặt mật khẩu chung</small></span></button>
    <button class="choice" data-go="demo"><span class="em">🎈</span><span><b>Dùng thử</b><small>Dữ liệu chỉ lưu trên máy này</small></span></button>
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
    <p class="sub">Dán mã bắt đầu bằng <b>HT1.</b> mà người kia gửi cho bạn.</p>
    <div class="field"><textarea class="input" id="code" rows="5" placeholder="HT1...."></textarea></div>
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

function renderCreate() {
  authShell(`
    <button class="icon-btn" id="bk">${I.back}</button>
    <h1>Thiết lập lần đầu</h1>
    <p class="sub">Chỉ một người cần làm bước này.</p>
    <div class="card">
      <b>Chuẩn bị trên GitHub</b>
      <ol class="steps">
        <li>Tạo một repo <b>Private</b> mới (vd: <code>haita-data</code>) để chứa dữ liệu.</li>
        <li>Vào Settings → Developer settings → <b>Fine-grained tokens</b> → Generate new token.</li>
        <li>Repository access: <b>Only select repositories</b> → chọn repo dữ liệu.</li>
        <li>Permissions → Repository → <b>Contents: Read and write</b>. Chọn thời hạn dài (vd 1 năm).</li>
      </ol>
    </div>
    <div class="row">
      <label class="field"><span>Chủ repo (owner)</span><input class="input" id="owner" placeholder="ten-github" autocapitalize="off" autocomplete="off"></label>
      <label class="field"><span>Tên repo</span><input class="input" id="repo" placeholder="haita-data" autocapitalize="off" autocomplete="off"></label>
    </div>
    <label class="field"><span>Token GitHub</span><input class="input" id="token" placeholder="github_pat_..." autocapitalize="off" autocomplete="off"></label>
    <div class="row">
      <label class="field"><span>Tên người 1</span><input class="input" id="u1" placeholder="Anh"></label>
      <label class="field"><span>Tên người 2</span><input class="input" id="u2" placeholder="Em"></label>
    </div>
    <label class="field"><span>Mật khẩu chung</span><input class="input" id="pw" type="password" autocomplete="new-password"><small>Ít nhất 8 ký tự. Mật khẩu dùng để mở khoá token — đừng quá dễ đoán.</small></label>
    <label class="field"><span>Nhập lại mật khẩu</span><input class="input" id="pw2" type="password" autocomplete="new-password"></label>
    <div class="err" id="err"></div>
    <button class="btn block" id="ok">Kiểm tra & tạo mã</button>
  `);
  root.onclick = null;
  $('#bk').onclick = renderWelcome;
  $('#ok').onclick = async () => {
    const v = (id) => $('#' + id).value.trim();
    const err = (m) => ($('#err').textContent = m);
    let owner = v('owner'), repo = v('repo');
    const m = owner.match(/github\.com\/([^/]+)\/([^/#?]+)/);
    if (m) { owner = m[1]; repo = m[2].replace(/\.git$/, ''); }
    const cfg = { owner, repo, token: v('token'), users: [v('u1') || 'Anh', v('u2') || 'Em'] };
    if (!cfg.owner || !cfg.repo || !cfg.token) return err('Vui lòng nhập đủ owner, repo và token');
    if (cfg.users[0] === cfg.users[1]) return err('Hai tên phải khác nhau');
    if ($('#pw').value.length < 8) return err('Mật khẩu cần ít nhất 8 ký tự');
    if ($('#pw').value !== $('#pw2').value) return err('Mật khẩu nhập lại không khớp');
    const btn = $('#ok');
    btn.disabled = true; btn.textContent = 'Đang kiểm tra...';
    try {
      const st = new GitHubStore(cfg);
      const info = await st.init();
      cfg.branch = st.branch;
      if (!info.private && !confirm('Repo này đang ở chế độ CÔNG KHAI — ai cũng đọc được tin nhắn. Vẫn tiếp tục?')) throw new Error('Hãy chuyển repo sang Private');
      const code = await encryptConfig(cfg, $('#pw').value);
      LS.set('code', code);
      renderCodeShare(code, () => { S.cfg = cfg; sessionStorage.setItem('haita_session', JSON.stringify({ cfg })); afterUnlock(); });
    } catch (e) {
      err(e.status === 401 ? 'Token không đúng hoặc đã hết hạn' : e.status === 404 ? 'Không tìm thấy repo (kiểm tra tên repo và quyền của token)' : e.message);
      btn.disabled = false; btn.textContent = 'Kiểm tra & tạo mã';
    }
  };
}

function renderCodeShare(code, next) {
  authShell(`
    <div class="logo">✅</div>
    <h1>Đã tạo mã cấu hình</h1>
    <p class="sub">Gửi mã này cho người kia (qua Zalo/Messenger...) cùng với mật khẩu chung. Mã đã được mã hoá — không có mật khẩu thì không dùng được.</p>
    <div class="code-box" id="cb">${esc(code)}</div>
    <div class="row" style="margin:12px 0 18px"><button class="btn ghost" id="cp">Sao chép mã</button>${navigator.share ? '<button class="btn ghost" id="sh">Chia sẻ</button>' : ''}</div>
    <p class="muted" style="font-size:13px">Mẹo: có thể dán mã vào file <code>www/config.js</code> trước khi build để cả hai chỉ cần nhập mật khẩu.</p>
    <button class="btn block" id="ok">Vào ứng dụng</button>
  `);
  root.onclick = null;
  $('#cp').onclick = () => copyText(code);
  if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: 'Mã HaiTa', text: code }).catch(() => {});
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
    <div class="logo">🔒</div>
    <h1>HaiTa</h1>
    <p class="sub">Nhập mật khẩu chung để mở khoá.</p>
    <form id="f">
      <label class="field"><span>Mật khẩu</span><input class="input" id="pw" type="password" autocomplete="current-password" autofocus></label>
      <label class="check"><input type="checkbox" id="rm" checked> Ghi nhớ trên thiết bị này</label>
      <div class="err" id="err"></div>
      <button class="btn block" id="ok">Mở khoá</button>
    </form>
    <p style="text-align:center;margin-top:24px"><button class="muted" id="reset" style="text-decoration:underline;font-size:14px">Dùng mã cấu hình khác</button></p>
  `);
  root.onclick = null;
  $('#reset').onclick = () => { if (confirm('Xoá mã cấu hình đã lưu trên máy này?')) { LS.del('code'); renderWelcome(); } };
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const btn = $('#ok');
    btn.disabled = true; btn.textContent = 'Đang mở khoá...';
    try {
      const cfg = await decryptConfig(savedCode(), $('#pw').value);
      S.cfg = cfg;
      if ($('#rm').checked) LS.set('session', { cfg });
      else sessionStorage.setItem('haita_session', JSON.stringify({ cfg }));
      afterUnlock();
    } catch (e2) {
      $('#err').textContent = e2.message || 'Sai mật khẩu';
      btn.disabled = false; btn.textContent = 'Mở khoá';
    }
  };
}

function renderWho() {
  const [a, b] = S.cfg.users;
  authShell(`
    <div class="logo">👋</div>
    <h1>Bạn là ai?</h1>
    <p class="sub">Chỉ hỏi một lần trên thiết bị này.</p>
    <div class="who">
      <button data-u="0"><div class="avatar">${esc(initials(a))}</div>${esc(a)}</button>
      <button data-u="1"><div class="avatar b">${esc(initials(b))}</div>${esc(b)}</button>
    </div>
  `);
  root.onclick = (e) => {
    const btn = e.target.closest('[data-u]');
    if (!btn) return;
    LS.set('me', S.cfg.users[+btn.dataset.u]);
    afterUnlock();
  };
}

function startDemo() {
  S.demo = true;
  S.cfg = { users: ['Anh', 'Em'], owner: 'demo', repo: 'local' };
  S.store = new DemoStore();
  afterUnlock();
}

async function afterUnlock() {
  const me = LS.get('me');
  if (!me || !S.cfg.users.includes(me)) return renderWho();
  S.me = me;
  S.other = S.cfg.users.find((u) => u !== me);
  if (!S.store) S.store = new GitHubStore(S.cfg);
  S.notifiedTs = Date.now();
  renderShell();
  try {
    if (!S.demo) await S.store.init();
    await sync(true);
    if (S.demo && !S.store.has('projects.json')) await seedDemo();
  } catch (e) {
    handleSyncError(e);
  }
  S.ready = true;
  renderAll();
  scrollChatBottom(true);
  scheduleSync();
}

async function seedDemo() {
  const now = Date.now();
  const st = S.store;
  await st.update(dayPath(now), () => [
    { id: uid(), from: 'Em', type: 'text', text: 'Chào anh! Đây là bản dùng thử của HaiTa 💞', ts: now - 600000 },
    { id: uid(), from: 'Em', type: 'sticker', sticker: 'b:yeu', ts: now - 590000 },
    { id: uid(), from: 'Anh', type: 'text', text: 'Mở thêm 1 tab nữa, chọn người còn lại để thử nhắn qua lại nhé', ts: now - 500000 },
  ], []);
  await st.update('projects.json', () => ({
    projects: [{
      id: uid(), name: 'Du lịch Đà Lạt', emoji: '🏕️', desc: 'Chuyến đi cuối năm', budget: 8000000, createdBy: 'Em', createdAt: now,
      tasks: [
        { id: uid(), title: 'Đặt vé xe giường nằm', done: true, doneBy: 'Anh', doneAt: now, assignee: 'Anh', est: 1000000, actual: 960000, createdAt: now },
        { id: uid(), title: 'Đặt homestay 3 đêm', done: false, assignee: 'Em', est: 2400000, due: todayStr(), createdAt: now },
        { id: uid(), title: 'Thuê xe máy', done: false, assignee: 'both', est: 450000, createdAt: now },
        { id: uid(), title: 'Mua áo khoác', done: false, assignee: '', est: 900000, note: 'Ghé chợ đêm', createdAt: now },
      ],
    }],
  }), { projects: [] });
  await sync(true);
}

// ======================= Đồng bộ =======================
let syncTimer = null;
function scheduleSync(ms) {
  clearTimeout(syncTimer);
  const delay = ms ?? (document.hidden ? 30000 : S.tab === 'chat' ? 3500 : 6000);
  syncTimer = setTimeout(async () => {
    try { await sync(); } catch (e) { handleSyncError(e); }
    scheduleSync();
  }, delay);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ready) { scheduleSync(50); markRead(); } });
window.addEventListener('online', () => S.ready && scheduleSync(50));
window.addEventListener('storage', (e) => { if (S.demo && e.key === 'haita_demo_db') scheduleSync(30); });

function handleSyncError(e) {
  console.warn(e);
  S.online = false;
  renderTopbar();
  if (e.status === 401) {
    toast('Token GitHub không hợp lệ hoặc đã hết hạn. Hãy tạo mã cấu hình mới.', 5000);
  } else if (e.status === 403 && S.store.rateRemaining === 0) {
    toast('Đã vượt giới hạn GitHub API, sẽ thử lại sau', 4000);
  }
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

    S.allDays = st.list('chat/').filter((p) => p.endsWith('.json')).sort();
    if (S.loadedDays.size === 0) S.allDays.slice(-5).forEach((p) => S.loadedDays.add(p));
    // luôn theo dõi các ngày gần nhất
    S.allDays.slice(-2).forEach((p) => S.loadedDays.add(p));

    const jobs = [];
    const beforeIds = new Set(allMessages().map((m) => m.id));
    for (const p of S.loadedDays) {
      const sha = st.files.get(p);
      if (sha && sha !== S.dayShas.get(p)) jobs.push(st.readJson(p, []).then((arr) => { S.days.set(p, arr); S.dayShas.set(p, sha); }));
    }
    const pSha = st.files.get('projects.json');
    if (pSha !== S.projSha) jobs.push(st.readJson('projects.json', { projects: [] }).then((d) => { S.projects = d; S.projSha = pSha; }));
    const sSha = st.files.get('stickers.json');
    if (sSha !== S.stickSha) jobs.push(st.readJson('stickers.json', []).then((d) => { S.stickers = d; S.stickSha = sSha; }));
    const rSha = st.files.get('reads.json');
    if (rSha !== S.readsSha) jobs.push(st.readJson('reads.json', {}).then((d) => { S.reads = d; S.readsSha = rSha; }));
    await Promise.all(jobs);

    // tin mới từ người kia
    const fresh = allMessages().filter((m) => !beforeIds.has(m.id) && m.from !== S.me && m.ts > S.notifiedTs);
    if (fresh.length) {
      S.notifiedTs = Math.max(...fresh.map((m) => m.ts));
      notifyIncoming(fresh[fresh.length - 1]);
    }
    if (S.ready) renderAll();
  } finally {
    S.syncing = false;
  }
}

function notifyIncoming(m) {
  const body = m.type === 'text' ? m.text : m.type === 'image' ? '📷 Đã gửi một ảnh' : '😊 Đã gửi một sticker';
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(m.from, { body, icon: 'icons/icon-192.png', tag: 'haita' }); } catch {}
  } else if (!document.hidden && S.tab !== 'chat') {
    toast(`💬 ${m.from}: ${body.slice(0, 60)}`);
  }
  if (navigator.vibrate && !document.hidden) navigator.vibrate(60);
}

function allMessages() {
  const map = new Map();
  for (const arr of S.days.values()) for (const m of arr) map.set(m.id, m);
  for (const m of S.pending.values()) if (!map.has(m.id)) map.set(m.id, m);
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
  if (lastTs <= (LS.get('lastRead', 0))) { updateBadge(); return; }
  LS.set('lastRead', lastTs);
  updateBadge();
  clearTimeout(readTimer);
  readTimer = setTimeout(() => {
    if ((S.reads[S.me] || 0) >= lastTs) return;
    S.store.update('reads.json', (r) => { if ((r[S.me] || 0) >= lastTs) return undefined; r[S.me] = lastTs; return r; }, {}, `${S.me} đã xem`)
      .then((r) => { if (r) { S.reads = r; S.readsSha = S.store.files.get('reads.json'); } })
      .catch(() => {});
  }, 1500);
}

// ======================= Khung ứng dụng =======================
function renderShell() {
  root.onclick = null;
  root.innerHTML = `
    ${S.demo ? '<div class="demo-banner">Chế độ dùng thử — dữ liệu chỉ lưu trên trình duyệt này</div>' : ''}
    <header class="topbar" id="topbar"></header>
    <div class="view" id="view"></div>
    <nav class="tabbar" id="tabbar">
      <button data-tab="chat">${I.chat}<span>Nhắn tin</span><span class="badge hidden" id="badge"></span></button>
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
  if (S.tab === tab && tab === 'projects' && S.openProject) { S.openProject = null; }
  S.tab = tab;
  S.picker = null;
  renderAll();
  if (tab === 'chat') { scrollChatBottom(true); markRead(); }
  scheduleSync(tab === 'chat' ? 200 : undefined);
}

function renderAll() {
  if (!$('#view')) return;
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
  document.title = n && S.tab !== 'chat' ? `(${n}) HaiTa` : 'HaiTa';
}

function renderTopbar() {
  const tb = $('#topbar');
  if (!tb) return;
  const status = S.online ? `<span class="dot"></span>Đã đồng bộ ${S.lastSync ? hhmm(S.lastSync) : ''}` : '<span class="dot off"></span>Mất kết nối — đang thử lại';
  if (S.tab === 'chat') {
    tb.innerHTML = `<div class="avatar ${S.cfg.users.indexOf(S.other) ? 'b' : ''}">${esc(initials(S.other))}</div>
      <div class="title"><b>${esc(S.other)}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-sync" title="Đồng bộ">${I.sync}</button>`;
  } else if (S.tab === 'projects' && S.openProject) {
    const p = findProject(S.openProject);
    tb.innerHTML = `<button class="icon-btn" id="tb-back">${I.back}</button>
      <div class="title"><b>${esc(p ? (p.emoji || '📁') + ' ' + p.name : 'Dự án')}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-more">${I.more}</button>`;
  } else {
    tb.innerHTML = `<div class="title"><b>${S.tab === 'projects' ? 'Dự án & Checklist' : 'Cài đặt'}</b><small>${status}</small></div>
      <button class="icon-btn" id="tb-sync" title="Đồng bộ">${I.sync}</button>`;
  }
  const sb = $('#tb-sync');
  if (sb) sb.onclick = async () => { try { S.store.dirty = true; await sync(true); toast('Đã đồng bộ'); } catch (e) { handleSyncError(e); toast(e.message); } };
  const bk = $('#tb-back');
  if (bk) bk.onclick = () => { S.openProject = null; renderAll(); };
  const mo = $('#tb-more');
  if (mo) mo.onclick = () => projectMenu(S.openProject);
}

// ======================= Nhắn tin =======================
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
          <button class="icon-btn" id="btn-stk" title="Sticker & emoji">${I.smile}</button>
          <textarea id="txt" rows="1" placeholder="Nhắn tin..." enterkeyhint="send"></textarea>
          <button class="send-btn" id="btn-send">${I.send}</button>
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
  const olderAvail = S.allDays.some((p) => !S.loadedDays.has(p));
  let html = olderAvail ? '<button class="btn ghost small load-older" id="older">Xem tin nhắn cũ hơn</button>' : '';
  if (!msgs.length) html += `<div class="empty"><div class="big">💌</div>Chưa có tin nhắn nào.<br>Gửi lời chào tới ${esc(S.other)} nhé!</div>`;
  let lastDay = '', prev = null;
  const myLast = [...msgs].reverse().find((m) => m.from === S.me && !S.pending.has(m.id));
  const otherRead = S.reads[S.other] || 0;
  for (const m of msgs) {
    const dl = dayLabel(m.ts);
    if (dl !== lastDay) { html += `<div class="day-sep">${dl}</div>`; lastDay = dl; prev = null; }
    const mine = m.from === S.me;
    const cont = prev && prev.from === m.from && m.ts - prev.ts < 5 * 60000;
    html += renderMsg(m, mine, cont, m === myLast && otherRead >= m.ts);
    prev = m;
  }
  list.innerHTML = html;
  hydrateImages(list);
  const older = $('#older');
  if (older) older.onclick = loadOlder;

  if (nearBottom || !S._chatInit) { sc.scrollTop = sc.scrollHeight; S._chatInit = true; }
  else if (S._keepOlder) { sc.scrollTop = sc.scrollHeight - prevH + prevTop; S._keepOlder = false; }
  renderPicker();
  markRead();
}

function renderMsg(m, mine, cont, seen) {
  const cls = `msg ${mine ? 'mine' : ''} ${cont ? 'cont' : 'first-in-group'}`;
  let inner = '';
  if (m.deleted) inner = `<div class="bubble deleted">Tin nhắn đã được thu hồi</div>`;
  else if (m.type === 'image') {
    const p = S.pending.get(m.id);
    const ratio = m.img && m.img.w ? `aspect-ratio:${m.img.w}/${m.img.h};` : '';
    inner = p && p.localUrl
      ? `<img class="msg-img" src="${p.localUrl}" style="${ratio}" data-view="${p.localUrl}">`
      : `<img class="msg-img loading" data-path="${esc(m.img.path)}" style="${ratio}" alt="ảnh">`;
    if (m.text) inner += `<div class="bubble" style="margin-top:3px">${linkify(m.text)}</div>`;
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
    const r = allMessages().find((x) => x.id === m.replyTo);
    quote = `<div class="reply-quote">↪ ${esc(r ? `${r.from}: ${msgPreview(r)}` : 'Tin nhắn')}</div>`;
  }
  const reacts = m.reactions && Object.keys(m.reactions).length && !m.deleted
    ? `<div class="reactions">${Object.entries(m.reactions).map(([, e]) => esc(e)).join('')}</div>` : '';
  const p = S.pending.get(m.id);
  let meta = '';
  if (p && p.status === 'error') meta = `<div class="meta err">Gửi lỗi — <button data-retry="${m.id}" style="text-decoration:underline;color:inherit">thử lại</button> · <button data-drop="${m.id}" style="text-decoration:underline;color:inherit">bỏ</button></div>`;
  else if (p) meta = `<div class="meta">Đang gửi...</div>`;
  else if (seen) meta = `<div class="meta">${hhmm(m.ts)} · Đã xem</div>`;
  else if (!cont || mine) meta = `<div class="meta">${hhmm(m.ts)}</div>`;
  return `<div class="${cls}" data-mid="${m.id}">${quote}${inner}${reacts}${meta}</div>`;
}

const msgPreview = (m) => (m.deleted ? 'Đã thu hồi' : m.type === 'image' ? '📷 Ảnh' : m.type === 'sticker' ? '😊 Sticker' : (m.text || '').slice(0, 80));

async function loadOlder() {
  const unloaded = S.allDays.filter((p) => !S.loadedDays.has(p));
  unloaded.slice(-5).forEach((p) => S.loadedDays.add(p));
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
  const grow = () => { txt.style.height = 'auto'; txt.style.height = Math.min(txt.scrollHeight, 140) + 'px'; };
  txt.addEventListener('input', grow);
  txt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !('ontouchstart' in window)) { e.preventDefault(); doSend(); }
  });
  txt.addEventListener('focus', () => { if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('kb'); S.picker = null; renderPicker(); setTimeout(scrollChatBottom, 250); });
  txt.addEventListener('blur', () => setTimeout(() => document.body.classList.remove('kb'), 120));
  const doSend = () => {
    const t = txt.value.trim();
    if (!t) return;
    txt.value = ''; grow();
    sendMessage({ type: 'text', text: t });
  };
  $('#btn-send').onmousedown = (e) => e.preventDefault(); // giữ bàn phím
  $('#btn-send').onclick = doSend;
  $('#btn-img').onclick = () => $('#file-image').click();
  $('#btn-stk').onclick = () => { S.picker = S.picker ? null : 'open'; txt.blur(); renderPicker(); scrollChatBottom(); };
  $('#reply-x').onclick = () => setReply(null);

  const list = $('#msgs');
  list.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v) return openViewer(v.dataset.view);
    const r = e.target.closest('[data-retry]');
    if (r) return retrySend(r.dataset.retry);
    const d = e.target.closest('[data-drop]');
    if (d) { S.pending.delete(d.dataset.drop); return renderChat(); }
    const msgEl = e.target.closest('[data-mid]');
    if (msgEl && !e.target.closest('a') && (e.target.closest('.bubble,.msg-sticker,.reactions'))) {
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
  $('#reply-text').textContent = `Trả lời ${m.from}: ${msgPreview(m)}`;
  bar.classList.remove('hidden');
  $('#txt').focus();
}

async function sendMessage(partial, extra = {}) {
  const msg = { id: uid(), from: S.me, ts: Date.now(), ...partial };
  if (S.replyTo) { msg.replyTo = S.replyTo; setReply(null); }
  S.pending.set(msg.id, { ...msg, status: 'sending', ...extra });
  renderChat();
  scrollChatBottom();
  await deliver(msg.id);
}

async function deliver(id) {
  const p = S.pending.get(id);
  if (!p) return;
  const { status, localUrl, upload, ...msg } = p;
  try {
    if (upload && !upload.done) {
      await S.store.putBinary(msg.img.path, upload.b64, `${S.me}: ảnh`, upload.mime);
      upload.done = true;
      if (localUrl) imgUrlCache.set(msg.img.path, localUrl);
    }
    const path = dayPath(msg.ts);
    const arr = await S.store.update(path, (a) => { if (!a.some((x) => x.id === msg.id)) a.push(msg); return a; }, [], `${S.me}: tin nhắn`);
    S.days.set(path, arr);
    S.dayShas.set(path, S.store.files.get(path));
    S.loadedDays.add(path);
    if (!S.allDays.includes(path)) S.allDays.push(path);
    S.pending.delete(id);
  } catch (e) {
    console.warn(e);
    p.status = 'error';
    toast(e.offline ? 'Không có mạng — tin nhắn chưa gửi được' : 'Gửi lỗi: ' + e.message);
  }
  if (S.tab === 'chat') renderChat();
}

function retrySend(id) {
  const p = S.pending.get(id);
  if (!p) return;
  p.status = 'sending';
  renderChat();
  deliver(id);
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
  const m = allMessages().find((x) => x.id === id);
  if (!m) return;
  const path = dayPath(m.ts);
  fn(m); // lạc quan
  renderChat();
  try {
    const arr = await S.store.update(path, (a) => { const t = a.find((x) => x.id === id); if (t) fn(t); return a; }, [], label);
    S.days.set(path, arr);
    S.dayShas.set(path, S.store.files.get(path));
  } catch (e) { toast('Lỗi: ' + e.message); }
  renderChat();
}

function messageMenu(id) {
  const m = allMessages().find((x) => x.id === id);
  if (!m || S.pending.has(id) || m.deleted) return;
  const mine = m.from === S.me;
  const R = ['❤️', '😂', '😮', '😢', '😡', '👍'];
  const my = m.reactions && m.reactions[S.me];
  openSheet(`
    <div class="react-row">${R.map((r) => `<button data-r="${r}" class="${my === r ? 'on' : ''}">${r}</button>`).join('')}</div>
    <div class="menu-list card" style="padding:0 12px">
      <button data-a="reply">↩️ Trả lời</button>
      ${m.type === 'text' ? '<button data-a="copy">📋 Sao chép</button>' : ''}
      ${m.type === 'image' ? '<button data-a="view">🔍 Xem ảnh</button>' : ''}
      ${mine ? '<button data-a="del" class="danger">🗑️ Thu hồi</button>' : ''}
    </div>
    <div style="text-align:center;margin-top:8px" class="muted">${dayLabel(m.ts)} lúc ${hhmm(m.ts)}</div>
  `, (sheet, close) => {
    sheet.onclick = async (e) => {
      const r = e.target.closest('[data-r]');
      if (r) {
        close();
        const em = r.dataset.r;
        return updateMessage(id, (t) => { t.reactions = t.reactions || {}; if (t.reactions[S.me] === em) delete t.reactions[S.me]; else t.reactions[S.me] = em; }, `${S.me} thả cảm xúc`);
      }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      close();
      if (a.dataset.a === 'reply') setReply(id);
      if (a.dataset.a === 'copy') copyText(m.text);
      if (a.dataset.a === 'view') { const url = await getImageUrl(m.img.path); openViewer(url); }
      if (a.dataset.a === 'del' && confirm('Thu hồi tin nhắn này?')) updateMessage(id, (t) => { t.deleted = true; delete t.text; delete t.reactions; }, `${S.me} thu hồi tin nhắn`);
    };
  });
}

// ---------- Sticker / emoji picker ----------
function renderPicker() {
  const el = $('#picker');
  if (!el) return;
  if (!S.picker) { el.innerHTML = ''; return; }
  const tabs = [['builtin', 'Sticker'], ['emojistk', 'Emoji lớn'], ['custom', 'Của tụi mình'], ['emoji', 'Emoji']];
  let grid = '', cls = '';
  if (S.pickerTab === 'builtin') grid = BUILTIN.map((s) => `<button data-stk="b:${s.id}" title="${esc(s.name)}"><img src="${builtinUrl(s.id)}" alt="${esc(s.name)}"></button>`).join('');
  else if (S.pickerTab === 'emojistk') grid = EMOJI_STICKERS.map((e) => `<button data-stk="e:${e}">${e}</button>`).join('');
  else if (S.pickerTab === 'custom') {
    grid = `<button class="add" id="add-stk" title="Thêm sticker">＋</button>` +
      S.stickers.map((s) => `<button data-stk="c:${esc(s.path)}" data-cid="${s.id}"><img data-path="${esc(s.path)}" alt=""></button>`).join('');
  } else { cls = 'emoji'; grid = EMOJIS.map((e) => `<button data-emo="${e}">${e}</button>`).join(''); }
  el.innerHTML = `<div class="picker">
    <div class="picker-tabs">${tabs.map(([k, n]) => `<button data-pt="${k}" class="${S.pickerTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="picker-grid ${cls}">${grid}</div>
    ${S.pickerTab === 'custom' ? '<div class="muted" style="font-size:12px;text-align:center;padding:0 0 6px">Nhấn giữ sticker để xoá</div>' : ''}
  </div>`;
  hydrateImages(el);
  el.onclick = (e) => {
    const t = e.target.closest('[data-pt]');
    if (t) { S.pickerTab = t.dataset.pt; return renderPicker(); }
    const s = e.target.closest('[data-stk]');
    if (s) { sendMessage({ type: 'sticker', sticker: s.dataset.stk }); return; }
    const em = e.target.closest('[data-emo]');
    if (em) { const tx = $('#txt'); tx.value += em.dataset.emo; tx.dispatchEvent(new Event('input')); return; }
    if (e.target.closest('#add-stk')) $('#file-sticker').click();
  };
  el.oncontextmenu = (e) => {
    const s = e.target.closest('[data-cid]');
    if (!s) return;
    e.preventDefault();
    if (confirm('Xoá sticker này khỏi bộ sưu tập?')) {
      const id = s.dataset.cid;
      S.stickers = S.stickers.filter((x) => x.id !== id);
      renderPicker();
      S.store.update('stickers.json', (a) => a.filter((x) => x.id !== id), [], `${S.me} xoá sticker`).then((a) => { S.stickers = a; S.stickSha = S.store.files.get('stickers.json'); }).catch((er) => toast(er.message));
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
    await S.store.putBinary(path, c.b64, `${S.me} thêm sticker`, c.mime);
    imgUrlCache.set(path, c.url);
    S.stickers = await S.store.update('stickers.json', (a) => { a.push({ id, path, by: S.me, ts: Date.now() }); return a; }, [], `${S.me} thêm sticker`);
    S.stickSha = S.store.files.get('stickers.json');
    renderPicker();
    toast('Đã thêm sticker');
  } catch (err) { toast('Lỗi: ' + err.message); }
});

// ---------- Ảnh ----------
async function getImageUrl(path) {
  if (imgUrlCache.has(path)) return imgUrlCache.get(path);
  const p = (async () => {
    const key = `https://haita.local/${S.cfg.owner}/${S.cfg.repo}/${path}`;
    let blob = null;
    let cache = null;
    try { cache = await caches.open('haita-img'); const r = await cache.match(key); if (r) blob = await r.blob(); } catch {}
    if (!blob) {
      blob = await S.store.fetchBinary(path);
      if (cache) cache.put(key, new Response(blob)).catch(() => {});
    }
    return URL.createObjectURL(blob);
  })();
  imgUrlCache.set(path, p);
  try { const url = await p; imgUrlCache.set(path, url); return url; }
  catch (e) { imgUrlCache.delete(path); throw e; }
}

function hydrateImages(container) {
  $$('img[data-path]', container).forEach(async (img) => {
    const path = img.dataset.path;
    try {
      const url = await getImageUrl(path);
      img.src = url;
      img.classList.remove('loading');
      if (img.classList.contains('msg-img')) img.dataset.view = url;
    } catch {
      img.classList.remove('loading');
      img.alt = '⚠️ Không tải được ảnh';
    }
  });
}

function openViewer(url) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="viewer"><img src="${url}" alt=""><button class="icon-btn close">${I.x}</button>
    ${isNative ? '' : `<a class="btn ghost small dl" href="${url}" download="haita-${Date.now()}.jpg">Tải xuống</a>`}</div>`;
  const v = $('.viewer', ov);
  v.onclick = (e) => { if (!e.target.closest('.dl')) closeOverlay(); };
}

// ======================= Overlay / Sheet =======================
function openSheet(html, bind) {
  const ov = $('#overlay');
  ov.innerHTML = `<div class="backdrop"></div><div class="sheet"><div class="grab"></div>${html}</div>`;
  const close = () => closeOverlay();
  $('.backdrop', ov).onclick = close;
  if (bind) bind($('.sheet', ov), close);
}
function closeOverlay() { $('#overlay').innerHTML = ''; }
const overlayOpen = () => !!$('#overlay').children.length;

// ======================= Dự án =======================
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
      <div class="proj-stats"><span>✅ ${s.done}/${s.total} nhiệm vụ</span><span>💰 Dự kiến ${money(s.est)}${p.budget ? ` / ${money(p.budget)}` : ''}</span></div>
    </button>`;
  };
  const totalEst = active.reduce((s, p) => s + projStats(p).est, 0);
  view.innerHTML = `<div class="scroll"><div class="list">
    ${active.length ? `<div class="muted" style="font-size:13px;padding:0 4px">${active.length} dự án đang làm · tổng chi phí dự kiến <b>${money(totalEst)}</b></div>` : ''}
    ${active.map(card).join('') || `<div class="empty"><div class="big">🗂️</div>Chưa có dự án nào.<br>Tạo dự án đầu tiên để lập checklist và dự trù chi phí.</div>`}
    ${archived.length ? `<div class="section-title">Đã lưu trữ</div>${archived.map(card).join('')}` : ''}
  </div></div>
  <button class="fab" id="new-proj">${I.plus}Dự án mới</button>`;
  view.onclick = (e) => {
    const o = e.target.closest('[data-open]');
    if (o) { S.openProject = o.dataset.open; S.filter = 'all'; renderAll(); $('#view .scroll') && ($('#view .scroll').scrollTop = 0); }
  };
  $('#new-proj').onclick = () => projectForm();
}

const EMOJI_PROJ = ['📁', '🏠', '✈️', '🏕️', '💍', '🎂', '🛒', '🚗', '💼', '📚', '🏋️', '🐶', '🎁', '🛠️', '💰', '🌱'];

function projectForm(p) {
  const isNew = !p;
  p = p || { emoji: '📁', name: '', desc: '', budget: 0 };
  openSheet(`
    <h3>${isNew ? 'Dự án mới' : 'Sửa dự án'}</h3>
    <div class="field"><span>Biểu tượng</span><div class="color-pick" id="emo">${EMOJI_PROJ.map((e) => `<button data-e="${e}" class="${e === p.emoji ? 'on' : ''}">${e}</button>`).join('')}</div></div>
    <label class="field"><span>Tên dự án</span><input class="input" id="pn" value="${esc(p.name)}" placeholder="vd: Sửa nhà, Du lịch, Đám cưới..."></label>
    <label class="field"><span>Mô tả</span><input class="input" id="pd" value="${esc(p.desc || '')}" placeholder="(không bắt buộc)"></label>
    <label class="field"><span>Ngân sách (₫)</span><input class="input" id="pb" inputmode="decimal" value="${moneyInput(p.budget)}" placeholder="vd: 5000000, 5tr, 500k"></label>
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
        mutateProjects((d) => { if (!d.projects.some((x) => x.id === np.id)) d.projects.unshift(np); }, `${S.me} tạo dự án ${name}`);
        S.openProject = np.id;
      } else {
        mutateProjects((d) => { const t = d.projects.find((x) => x.id === p.id); if (t) Object.assign(t, vals); }, `${S.me} sửa dự án ${name}`);
      }
    };
  });
}

function projectMenu(id) {
  const p = findProject(id);
  if (!p) return;
  openSheet(`<h3>${esc(p.emoji || '📁')} ${esc(p.name)}</h3>
    <div class="menu-list card" style="padding:0 12px">
      <button data-a="edit">✏️ Sửa thông tin & ngân sách</button>
      <button data-a="share">💬 Gửi tóm tắt vào khung chat</button>
      <button data-a="cleardone">🧹 Xoá các nhiệm vụ đã xong</button>
      <button data-a="archive">${p.archived ? '📤 Bỏ lưu trữ' : '📦 Lưu trữ dự án'}</button>
      <button data-a="del" class="danger">🗑️ Xoá dự án</button>
    </div>`, (sheet, close) => {
    sheet.onclick = (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      close();
      const act = a.dataset.a;
      if (act === 'edit') projectForm(p);
      if (act === 'share') {
        const s = projStats(p);
        const left = (p.tasks || []).filter((t) => !t.done).slice(0, 8).map((t) => `☐ ${t.title}${t.est ? ` (${money(t.est)})` : ''}`).join('\n');
        sendMessage({ type: 'text', text: `📋 ${p.name}: ${s.done}/${s.total} việc xong (${s.pct}%)\n💰 Dự kiến ${money(s.est)} · Đã chi ${money(s.actual)}${p.budget ? ` · Ngân sách ${money(p.budget)}` : ''}${left ? '\nCòn lại:\n' + left : ''}` });
        switchTab('chat');
      }
      if (act === 'cleardone' && confirm('Xoá tất cả nhiệm vụ đã hoàn thành?')) mutateProjects((d) => { const t = d.projects.find((x) => x.id === id); if (t) t.tasks = t.tasks.filter((k) => !k.done); }, `${S.me} dọn nhiệm vụ đã xong`);
      if (act === 'archive') mutateProjects((d) => { const t = d.projects.find((x) => x.id === id); if (t) t.archived = !t.archived; }, `${S.me} lưu trữ dự án`);
      if (act === 'del' && confirm(`Xoá hẳn dự án "${p.name}" và toàn bộ checklist?`)) {
        S.openProject = null;
        mutateProjects((d) => { d.projects = d.projects.filter((x) => x.id !== id); }, `${S.me} xoá dự án ${p.name}`);
      }
    };
  });
}

function assigneeChip(a) {
  if (!a) return '';
  if (a === 'both') return '<span class="chip accent">👥 Cả hai</span>';
  return `<span class="chip accent">👤 ${esc(a)}</span>`;
}

function renderProjectDetail(view, p) {
  const s = projStats(p);
  const over = p.budget && s.est > p.budget;
  const today = todayStr();
  let tasks = p.tasks || [];
  const F = { all: 'Tất cả', todo: 'Chưa xong', done: 'Đã xong', me: `Của ${S.me}`, other: `Của ${S.other}` };
  if (S.filter === 'todo') tasks = tasks.filter((t) => !t.done);
  if (S.filter === 'done') tasks = tasks.filter((t) => t.done);
  if (S.filter === 'me') tasks = tasks.filter((t) => t.assignee === S.me || t.assignee === 'both');
  if (S.filter === 'other') tasks = tasks.filter((t) => t.assignee === S.other || t.assignee === 'both');
  tasks = [...tasks].sort((a, b) => (a.done - b.done) || ((a.order ?? a.createdAt) - (b.order ?? b.createdAt)));
  const prevScroll = $('#view .scroll') ? $('#view .scroll').scrollTop : 0;
  view.innerHTML = `<div class="scroll"><div class="list">
    <div class="card">
      ${p.desc ? `<div class="muted" style="margin-bottom:8px">${esc(p.desc)}</div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:22px">${s.pct}%</b><span class="muted">${s.done}/${s.total} nhiệm vụ</span></div>
      <div class="progress"><div style="width:${s.pct}%"></div></div>
      <div class="summary">
        <div class="stat ${over ? 'over' : ''}"><small>Chi phí dự kiến</small><b>${money(s.est)}</b></div>
        <div class="stat"><small>Đã chi thực tế</small><b>${money(s.actual)}</b></div>
        <div class="stat"><small>Ngân sách</small><b>${p.budget ? money(p.budget) : '—'}</b></div>
        <div class="stat ${p.budget && p.budget - s.actual < 0 ? 'over' : ''}"><small>${p.budget ? 'Còn lại (NS − đã chi)' : 'Dự kiến còn phải chi'}</small><b>${p.budget ? money(p.budget - s.actual) : money(Math.max(0, s.est - s.spentEst))}</b></div>
      </div>
      ${over ? `<div class="chip danger" style="margin-top:10px">⚠️ Dự kiến vượt ngân sách ${money(s.est - p.budget)}</div>` : ''}
    </div>
    <form class="quick-add" id="qa"><input class="input" id="qa-t" placeholder="Thêm nhiệm vụ... (vd: Mua sơn 1.2tr)" autocomplete="off"><button class="btn" style="width:46px;padding:0">${I.plus}</button></form>
    <div class="filters">${Object.entries(F).map(([k, n]) => `<button data-f="${k}" class="${S.filter === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
    ${tasks.length ? `<div class="tasks">${tasks.map((t) => {
      const late = !t.done && t.due && t.due < today;
      return `<div class="task ${t.done ? 'done' : ''}" data-tid="${t.id}">
        <button class="tick" data-tick="${t.id}" aria-label="Đánh dấu xong">${I.check}</button>
        <button class="task-body" data-edit="${t.id}">
          <div class="task-title">${esc(t.title)}</div>
          ${t.note ? `<div class="task-note">${esc(t.note)}</div>` : ''}
          <div class="task-meta">
            ${assigneeChip(t.assignee)}
            ${t.est ? `<span class="chip">💰 ${money(t.est)}</span>` : ''}
            ${t.actual ? `<span class="chip ${t.est && t.actual > t.est ? 'danger' : 'ok'}">🧾 ${money(t.actual)}</span>` : ''}
            ${t.due ? `<span class="chip ${late ? 'danger' : t.due === today ? 'warn' : ''}">📅 ${fmtDate(t.due)}</span>` : ''}
            ${t.done && t.doneBy ? `<span class="chip ok">✓ ${esc(t.doneBy)}</span>` : ''}
          </div>
        </button></div>`;
    }).join('')}</div>` : `<div class="empty"><div class="big">📝</div>${(p.tasks || []).length ? 'Không có nhiệm vụ nào ở bộ lọc này' : 'Chưa có nhiệm vụ. Thêm nhiệm vụ ở ô phía trên.'}</div>`}
  </div></div>`;
  $('#view .scroll').scrollTop = prevScroll;
  $('#qa').onsubmit = (e) => {
    e.preventDefault();
    const inp = $('#qa-t');
    let title = inp.value.trim();
    if (!title) return;
    // "Mua sơn 1.2tr" -> chi phí dự kiến
    let est = 0;
    const m = title.match(/\s(\d+(?:[.,]\d+)*\s?(?:k|tr|triệu|m|đ|₫|nghìn|ngàn)?)$/i);
    if (m && /[a-zđ₫]/i.test(m[1]) ) { est = parseMoney(m[1]); title = title.slice(0, m.index).trim(); }
    const t = { id: uid(), title, done: false, assignee: '', est, createdBy: S.me, createdAt: Date.now() };
    inp.value = '';
    mutateProjects((d) => { const pr = d.projects.find((x) => x.id === p.id); if (pr && !pr.tasks.some((k) => k.id === t.id)) pr.tasks.push(t); }, `${S.me} thêm nhiệm vụ: ${title}`);
    setTimeout(() => $('#qa-t') && $('#qa-t').focus(), 50);
  };
  view.onclick = (e) => {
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
      }, `${S.me} ${val ? 'hoàn thành' : 'bỏ tick'}: ${cur ? cur.title : ''}`);
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) taskForm(p.id, ed.dataset.edit);
  };
}

function taskForm(pid, tid) {
  const p = findProject(pid);
  const t = p && p.tasks.find((x) => x.id === tid);
  if (!t) return;
  const opts = [['', 'Chưa giao'], [S.cfg.users[0], S.cfg.users[0]], [S.cfg.users[1], S.cfg.users[1]], ['both', 'Cả hai']];
  openSheet(`
    <h3>Chi tiết nhiệm vụ</h3>
    <label class="field"><span>Nhiệm vụ</span><input class="input" id="tt" value="${esc(t.title)}"></label>
    <div class="field"><span>Người làm</span><div class="seg" id="ta">${opts.map(([v, n]) => `<button data-v="${esc(v)}" class="${(t.assignee || '') === v ? 'on' : ''}">${esc(n)}</button>`).join('')}</div></div>
    <div class="row">
      <label class="field"><span>Chi phí dự kiến</span><input class="input" id="te" inputmode="decimal" value="${moneyInput(t.est)}" placeholder="vd 500k"></label>
      <label class="field"><span>Đã chi thực tế</span><input class="input" id="tc" inputmode="decimal" value="${moneyInput(t.actual)}" placeholder="vd 450k"></label>
    </div>
    <label class="field"><span>Hạn chót</span><input class="input" id="td" type="date" value="${esc(t.due || '')}"></label>
    <label class="field"><span>Ghi chú</span><textarea class="input" id="tn" rows="3">${esc(t.note || '')}</textarea></label>
    <label class="check"><input type="checkbox" id="tdone" ${t.done ? 'checked' : ''}> Đã hoàn thành${t.done && t.doneBy ? ` (bởi ${esc(t.doneBy)})` : ''}</label>
    <div class="actions"><button class="btn danger" id="tdel" style="flex:0 0 56px;padding:0">🗑️</button><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Lưu</button></div>
    <div class="muted" style="font-size:12px;margin-top:10px">Tạo bởi ${esc(t.createdBy || '?')} · ${t.createdAt ? dayLabel(t.createdAt) : ''}</div>
  `, (sheet, close) => {
    let assignee = t.assignee || '';
    $('#ta', sheet).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; assignee = b.dataset.v; $$('#ta button', sheet).forEach((x) => x.classList.toggle('on', x === b)); };
    $('#cancel', sheet).onclick = close;
    $('#tdel', sheet).onclick = () => {
      if (!confirm('Xoá nhiệm vụ này?')) return;
      close();
      mutateProjects((d) => { const pr = d.projects.find((x) => x.id === pid); if (pr) pr.tasks = pr.tasks.filter((x) => x.id !== tid); }, `${S.me} xoá nhiệm vụ: ${t.title}`);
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
      }, `${S.me} sửa nhiệm vụ: ${title}`);
    };
  });
}

// ======================= Cài đặt =======================
function renderSettings() {
  const view = $('#view');
  const theme = LS.get('theme', 'auto');
  const notif = 'Notification' in window && !isNative ? Notification.permission : 'na';
  view.innerHTML = `<div class="scroll"><div class="settings">
    <div class="set-group">
      <div class="set-item"><div class="avatar ${S.cfg.users.indexOf(S.me) ? 'b' : ''}">${esc(initials(S.me))}</div><div class="lbl"><b>${esc(S.me)}</b><small>Đang trò chuyện với ${esc(S.other)}</small></div></div>
      <button class="set-item" data-a="switch"><div class="lbl">Đổi người dùng trên máy này<small>Nếu chọn nhầm ở lần đầu</small></div></button>
    </div>
    <div class="set-group">
      <div class="set-item"><div class="lbl">Giao diện</div>
        <div class="seg" style="width:190px" id="theme">${[['auto', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']].map(([k, n]) => `<button data-t="${k}" class="${theme === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      ${notif !== 'na' ? `<button class="set-item" data-a="notif"><div class="lbl">Thông báo tin nhắn mới<small>${notif === 'granted' ? 'Đã bật (khi ứng dụng đang mở ở nền)' : notif === 'denied' ? 'Đã bị chặn trong cài đặt trình duyệt' : 'Nhấn để bật'}</small></div></button>` : ''}
    </div>
    <div class="set-group">
      <div class="set-item"><div class="lbl">Lưu trữ dữ liệu<small>${S.demo ? 'Trình duyệt (dùng thử)' : `github.com/${esc(S.cfg.owner)}/${esc(S.cfg.repo)}`}</small></div></div>
      <div class="set-item"><div class="lbl">Đồng bộ<small>${S.lastSync ? 'Lần cuối ' + hhmm(S.lastSync) : '—'}${S.store.rateRemaining != null ? ` · còn ${S.store.rateRemaining} lượt API/giờ` : ''}</small></div></div>
      ${S.demo ? '' : `<button class="set-item" data-a="code"><div class="lbl">Mã cấu hình<small>Gửi cho người kia để cài trên máy họ</small></div></button>
      <button class="set-item" data-a="chpw"><div class="lbl">Đổi mật khẩu / cập nhật token<small>Tạo mã cấu hình mới</small></div></button>`}
    </div>
    <div class="set-group">
      ${S.demo ? '<button class="set-item danger" data-a="exitdemo"><div class="lbl">Thoát chế độ dùng thử</div></button><button class="set-item danger" data-a="wipedemo"><div class="lbl">Xoá dữ liệu dùng thử</div></button>'
    : `<button class="set-item" data-a="lock"><div class="lbl">Khoá ứng dụng<small>Lần sau phải nhập lại mật khẩu</small></div></button>
      <button class="set-item danger" data-a="forget"><div class="lbl">Gỡ cấu hình khỏi máy này</div></button>`}
    </div>
    <p class="muted" style="text-align:center;font-size:12px">HaiTa v1.0 · Dữ liệu thuộc về hai bạn 💞</p>
  </div></div>`;
  $('#theme').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; LS.set('theme', b.dataset.t); applyTheme(b.dataset.t); renderSettings(); };
  view.onclick = async (e) => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const act = a.dataset.a;
    if (act === 'switch') { if (confirm('Đổi người dùng?')) { LS.del('me'); LS.del('lastRead'); location.reload(); } }
    if (act === 'notif') { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Đã bật thông báo' : 'Chưa bật thông báo'); renderSettings(); }
    if (act === 'code') openSheet(`<h3>Mã cấu hình</h3><p class="muted">Người kia mở HaiTa → "Nhập mã cấu hình" → dán mã này → nhập mật khẩu chung.</p><div class="code-box">${esc(savedCode() || '')}</div><div class="actions" style="margin-top:12px"><button class="btn" id="cp">Sao chép</button></div>`, (sh) => { $('#cp', sh).onclick = () => copyText(savedCode()); });
    if (act === 'chpw') changePassword();
    if (act === 'lock') { LS.del('session'); sessionStorage.removeItem('haita_session'); location.reload(); }
    if (act === 'forget' && confirm('Gỡ mã cấu hình và đăng xuất khỏi máy này? (Dữ liệu trên GitHub không bị xoá)')) { ['session', 'code', 'me', 'lastRead'].forEach(LS.del); sessionStorage.clear(); caches.delete('haita-img').catch(() => {}); location.reload(); }
    if (act === 'exitdemo') { LS.del('session'); LS.del('me'); location.reload(); }
    if (act === 'wipedemo' && confirm('Xoá toàn bộ dữ liệu dùng thử?')) { localStorage.removeItem('haita_demo_db'); LS.del('session'); LS.del('me'); LS.del('lastRead'); location.reload(); }
  };
}

function changePassword() {
  openSheet(`<h3>Đổi mật khẩu / token</h3>
    <label class="field"><span>Token GitHub mới (để trống nếu giữ nguyên)</span><input class="input" id="nt" autocapitalize="off" autocomplete="off" placeholder="github_pat_..."></label>
    <label class="field"><span>Mật khẩu mới</span><input class="input" id="np" type="password" autocomplete="new-password"></label>
    <label class="field"><span>Nhập lại</span><input class="input" id="np2" type="password" autocomplete="new-password"></label>
    <div class="err" id="err"></div>
    <p class="muted" style="font-size:13px">Sau khi đổi, hãy gửi mã cấu hình mới cho người kia (và cập nhật config.js nếu có dùng).</p>
    <div class="actions"><button class="btn ghost" id="cancel">Huỷ</button><button class="btn" id="save">Tạo mã mới</button></div>`, (sh, close) => {
    $('#cancel', sh).onclick = close;
    $('#save', sh).onclick = async () => {
      const pw = $('#np', sh).value;
      if (pw.length < 8) return ($('#err', sh).textContent = 'Mật khẩu cần ít nhất 8 ký tự');
      if (pw !== $('#np2', sh).value) return ($('#err', sh).textContent = 'Mật khẩu nhập lại không khớp');
      const cfg = { ...S.cfg };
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

// ======================= Nút Back (Android) =======================
function handleBack() {
  if (overlayOpen()) { closeOverlay(); return true; }
  if (S.picker) { S.picker = null; renderPicker(); return true; }
  if (S.tab === 'projects' && S.openProject) { S.openProject = null; renderAll(); return true; }
  if (S.tab !== 'chat' && S.ready) { switchTab('chat'); return true; }
  return false;
}
if (isNative && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  const App = window.Capacitor.Plugins.App;
  App.addListener('backButton', () => { if (!handleBack()) App.minimizeApp ? App.minimizeApp() : App.exitApp(); });
  App.addListener('resume', () => S.ready && scheduleSync(50));
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') handleBack(); });

boot();
