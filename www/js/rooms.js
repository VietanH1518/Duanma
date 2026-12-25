const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
export function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16);
  const t = p < 0 ? 0 : 255, k = Math.abs(p) / 100;
  const f = (v) => clampN(Math.round(v + (t - v) * k), 0, 255);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}

const DEFS = `
  <radialGradient id="g-ball" cx=".36" cy=".24" r=".86"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".38" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#4a1d00" stop-opacity=".04"/><stop offset="1" stop-color="#3a1600" stop-opacity=".42"/></radialGradient>
  <radialGradient id="g-soft" cx=".4" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1600" stop-opacity=".22"/></radialGradient>
  <linearGradient id="g-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#ffd9a8" stop-opacity="0"/><stop offset="1" stop-color="#ffe3bd" stop-opacity=".6"/></linearGradient>
  <radialGradient id="g-shadow"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".55" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-chin" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#2a1000" stop-opacity=".42"/><stop offset="1" stop-color="#2a1000" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-cyl"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  <linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <linearGradient id="g-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#20103a" stop-opacity=".2"/></linearGradient>
  <linearGradient id="g-floor" x1="0" y1="250" x2="0" y2="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1a0a2a" stop-opacity=".34"/><stop offset=".22" stop-color="#1a0a2a" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient>
  <linearGradient id="g-ao" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset=".55" stop-color="#fff" stop-opacity=".22"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#003a6b" stop-opacity=".4"/></linearGradient>
  <radialGradient id="g-iris" cx=".5" cy=".85" r=".75"><stop offset="0" stop-color="#b9742a"/><stop offset=".45" stop-color="#5a3413"/><stop offset="1" stop-color="#1c1210"/></radialGradient>
  <radialGradient id="g-glow"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset=".6" stop-color="#ffd24d" stop-opacity=".35"/><stop offset="1" stop-color="#ffd24d" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-skyd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc7ff"/><stop offset="1" stop-color="#e4f6ff"/></linearGradient>
  <linearGradient id="g-skyn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1b45"/><stop offset="1" stop-color="#4a5794"/></linearGradient>
`;
export function mountDefs() {
  if (document.getElementById('art-defs')) return;
  const d = document.createElement('div');
  d.id = 'art-defs';
  d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs>${DEFS}</defs></svg>`;
  document.body.appendChild(d);
}

const rr = (x, y, w, h, r, f, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const lit = (x, y, w, h, r, f, g = 'g-top') => rr(x, y, w, h, r, f) + rr(x, y, w, h, r, `url(#${g})`);
const el = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const ball = (cx, cy, r, f, ry = r) => el(cx, cy, r, ry, f) + el(cx, cy, r, ry, 'url(#g-ball)');
const pa = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const ln = (d, s, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const shadow = (cx, cy, rx, ry) => el(cx, cy, rx, ry, 'url(#g-shadow)');
function box(x, y, w, h, c, { d = 14, s = 1, r = 0 } = {}) {
  const k = d * 0.55;
  const top = pa(`M${x} ${y + 1}H${x + w}L${x + w + s * k} ${y - k}H${x + s * k}z`, shade(c, 26));
  const side = s > 0 ? pa(`M${x + w - 1} ${y}l${k + 1} ${-k}v${h}l${-k - 1} ${k}z`, shade(c, -30)) : s < 0 ? pa(`M${x + 1} ${y}l${-k - 1} ${-k}v${h}l${k + 1} ${k}z`, shade(c, -30)) : '';
  return side + top + lit(x, y, w, h, r, c);
}
const star = (cx, cy, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; } return pa(d + 'z', f); };
const heart = (cx, cy, s, f) => pa(`M${cx} ${cy + s}C${cx - s * 1.7} ${cy - s * 0.2} ${cx - s * 0.8} ${cy - s * 1.3} ${cx} ${cy - s * 0.4}C${cx + s * 0.8} ${cy - s * 1.3} ${cx + s * 1.7} ${cy - s * 0.2} ${cx} ${cy + s}z`, f);
const paw = (cx, cy, s, f) => el(cx, cy + s * 0.3, s * 0.6, s * 0.48, f) + [[-0.7, -0.25], [-0.25, -0.65], [0.25, -0.65], [0.7, -0.25]].map(([a, b]) => el(cx + a * s, cy + b * s, s * 0.2, s * 0.26, f)).join('');
const leaf = (x, y, l, a, f) => `<g transform="translate(${x} ${y}) rotate(${a})">${pa(`M0 0C${-l * 0.35} ${-l * 0.4} ${-l * 0.2} ${-l * 0.9} 0 ${-l}C${l * 0.2} ${-l * 0.9} ${l * 0.35} ${-l * 0.4} 0 0z`, f)}${ln(`M0 0V${-l * 0.8}`, 'rgba(0,0,0,.18)', 1)}</g>`;

export const ROOMS = [
  { id: 'living', name: 'Phòng khách', icon: '🛋️', actor: [-62, 122, 1.2], wall: 'w1', floor: 'f1' },
  { id: 'kitchen', name: 'Nhà ăn', icon: '🍗', actor: [32, 57, 1.5], wall: 'w2', floor: 'f2' },
  { id: 'bath', name: 'Nhà vệ sinh', icon: '🛁', actor: [-62, 78, 1.4], wall: 'w3', floor: 'f3' },
  { id: 'bed', name: 'Phòng ngủ', icon: '🛏️', actor: [7, 74, 1.5], sleep: [24, 58, 1.36], wall: 'w4', floor: 'f4' },
  { id: 'game', name: 'Phòng game', icon: '🎮', actor: [2, 63, 1.5], wall: 'w5', floor: 'f5' },
  { id: 'garden', name: 'Sân vườn', icon: '🌳', actor: [7, 63, 1.5], outdoor: true, lock: 4 },
];
export const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r]));

