const VOY = 'https://vi.wikivoyage.org/w/api.php', WIK = 'https://vi.wikipedia.org/w/api.php', OSM = 'https://nominatim.openstreetmap.org/search', GEM = 'https://generativelanguage.googleapis.com/v1beta/models';
const TRAVEL = /du lịch|du lich|đi chơi|phượt|\btour\b|nghỉ dưỡng|nghỉ mát|chuyến đi|trekking|leo núi|cắm trại|khám phá|\btrip\b|travel|tham quan|\d+\s*n\s*\d+\s*đ/i;
const SIGHT = /^(chùa|đền|đình|miếu|nhà thờ|thánh đường|tu viện|thiền viện|bảo tàng|hồ |thác|suối|núi|đồi|hang|động |đảo|hòn |vịnh|bãi|biển|công viên|vườn|quảng trường|chợ|phố|cầu |cung |cố đô|lăng|thành |tháp|lâu đài|dinh|văn miếu|nhà hát|làng|khu du lịch|khu di tích|di tích|hoàng thành|đại nội|kinh thành|sở thú|thảo cầm viên|thủy cung|thung lũng|rừng|ngọn hải đăng|hải đăng|phố cổ|địa đạo|nhà tù|bán đảo|mũi |đèo|cột cờ|tượng|đài |điện |núi lửa|disney|universal|legoland)/i;
const DULL = /phường|^xã |quận |trường |bệnh viện|thành phố|thành đoàn|thành ủy|sân bay|cảng|đại học|nhà máy|công ty|cầu thủ|đài truyền|đài phát|tháp truyền|đường sắt|tuyến|trận|sự kiện|vụ |danh sách|động đất|chiến dịch|nghĩa trang/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const tidy = (s) => { s = String(s || ''); for (let k = 0; k < 4; k++) s = s.replace(/\s*\([^()]*[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af][^()]*\)/g, ''); s = s.replace(/[,;.\s]*(?:☎|ĐT:?|Tel:?|SĐT:?)?\s*\(?(?:\+|0)\d[\d\s().-]{6,}\d(?![\d.]*\s*(?:đ|vn|k))/gi, (x) => (x.replace(/\D/g, '').length > 8 ? '' : x)).replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').trim(); return s.includes('(') ? s : s.replace(/[),;\s]+$/, '').replace(/^(là|được|nằm|với) /, (w) => cap(w)); };
const cut = (s, n) => { s = tidy(s); if (s.length <= n) return s; const k = s.slice(0, n), e = k.lastIndexOf('. '); return e > n * 0.45 ? k.slice(0, e + 1) : `${k.slice(0, k.lastIndexOf(' '))}…`; };
const memo = new Map();

async function get(url, q, signal) {
  const u = `${url}?${new URLSearchParams(q)}`;
  if (memo.has(u)) return memo.get(u);
  for (let k = 0; ; k++) {
    let r;
    try { r = await fetch(u, { signal }); } catch (e) { if (e.name === 'AbortError') throw e; if (k < 1) { await sleep(900); continue; } throw new Error(navigator.onLine === false ? 'Không có kết nối mạng' : 'Không mở được nguồn dữ liệu'); }
    let j = null;
    if (r.ok) j = await r.json().catch(() => null);
    if (j && !(j.error && /busy|ratelimit|maxlag/.test(j.error.code || ''))) { memo.set(u, j); return j; }
    if (k >= 2 || (!j && r.status !== 429 && r.status < 500)) throw new Error('Nguồn dữ liệu đang bận, thử lại sau ít phút');
    await sleep(Math.min(7, +r.headers.get('retry-after') || 2 + k * 3) * 1000);
  }
}
const wiki = (url, q, signal) => get(url, { action: 'query', format: 'json', formatversion: 2, origin: '*', ...q }, signal);

export function daysFrom(text) {
  const m = String(text || '').match(/(\d{1,2})\s*(?:ngày|ngay\b|n\s*\d+\s*đ|days?\b)/i);
  return m ? Math.max(1, Math.min(60, +m[1])) : 0;
}

const SLOT = { 'sáng': [480, 120], 'trưa': [720, 60], 'chiều': [840, 120], 'tối': [1110, 90], 'đêm': [1200, 60] };
const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const cost = (t) => { const m = [...t.matchAll(/(\d+(?:[.,]\d+)*)\s*(k|nghìn|ngàn|tr|triệu|đồng|vnđ|vnd|đ|₫)(\d)?(?![\p{L}\d])/giu)].pop(); if (!m) return 0; const u = m[2].toLowerCase(), big = /^tr/.test(u), v = big || u === 'k' || /^ng/.test(u) ? parseFloat(m[1].replace(',', '.')) * (big ? 1e6 : 1000) + (big && m[3] ? +m[3] * 1e5 : 0) : +m[1].replace(/[.,]/g, ''); return v > 0 && v < 1e11 ? Math.round(v) : 0; };
const bits = (t) => { const out = []; let at = '', deep = 0; for (const c of t) { if (c === '(') deep++; if (c === ')') deep = Math.max(0, deep - 1); if (!deep && /[\n;,•●▪→➜+]/.test(c)) { out.push(at); at = ''; } else at += c; } return [...out, at].flatMap((x) => x.split(/\s+[-–—*]+>?\s+|->|=>|\.\s+(?=\p{Lu})/u)); };
const strip = (x) => x.replace(/^[\s\-–—*:.,>/)]+|[\s\-–—*:;,.]+$/g, '').trim();

export function outline(text, max = 60) {
  const t = String(text || '').normalize('NFC'), marks = [...t.matchAll(/(?<![\p{L}\p{M}\d])(?:ngày(?:\s+thứ)?|day|n)\s*(\d{1,2}|nhất|hai|ba|tư|năm|sáu|bảy)(?![\p{L}\p{M}\d/])(?!\s*(?:đêm|đ(?![\p{L}])|n(?![\p{L}])|tháng|ngày|người))/giu)].filter((m) => !/\d\s*$/.test(t.slice(0, m.index)) && !/^\s*[-–.]\s*\d{1,2}(?:\s|\/|$)/.test(t.slice(m.index + m[0].length)) && !(/^n\s*\d/i.test(m[0]) && !/^\s*[:.\-–)]/.test(t.slice(m.index + m[0].length))));
  const words = { 'nhất': 1, hai: 2, ba: 3, 'tư': 4, 'năm': 5, 'sáu': 6, 'bảy': 7 }, out = [];
  marks.forEach((m, k) => {
    const day = +m[1] || words[m[1].toLowerCase()];
    if (!day || day > max) return;
    const body = t.slice(m.index + m[0].length, k + 1 < marks.length ? marks[k + 1].index : t.length).replace(/(?<![\p{L}\p{M}\d.,:])(?<!(?:lúc|khoảng|tầm|từ|đến|tới|trước|sau|mất|hơn|gần|[-–])\s*)((?:\d{1,2}\s*(?:h|giờ|:)\s*(?:[0-5]\d)?)(?:\s*[-–]\s*\d{1,2}\s*(?:h|giờ|:)\s*(?:[0-5]\d)?)?)(?![\p{L}\d])(?!\s*(?:[,;.)\n]|$))/giu, '\n$1 ').replace(/(?<![\p{L}\p{M}])(buổi\s+)?(sáng|trưa|chiều|tối|đêm)\s*[:\-–]/giu, '\n$2: ');
    let slot = null, count = 0, hour = '', split = /\n\s*\d{1,2}\s*(h|giờ|:)/i.test(body);
    const parts = bits(body), road = body.match(/^[\s:.)]*((?:\p{Lu}[\p{L}\p{M}]*\s+){1,4})[-–—→]\s*((?:\p{Lu}[\p{L}\p{M}]*\s*){1,4})(?=[,;.\n(]|$)/u);
    if (road) { const a = road[1].trim(), b = road[2].trim(), k = parts.findIndex((x) => strip(x) === a); if (k >= 0 && strip(parts[k + 1] || '') === b) parts.splice(k, 2, `${a} – ${b}`.replace(/ – /, '\u2009–\u2009')); }
    for (const raw of parts) {
      let x = raw.replace(/^[\s\-–—*•]+/, '').trim();
      const p = x.match(/^(sáng|trưa|chiều|tối|đêm)\s*:/i);
      if (p) { slot = SLOT[p[1].toLowerCase()]; count = 0; hour = ''; x = x.slice(p[0].length); }
      const h = x.match(/^(\d{1,2})\s*(?:h|giờ|:)\s*([0-5]\d)?(?:\s*[-–]\s*\d{1,2}\s*(?:h|giờ|:)\s*(?:[0-5]\d)?)?\s*/i);
      if (h && +h[1] < 24) { hour = `${h[1].padStart(2, '0')}:${h[2] || '00'}`; slot = null; x = x.slice(h[0].length); }
      x = strip(x);
      if (x.length < 2 || !/\p{L}/u.test(x)) continue;
      let time = '';
      if (hour) { time = hour; hour = ''; } else if (slot) { time = hhmm(Math.min(1410, slot[0] + slot[1] * count)); count++; }
      const last = out[out.length - 1];
      if (!time && split && last && last.day === day && last.time && x.length < 90) { last.note = last.note ? `${last.note}, ${x}` : cap(x); last.est = last.est || cost(x); continue; }
      out.push({ day, time, title: cap(x), note: '', est: cost(x) });
    }
  });
  return out.map((x) => { if (x.title.length <= 110) return x; const k = x.title.slice(0, 110).lastIndexOf(' '); return { ...x, title: `${x.title.slice(0, k)}…`, note: x.note || x.title.slice(0, 500) }; });
}