const W = (id, name, price, c, p, c2) => ({ id, cat: 'wall', name, price, c, p, c2 });
const F = (id, name, price, c, p, c2) => ({ id, cat: 'floor', name, price, c, p, c2 });
export const HOME_ITEMS = [
  W('w1', 'Kem ấm', 0, '#fbe6c8', 'stripe', '#f6d9b0'), W('w2', 'Bạc hà', 0, '#d5f0e3', 'tile', '#bfe5d3'), W('w3', 'Gạch xanh biển', 0, '#cfe9f7', 'tile', '#b2d9ee'),
  W('w4', 'Tím oải hương', 0, '#ddd3f5', 'star', '#c7b8ec'), W('w5', 'Xanh đêm', 0, '#4c4a86', 'zig', '#5f5ca3'),
  W('w6', 'Chấm bi hồng', 20, '#ffd9e4', 'dot', '#ffb6cb'), W('w7', 'Trái tim', 30, '#ffe3e3', 'heart', '#ff9fae'), W('w8', 'Mây trời', 30, '#c9e8ff', 'cloud', '#ffffff'),
  W('w9', 'Lá nhiệt đới', 30, '#dff2d8', 'leaf', '#8fc98a'), W('w10', 'Gạch thô', 20, '#d9947a', 'brick', '#c27d63'), W('w11', 'Sọc bạc hà', 20, '#e3fbf2', 'stripe', '#b5ecd8'),
  W('w12', 'Dấu chân mèo', 40, '#fff1d6', 'paw', '#eec48b'), W('w13', 'Ô vuông', 20, '#fdf6e3', 'check', '#f3dfb4'), W('w14', 'Dải ngân hà', 50, '#2d2a5e', 'star', '#ffe28a'),
  W('w15', 'Hoa cúc', 40, '#fff6cf', 'flower', '#ffffff'), W('w16', 'San hô', 20, '#ffb8a3', 'zig', '#ffa088'), W('w17', 'Cá vàng', 40, '#bfe9f2', 'fish', '#ff9d5c'), W('w18', 'Hoàng gia', 50, '#7a2f4b', 'stripe', '#8f3d5b'),
  F('f1', 'Gỗ sồi', 0, '#dca873', 'wood', '#c08a55'), F('f2', 'Gạch bàn cờ', 0, '#f7f3ea', 'check', '#c8d9d0'), F('f3', 'Gạch trắng', 0, '#eaf4fa', 'tile', '#b9d2e2'), F('f4', 'Thảm tím', 0, '#b9a7e3', 'carpet', '#a591d6'), F('f5', 'Thảm game', 0, '#6a5fb5', 'check', '#5a4fa3'),
  F('f6', 'Gỗ óc chó', 20, '#8b5a3c', 'wood', '#6d432a'), F('f7', 'Gỗ trắng', 20, '#efe3d3', 'wood', '#d5c3ab'), F('f8', 'Bàn cờ đen trắng', 30, '#fafafa', 'check', '#40414a'),
  F('f9', 'Thảm cỏ', 30, '#8fd07c', 'carpet', '#6fb85c'), F('f10', 'Thảm hồng', 30, '#ffc0d0', 'carpet', '#ff9fb8'), F('f11', 'Đá cẩm thạch', 50, '#eef0f4', 'marble', '#c4c9d4'), F('f12', 'Bàn cờ hồng', 30, '#fff0f4', 'check', '#ffb7ca'), F('f13', 'Gỗ anh đào', 40, '#c9684c', 'wood', '#a54e35'),
  ...[['b1', 'Giường gỗ', 0, '#c98d5b', '#7fb3f0', 'arch'], ['b2', 'Giường tai mèo', 40, '#f4a6bd', '#ffd9e5', 'cat'], ['b3', 'Giường trái tim', 50, '#e8536f', '#ffc2cd', 'heart'], ['b4', 'Giường mây', 40, '#e9f4ff', '#a9d4ff', 'cloud'], ['b5', 'Giường hoàng gia', 50, '#e3b23c', '#8f3d8f', 'crown'], ['b6', 'Giường cầu vồng', 50, '#fff3d9', '#8ad9c4', 'rainbow'], ['b7', 'Giường ánh trăng', 50, '#3b3f7d', '#6f78c9', 'moon'], ['b8', 'Giường bạc hà', 20, '#7cc9ae', '#e3fbf2', 'arch'], ['b9', 'Giường nấm', 40, '#e5574d', '#fbe6c8', 'mush']].map(([id, name, price, c, c2, p]) => ({ id, cat: 'bed', name, price, c, c2, p })),
  ...[['t1', 'Trụ cào cơ bản', 0, '#e8c79a', '#7fb3f0', 'one'], ['t2', 'Tháp hai tầng', 30, '#e8c79a', '#f29cb7', 'two'], ['t3', 'Tháp ba tầng', 50, '#d9b98d', '#8ad9c4', 'three'], ['t4', 'Xương rồng', 40, '#5bb56b', '#ff8fa8', 'cactus'], ['t5', 'Cây xanh', 40, '#b07a4a', '#6cc070', 'tree'], ['t6', 'Nấm đỏ', 40, '#f6e5cf', '#e5574d', 'mush'], ['t7', 'Lâu đài mèo', 50, '#c9b8ec', '#7a68c4', 'castle'], ['t8', 'Tháp hoàng gia', 50, '#e3b23c', '#8f3d5b', 'three']].map(([id, name, price, c, c2, p]) => ({ id, cat: 'tree', name, price, c, c2, p })),
  ...[['s1', 'Kệ sách', 20, '#b07a4a', 'books'], ['s2', 'Kệ cây xanh', 20, '#c98d5b', 'plants'], ['s3', 'Kệ cúp vàng', 40, '#8b5a3c', 'cups'], ['s4', 'Kệ gấu bông', 30, '#f2c0d0', 'toys'], ['s5', 'Kệ nến thơm', 20, '#efe3d3', 'candle'], ['s6', 'Kệ máy ảnh', 30, '#6d432a', 'camera'], ['s7', 'Kệ bình gốm', 30, '#d5c3ab', 'vase'], ['s8', 'Kệ xương rồng', 30, '#7cc9ae', 'cactus']].map(([id, name, price, c, p]) => ({ id, cat: 'shelf', name, price, c, p })),
];
export const HOME = Object.fromEntries(HOME_ITEMS.map((x) => [x.id, x]));
export const HOME_CATS = [['wall', 'Giấy dán tường', '🧱'], ['floor', 'Sàn nhà', '🟫'], ['bed', 'Giường', '🛏️'], ['tree', 'Cây cào móng', '🌵'], ['shelf', 'Kệ', '📚']];
export const HOME_ROOM = { bed: 'bed', tree: 'game', shelf: 'living' };
export const homeKey = (cat, room) => (cat === 'wall' || cat === 'floor' ? `${cat}:${room}` : cat);
export function homeOn(home, cat, room) {
  const on = (home && home.on) || {};
  const id = on[homeKey(cat, room)];
  if (HOME[id]) return HOME[id];
  if (cat === 'wall' || cat === 'floor') return HOME[(ROOM[room] || ROOMS[0])[cat]] || HOME.w1;
  return cat === 'bed' ? HOME.b1 : cat === 'tree' ? HOME.t1 : null;
}

let seq = 0;
function wallPattern(it) {
  const id = `wp${++seq}`, a = it.c2;
  const P = {
    stripe: [28, 40, rr(0, 0, 14, 40, 0, a)],
    dot: [28, 28, el(7, 7, 4, 4, a) + el(21, 21, 4, 4, a)],
    tile: [26, 26, `<path d="M0 0H26M0 0V26" stroke="${a}" stroke-width="2.4"/><path d="M3 23V3H23" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" fill="none"/>`],
    zig: [28, 24, ln('M0 18L7 8l7 10l7-10l7 10', a, 3)],
    star: [44, 44, star(11, 12, 5, a) + star(33, 33, 3.4, a)],
    heart: [40, 40, heart(10, 11, 5, a) + heart(30, 31, 5, a)],
    cloud: [76, 54, `<g opacity=".9">${el(18, 18, 13, 7, a) + el(12, 15, 7, 7, a) + el(22, 12, 8, 8, a) + el(56, 44, 13, 6, a) + el(52, 40, 7, 6, a)}</g>`],
    leaf: [44, 44, leaf(12, 22, 18, 30, a) + leaf(34, 42, 18, -28, a)],
    brick: [44, 28, `<path d="M0 0H44M0 14H44M10 0V14M32 14V28" stroke="${shade(it.c, 40)}" stroke-width="2.4"/>${rr(12, 2, 30, 10, 1, a, 'opacity=".5"')}`],
    paw: [48, 48, paw(13, 14, 8, a) + paw(36, 38, 8, a)],
    check: [32, 32, rr(0, 0, 16, 16, 0, a) + rr(16, 16, 16, 16, 0, a)],
    flower: [46, 46, [[12, 12], [35, 35]].map(([x, y]) => [0, 72, 144, 216, 288].map((r) => `<ellipse cx="${x}" cy="${y - 5}" rx="3" ry="4.6" fill="${a}" transform="rotate(${r} ${x} ${y})"/>`).join('') + el(x, y, 3, 3, '#ffbf3c')).join('')],
    fish: [52, 44, [[14, 13], [40, 34]].map(([x, y]) => pa(`M${x - 8} ${y}q8 -8 15 0q-7 8 -15 0zM${x - 7} ${y}l-6-4v8z`, a) + el(x + 3, y - 1, 1, 1, '#333')).join('')],
  }[it.p] || [20, 20, ''];
  return { id, def: `<pattern id="${id}" width="${P[0]}" height="${P[1]}" patternUnits="userSpaceOnUse" x="34" y="14">${P[2]}</pattern>` };
}

const VX = 180, VY = 40, BY = 262;
const fx = (u, y) => VX + (u - VX) * ((y - VY) / (BY - VY));
function floorArt(it) {
  const y1 = 560;
  let s = pa(`M${fx(34, 246)} 246H${fx(326, 246)}L${fx(326, y1)} ${y1}H${fx(34, y1)}z`, it.c);
  const line = (u, c, w) => `<path d="M${fx(u, 246).toFixed(1)} 246L${fx(u, y1).toFixed(1)} ${y1}" stroke="${c}" stroke-width="${w}"/>`;
  const rows = [246, 264, 285, 311, 343, 384, 436, 504, 590];
  const N = 10, step = 292 / N;
  if (it.p === 'wood') {
    for (let i = 1; i < N; i++) s += line(34 + i * step, it.c2, 1.4);
    for (let i = 0; i < N; i++) rows.forEach((y, r) => { if (y < y1 && (i * 3 + r * 5) % 7 < 2) s += `<path d="M${fx(34 + i * step, y).toFixed(1)} ${y}H${fx(34 + (i + 1) * step, y).toFixed(1)}" stroke="${it.c2}" stroke-width="1.4"/>`; });
    for (let i = 0; i < N; i += 3) s += pa(`M${fx(34 + i * step, 246)} 246L${fx(34 + (i + 1) * step, 246)} 246L${fx(34 + (i + 1) * step, y1)} ${y1}H${fx(34 + i * step, y1)}z`, it.c2, 'opacity=".18"');
  } else if (it.p === 'check' || it.p === 'tile' || it.p === 'marble') {
    const M = 8, st = 292 / M;
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < M; i++) {
      const a = rows[r], b = Math.min(y1, rows[r + 1]);
      if (b <= a) continue;
      if (it.p === 'check' && (i + r) % 2) s += pa(`M${fx(34 + i * st, a).toFixed(1)} ${a}H${fx(34 + (i + 1) * st, a).toFixed(1)}L${fx(34 + (i + 1) * st, b).toFixed(1)} ${b}H${fx(34 + i * st, b).toFixed(1)}z`, it.c2);
      if (it.p !== 'check') s += `<path d="M${fx(34 + i * st, a).toFixed(1)} ${a}H${fx(34 + (i + 1) * st, a).toFixed(1)}M${fx(34 + i * st, a).toFixed(1)} ${a}L${fx(34 + i * st, b).toFixed(1)} ${b}" stroke="${it.c2}" stroke-width="1.6"/>`;
    }
    if (it.p === 'marble') s += ln('M60 300q60 10 90 50t120 40M200 270q20 40 80 50M20 400q80-10 140 60', it.c2, 1.6, 'opacity=".7"');
  } else {
    let o = '';
    for (let i = 0; i < 90; i++) { const y = 262 + ((i * 37) % 200), u = 40 + ((i * 53) % 280); o += `M${fx(u, y).toFixed(0)} ${y}l2-4`; }
    s += ln(o, it.c2, 1.6);
  }
  return s + pa(`M${fx(34, 246)} 246H${fx(326, 246)}L${fx(326, y1)} ${y1}H${fx(34, y1)}z`, 'url(#g-floor)');
}

const winSvg = (x, y, w, h, curtain) => {
  const id = `cw${++seq}`;
  return `<g class="r-window">${rr(x - 7, y - 7, w + 14, h + 14, 7, '#fff')}${rr(x - 7, y - 7, w + 14, h + 14, 7, 'url(#g-top)')}<clipPath id="${id}">${rr(x, y, w, h, 3, '#000')}</clipPath>
  <g clip-path="url(#${id})"><g class="r-view">${rr(x - 20, y - 10, w + 40, h + 20, 0, 'url(#g-skyd)')}${rr(x - 20, y - 10, w + 40, h + 20, 0, 'url(#g-skyn)', 'class="r-nightsky"')}
  <g class="r-stars">${[[0.2, 0.2], [0.45, 0.35], [0.7, 0.15], [0.3, 0.5], [0.85, 0.42]].map(([a, b]) => el(x + w * a, y + h * b, 1.3, 1.3, '#fff')).join('')}</g>
  ${`<circle cx="${x + w * 0.72}" cy="${y + h * 0.28}" r="${h * 0.12}" class="p-sun"/>`}
  <g class="r-cloud" fill="#fff" opacity=".9">${el(x + w * 0.3, y + h * 0.34, 14, 6, '#fff') + el(x + w * 0.26, y + h * 0.3, 7, 6, '#fff') + el(x + w * 0.38, y + h * 0.29, 8, 7, '#fff')}</g>
  ${el(x + w * 0.2, y + h * 1.12, w * 0.6, h * 0.42, '#7cc47f') + el(x + w * 0.9, y + h * 1.16, w * 0.55, h * 0.4, '#5fae6a')}</g></g>
  ${ln(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, '#fff', 5)}${rr(x, y, w, h, 3, 'url(#g-glass)', 'opacity=".7"')}
  ${rr(x - 12, y + h + 5, w + 24, 8, 3, '#fff')}${rr(x - 12, y + h + 10, w + 24, 5, 2, 'rgba(0,0,0,.14)')}
  ${curtain ? `${rr(x - 24, y - 20, w + 48, 6, 3, '#a47148')}${[-1, 1].map((k) => { const a = k < 0 ? x - 20 : x + w + 20, b = k < 0 ? x + w * 0.26 : x + w * 0.74, m = k < 0 ? x - 4 : x + w + 4; const dd = `M${a} ${y - 16}H${b}C${b} ${y + h * 0.45} ${m + k * -4} ${y + h * 0.55} ${m} ${y + h * 0.62}C${m + k * -2} ${y + h * 0.85} ${m - k * 2} ${y + h} ${m} ${y + h + 18}H${a}z`; return pa(dd, curtain) + pa(dd, 'url(#g-cyl)', 'opacity=".7"'); }).join('')}` : ''}</g>`;
};

function shelfArt(it, x, y) {
  if (!it) return '';
  const o = [];
  if (it.p === 'books') [['#e5574d', 26], ['#4f8fe0', 32], ['#f2b53c', 28], ['#5bb56b', 34], ['#8f6fd1', 27], ['#ff8fa8', 31]].forEach(([c, h], i) => o.push(lit(x + 8 + i * 11, y - h, 10, h, 1.5, c, 'g-cyl'))), o.push(ball(x + 92, y - 11, 11, '#7fb3f0'));
  if (it.p === 'plants') [[18, '#d9735b'], [54, '#f2b53c'], [90, '#7fb3f0']].forEach(([a, c]) => { [-50, -25, 0, 25, 50].forEach((r) => o.push(leaf(x + a, y - 13, 20, r, r % 50 ? '#4caf50' : '#6cc070'))); o.push(lit(x + a - 9, y - 15, 18, 15, 3, c, 'g-cyl')); });
  if (it.p === 'cups') [[20, 1], [54, 1.3], [88, 1]].forEach(([a, k]) => o.push(`<g transform="translate(${x + a} ${y}) scale(${k})">${ln('M-8-22q-7 0-5 7t7 4M8-22q7 0 5 7t-7 4', '#e0a100', 2)}${pa('M-9-26H9q0 16-9 16t-9-16z', '#ffc83d')}${pa('M-9-26H9q0 16-9 16t-9-16z', 'url(#g-cyl)')}${rr(-2, -11, 4, 6, 0, '#e0a100')}${rr(-7, -5, 14, 5, 1, '#8b5a3c')}</g>`));
  if (it.p === 'toys') [[20, '#c98d5b'], [56, '#f2c0d0'], [90, '#a9d4ff']].forEach(([a, c]) => o.push(ball(x + a - 7, y - 31, 4, c) + ball(x + a + 7, y - 31, 4, c) + ball(x + a, y - 9, 11, c, 10) + ball(x + a, y - 24, 9.5, c) + el(x + a, y - 21, 4, 3, '#fff6ea') + el(x + a - 3.5, y - 26, 1.2, 1.4, '#222') + el(x + a + 3.5, y - 26, 1.2, 1.4, '#222') + el(x + a, y - 22, 1.4, 1, '#222')));
  if (it.p === 'candle') [[16, 22, '#ffd9e5'], [38, 32, '#fff3d9'], [60, 18, '#d5f0e3'], [84, 27, '#ddd3f5']].forEach(([a, h, c]) => o.push(el(x + a, y - h - 8, 9, 11, 'url(#g-glow)') + lit(x + a - 7, y - h, 14, h, 2, c, 'g-cyl') + pa(`M${x + a} ${y - h - 11}q5 7 0 9q-5-2 0-9z`, '#ff9d2e')));
  if (it.p === 'camera') o.push(lit(x + 10, y - 22, 34, 22, 4, '#3a3d47') + lit(x + 18, y - 27, 14, 6, 2, '#555a68') + ball(x + 27, y - 11, 8, '#7f8799') + ball(x + 27, y - 11, 4.6, '#22304d') + lit(x + 56, y - 30, 26, 30, 2, '#fff') + rr(x + 59, y - 27, 20, 18, 1, '#a9d4ff') + pa(`M${x + 59} ${y - 9}l7-9 6 5 7-8v12z`, '#6cbf7a') + lit(x + 88, y - 18, 14, 18, 2, '#e5574d', 'g-cyl'));
  if (it.p === 'vase') [[20, '#4f8fe0'], [54, '#e58a5c'], [88, '#8ad9c4']].forEach(([a, c]) => { const q = `M${x + a - 5} ${y - 30}h10q-1 6 5 12t-3 18h-14q-9-12-3-18t5-12z`; o.push(ln(`M${x + a} ${y - 30}q-2-8-6-12M${x + a} ${y - 30}q3-9 7-10`, '#6cbf7a', 1.6) + el(x + a - 6, y - 43, 3, 3, '#ff8fa8') + el(x + a + 7, y - 41, 3, 3, '#ffd166') + pa(q, c) + pa(q, 'url(#g-cyl)')); });
  if (it.p === 'cactus') [[18, 22], [54, 32], [90, 20]].forEach(([a, h]) => o.push(lit(x + a - 7, y - 12 - h, 14, h + 2, 7, '#5bb56b', 'g-cyl') + ball(x + a, y - 13 - h, 3, '#ff8fa8') + ln(`M${x + a - 2} ${y - h}v3M${x + a + 2} ${y - h + 7}v3`, '#e3fbf2', 1.4) + lit(x + a - 9, y - 13, 18, 13, 3, '#e58a5c', 'g-cyl')));
  return shadow(x + 54, y + 22, 58, 8) + rr(x + 14, y + 6, 5, 14, 1, shade(it.c, -30)) + rr(x + 90, y + 6, 5, 14, 1, shade(it.c, -30)) + o.join('') + lit(x, y, 108, 8, 2, it.c) + rr(x, y + 7, 108, 3, 1, shade(it.c, -30));
}