const EAT = /^(?:ăn|uống|nếm|thưởng thức|cà phê|cafe|coffee)\s+(?!chơi|mừng|tối$|trưa$|sáng$)/i;
function wishes(text) {
  const see = [], eat = [], no = [];
  for (const piece of bits(String(text || '').normalize('NFC'))) { let food = false; for (const raw of piece.split(/\s+(?:và|với|rồi|sau đó)\s+|:\s/i)) {
    let x = strip(raw).replace(/^(?:\S+\s+)?(?:muốn|thích|ưu tiên|nhớ|phải|cần|sẽ|dự định|định)\s+/i, '');
const bad = x.match(/(?<!\p{L})(?:không|đừng|tránh|trừ|chưa)(?!\p{L})\s*(.*)$/iu);
    if (bad) { const k = norm(bad[1].replace(/^(?:(?:muốn|thích|cần|phải|đi|thăm|ghé|ăn|uống|vào|tới|đến|có|xem|tham quan)\s+)+/i, '')); if (k.length > 3) no.push(k); continue; }
    if (EAT.test(x)) { food = true; x = strip(x.replace(EAT, '')); if (x.length > 2 && x.split(' ').length < 8) eat.push(x); continue; }
    if (food && !SIGHT.test(x) && x.length > 2 && x.split(' ').length < 6) { eat.push(x); continue; }
    x = x.replace(/^(?:đi|thăm|ghé|tham quan|check\s?in|chụp ảnh|xem|ngắm|leo|lên|tới|đến|dạo|chơi|săn mây)\s+(?:qua\s+|ở\s+|tại\s+|chơi\s+)?/i, '');
    if (x.length > 3 && x.split(' ').length < 8 && (SIGHT.test(x) || /^\p{Lu}[\p{L}\p{M}]*(?:\s+\p{Lu}[\p{L}\p{M}]*)+$/u.test(x) || /^\p{Lu}\p{Ll}{6,}$/u.test(x))) see.push(x);
  } }
  return { see, eat, no };
}