function treeArt(it, x, y) {
  const post = (a, t, h, w = 16) => { let s = lit(x + a - w / 2, y - t - h, w, h, 3, it.p === 'castle' ? '#efe3d3' : '#e6cfa4', 'g-cyl'); for (let i = 5; i < h; i += 6) s += ln(`M${x + a - w / 2} ${y - t - i}q${w / 2} 4 ${w} 0`, 'rgba(120,80,30,.4)', 1.4); return s; };
  const plate = (a, t, w, c) => el(x + a, y - t + 5, w, 8, shade(c, -32)) + el(x + a, y - t, w, 8, c) + el(x + a, y - t, w, 8, 'url(#g-soft)');
  const base = shadow(x, y + 5, 52, 12) + plate(0, 0, 38, it.c2);
  const mouse = (a, t) => ln(`M${x + a} ${y - t}v18`, '#888', 1.2) + ball(x + a, y - t + 22, 5, '#b9bec9') + ln(`M${x + a} ${y - t + 27}q-2 6 3 8`, '#b9bec9', 1.6);
  if (it.p === 'one') return base + post(0, 4, 74) + plate(0, 80, 24, it.c2) + mouse(19, 78);
  if (it.p === 'two') return base + post(-16, 4, 52) + post(16, 4, 100) + plate(-16, 58, 26, it.c2) + plate(16, 106, 26, it.c2) + mouse(36, 102);
  if (it.p === 'three') return base + post(-18, 4, 44) + post(16, 4, 84) + post(-6, 88, 50) + plate(-18, 50, 26, it.c2) + plate(10, 90, 32, it.c) + plate(-6, 142, 26, it.c2) + mouse(-28, 138);
  if (it.p === 'cactus') { const c = it.c; const g = (a, t, w, h) => lit(x + a - w / 2, y - t - h, w, h, w / 2, c, 'g-cyl'); return base + g(-26, 48, 16, 40) + rr(x - 32, y - 58, 26, 14, 7, c) + g(26, 66, 16, 40) + rr(x + 6, y - 76, 26, 14, 7, shade(c, -12)) + g(0, 2, 28, 128) + [-6, 0, 6].map((a) => ln(`M${x + a} ${y - 118}V${y - 8}`, 'rgba(0,0,0,.16)', 1.6)).join('') + ball(x, y - 132, 7, it.c2) + ball(x + 26, y - 108, 5, it.c2); }
  if (it.p === 'tree') return base + post(0, 4, 88, 20) + ball(x - 24, y - 98, 24, shade(it.c2, -10)) + ball(x + 24, y - 100, 24, shade(it.c2, -10)) + ball(x, y - 118, 30, it.c2) + [[-14, -112], [16, -124], [4, -100], [26, -98]].map(([a, b]) => ball(x + a, y + b, 4, '#ff6b5e')).join('');
  if (it.p === 'mush') return base + post(0, 4, 76, 24) + pa(`M${x - 46} ${y - 78}q6-50 46-50t46 50q-46 16-92 0z`, it.c2) + pa(`M${x - 46} ${y - 78}q6-50 46-50t46 50q-46 16-92 0z`, 'url(#g-ball)') + [[-22, -94, 7], [6, -110, 9], [26, -90, 6]].map(([a, b, r]) => el(x + a, y + b, r, r * 0.8, '#fff')).join('');
  return base + box(x - 32, y - 62, 58, 62, it.c, { d: 12 }) + rr(x - 14, y - 34, 22, 34, 11, shade(it.c2, -40)) + box(x - 38, y - 108, 24, 50, it.c, { d: 8 }) + box(x + 10, y - 126, 24, 68, it.c, { d: 8 }) + pa(`M${x - 42} ${y - 108}l16-28 16 28z`, it.c2) + pa(`M${x + 6} ${y - 126}l16-30 16 30z`, it.c2) + pa(`M${x + 22} ${y - 156}v-12l12 5-12 5z`, '#ff6b5e') + rr(x - 30, y - 94, 8, 12, 4, shade(it.c2, -40)) + rr(x + 18, y - 110, 8, 12, 4, shade(it.c2, -40));
}

function bedHead(it) {
  const c = it.c;
  const both = (d) => pa(d, c) + pa(d, 'url(#g-soft)');
  if (it.p === 'cat') return both('M64 300V214q0-8 6-22l8-36 34 22h136l34-22 8 36q6 14 6 22v86z') + pa('M84 180l4-14 14 10zM276 180l-4-14-14 10z', shade(c, 40)) + ln('M150 214q10 8 20 0M190 214q10 8 20 0M176 226q4 5 8 0', shade(c, -45), 3);
  if (it.p === 'heart') return both('M180 306C60 250 52 196 96 176c34-14 66 2 84 28c18-26 50-42 84-28c44 20 36 74-84 130z') + rr(66, 262, 228, 40, 8, c);
  if (it.p === 'cloud') return both('M62 302v-54q-8-34 28-40q8-34 48-30q22-24 54-6q40-12 54 22q42 0 40 38q8 8 6 16v54z');
  if (it.p === 'crown') return both('M62 302V206l22-32 26 26 24-36 22 28 24-42 24 42 22-28 24 36 26-26 22 32v96z') + [[84, 172], [134, 162], [180, 148], [226, 162], [276, 172]].map(([a, b]) => ball(a, b, 6, '#e5487d')).join('') + rr(80, 220, 200, 64, 14, shade(it.c2, 20)) + [[110, 240], [145, 262], [180, 240], [215, 262], [250, 240]].map(([a, b]) => ball(a, b, 3, '#ffd166')).join('');
  if (it.p === 'rainbow') return ['#ff8f8f', '#ffc27a', '#ffe98a', '#9fe0a4', '#8fc9f5', '#c3aef0'].map((k, i) => pa(`M${60 + i * 13} 302V270a${120 - i * 13} ${112 - i * 13} 0 0 1 ${240 - i * 26} 0v32z`, k)).join('') + pa('M138 302v-32a42 34 0 0 1 84 0v32z', c) + pa('M60 302V270a120 112 0 0 1 240 0v32z', 'url(#g-soft)');
  if (it.p === 'moon') return both('M62 302V220q0-54 118-54t118 54v82z') + pa('M196 190a26 26 0 1 0 16 42a21 21 0 0 1-16-42z', '#ffe28a') + star(118, 208, 6, '#ffe28a') + star(248, 204, 8, '#ffe28a') + star(140, 240, 4, '#ffe28a');
  if (it.p === 'mush') return both('M56 262q10-94 124-94t124 94q-124 26-248 0z') + [[106, 222, 15], [168, 196, 18], [236, 214, 16], [268, 244, 10], [80, 250, 8]].map(([a, b, r]) => el(a, b, r, r * 0.8, '#fff')).join('') + rr(84, 258, 192, 44, 6, '#fbe6c8');
  return both('M64 302V216q0-18 18-22q98-34 196 0q18 4 18 22v86z') + `<path d="M84 296V224q0-8 10-12q86-26 172 0q10 4 10 12v72z" fill="none" stroke="${shade(c, -26)}" stroke-width="3"/>`;
}
const bedBack = (it) => shadow(180, 388, 150, 20) + bedHead(it) + pa('M66 300H294L312 350H48z', '#fff8ee') + pa('M66 300H294L312 350H48z', 'url(#g-top)') + lit(48, 350, 264, 30, 6, shade(it.c, -8)) + rr(58, 380, 14, 12, 3, shade(it.c, -40)) + rr(288, 380, 14, 12, 3, shade(it.c, -40))
  + [[86, 0], [198, 0]].map(([x]) => rr(x, 280, 76, 34, 16, '#fff') + rr(x, 280, 76, 34, 16, 'url(#g-soft)')).join('');