function phrases(text) {
  const out = [], parts = String(text || '').split(/[^\p{L}\p{M}'\s]+/u);
  for (const part of parts) {
    const w = part.trim().split(/\s+/).filter(Boolean);
    const big = w.slice(1).some((x) => x !== x.toLowerCase());
    for (let n = Math.min(5, w.length); n > 0; n--) for (let i = 0; i + n <= w.length; i++) {
      const g = w.slice(i, i + n);
      if (big && !g.every((x) => x !== x.toLowerCase()) && !/^thành phố /i.test(g.join(' '))) continue;
      if (n === 1 && g[0].length < 3) continue;
      const from = /^(từ|tu)$/i.test(w[i - 1] || '');
      out.push({ t: g.map(cap).join(' '), part, i, n, from });
    }
  }
  return out;
}

async function voyage(text, signal) {
  const list = phrases(text), seen = new Map();
  list.forEach((x) => seen.set(x.t, (seen.get(x.t) || 0) + 1));
  let titles = [...seen.keys()];
  if (titles.length > 48) titles = titles.filter((x) => x.split(' ').length < 4).sort((a, b) => seen.get(b) - seen.get(a)).slice(0, 48);
  if (!titles.length) return [];
  const j = await wiki(VOY, { prop: 'revisions|coordinates', rvprop: 'content', rvslots: 'main', titles: titles.join('|'), redirects: 1, colimit: 50 }, signal);
  const q = j.query || {}, to = {};
  for (const r of [...(q.normalized || []), ...(q.redirects || [])]) to[r.from] = r.to;
  const pages = {};
  for (const p of q.pages || []) {
    const t = p.revisions && p.revisions[0].slots.main.content;
    if (t && (p.coordinates || /==\s*(tham quan|thăm quan)/i.test(t)) && !/^(Việt Nam|Châu |Đông Nam Á|Miền |Tây Bắc|Đông Bắc)/.test(p.title) && !/^(Đảo|Hồ|Núi|Biển|Hoa|Tết|Nhà|Du lịch|Mua sắm|Ẩm thực|Cắm trại|Leo núi|Lặn|Đi bộ.*)$/i.test(p.title)) pages[p.title] = { name: p.title.replace(/\s*\(.*\)$/, ''), title: p.title, text: t, at: p.coordinates ? [p.coordinates[0].lat, p.coordinates[0].lon] : null };
  }
  const used = [], got = [];
  for (const x of list) {
    let t = x.t;
    for (let k = 0; k < 3 && to[t]; k++) t = to[t];
    if (!pages[t] || (x.n === 1 && !/\{\{\s*IsPartOf/i.test(pages[t].text)) || used.some((u) => u.part === x.part && x.i < u.i + u.n && u.i < x.i + x.n)) continue;
    used.push(x);
    if (!x.from && !got.some((g) => g.title === t)) { const a = norm(x.t), b = norm(pages[t].name), moved = a !== b && !a.includes(b) && !b.includes(a); got.push({ ...pages[t], ...(moved ? { name: x.t, at: null, moved } : {}), pos: text.toLowerCase().indexOf(x.t.toLowerCase()) }); }
  }
  return got.sort((a, b) => a.pos - b.pos);
}

async function locate(q, signal) {
  const j = await get(OSM, { q, format: 'jsonv2', limit: 5, addressdetails: 1, 'accept-language': 'vi' }, signal);
  const ok = (j || []).filter((x) => /city|town|province|state|island|archipelago|county|municipality|village|district|suburb|region|country|peak|bay|beach|national_park/.test(x.addresstype || ''));
  const key = norm(q), fit = (x) => { const k = norm(x.name).replace(/^(thanh pho|thi xa|thi tran|tinh|huyen|dac khu|phuong|xa) /, ''); return k === key || (k.length > 3 && (` ${key} `.includes(` ${k} `) || (key.length > 3 && ` ${k} `.includes(` ${key} `)))); };
  const x = ok.filter(fit).sort((a, b) => (b.importance || 0) - (a.importance || 0))[0];
  return x ? { name: String(x.name || q).replace(/^(Thành phố|Thị xã|Thị trấn|Tỉnh|Huyện|Đặc khu|Phường|Xã)\s+/i, ''), at: [+x.lat, +x.lon], land: (x.address || {}).country_code || '' } : null;
}

const plain = (s) => String(s || '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\[\[(?:Tập tin|File|Hình|Image):[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g, '$1').replace(/\[https?:\S+\s+([^\]]*)\]/g, '$1').replace(/\[?https?:\S+\]?/g, '').replace(/\{\{[^{}]*\}\}/g, '').replace(/<[^>]+>/g, '').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
function section(t, re) {
  const all = [...t.matchAll(/^==([^=].*?)==\s*$/gm)];
  return all.map((m, i) => [m[1].trim(), t.slice(m.index + m[0].length, all[i + 1] ? all[i + 1].index : t.length)]).filter(([h]) => re.test(h)).map((x) => x[1]).join('\n');
}
function templates(t) {
  const out = [];
  for (const m of t.matchAll(/\{\{\s*(xem|see|làm|do|ăn|eat|tham quan|địa điểm|listing|uống|drink|mua|buy)\s*(?=\||\n)/gi)) {
    let d = 0, e = m.index;
    for (; e < t.length; e++) { if (t.startsWith('{{', e)) { d++; e++; } else if (t.startsWith('}}', e)) { d--; e++; if (!d) break; } }
    const f = {};
    for (const x of t.slice(m.index + m[0].length, e - 1).replace(/\[\[[^\]]*\]\]/g, (l) => l.replace(/\|/g, '\u0001')).split('|')) { const k = x.indexOf('='); if (k > 0) f[x.slice(0, k).trim().toLowerCase()] = x.slice(k + 1).replace(/\u0001/g, '|').trim(); }
    const la = parseFloat(f['vĩ độ'] || f.lat), lo = parseFloat(f['kinh độ'] || f.long);
    const name = plain(f['tên'] || f.name);
    if (name) out.push({ name: cut(name, 70), note: cut(plain(f['nội dung'] || f.content), 170), addr: cut(plain(f['địa chỉ'] || f.address), 80), open: cut(plain(f['giờ hoạt động'] || f.hours), 50), at: la && lo ? [la, lo] : null });
  }
  return out;
}
function bullets(t, wide) {
  const out = [];
  for (const line of t.replace(/\{\{[\s\S]*?\}\}/g, '').split('\n')) {
    const m = line.match(/^[:\s]*\*+\s*(.+)/);
    if (!m) continue;
    const bold = m[1].match(/^'''(.+?)'''/), s = plain(m[1]).replace(/^(tham quan|ghé thăm|thăm|khám phá)\s+(?=\p{Lu}|bán đảo|hồ|chùa|núi|đảo)/iu, '');
    const k = bold ? plain(bold[1]).length : s.search(/\s[-–—]\s|[:,;.(]|\s\d[\d.]*\s*(?:VN|đ|k\b)|\s(?:nơi|là|với|nằm|được|cách|tọa lạc|toạ lạc)\s/i), name = (bold ? plain(bold[1]) : k > 0 ? s.slice(0, k) : s).replace(/[:.,\s]+$/, '').trim();
    if (name.length < 4 || name.length > (wide ? 90 : 48) || /\d{5}|["“”]|taxi|ngoài ra|liên hệ|^\d+\s|lễ hội|nhất(?!\p{L})|carn[ei]val|festival|^khách (?!sạn)|^người |^vé |^giá |^trẻ em|^ngày |^tháng /iu.test(name)) continue;
    const rest = s.slice(name.length).replace(/^[\s\-–—:.,;]+/, '');
    out.push({ name: cap(name), note: cap(cut(rest.replace(/^\(|\)$/g, ''), 170)), at: null });
  }
  return out;
}
const same = (a, b) => { if (a === b) return true; if (a.length > b.length) [a, b] = [b, a]; if (a.length < 7) return false; if (b.includes(a) || a.replace(/ /g, '') === b.replace(/ /g, '')) return true; const x = a.split(' '), y = b.split(' '); return x.length > 2 && x[0] === y[0] && x[1] === y[1] && x.every((w) => y.includes(w)); };
const uniq = (l, seen = []) => l.filter((x) => { const k = norm(x.name); if (!k || /^\d+ (mon|dia|diem)/.test(k) || seen.some((s) => same(s, k))) return false; seen.push(k); return true; });
const sort = (n) => (/chùa|đền|đình|miếu|nhà thờ|thánh đường|tu viện|thiền viện/i.test(n) ? 'a' : /bảo tàng|dinh|cung|di tích|lăng|thành |nhà tù|văn miếu|hoàng/i.test(n) ? 'b' : /hồ |thác|suối|núi|đồi|đảo|hòn |vịnh|bãi|biển|rừng|thung lũng|đèo|mũi /i.test(n) ? 'c' : 'd');
const paid = (n) => /bảo tàng|dinh|cung|lăng|đại nội|khu du lịch|công viên|vườn quốc gia|cáp treo|thác|sở thú|thảo cầm|vin|sun|thủy cung|tháp|đảo|hòn |vịnh|địa đạo|động /i.test(n);
const far = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) / 2) * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };

async function around(pl, signal) {
  const g = await wiki(WIK, { list: 'geosearch', gscoord: pl.at.join('|'), gsradius: 10000, gslimit: 500 }, signal);
  const hit = ((g.query || {}).geosearch || []).filter((x) => SIGHT.test(x.title) && !DULL.test(x.title)).slice(0, 40);
  if (!hit.length) return [];
  const d = await wiki(WIK, { titles: hit.map((x) => x.title).join('|'), prop: 'langlinkscount|description|extracts', exintro: 1, explaintext: 1, exsentences: 2, exlimit: 20 }, signal);
  const by = new Map(hit.map((x) => [x.title, x]));
  return ((d.query || {}).pages || []).filter((p) => by.has(p.title) && !/ là (một )?(thị xã|quận|huyện|phường|xã|thị trấn|ga )/i.test((p.extract || '').slice(0, 90))).map((p) => ({ name: p.title.replace(/\s*\(.*\)$/, ''), note: cut(p.extract || p.description || '', 170), at: [by.get(p.title).lat, by.get(p.title).lon], fame: p.langlinkscount || 0 })).sort((a, b) => b.fame - a.fame);
}

async function gather(pl, signal) {
  const t = pl.text || '', out = { ...pl, see: [], act: [], eat: [], src: [] };
  delete out.text;
  if (t) {
    const s = section(t, /tham quan|thăm quan|^xem$/i), a = section(t, /hoạt động/i), e = section(t, /ẩm thực|thức ăn|^ăn|nhà hàng/i);
    out.see = [...templates(s), ...bullets(s).filter((x) => !/^(tour|đặt|vé|nên)/i.test(x.name))];
    out.act = [...templates(a), ...bullets(a, 1)].filter((x) => !/tour .*\d/i.test(x.name));
    out.eat = [...templates(e), ...bullets(e)];
    out.src.push(['Wikivoyage', `https://vi.wikivoyage.org/wiki/${encodeURIComponent(pl.title)}`]);
  }
  if (!pl.at || !pl.land) {
    const g = await locate(pl.name, signal).catch((e) => { if (e.name === 'AbortError') throw e; return null; });
    if (g) { out.land = g.land; out.at = pl.at || g.at; out.src.push(['OpenStreetMap', 'https://www.openstreetmap.org/copyright']); }
  }
  if (out.at) {
    const more = await around(out, signal).catch((e) => { if (e.name === 'AbortError') throw e; return []; });
    if (more.length) out.src.push(['Wikipedia', `https://vi.wikipedia.org/wiki/${encodeURIComponent(pl.name)}`]);
    for (const m of more) { const x = out.see.find((y) => same(norm(y.name), norm(m.name))); if (x) { x.at = x.at || m.at; x.fame = m.fame + 20; x.note = x.note || m.note; } else out.see.push(m); }
    if (pl.moved) { const keep = out.see.filter((x) => !x.at || far(x.at, out.at) < 95); if (keep.length > 3) out.see = keep; }
    out.see.forEach((x) => { if (x.at && far(x.at, out.at) > 95) x.at = null; });
  }
  const own = norm(pl.name);
  out.see = uniq(out.see.filter((x) => norm(x.name) !== own));
  out.eat = uniq(out.eat);
  out.act = uniq(out.act, out.see.map((x) => norm(x.name)));
  return out;
}

const KINDS = [
  [/cưới|đám hỏi|ăn hỏi/i, [['Chốt ngày, ngân sách và danh sách khách', 0], ['Đặt nhà hàng hoặc địa điểm tổ chức', 40], ['Chọn trang phục và nhẫn', 18], ['Đặt chụp ảnh, quay phim', 12], ['In và gửi thiệp mời', 3], ['Đặt hoa và trang trí', 10], ['Chốt thực đơn và số bàn', 0], ['Chọn người dẫn chương trình và nhạc', 6], ['Đặt xe đưa đón', 4], ['Chạy thử chương trình', 0], ['Tổ chức lễ', 0], ['Thanh toán và gửi lời cảm ơn', 2]]],
  [/sinh nhật|tiệc|kỷ niệm|kỉ niệm|liên hoan|tất niên|tân niên|party/i, [['Chốt danh sách khách và ngân sách', 0], ['Chọn và đặt địa điểm', 25], ['Gửi lời mời', 1], ['Lên thực đơn', 0], ['Đặt bánh', 8], ['Mua đồ trang trí', 10], ['Chuẩn bị quà', 15], ['Chọn nhạc và trò chơi', 2], ['Mua đồ ăn và thức uống', 30], ['Trang trí địa điểm', 0], ['Tổ chức tiệc', 0], ['Dọn dẹp và gửi ảnh cho mọi người', 1]]],
  [/chuyển nhà|chuyển trọ|dọn nhà|chuyển văn phòng/i, [['Lập danh sách đồ mang đi, bán và bỏ', 0], ['So giá và đặt xe chuyển đồ', 35], ['Mua thùng, băng keo, xốp bọc', 8], ['Đóng gói đồ ít dùng', 0], ['Báo chuyển điện, nước, mạng', 10], ['Dọn vệ sinh nơi ở mới', 12], ['Đóng gói đồ dùng hằng ngày', 0], ['Chuyển đồ', 20], ['Lắp đặt giường, tủ, bếp', 10], ['Bàn giao nơi ở cũ', 0], ['Đăng ký tạm trú', 0]]],
  [/sửa|cải tạo|xây|nội thất|sơn nhà|thi công/i, [['Khảo sát hiện trạng và đo đạc', 0], ['Lên bản vẽ và danh sách việc', 5], ['Lấy ít nhất ba báo giá', 0], ['Ký hợp đồng với thợ', 0], ['Mua vật liệu', 35], ['Che chắn và dọn mặt bằng', 3], ['Tháo dỡ phần cũ', 7], ['Đi lại điện nước', 12], ['Trát, ốp lát, xử lý chống thấm', 14], ['Sơn hoàn thiện', 9], ['Lắp thiết bị và nội thất', 12], ['Nghiệm thu và vệ sinh', 3]]],
  [/khai trương|cửa hàng|kinh doanh|mở quán|mở tiệm|bán hàng|ra mắt/i, [['Khảo sát khách hàng và đối thủ', 2], ['Chốt sản phẩm và giá bán', 0], ['Đăng ký kinh doanh', 2], ['Chốt mặt bằng', 30], ['Thiết kế biển hiệu và nhận diện', 8], ['Trang trí và lắp đặt', 20], ['Nhập hàng đợt đầu', 25], ['Tuyển và hướng dẫn nhân viên', 3], ['Mở trang bán hàng trên mạng', 1], ['Chạy quảng cáo trước ngày mở cửa', 7], ['Bán thử và chỉnh quy trình', 0], ['Khai trương', 2]]],
  [/học|ôn thi|thi |luyện|chứng chỉ|ielts|toeic|khoá|khóa/i, [['Xác định mục tiêu và mốc thời gian', 0], ['Kiểm tra trình độ hiện tại', 10], ['Chọn giáo trình và khoá học', 50], ['Học phần nền tảng', 0], ['Làm bài tập phần nền tảng', 0], ['Học phần trọng tâm', 0], ['Luyện đề theo chủ đề', 10], ['Ôn lại phần còn yếu', 0], ['Làm đề thi thử có bấm giờ', 10], ['Chữa lỗi sai', 0], ['Ôn tổng hợp', 0], ['Đi thi', 20]]],
];
const ANY = [['Chốt mục tiêu và kết quả cần đạt', 0], ['Chia việc và người phụ trách', 0], ['Lập danh sách đồ cần mua', 0], ['So giá và đặt mua', 45], ['Chuẩn bị tài liệu và dụng cụ', 15], ['Làm phần việc chính', 30], ['Kiểm tra giữa chặng', 0], ['Hoàn thiện phần còn lại', 10], ['Chạy thử và sửa lỗi', 0], ['Bàn giao', 0], ['Tổng kết chi phí', 0]];

const round = (v) => Math.round(v / 10000) * 10000;
function work(p, n, money) {
  const text = `${p.name} ${p.desc || ''}`, kind = KINDS.find((k) => k[0].test(p.name)) || KINDS.find((k) => k[0].test(text)), list = kind ? kind[1] : ANY;
  const own = bits(p.desc || '').map(strip).filter((x) => x.length > 3 && x.length < 90 && x.split(' ').length > 1), all = [...list];
  if (own.length > 1) { const at = kind ? Math.ceil(list.length * 0.6) : all.findIndex((x) => x[0] === 'Làm phần việc chính'); all.splice(at, kind ? 0 : 1, ...own.slice(0, 30).map((x) => [cap(x), kind ? 8 : 30 / own.length, cost(x)])); }
  const fixed = all.reduce((t, x) => t + (x[2] || 0), 0), sum = all.reduce((t, x) => t + (x[2] ? 0 : x[1]), 0) || 1, rest = Math.max(0, money * 0.95 - fixed);
  return all.map(([title, w, c], i) => ({ day: n ? Math.min(n, 1 + Math.floor((i * n) / all.length)) : 0, title, note: '', est: c || (money && w ? round((rest * w) / sum) : 0) }));
}

function share(places, n) {
  const k = Math.min(places.length, n), use = places.slice(0, k), out = [];
  use.forEach((p, i) => { const c = Math.floor(n / k) + (i < n % k ? 1 : 0); for (let j = 0; j < c; j++) out.push({ p, i, first: j === 0, n: c, j }); });
  return out;
}
function routes(pl, caps, turn, wish) {
  const near = wish.replace(/ /g, ''), want = caps.reduce((a, b) => a + b, 0);
  const score = (x, i) => { const k = norm(x.name).replace(/^(nui|ho|thac|chua|bai bien|bai) /, '').replace(/ /g, ''); return (x.wish || (k.length > 3 && near.includes(k)) ? 1000 : 0) + Math.min(60, x.fame || 0) + Math.max(0, 40 - i * 1.5) + (x.note ? 10 : 0) + (x.at ? 15 : 0); };
  const night = pl.see.filter((x) => /chợ đêm|phố đi bộ|phố cổ|phố tây/i.test(x.name)), left = pl.see.filter((x) => !night.includes(x)).map((x, i) => ({ x, v: score(x, i), c: sort(x.name) })), line = [], count = {};
  while (left.length) {
    let k = 0, best = -Infinity;
    left.forEach((o, i) => { const v = o.v - (count[o.c] || 0) * 16; if (v > best) { best = v; k = i; } });
    const [o] = left.splice(k, 1);
    count[o.c] = (count[o.c] || 0) + 1;
    line.push(o.x);
  }
  const skip = line.length > want ? (turn * want) % line.length : 0, rest = [...line.slice(skip), ...line.slice(0, skip)].slice(0, want), days = caps.map(() => []);
  let room = want;
  caps.forEach((c, d) => {
    const size = Math.min(c, Math.ceil((rest.length * c) / Math.max(1, room)));
    room -= c;
    while (days[d].length < size && rest.length) {
      const last = days[d].filter((x) => x.at).pop();
      let k = 0;
      if (last) { let best = Infinity; rest.forEach((x, i) => { const v = (x.at ? far(last.at, x.at) : 12) + i * 0.6; if (v < best) { best = v; k = i; } }); }
      days[d].push(rest.splice(k, 1)[0]);
    }
  });
  return { days, night };
}

function trip(p, n, money, places, turn) {
  const out = [], wish = norm(`${p.name} ${p.desc || ''}`), plan = share(places, n), nights = Math.max(0, n - 1), abroad = places.some((x) => x.land && x.land !== 'vn');
  const add = (day, title, note = '', w = 0) => out.push({ day, title, note, w });
  const names = places.slice(0, n).map((x) => x.name).join(', ');
  add(0, `Đặt vé khứ hồi đi ${names}`, '', 30);
  if (nights) add(0, `Đặt phòng ${nights} đêm`, '', 30);
  add(0, abroad ? 'Kiểm tra hộ chiếu và thị thực' : 'Mang giấy tờ tuỳ thân');
  if (abroad) { add(0, 'Đổi ngoại tệ và mua sim du lịch', '', 2); add(0, 'Mua bảo hiểm du lịch', '', 3); }
  add(0, 'Đặt xe đi lại tại nơi đến', '', Math.min(25, 3 * n));
  add(0, 'Xem dự báo thời tiết và xếp hành lý');
  const text = norm(p.desc || ''), hint = (x) => { const w = norm(x.name).split(' '); return w.some((_, i) => i < w.length - 1 && text.includes(`${w[i]} ${w[i + 1]}`) && w[i].length + w[i + 1].length > 5); };
  places.forEach((pl) => { if (text) pl.eat = [...pl.eat.filter(hint), ...pl.eat.filter((x) => !hint(x))]; });
  const want = wishes(p.desc), flat = (x) => norm(x).replace(/ /g, '');
  const ok = (x) => !want.no.some((k) => norm(x.name).includes(k));
  places.forEach((pl) => { for (const k of ['see', 'eat', 'act']) pl[k] = pl[k].filter(ok); });
  want.see.reverse().forEach((w) => {
    const k = norm(w);
    if (k.length < 4 || places.some((x) => same(norm(x.name), k))) return;
    const hit = places.flatMap((x) => x.see).find((y) => same(norm(y.name), k) || flat(y.name).includes(flat(w)));
    if (hit) hit.wish = 1; else places[0].see.unshift({ name: cap(w), note: '', at: null, wish: 1 });
  });
  want.eat.reverse().forEach((w) => { if (!places.some((pl) => pl.eat.some((y) => ` ${norm(y.name)} `.includes(` ${norm(w)} `)))) places[0].eat.unshift({ name: cap(w), note: '' }); });
  const book = places.map((pl) => { const caps = plan.map((x, k) => [x, k]).filter(([x]) => x.p === pl).map(([x, k]) => (n === 1 ? 4 : x.first || k === n - 1 ? (x.first && k === n - 1 ? 1 : 2) : 4)); return caps.length ? { ...routes(pl, caps, turn, wish), eat: 0, act: 0 } : null; });
  const pickEat = (b, pl, what) => { const l = pl.eat; if (!l.length) return [`${what} món địa phương ở ${pl.name}`, '']; const x = l[(b.eat++ + turn * 3) % l.length]; return [b.eat > l.length ? `${what} tự chọn` : `${what}: ${x.name}`, b.eat > l.length ? '' : [x.addr, x.note].filter(Boolean).join('. ')]; };
  plan.forEach(({ p: pl, i, first, j }, d0) => {
    const d = d0 + 1, last = d === n, b = book[i], spots = [...b.days[j]], info = (x) => [x.note, x.addr, x.open && `Mở cửa ${x.open}`].filter(Boolean).join(' · ');
    const go = (time, free) => { const x = spots.shift(); if (x) add(d, `${time} ${x.name}`, info(x), paid(x.name) ? 2 : 0); else if (free) { const a = pl.act[b.act]; if (a) { b.act++; add(d, `${time} ${a.name}`, info(a), 2); } else add(d, `${time} Tự do dạo chơi ở ${pl.name}`); } };
    if (d === 1) add(d, `${n === 1 ? '06:30' : '08:00'} Khởi hành đi ${pl.name}`);
    else if (first) add(d, `08:00 Di chuyển sang ${pl.name}`, '', 3);
    else go('08:00', 1);
    if (n === 1) go('09:00', 1); else if (!first && !last) go('10:00'); else if (last && !first) add(d, '10:00 Mua quà và đặc sản', '', 4);
    add(d, ...(([t, k]) => [`12:00 ${t}`, k])(pickEat(b, pl, 'Ăn trưa')), 4);
    if (first && nights) add(d, '13:30 Nhận phòng, nghỉ ngơi');
    if (last) {
      go(n === 1 ? '13:30' : '14:00', n === 1 || first);
      if (n === 1) go('15:30');
      add(d, `${n === 1 ? '17:30' : '16:00'} ${n === 1 ? '' : 'Trả phòng, '}${n === 1 ? 'Về nhà' : 'về nhà'}`);
      return;
    }
    go('14:30', 1);
    go('16:30', d % 2);
    add(d, ...(([t, k]) => [`18:30 ${t}`, k])(pickEat(b, pl, 'Ăn tối')), 5);
    const ng = b.night.shift();
    if (ng) add(d, `20:00 ${ng.name}`, info(ng), 1);
  });
  const sum = (k) => out.filter((x) => (x.w >= 30) === k).reduce((s, x) => s + x.w, 0), big = sum(true), small = sum(false);
  return out.map(({ w, ...x }) => ({ ...x, est: money && w ? round(money * 0.95 * (w >= 30 ? (w / big) * 0.58 : (w / small) * 0.42)) : 0 }));
}

function facts(places) {
  return places.map((p) => `# ${p.name}\nTham quan: ${p.see.slice(0, 30).map((x) => x.name + (x.addr ? `, ${x.addr}` : '')).join('; ')}\nHoạt động: ${p.act.slice(0, 10).map((x) => x.name).join('; ')}\nĂn uống: ${p.eat.slice(0, 20).map((x) => x.name + (x.addr ? `, ${x.addr}` : '')).join('; ')}`).join('\n').slice(0, 7000);
}
const str = (v, n) => cut(typeof v === 'string' || typeof v === 'number' ? String(v) : '', n);
export function readPlan(text, n) {
  let j;
  try { const a = text.search(/[[{]/), b = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']')); j = JSON.parse(text.slice(a, b + 1)); if (Array.isArray(j)) j = j[0] && Array.isArray(j[0].items) ? j[0] : { items: j }; } catch { throw new Error('Gemini trả lời chưa đúng, thử lại nhé'); }
  const l = (Array.isArray(j.items) ? j.items : []).slice(0, 300).map((x) => x && ({ day: Math.max(0, Math.min(n, parseInt(x.day, 10) || 0)), title: str(x.title, 140), note: str(x.note, 260), est: Math.max(0, Math.min(1e11, Math.round(+x.est || 0))) })).filter((x) => x && x.title);
  if (!l.length) throw new Error('Gemini trả lời chưa đúng, thử lại nhé');
  return l.sort((x, y) => x.day - y.day);
}
const rested = { get on() { try { return +localStorage.getItem('dm_gweb') > Date.now(); } catch { return !!this.v; } }, rest() { this.v = 1; try { localStorage.setItem('dm_gweb', Date.now() + 864e5); } catch {} } };
async function models(key, signal) {
  const r = await fetch(`${GEM}?pageSize=1000`, { signal, headers: { 'x-goog-api-key': key } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  const all = (j.models || []).filter((m) => !m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent')).map((m) => String(m.name || '').replace(/^models\//, ''));
  const pick = (re) => all.map((x) => [x, x.match(re)]).filter((x) => x[1]).sort((x, y) => parseFloat(y[1][1]) - parseFloat(x[1][1])).map((x) => x[0]);
  const full = pick(/^gemini-(\d+(?:\.\d+)?)-flash$/), lite = pick(/^gemini-(\d+(?:\.\d+)?)-flash-lite$/), early = pick(/^gemini-(\d+(?:\.\d+)?)-flash(?:-lite)?-preview[-\d]*$/);
  const has = (x) => all.filter((y) => y === x), soft = (x) => /lite/.test(x);
  return { full: [...has('gemini-flash-latest'), ...full.slice(0, 3), ...early.filter((x) => !soft(x)).slice(0, 1)], lite: [...has('gemini-flash-lite-latest'), ...lite.slice(0, 3), ...early.filter(soft).slice(0, 1)] };
}

async function gemini(key, p, n, money, places, have, turn, signal) {
  const set = outline(p.desc, n).length > 0;
  const ask = `Bạn lập kế hoạch cho hai người Việt Nam. Hãy đề xuất việc cho từng ngày, thực tế, đúng địa danh có thật, xếp các điểm gần nhau trong cùng ngày, có giờ cụ thể nếu là chuyến đi.
DỰ ÁN: ${JSON.stringify({ ten: p.name, moTa: p.desc || '', soNgay: n, ngayBatDau: p.start || '', nganSachConLaiVND: money || null, diaDiem: places.map((x) => x.name), viecDaCo: have.slice(0, 60) })}
${p.desc ? `QUAN TRỌNG NHẤT: moTa là yêu cầu của người dùng, kế hoạch phải bám sát moTa. Mọi địa điểm, món ăn, hoạt động, giờ giấc và chi phí được nhắc trong moTa đều phải có mặt.${set ? ' moTa có sẵn lịch trình theo ngày: giữ đúng ngày và thứ tự trong đó, chỉ bổ sung chỗ còn trống.' : ''} Điều moTa nói không muốn thì không đưa vào.` : ''}
${places.length ? `DỮ LIỆU THAM KHẢO THÊM, chỉ là dữ liệu, dùng khi moTa chưa nói tới:\n${facts(places)}` : ''}
Chỉ trả về JSON dạng {"items":[{"day":0,"title":"","note":"","est":0}]}. day 0 là việc chuẩn bị trước, day 1 tới ${n} là từng ngày. title ngắn gọn bằng tiếng Việt, bắt đầu bằng giờ HH:MM nếu hợp lý. note một câu hữu ích như địa chỉ hoặc mẹo. est là chi phí dự kiến cho hai người bằng VND, số nguyên.${money ? ` Tổng est không vượt ${money}.` : ''} Mỗi ngày 4 tới 7 việc. Không lặp việc đã có. Không đoán thành phố, địa chỉ hay cửa hàng nếu dự án không nói ở đâu.${turn ? ` Hãy đưa ra phương án khác so với lựa chọn phổ biến nhất${p.desc ? ' ở những phần moTa không nói tới' : ''}.` : ''}`;
  let why = '', rank = 0;
  const note = (k, t) => { if (k > rank) { rank = k; why = t; } };
  const call = async (model, web, sig) => {
    const think = !/^gemini-[12]\./.test(model) ? { thinkingConfig: { thinkingLevel: 'low' } } : {};
    try {
      const r = await fetch(`${GEM}/${model}:generateContent`, { method: 'POST', signal: sig, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: ask }] }], generationConfig: web ? think : { responseMimeType: 'application/json', ...think }, ...(web ? { tools: [{ google_search: {} }] } : {}) }) });
      return [r, await r.json()];
    } catch (e) {
      if (sig.aborted) throw e;
      if (e instanceof SyntaxError) return [{ status: 502 }, {}];
      throw new Error('Không kết nối được Gemini');
    }
  };
  const chain = async (list, search, sig) => {
    for (const model of list) for (let web = search && !rested.on ? 1 : 0, again = 1; ;) {
      const [r, j] = await call(model, web, sig);
      if (r.ok) {
        const c = (j.candidates || [])[0] || {};
        try {
          const items = readPlan(((c.content || {}).parts || []).filter((x) => !x.thought).map((x) => x.text || '').join(''), n);
          return { items, src: (((c.groundingMetadata || {}).groundingChunks) || []).map((x) => x.web).filter((x) => x && /^https:\/\//.test(x.uri)).slice(0, 5).map((x) => [cut(x.title || 'Nguồn', 30), x.uri]) };
        } catch (e) { note(2, e.message); }
      } else if (/API.?key/i.test(JSON.stringify(j.error || '')) && r.status < 404) { note(9, 'Khoá Gemini không dùng được'); return null; }
      else if (r.status === 404) { note(1, 'Khoá này chưa dùng được mẫu Gemini nào'); break; }
      else if (web && r.status === 429) rested.rest();
      else if (r.status === 429) note(5, 'Đã hết lượt Gemini, thử lại sau');
      else if (r.status === 403) note(4, 'Khoá Gemini chưa được cấp quyền');
      else if (r.status >= 500) note(3, 'Gemini đang quá tải, thử lại sau ít phút');
      else note(2, `Gemini lỗi ${r.status}`);
      if (web) { web = 0; continue; }
      if (r.status >= 500 && again) { again = 0; await sleep(1200); if (sig.aborted) return null; continue; }
      break;
    }
    return null;
  };
  let pool = null;
  try { pool = await models(key, signal); } catch (e) { if (signal.aborted) throw e; }
  if (!pool || !(pool.full.length + pool.lite.length)) pool = { full: ['gemini-flash-latest'], lite: ['gemini-flash-lite-latest'] };
  const run = (list, search, ms) => {
    const c = new AbortController(), stop = () => c.abort(), timer = setTimeout(stop, ms);
    signal.addEventListener('abort', stop);
    return { stop, done: chain(list, search, c.signal).catch((e) => { note(c.signal.aborted ? 1 : 6, c.signal.aborted ? 'Gemini trả lời quá lâu, thử lại nhé' : e.message); return null; }).finally(() => { clearTimeout(timer); signal.removeEventListener('abort', stop); }) };
  };
  const quick = run(pool.lite, false, 60000), full = run(pool.full, true, 30000);
  const got = await full.done || await quick.done;
  quick.stop();
  if (signal.aborted) throw new DOMException('', 'AbortError');
  if (!got) throw new Error(why || 'Gemini đang bận');
  return got;
}
export async function checkKey(key) {
  const r = await fetch(`${GEM}?pageSize=1`, { headers: { 'x-goog-api-key': key } });
  return r.ok;
}

function follow(p, n, money, places, turn) {
  const own = outline(p.desc, n);
  if (!own.length) return null;
  const all = places.flatMap((x) => [...x.see, ...x.eat, ...x.act]), said = ` ${own.map((x) => norm(`${x.title} ${x.note}`)).join(' | ')} `, days = new Set(own.map((x) => x.day));
  const told = (x) => { const k = norm(x.name); return k.length > 4 && said.includes(` ${k} `); };
  const mine = own.map((x) => { const k = ` ${norm(x.title)} `, hit = x.note ? null : all.find((y) => norm(y.name).length > 4 && k.includes(` ${norm(y.name)} `)); return { day: x.day, title: `${x.time ? `${x.time} ` : ''}${x.title}`, note: x.note || (hit ? [hit.note, hit.addr].filter(Boolean).join(' · ') : ''), est: x.est, own: 1 }; });
  const rest = places.map((x) => ({ ...x, see: x.see.filter((y) => !told(y)), eat: x.eat.filter((y) => !told(y)), act: x.act.filter((y) => !told(y)) }));
  const fill = places.length ? trip({ ...p, desc: '' }, n, money, rest, turn) : TRAVEL.test(`${p.name} ${p.desc}`) ? [] : work({ ...p, desc: '' }, n, money);
  const more = fill.filter((x) => !x.day || !days.has(x.day));
  const fixed = mine.reduce((t, x) => t + x.est, 0), sum = more.reduce((t, x) => t + x.est, 0), left = Math.max(0, money * 0.95 - fixed);
  if (sum > left) more.forEach((x) => { x.est = round((x.est * left) / sum); });
  return [...more, ...mine].map((x, i) => [x, i]).sort((a, b) => a[0].day - b[0].day || a[1] - b[1]).map(([{ own: _, ...x }]) => x);
}

export async function suggest({ project: p, days: n, money, place, key, have = [], turn = 0, signal, step = () => {} }) {
  const text = place || p.name, isTrip = !!place || TRAVEL.test(`${p.name} ${p.desc || ''}`), isWork = !isTrip && KINDS.some((k) => k[0].test(p.name));
  let places = [], fail = null;
  if (!isWork) {
    step('Đang tìm địa điểm');
    try {
      places = await voyage(text, signal);
      if (!places.length && !place && p.desc) places = await voyage(p.desc, signal);
      if (!places.length && isTrip) {
        const q = (place || p.name).replace(/du lịch|du lich|đi chơi|chuyến đi|chuyến|phượt|tour|nghỉ dưỡng|nghỉ mát|khám phá|tham quan|trekking|trip|travel|\d+\s*(ngày|đêm|n|đ)(?![\p{L}])/giu, ' ').replace(/^\s*(đi|ở|tại)\s/i, ' ').replace(/\s+/g, ' ').trim();
        const g = q.length > 1 && await locate(q, signal);
        if (g) places = (await voyage(g.name, signal)).slice(0, 1).map((x) => ({ ...x, land: g.land }));
        if (g && !places.length) places = [g];
      }
      places = places.slice(0, Math.min(4, n || 4));
      const full = [];
      for (const x of places) { step(`Đang đọc về ${x.name}`); full.push(await gather(x, signal)); }
      places = full;
    } catch (e) { if (e.name === 'AbortError') throw e; fail = e; places = places.filter((x) => x.see); }
  }
  const src = [];
  places.forEach((x) => x.src.forEach((s) => { if (!src.some((y) => y[1] === s[1])) src.push(s); }));
  const res = { places: places.map((x) => x.name), trip: isTrip || places.length > 0, src, by: 'web', warn: '' };
  if (!n) n = Math.max(0, ...outline(p.desc).map((x) => x.day)) || (res.trip ? 3 : 0);
  res.days = n;
  if (key) {
    step('Gemini đang xếp lịch');
    try { const g = await gemini(key, p, n, money, places, have, turn, signal); return { ...res, items: g.items, src: [...g.src, ...src], by: 'gemini' }; } catch (e) { if (e.name === 'AbortError') throw e; res.warn = e.message; }
  }
  if (fail && !res.warn) res.warn = fail.message;
  const plan = follow(p, n, money, places, turn);
  if (!plan && res.trip && !places.length) { if (fail) throw fail; return { ...res, items: [], ask: true }; }
  res.items = plan || (places.length ? trip(p, n, money, places, turn) : work(p, n, money));
  const old = have.map((x) => norm(x).replace(/^\d\d \d\d /, ''));
  res.items = res.items.filter((x) => { const k = norm(x.title).replace(/^\d\d \d\d /, ''); return !old.includes(k); });
  return res;
}