const blanket = (it) => { const d = 'M56 322Q112 306 180 312T304 322L320 372Q306 380 290 374T256 376T220 374T182 377T146 374T110 376T74 374T40 372z'; const p = `bl${++seq}`; return `<g class="r-blanket"><pattern id="${p}" width="34" height="30" patternUnits="userSpaceOnUse">${it.p === 'heart' ? heart(10, 12, 4, '#fff') : it.p === 'moon' || it.p === 'cloud' ? star(10, 12, 5, '#fff') : it.p === 'cat' ? paw(12, 13, 7, '#fff') : el(9, 9, 3, 3, '#fff') + el(26, 23, 3, 3, '#fff')}</pattern>${pa(d, it.c2)}${pa(d, `url(#${p})`, 'opacity=".5"')}${pa(d, 'url(#g-top)')}${pa('M56 322Q112 306 180 312T304 322l5 14Q240 322 180 326T51 336z', shade(it.c2, 45))}</g>`; };

const ROOM_ART = {
  living: (h) => ({
    back: winSvg(62, 68, 92, 92, '#f39c8f')
      + `<g class="dec dec-frame" transform="translate(-86 8) scale(1.2)"><rect x="262" y="12" width="52" height="40" rx="3" fill="rgba(0,0,0,.18)"/><rect x="260" y="9" width="52" height="40" rx="3" fill="#8a5a3b"/><rect x="264" y="13" width="44" height="32" fill="#cfe8ff"/><path d="M264 45l14-16 10 10 8-7 12 13z" fill="#6cbf7a"/><circle cx="298" cy="21" r="4" fill="#ffd166"/></g>`
      + `<g class="dec dec-plant" transform="translate(152 60)">${rr(-8, 40, 40, 5, 2, '#a47148')}${[-55, -25, 5, 35, 62].map((r) => leaf(12, 24, 24, r, '#4caf50')).join('')}${pa('M2 22h20l-3 18h-14z', '#d9735b')}${pa('M2 22h20l-3 18h-14z', 'url(#g-cyl)')}</g>`
      + shelfArt(homeOn(h, 'shelf'), 196, 138),
    mid: shadow(104, 304, 96, 14) + `<g>${lit(36, 214, 140, 62, 18, '#6fa8c9')}${lit(48, 252, 116, 36, 10, '#8cc0dd')}${ln('M106 254v32', '#5f97b8', 2)}${lit(26, 236, 28, 58, 13, '#6299ba', 'g-cyl')}${lit(158, 236, 28, 58, 13, '#6299ba', 'g-cyl')}${lit(60, 228, 38, 32, 9, '#ffd166', 'g-soft')}${rr(40, 292, 10, 9, 2, '#6d432a')}${rr(164, 292, 10, 9, 2, '#6d432a')}</g>`,
    top: `<g class="dec dec-lamp" transform="translate(-6 0)"><path d="M192-160V24" stroke="#666" stroke-width="2"/><path d="M182 42l-44 130h108l-44-130z" fill="#fff3b0" opacity=".2"/><path d="M174 42q18-26 36 0z" fill="#f4c542"/><path d="M174 42q18-26 36 0z" fill="url(#g-cyl)"/><ellipse cx="192" cy="43" rx="8" ry="4" fill="#fff6c2"/></g>`,
  }),
  kitchen: () => ({
    back: lit(46, 44, 60, 66, 5, '#ff9f7a') + lit(110, 44, 60, 66, 5, '#ff9f7a') + rr(52, 50, 48, 54, 4, 'none', 'stroke="#e57f59" stroke-width="2"') + rr(116, 50, 48, 54, 4, 'none', 'stroke="#e57f59" stroke-width="2"') + ball(96, 78, 3, '#fff3d9') + ball(120, 78, 3, '#fff3d9') + rr(46, 109, 124, 6, 0, 'rgba(0,0,0,.16)')
      + rr(48, 138, 118, 4, 2, '#8b5a3c') + [[62, '#e5574d'], [84, '#4f8fe0'], [106, '#f2b53c']].map(([x, c]) => ln(`M${x} 142v8`, '#8b5a3c', 2) + lit(x - 7, 150, 14, 14, 4, c, 'g-cyl')).join('') + ln('M132 142v26M148 142v24', '#9aa3b2', 3) + el(132, 172, 6, 8, '#b9c0cc') + rr(143, 162, 10, 14, 3, '#b9c0cc'),
    mid: shadow(140, 300, 120, 12) + box(38, 214, 192, 80, '#fff3e0', { d: 26 }) + pa('M36 214h196l14-14h-196z', '#c9a27a') + rr(36, 212, 196, 7, 2, '#b58a60') + [46, 108, 170].map((x) => rr(x, 228, 52, 58, 4, 'none', 'stroke="#e6cfa8" stroke-width="2.4"') + rr(x + 20, 233, 12, 4, 2, '#c9a27a')).join('')
      + lit(60, 180, 40, 24, 6, '#e5574d', 'g-cyl') + rr(56, 178, 48, 6, 3, '#c23f36') + ball(80, 175, 4, '#ffd166') + ln('M52 188h8M100 188h8', '#c23f36', 5) + ln('M72 166q-5-7 0-13t0-13M88 166q-5-7 0-13t0-13', '#fff', 3, 'class="r-steam"')
      + ball(130, 196, 8, '#ff6b5e') + ball(144, 197, 7, '#ffb347') + ball(137, 188, 7, '#8fd07c')
      + shadow(284, 302, 52, 10) + box(246, 100, 74, 198, '#a9dce3', { d: 18, s: -1, r: 6 }) + rr(246, 164, 74, 3, 0, '#6fb3bd') + rr(252, 120, 5, 32, 2, '#fff') + rr(252, 176, 5, 44, 2, '#fff') + rr(276, 116, 18, 14, 2, '#ffd166') + heart(302, 140, 5, '#ff6b81') + paw(284, 198, 9, '#7cc3cc'),
  }),
  bath: () => ({
    back: `<circle cx="126" cy="100" r="42" fill="#fff"/><circle cx="126" cy="100" r="42" fill="url(#g-top)"/><circle cx="126" cy="100" r="35" fill="#d8f0fa"/><circle cx="126" cy="100" r="35" fill="url(#g-glass)"/>`
      + rr(216, 70, 84, 5, 2, '#b9c0cc') + lit(224, 73, 30, 58, 3, '#ff9fb8', 'g-cyl') + lit(260, 73, 30, 44, 3, '#ffd166', 'g-cyl') + rr(224, 116, 30, 5, 0, '#fff') + rr(260, 102, 30, 5, 0, '#fff')
      + rr(212, 176, 92, 6, 2, '#fff') + rr(212, 181, 92, 4, 1, 'rgba(0,0,0,.14)') + lit(220, 152, 13, 24, 4, '#8ad9c4', 'g-cyl') + rr(223, 146, 7, 7, 2, '#fff') + lit(238, 158, 15, 18, 4, '#c3aef0', 'g-cyl') + ball(268, 169, 7, '#ffd93b') + ball(275, 160, 5, '#ffd93b') + pa('M279 160l6 1-6 3z', '#ff8c42') + lit(288, 150, 11, 26, 3, '#ff9f7a', 'g-cyl'),
    mid: `<g class="r-tub">${shadow(124, 304, 104, 13)}${ln('M36 246v-60q0-14 14-14t14 12', '#b9c0cc', 6)}${pa('M52 184h24l5 9h-34z', '#9aa3b2')}${el(124, 234, 92, 13, '#dfe8ee')}${el(124, 236, 80, 8, '#8fd3ff')}${pa('M32 234q4 62 40 62h104q36 0 40-62q-92 20-184 0z', '#fff')}${pa('M32 234q4 62 40 62h104q36 0 40-62q-92 20-184 0z', 'url(#g-ball)', 'opacity=".55"')}${ball(66, 299, 7, '#e3b23c')}${ball(182, 299, 7, '#e3b23c')}${[[84, 228, 10], [102, 224, 13], [122, 229, 10], [150, 230, 8]].map(([a, b, r]) => ball(a, b, r, '#fff')).join('')}</g>`
      + shadow(284, 300, 46, 9) + pa('M268 240h32l6 58h-44z', '#f3f8fb') + pa('M268 240h32l6 58h-44z', 'url(#g-cyl)') + pa('M240 222h88q-4 28-30 28h-28q-26 0-30-28z', '#fff') + pa('M240 222h88q-4 28-30 28h-28q-26 0-30-28z', 'url(#g-top)') + el(284, 222, 44, 8, '#dfe8ee') + el(284, 223, 34, 5, '#a9dcf5') + ln('M284 216v-14q0-8 9-8t9 6', '#9aa3b2', 5),
  }),
  bed: (h) => ({
    back: winSvg(214, 62, 84, 78, '#8f7fd6')
      + `<g transform="translate(94 92)">${el(0, 0, 38, 38, 'url(#g-glow)', 'class="r-lampglow"')}${pa('M10-26a27 27 0 1 0 14 40a22 22 0 0 1-14-40z', '#ffe28a')}${pa('M10-26a27 27 0 1 0 14 40a22 22 0 0 1-14-40z', 'url(#g-soft)')}${star(22, -14, 7, '#fff3b0')}</g>`
      + ln('M44 28q34 26 68 4t68 4t68-4t74 0', '#fff', 1.4) + [[62, 38], [92, 40], [122, 32], [152, 38], [182, 36], [212, 32], [242, 38], [272, 38], [302, 32]].map(([x, y], i) => star(x, y, 5, ['#ffd166', '#ff9fb8', '#9fe0ff'][i % 3])).join(''),
    mid: bedBack(homeOn(h, 'bed')),
    front: `<g class="r-sleeponly">${blanket(homeOn(h, 'bed'))}</g>`,
  }),
  game: (h) => ({
    back: rr(52, 50, 112, 48, 14, 'rgba(20,16,60,.55)', 'stroke="#ff7ac6" stroke-width="3" class="r-neon"') + `<text x="108" y="84" text-anchor="middle" class="r-neont">PLAY</text>`
      + lit(190, 52, 46, 60, 3, '#ffd166') + paw(213, 84, 14, '#e58a00') + lit(48, 128, 40, 30, 5, '#8ad9c4') + ln('M62 143h12M68 137v12', '#fff', 4) + lit(94, 128, 40, 30, 5, '#ff9fb8') + ball(108, 143, 4, '#fff') + ball(121, 143, 4, '#fff'),
    mid: treeArt(homeOn(h, 'tree'), 84, 296)
      + shadow(276, 306, 60, 13) + box(238, 116, 78, 186, '#e5487d', { d: 24, s: -1, r: 5 }) + lit(242, 120, 70, 24, 4, '#ffd166') + `<text x="277" y="138" text-anchor="middle" font-size="15" font-weight="800" fill="#a52a5a" font-family="system-ui, sans-serif">MEO</text>` + rr(246, 150, 62, 54, 5, '#141a3a') + `<g class="r-screen">${rr(252, 192, 50, 4, 0, '#5bb56b')}${ball(266, 182, 7, '#ffb347')}${pa('M260 178l1-8 5 4zM272 178l-1-8-5 4z', '#ffb347')}${rr(286, 168, 9, 24, 1, '#6cc070')}${rr(286, 152, 9, 8, 1, '#6cc070')}${ball(276, 164, 3, '#ffd93b')}</g>` + rr(246, 150, 62, 54, 5, 'url(#g-glass)', 'opacity=".5"')
      + pa('M234 214h86l-6 20h-74z', '#b8325f') + ln('M254 224v-12', '#333', 4) + ball(254, 209, 6, '#ff6b5e') + [[278, '#ffd93b'], [290, '#8ad9c4'], [302, '#7fb3f0']].map(([x, c]) => ball(x, 223, 5, c, 4)).join('') + rr(262, 250, 30, 38, 4, '#a62c56') + rr(272, 262, 10, 3, 1, '#ffd166'),
  }),
  garden: () => ({
    sky: `${rr(-400, -400, 1160, 720, 0, 'url(#g-skyd)')}${rr(-400, -400, 1160, 720, 0, 'url(#g-skyn)', 'class="r-nightsky"')}<g class="r-stars">${Array.from({ length: 34 }, (_, i) => el(((i * 97) % 700) - 170, ((i * 61) % 300) - 100, 1 + (i % 3) * 0.5, 1 + (i % 3) * 0.5, '#fff')).join('')}</g><circle cx="282" cy="66" r="44" fill="url(#g-glow)"/><circle cx="282" cy="66" r="22" class="p-sun"/>
      <g class="r-cloud">${[[70, 70, 1], [200, 36, 0.7], [-60, 110, 0.9], [390, 120, 0.8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${ball(-22, 4, 17, '#fff')}${ball(20, 5, 16, '#fff')}${ball(0, -5, 22, '#fff')}${rr(-34, 2, 68, 17, 8, '#fff')}</g>`).join('')}</g>`,
    back: pa('M-400 236Q-60 150 130 212T520 176T900 236V340H-400z', '#8fd3a0') + pa('M-400 256Q20 196 210 238T760 220V340H-400z', '#74c47f')
      + Array.from({ length: 17 }, (_, i) => { const x = -140 + i * 38; return pa(`M${x} 288v-52l11-10 11 10v52z`, '#fff8ee') + pa(`M${x} 288v-52l11-10 11 10v52z`, 'url(#g-cyl)', 'opacity=".6"'); }).join('') + rr(-160, 246, 680, 7, 2, '#f1e3cf') + rr(-160, 270, 680, 7, 2, '#f1e3cf'),
    mid: pa('M-400 282Q180 262 760 282V900H-400z', '#7ccf6b') + pa('M-400 282Q180 262 760 282V900H-400z', 'url(#g-floor)')
      + shadow(64, 306, 70, 13) + pa('M50 306q8-50 2-110h26q-6 60 4 110z', '#a8744a') + pa('M50 306q8-50 2-110h26q-6 60 4 110z', 'url(#g-cyl)') + ball(26, 172, 36, '#58b368') + ball(100, 172, 36, '#58b368') + ball(64, 146, 44, '#6cc97a') + [[30, 160], [64, 128], [92, 164], [56, 172], [112, 178], [14, 184]].map(([x, y]) => ball(x, y, 6, '#ff6b5e')).join('')
      + [[250, 304, '#ff8fa8'], [276, 312, '#ffd166'], [300, 302, '#c3aef0'], [326, 314, '#ff8fa8'], [150, 298, '#ffd166'], [178, 302, '#fff']].map(([x, y, c]) => ln(`M${x} ${y}v-20`, '#4caf50', 2.4) + leaf(x, y - 4, 10, 50, '#4caf50') + [0, 72, 144, 216, 288].map((r) => `<ellipse cx="${x}" cy="${y - 26}" rx="4" ry="6" fill="${c}" transform="rotate(${r} ${x} ${y - 21})"/>`).join('') + el(x, y - 21, 3.6, 3.6, '#ffb300')).join('')
      + el(292, 344, 62, 15, '#5aa9d6') + el(292, 342, 58, 12, '#8fd3ff') + el(292, 342, 58, 12, 'url(#g-glass)') + el(314, 341, 12, 4, '#58b368') + ball(316, 337, 4, '#ff9fb8')
      + [[40, 392], [120, 414], [230, 404], [330, 392], [80, 440], [270, 440]].map(([x, y]) => ln(`M${x} ${y}q-2-8-5-10M${x} ${y}v-13M${x} ${y}q2-8 5-10`, '#4fae52', 2)).join(''),
    top: `<g class="r-flies">${[[110, 150, '#ff8fa8', 0], [240, 190, '#7fb3f0', 1], [290, 130, '#ffd166', 2]].map(([x, y, c, i]) => `<g transform="translate(${x} ${y})"><g class="r-bug b${i}"><g class="r-wing">${el(-6, -3, 6, 7, c)}${el(6, -3, 6, 7, c)}${el(-4, 5, 4, 4, shade(c, -15))}${el(4, 5, 4, 4, shade(c, -15))}</g>${rr(-1.2, -6, 2.4, 13, 1.2, '#4a3426')}</g></g>`).join('')}</g><g class="r-fireflies">${[[60, 220], [150, 190], [230, 230], [300, 200], [100, 280], [270, 290]].map(([x, y]) => el(x, y, 7, 7, 'url(#g-glow)')).join('')}</g>`,
  }),
};

export function roomSvg(id, home) {
  const r = ROOM[id];
  const a = ROOM_ART[id](home);
  if (r.outdoor) return { under: `<g class="lay-sky">${a.sky}</g><g class="lay-wall">${a.back}</g><g class="lay-floor">${a.mid}</g><g class="lay-top">${a.top || ''}</g>`, over: `<g class="lay-front">${a.front || ''}</g>` };
  const w = homeOn(home, 'wall', id), f = homeOn(home, 'floor', id), p = wallPattern(w);
  const under = `<defs>${p.def}</defs>
    ${rr(-600, -500, 780, 1400, 0, shade(w.c, -12))}${rr(180, -500, 780, 1400, 0, shade(w.c, -22))}
    <g class="lay-ceil">${pa('M34 22H326L700 -290H-340z', shade(w.c, 55))}${pa('M34 22H326L700 -290H-340z', 'url(#g-ao)', 'opacity=".5"')}</g>
    <g class="lay-floor">${floorArt(f)}</g>
    <g class="lay-wall">${rr(34, 14, 292, 248, 0, w.c)}${rr(34, 14, 292, 248, 0, `url(#${p.id})`, 'opacity=".75"')}${rr(34, 14, 292, 248, 0, 'url(#g-wall)')}
      ${rr(34, 14, 292, 7, 0, '#fff', 'opacity=".75"')}${rr(34, 251, 292, 11, 0, '#fff')}${rr(34, 251, 292, 11, 0, 'url(#g-top)')}${a.back}</g>
    <g class="lay-mid">${a.mid}</g><g class="lay-top">${a.top || ''}</g>`;
  return { under, over: `<g class="lay-front">${a.front || ''}</g>` };
}

const eye = (x) => `<g transform="translate(${x} 112)"><g class="p-blink"><ellipse rx="6.4" ry="8.4" fill="#fff" opacity=".35"/><ellipse rx="5.7" ry="7.8" class="p-eye"/><g class="lk-pupil"><circle cx="1.8" cy="-3" r="2.2" fill="#fff"/><circle cx="-1.8" cy="3" r="1.1" fill="#fff" opacity=".8"/></g></g></g>`;
export const CAT_BODY = `<g class="p-breath">
    <circle cx="115" cy="140" r="104" class="p-aura" fill="url(#g-glow)"/>
    <g transform="translate(152 188)"><g class="p-tail"><path d="M0 0c26-4 34-34 18-54" class="p-tailf"/><path d="M0 0c26-4 34-34 18-54" class="p-tailp"/><path d="M-1-4c22-4 29-30 15-48" class="p-tailh"/></g></g>
    <g class="p-torso"><ellipse cx="115" cy="172" rx="44" ry="38" class="p-fur"/>
    <ellipse cx="115" cy="182" rx="22" ry="25" class="p-belly"/>
    <ellipse cx="115" cy="172" rx="44" ry="38" fill="url(#g-ball)"/>
    <ellipse cx="98" cy="207" rx="11" ry="6" class="p-fur p-paw"/><ellipse cx="98" cy="207" rx="11" ry="6" fill="url(#g-ball)"/><g class="p-pawr"><ellipse cx="132" cy="207" rx="11" ry="6" class="p-fur p-paw"/><ellipse cx="132" cy="207" rx="11" ry="6" fill="url(#g-ball)"/></g>
    <g class="of-top"></g>
    <ellipse cx="115" cy="172" rx="44" ry="38" fill="url(#g-ball)" class="p-gloss"/></g>
    <ellipse cx="115" cy="146" rx="30" ry="12" fill="url(#g-chin)"/>
    <g class="p-wavearm"><path d="M145 168Q166 156 168 132" class="p-tailp"/><path d="M144 165Q162 154 164 134" class="p-tailh"/><circle cx="168" cy="128" r="8" class="p-fur"/><circle cx="168" cy="128" r="8" fill="url(#g-ball)"/></g>
    <g class="p-head">
      <g class="lk-ears"><g class="p-ears"><path d="M82 102L86 62Q88 58 92 61L115 84zM148 102L144 62Q142 58 138 61L115 84z" class="p-fur"/>
      <path d="M90 92l2-20 13 12zM140 92l-2-20-13 12z" class="p-earin"/><path d="M82 102L86 62Q88 58 92 61L115 84zM148 102L144 62Q142 58 138 61L115 84z" fill="url(#g-soft)"/></g>
      <g class="p-earfold"><path d="M84 98Q80 74 96 76Q108 78 106 88Q94 86 84 98zM146 98Q150 74 134 76Q122 78 124 88Q136 86 146 98z" class="p-fur"/><path d="M84 98Q80 74 96 76Q108 78 106 88Q94 86 84 98zM146 98Q150 74 134 76Q122 78 124 88Q136 86 146 98z" fill="url(#g-ball)"/></g></g>
      <circle cx="115" cy="114" r="35" class="p-fur"/>
      <g class="lk-half"><path d="M108 82l2 9M115 80v10M122 82l-2 9" class="p-stripe"/><path d="M82 112l8 1M83 120l7-1M148 112l-8 1M147 120l-7-1" class="p-stripe p-stripe2"/></g>
      <circle cx="115" cy="114" r="35" fill="url(#g-ball)"/><circle cx="115" cy="114" r="34" fill="none" stroke="url(#g-rim)" stroke-width="2.4"/>
      <circle cx="115" cy="114" r="35" class="p-ill"/>
      <g class="lk-face"><ellipse cx="115" cy="126" rx="15" ry="10" class="p-belly p-muzzle"/>
      <g class="p-eyes-open">${eye(101)}${eye(129)}</g>
      <g class="p-eyes-happy"><path d="M95 113q6-7 12 0M123 113q6-7 12 0" class="p-line"/></g>
      <g class="p-eyes-sleep"><path d="M95 112q6 6 12 0M123 112q6 6 12 0" class="p-line"/></g>
      <ellipse cx="92" cy="124" rx="6.5" ry="3.8" class="p-blush"/><ellipse cx="138" cy="124" rx="6.5" ry="3.8" class="p-blush"/>
      <path d="M111 120.5h8q1.6 0 .6 1.4L116 126q-1 1-2 0L110.4 122q-1-1.5.6-1.5z" class="p-nose"/><ellipse cx="113.6" cy="121.9" rx="1.6" ry=".8" fill="#fff" opacity=".7"/>
      <path d="M115 126q-3 6-8 3M115 126q3 6 8 3" class="p-line p-mouth-ok"/>
      <path d="M108 132q7-6 14 0" class="p-line p-mouth-sad"/>
      <ellipse cx="115" cy="131" rx="6" ry="1" class="p-mouth-talk" id="p-mouth-talk"/>
      <path d="M78 118l-20-4M78 124h-20M152 118l20-4M152 124h20" class="p-whisker"/>
      <g class="p-thermo"><path d="M121 130l22 9" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M121 130l13 5.4" stroke="#e5484d" stroke-width="2.2" stroke-linecap="round"/></g></g>
      <g class="p-listen"><path d="M154 90q6 8 0 16M161 85q10 13 0 26M168 80q14 18 0 36"/></g>
      <g class="p-dirt"><circle cx="100" cy="96" r="3"/><circle cx="133" cy="130" r="2.6"/></g>
      <g class="lk-half"><g class="dec dec-bow" transform="translate(138 82)"><path d="M0 0l-11-8v16zM0 0l11-8v16z" fill="#ff6fa5"/><circle r="3.6" fill="#ff3d87"/></g>
      <g class="dec dec-flower" transform="translate(91 84)"><g fill="#fff"><circle cx="0" cy="-6" r="4"/><circle cx="5.7" cy="-1.9" r="4"/><circle cx="3.5" cy="4.9" r="4"/><circle cx="-3.5" cy="4.9" r="4"/><circle cx="-5.7" cy="-1.9" r="4"/></g><circle r="3.6" fill="#ffc83d"/></g>
      <g class="dec dec-party"><path d="M101 84l14-34 14 34z" fill="#7c5cff"/><path d="M110 72h10M107.6 78h14.8" stroke="#ffd166" stroke-width="3"/><circle cx="115" cy="50" r="4.4" fill="#ff6fa5"/></g>
      <g class="dec dec-crown"><path d="M96 84l-3-20 11 9 11-15 11 15 11-9-3 20z" fill="#ffc83d" stroke="#e0a100" stroke-width="1.5" stroke-linejoin="round"/><circle cx="115" cy="76" r="2.6" fill="#ff4d6d"/><circle cx="104" cy="79" r="2" fill="#4dabf7"/><circle cx="126" cy="79" r="2" fill="#4dabf7"/></g>
      <g class="of-hair"></g><g class="of-hat"></g></g><g class="lk-face"><g class="of-acc"></g></g>
    </g>
    <g class="p-dirt"><circle cx="92" cy="168" r="4"/><circle cx="138" cy="160" r="3.4"/><circle cx="128" cy="190" r="3"/></g>
    <g class="p-stink"><path d="M70 150q-6-8 0-16t0-16M160 140q6-8 0-16t0-16" /></g>
    <g class="p-foam"><circle cx="96" cy="88" r="10"/><circle cx="112" cy="80" r="12"/><circle cx="130" cy="86" r="10"/><circle cx="84" cy="160" r="11"/><circle cx="146" cy="168" r="12"/><circle cx="108" cy="150" r="9"/><circle cx="126" cy="150" r="9"/></g>
  </g>`;

export const CAT_THUMB = (top, over) => CAT_BODY.replace('<g class="of-top"></g>', `<g class="of-top">${top}</g>`).replace(/ id="[^"]*"/g, '') + (over || '');

const TANK = `<g id="p-tankset"><ellipse cx="272" cy="208" rx="92" ry="11" fill="url(#g-shadow)"/>
  <path d="M198 152h146l-10-9H208z" fill="#d9a877"/><path d="M199 153l-8-8v54l8 7z" fill="#7d5434"/>
  <rect x="198" y="152" width="146" height="54" rx="4" class="p-cab"/><rect x="198" y="152" width="146" height="54" rx="4" fill="url(#g-top)"/>
  ${[206, 276].map((x) => `<rect x="${x}" y="162" width="60" height="36" rx="4" class="p-door"/><rect x="${x}" y="162" width="60" height="36" rx="4" fill="none" stroke="#a5764c" stroke-width="2"/>`).join('')}<circle cx="261" cy="180" r="2.6" fill="#ffe3b0"/><circle cx="281" cy="180" r="2.6" fill="#ffe3b0"/>
  <g id="p-tank">
    <path d="M208 74l-8-9v74l8 9z" fill="#9fd6f2" opacity=".8"/>
    <rect x="208" y="62" width="128" height="90" rx="8" class="p-glass"/>
    <rect x="212" y="74" width="120" height="74" rx="6" class="p-water" id="p-water"/>
    <g class="p-weed" opacity=".45"><path d="M284 142c-4-12 5-18 0-30M250 142c4-12-4-18 1-28"/></g>
    <rect x="212" y="74" width="120" height="74" rx="6" fill="url(#g-water)"/>
    <path d="M212 138q20-8 40 0t40 0t40 0v4a6 6 0 0 1-6 6h-108a6 6 0 0 1-6-6z" class="p-sand"/><circle cx="226" cy="143" r="3" fill="#d9b98d"/><circle cx="276" cy="144" r="4" fill="#cfa877"/><circle cx="283" cy="145" r="2.5" fill="#e8d3b0"/>
    <path d="M232 142c-4-14 6-20 0-34M232 142c6-12-2-18 6-30M318 142c4-12-4-18 2-28" class="p-weed p-weedm"/>
    <g class="dec dec-castle"><rect x="240" y="120" width="22" height="24" fill="#c2ad93"/><rect x="235" y="110" width="9" height="34" fill="#ab967c"/><rect x="258" y="110" width="9" height="34" fill="#ab967c"/><path d="M235 110v-4h3v4h3v-4h3v4M258 110v-4h3v4h3v-4h3v4" fill="none" stroke="#ab967c" stroke-width="2"/><rect x="248" y="132" width="7" height="12" rx="3.5" fill="#5b4a3a"/><path d="M262 104v-10l8 3-8 3" fill="#ff6f6f" stroke="#777" stroke-width="1"/></g>
    <g class="dec dec-chest"><rect x="286" y="134" width="20" height="11" rx="2" fill="#8b5a2b"/><path d="M286 135q10-9 20 0z" fill="#a0522d"/><rect x="294" y="133" width="4" height="6" rx="1" fill="#ffd166"/><circle cx="291" cy="131" r="1.6" fill="#ffd166"/><circle cx="300" cy="128" r="1.3" fill="#ffd166"/></g>
    <g class="dec dec-shell"><path d="M312 147q8-14 16 0z" fill="#ffb4a2"/><path d="M320 147v-10M316 147l2-8M324 147l-2-8" stroke="#e98a78" stroke-width="1.2"/></g>
    <g class="dec dec-friend" transform="translate(250 92)"><g class="p-swim2"><path d="M-8 0c3-5 11-5 14 0c-3 5-11 5-14 0z" fill="#4fc3f7"/><path d="M-7 0l-6-5v10z" fill="#29a3d9"/><circle cx="3" cy="-1" r="1.2" fill="#1d1d1f"/></g></g>
    <g class="p-bubbles"><circle cx="300" cy="130" r="2.4"/><circle cx="304" cy="120" r="1.8"/><circle cx="298" cy="110" r="2.2"/></g>
    <g transform="translate(272 106)"><g class="p-drop"><g class="p-swim" id="p-swim"><g id="p-fish">
      <path d="M-15 0l-11-9q4 9 0 18z" class="p-fishtail"/>
      <path d="M-4-7q6-9 12 1z" class="p-fishtail"/>
      <path d="M-16 0c6-10 22-10 28 0c-6 10-22 10-28 0z" class="p-fishbody"/><path d="M-16 0c6-10 22-10 28 0c-6 10-22 10-28 0z" fill="url(#g-ball)"/>
      <path d="M-4 2q-6 1-7 6q6 0 9-4z" class="p-fishtail"/>
      <circle cx="6" cy="-2" r="2.4" fill="#fff"/><circle cx="6.4" cy="-2" r="1.6" fill="#1d1d1f"/><circle cx="7" cy="-2.6" r=".6" fill="#fff"/>
    </g></g></g></g>
    <g id="p-flakes"></g>
    <rect x="208" y="62" width="128" height="90" rx="8" fill="url(#g-glass)" opacity=".75"/>
    <path d="M208 62h128l-9-8H200z" fill="#7d9ab3"/><rect x="208" y="62" width="128" height="12" rx="3" class="p-lid"/><rect x="208" y="62" width="128" height="12" rx="3" fill="url(#g-top)"/>
  </g></g>`;

export const SCENE = `
<svg viewBox="0 0 360 420" class="pet-svg" id="pet-svg" aria-label="Nhà của mèo">
  <g id="p-under"></g>
  <g id="p-actor">
    <g class="only-living"><g class="dec dec-rug"><ellipse cx="112" cy="212" rx="84" ry="16" fill="#8d68b5"/><ellipse cx="112" cy="210" rx="84" ry="16" fill="#b28dd6"/><ellipse cx="112" cy="210" rx="68" ry="12" fill="none" stroke="#e7d6f7" stroke-width="2" stroke-dasharray="5 4"/></g>${TANK}</g>
    <g id="p-litter" class="only-bath"><ellipse cx="241" cy="240" rx="50" ry="9" fill="url(#g-shadow)"/><path d="M200 218l6-9h70l6 9z" fill="#e8d5a4"/><rect x="198" y="216" width="86" height="8" rx="4" class="p-litrim"/><path d="M203 222h76l-6 18h-64z" class="p-litbox"/><path d="M203 222h76l-6 18h-64z" fill="url(#g-top)"/><path d="M206 217q37-7 70 0" class="p-sand2"/><g class="p-grains"><circle cx="226" cy="212" r="1.6"/><circle cx="234" cy="208" r="1.4"/><circle cx="246" cy="210" r="1.6"/><circle cx="256" cy="207" r="1.3"/></g></g>
    <g class="p-yarn" transform="translate(178 196)"><circle r="11" class="p-yarnball"/><path d="M-8-4q8 4 16-4M-9 3q9 4 18-2M-4-9q2 10 8 18" class="p-yarnline"/><circle r="11" fill="url(#g-ball)"/></g>
    <ellipse cx="117" cy="211" rx="58" ry="9" fill="url(#g-shadow)" class="p-castshadow"/>
    <g id="p-cat">${CAT_BODY}</g>
    <g id="p-bowl" class="only-kitchen"><ellipse cx="44" cy="217" rx="28" ry="7" fill="url(#g-shadow)"/><path d="M20 203h48l-6 14h-36z" class="p-bowlc"/><path d="M20 203h48l-6 14h-36z" fill="url(#g-cyl)"/><ellipse cx="44" cy="203" rx="24" ry="5" class="p-bowlin"/><g class="p-kibble"><circle cx="35" cy="201" r="3.4"/><circle cx="43" cy="199" r="3.6"/><circle cx="51" cy="201" r="3.4"/><circle cx="42" cy="203" r="3.4"/></g><ellipse cx="44" cy="203" rx="24" ry="5" fill="none" stroke="#ff8a8d" stroke-width="1.6"/></g>
    <g class="p-tubfront only-bath"><path d="M50 172q6 48 32 48h66q26 0 32-48q-65 16-130 0z" fill="#fff"/><path d="M50 172q6 48 32 48h66q26 0 32-48q-65 16-130 0z" fill="url(#g-ball)" opacity=".6"/>${[[62, 170, 9], [78, 175, 11], [97, 178, 10], [116, 178, 12], [136, 177, 10], [154, 174, 11], [170, 169, 8]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff"/><circle cx="${a}" cy="${b}" r="${r}" fill="url(#g-ball)" opacity=".5"/>`).join('')}</g>
    <g id="p-arm"><path d="M148 170C172 150 192 126 226 106" pathLength="100" class="p-armp"/><g class="p-claw"><path d="M224 100l6-5M228 104l7-3M228 109l7 0" /></g></g>
  </g>
  <g id="p-over"></g>
  <rect x="-600" y="-500" width="1560" height="1500" class="p-night"/>
  <g class="p-zzz"><text x="216" y="150">z</text><text x="234" y="130">z</text><text x="254" y="106">Z</text></g>
</svg>`;

export function setActor(svg, id, asleep) {
  const r = ROOM[id];
  const [x, y, k] = asleep && r.sleep ? r.sleep : r.actor;
  svg.querySelector('#p-actor').style.transform = `translate(${x}px, ${y}px) scale(${k})`;
}

export function drawRoom(svg, id, home) {
  const key = id + JSON.stringify((home && home.on) || {});
  if (svg._room === key) return;
  svg._room = key;
  const a = roomSvg(id, home);
  svg.querySelector('#p-under').innerHTML = a.under;
  svg.querySelector('#p-over').innerHTML = a.over;
  for (const r of ROOMS) svg.classList.toggle('in-' + r.id, r.id === id);
  svg._lay = null;
}

export function lookScene(svg, x, y) {
  if (!svg) return;
  const L = svg._lay || (svg._lay = {
    set: Object.fromEntries(['sky', 'wall', 'mid', 'floor', 'ceil', 'top', 'front'].map((k) => [k, svg.querySelector('.lay-' + k)])),
    face: [...svg.querySelectorAll('.lk-face')], half: [...svg.querySelectorAll('.lk-half')], ears: [...svg.querySelectorAll('.lk-ears')], pupil: [...svg.querySelectorAll('.lk-pupil')],
    out: svg.classList.contains('in-garden'),
  });
  const s = L.set, f = (v) => v.toFixed(2);
  const T = (n, a, b) => { if (n) n.setAttribute('transform', `translate(${f(a)} ${f(b)})`); };
  T(s.sky, -x * 16, -y * 6);
  T(s.wall, -x * 11, -y * 4);
  T(s.mid, -x * 7, -y * 1.5);
  T(s.top, -x * 4, -y * 2);
  T(s.front, x * 0.5, 0);
  if (s.floor) { if (L.out) T(s.floor, -x * 5, 0); else s.floor.setAttribute('transform', `matrix(1 0 ${f(x * 0.1)} 1 ${f(-x * 0.1 * 372)} 0)`); }
  if (s.ceil) s.ceil.setAttribute('transform', `matrix(1 0 ${f(-x * 0.06)} 1 ${f(-x * 11 + x * 0.06 * 22)} ${f(-y * 4)})`);
  L.face.forEach((n) => T(n, x * 4.6, y * 3.4));
  L.half.forEach((n) => T(n, x * 2.4, y * 1.8));
  L.ears.forEach((n) => T(n, -x * 1.8, -y * 1.4));
  L.pupil.forEach((n) => T(n, x * 1.3, y * 1.2));
}

export function homeThumb(it) {
  const sv = (vb, s) => `<svg viewBox="${vb}" class="shop-thumb">${s}</svg>`;
  if (it.cat === 'wall') { const p = wallPattern(it); return sv('40 20 90 82', `<defs>${p.def}</defs>${rr(40, 20, 90, 82, 10, it.c)}${rr(40, 20, 90, 82, 10, `url(#${p.id})`, 'opacity=".75"')}${rr(40, 20, 90, 82, 10, 'url(#g-wall)')}`); }
  if (it.cat === 'floor') return sv('90 254 180 164', floorArt(it));
  if (it.cat === 'bed') return sv('36 140 288 262', bedBack(it) + blanket(it));
  if (it.cat === 'tree') return sv('20 -20 160 170', treeArt(it, 100, 138));
  return sv('0 0 124 110', shelfArt(it, 8, 70));
}
export function homePreview(id, home) {
  const a = roomSvg(id, home);
  const k = ROOM[id].actor;
  return `<svg viewBox="0 0 360 420" class="pet-svg">${a.under}<g transform="translate(${k[0]} ${k[1]}) scale(${k[2]})"><ellipse cx="117" cy="211" rx="58" ry="9" fill="url(#g-shadow)"/><g>${CAT_THUMB('')}</g></g></svg>`;
}
