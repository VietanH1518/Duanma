import { LINE, figure, loadPose, poseReady } from './cat.js';

const dk = (hex, k = 0.78) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const lt = (hex) => dk(hex, 1.18);

const COL = {
  red: ['đỏ', '#e5484d'], pink: ['hồng', '#ff7eb6'], orange: ['cam', '#ff8c42'], yellow: ['vàng', '#ffd166'],
  green: ['xanh lá', '#3fb950'], blue: ['xanh dương', '#3b82f6'], teal: ['xanh ngọc', '#14b8a6'], purple: ['tím', '#8b5cf6'],
  black: ['đen', '#2b2d31'], white: ['trắng', '#f8f9fa'], brown: ['nâu', '#8d5a3b'], gray: ['xám', '#9aa0a6'],
  beige: ['be', '#e9d8b4'], navy: ['xanh navy', '#1e3a8a'], mint: ['bạc hà', '#8fe3c0'], peach: ['đào', '#ffb4a2'],
  gold: ['vàng kim', '#f2c230'], silver: ['bạc', '#cfd6de'], rose: ['hồng phấn', '#f9c6d6'], wine: ['đỏ rượu', '#8e2b4a'],
};
const c = (k) => COL[k][1];
const cn = (k) => COL[k][0];

const PAIRS = [
  ['red', 'white'], ['pink', 'white'], ['navy', 'white'], ['green', 'yellow'], ['black', 'red'], ['yellow', 'navy'],
  ['purple', 'yellow'], ['teal', 'white'], ['orange', 'navy'], ['gray', 'pink'], ['white', 'blue'], ['brown', 'beige'],
  ['mint', 'pink'], ['peach', 'red'], ['blue', 'yellow'], ['wine', 'gold'], ['beige', 'brown'], ['rose', 'purple'],
];
const HAIRC = ['black', 'brown', 'yellow', 'pink', 'purple', 'blue', 'red', 'silver', 'orange', 'green', 'teal', 'wine'];

const heart = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4C-6-2-12 1-12 6c0 5 6 9 12 14 6-5 12-9 12-14 0-5-6-8-12-2z" fill="${f}"/>`;
const star = (x, y, r, f) => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.45 : r; p.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`); }
  return `<polygon points="${p.join(' ')}" fill="${f}"/>`;
};

const R = (x, y, w, h, f, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (d, s, w = 2, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const edge = (d, f, w = 1.6) => P(d, f) + P(d, 'url(#g-cloth)') + L(d, LINE, w);
const hem = (a) => P('M70 205Q115 214 160 205V224H70z', dk(a)) + L('M70 205Q115 214 160 205', LINE, 1.2, 'opacity=".5"');
const rib = (f) => L('M105.4 136V147C105.4 158 124.6 158 124.6 147V136', f, 3.4);
const folds = L('M93 178q5 6 4 15M137 176q-5 7-4 17', '#2a1030', 1.5, 'opacity=".18"');
const buttons = (f, ys = [166, 180, 194, 206]) => ys.map((y) => C(115, y, 2.1, f)).join('');
const flaps = (f) => edge('M106 138C102 143 101 150 104 160L115 156.5C109 154 106 148 106 138z', f, 1.3) + edge('M124 138C128 143 129 150 126 160L115 156.5C121 154 124 148 124 138z', f, 1.3);
const band = (f, w = 5.5) => L('M104.6 138V147C104.6 159 125.4 159 125.4 147V138', LINE, w + 2.4) + L('M104.6 138V147C104.6 159 125.4 159 125.4 147V138', f, w);
const hood = (f) => edge('M106 138C95 141 91 149 95 157C99 165 108 166.5 115 166.5C122 166.5 131 165 135 157C139 149 135 141 124 138V147C124 157 106 157 106 147z', f, 1.5) + L('M99 147Q101 159 115 160.5Q129 159 131 147', '#2a1030', 1.3, 'opacity=".25"');
const TEE = '#f4f0e8';
const fish = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})">${edge('M-9 0C-4-7 5-6 9-1L15-5L14 1L15 7L9 2C4 7-5 6-9 0z', f, 1.2)}<circle cx="-3.5" cy="-1.4" r="1.3" fill="#1d2b3a"/></g>`;

const TOPS = [
  ['tee', 'Áo thun', 10, false, (a) => [42, a, dk(a)], (a) => folds + rib(dk(a))],
  ['stripe', 'Áo sọc', 20, true, (a, b) => [88, a, b], (a, b) => [150, 162, 174, 186, 198, 210].map((y) => L(`M72 ${y}Q115 ${y + 6} 158 ${y}`, b, 5)).join('') + rib(b)],
  ['sweater', 'Áo len', 30, false, (a) => [90, a, dk(a)], (a) => [166, 180, 194].map((y) => L(`M71 ${y}${Array.from({ length: 15 }, (_, i) => `l3 ${i % 2 ? 5 : -5} 3 ${i % 2 ? -5 : 5}`).join('')}`, lt(a), 2.4)).join('') + hem(a) + rib(dk(a))],
  ['hoodie', 'Áo hoodie', 40, false, (a) => [90, a, dk(a)], (a) => P('M99 186H131L139 205H91z', dk(a, 0.88)) + L('M99 186H131L139 205M99 186L91 205', LINE, 1.1, 'opacity=".55"') + hem(a), (a) => hood(dk(a, 0.92)) + L('M107 162V179M123 162V179', '#ffffff', 2.2) + C(107, 180, 2.2, '#ffffff') + C(123, 180, 2.2, '#ffffff')],
  ['overall', 'Áo yếm', 30, true, (a, b) => [42, b, dk(b)], (a, b) => rib(dk(b)) + P('M96 170H134V200H160V224H70V200H96z', a) + L('M70 200H96V170H134V200H160', LINE, 1.1, 'opacity=".5"') + L('M98 138V172M132 138V172', LINE, 7.4, 'opacity=".5"') + L('M98 138V172M132 138V172', a, 5.8) + C(98, 173, 2.6, '#ffd166') + C(132, 173, 2.6, '#ffd166') + R(105, 180, 20, 13, dk(a), 3) + L('M105 184.5H125', LINE, 1, 'opacity=".4"')],
  ['dress', 'Váy xoè', 40, false, (a) => [40, a, '#ffffff'], (a) => rib('#ffffff') + P('M70 196Q115 204 160 196V206Q115 214 70 206z', dk(a)) + star(115, 172, 7, '#ffffff'), null, (a) => { const d = 'M82 192H148L164 236Q115 252 66 236z'; return edge(d, lt(a)) + L('M95 198L86 240M107 198L103 244M123 198L127 244M135 198L144 240', '#2a1030', 1.4, 'opacity=".2"') + L('M69 232Q115 247 161 232', '#ffffff', 2.4); }],
  ['dots', 'Áo chấm bi', 20, true, (a) => [42, a, dk(a)], (a, b) => [144, 158, 172, 186, 200, 213].map((y, r) => [0, 1, 2, 3, 4, 5].map((i) => C(80 + i * 14 + (r % 2) * 7, y, 3.4, b)).join('')).join('') + rib(dk(a))],
  ['plaid', 'Áo caro', 30, true, (a, b) => [90, a, b], (a, b) => [80, 96, 128, 144].map((x) => R(x - 3, 130, 6, 94, b, 0, 'opacity=".5"')).join('') + [152, 170, 188, 206].map((y) => R(70, y, 90, 6, b, 0, 'opacity=".5"')).join('') + L('M115 155V222', LINE, 1.2) + buttons('#fdf6e3'), (a) => flaps(a)],
  ['vest', 'Áo vest', 50, true, (a) => [90, a, dk(a)], (a, b) => P('M103 134L115 196L127 134z', '#ffffff') + P('M111.5 160h7l4 22-7.5 10-7.5-10z', b) + P('M110 155h10l-2 7h-6z', dk(b)) + P('M103 134L115 198L101 186L90 168L97 163L90 158L98 140z', dk(a, 0.86)) + P('M127 134L115 198L129 186L140 168L133 163L140 158L132 140z', dk(a, 0.86)) + L('M103 136L115 198L127 136M98 140L90 158L97 163L90 168L101 186M132 140L140 158L133 163L140 168L129 186', LINE, 1.1) + L('M115 198V222', LINE, 1.2) + C(119, 204, 2, '#ffd166') + P('M131 178l8-2 1 5-8 2z', b), () => L('M106.4 138L115 157L123.6 138', LINE, 5) + L('M106.4 138L115 157L123.6 138', '#ffffff', 3)],
  ['jersey', 'Áo đấu', 30, true, (a, b) => [42, b, a], (a, b) => R(70, 134, 18, 90, b) + R(142, 134, 18, 90, b) + rib(b) + `<text x="115" y="197" text-anchor="middle" font-size="30" font-weight="800" font-family="system-ui,sans-serif" fill="${b}">10</text>`],
  ['heart', 'Áo trái tim', 20, true, (a) => [42, a, dk(a)], (a, b) => folds + heart(115, 174, 1.35, b) + rib(dk(a))],
  ['puffer', 'Áo phao', 40, false, (a) => [90, a, dk(a)], (a) => [163, 178, 193, 207].map((y) => L(`M72 ${y}Q94 ${y + 6} 115 ${y}Q136 ${y + 6} 158 ${y}`, LINE, 1.5, 'opacity=".55"') + L(`M84 ${y - 9}Q96 ${y - 6} 107 ${y - 9}M124 ${y - 9}Q134 ${y - 6} 145 ${y - 9}`, '#ffffff', 2.8, 'opacity=".32"')).join('') + L('M115 156V222', '#e9e4d6', 2.6), (a) => band(dk(a, 0.9), 8)],
  ['varsity', 'Áo khoác bóng chày', 40, true, (a, b) => [90, b, a], (a, b) => heart(139, 172, 0.5, b), null, null, (a, b) => ({ jk: 1, trim: b })],
  ['denim', 'Áo khoác bò', 40, false, (a) => [90, a, dk(a)], (a) => L('M70 170H102M129 170H160M88 170V206M143 170V206', '#ffd9a0', 1.3, 'stroke-dasharray="3 2.4"') + [[81, 173], [134, 173]].map(([x, y]) => R(x, y, 16, 12, dk(a, 0.88), 2, `stroke="${LINE}" stroke-width="1"`) + C(x + 8, y + 3.5, 1.5, '#f2c230')).join(''), (a) => flaps(dk(a, 0.9)), null, (a) => ({ jk: 1, trim: dk(a, 0.86) })],
  ['rain', 'Áo mưa', 40, false, (a) => [90, a, lt(a)], () => L('M115 156V222', LINE, 1.3) + [174, 190, 206].map((y) => L(`M108 ${y}H122`, '#8d5a3b', 3.4) + C(108, y, 1.8, '#ffffff') + C(122, y, 1.8, '#ffffff')).join('') + L('M82 200H100M130 200H148', LINE, 1.2, 'opacity=".6"'), (a) => hood(lt(a)), (a) => edge('M80 200H150L156 228Q115 238 74 228z', a) + L('M115 206V233', LINE, 1.2)],
  ['aodai', 'Áo dài', 50, true, (a, b) => [90, a, b], (a, b) => L('M115 156Q124 170 143 172', b, 2.4) + [[118, 161], [127, 168], [139, 171]].map(([x, y]) => C(x, y, 1.9, b)).join('') + [[97, 184], [128, 196], [104, 206]].map(([x, y]) => star(x, y, 6, b)).join(''), (a) => band(a, 5), (a, b) => edge('M82 200H148L152 252Q115 262 78 252z', a) + [[96, 222], [118, 240], [135, 222]].map(([x, y]) => star(x, y, 6, b)).join('') + L('M79 248Q115 258 151 248', b, 2.4)],
  ['kimono', 'Áo yukata', 50, true, (a, b) => [90, a, b], (a, b) => P('M99 134L126 200L117 204L92 138z', '#ffffff') + P('M131 134L103 204L112 208L139 138z', b) + L('M99 134L117 178M131 134L103 204M139 138L112 208', LINE, 1, 'opacity=".45"') + R(70, 187, 90, 16, b) + L('M70 187H160M70 203H160', LINE, 1.1, 'opacity=".5"') + R(107, 185, 16, 20, dk(b), 2) + [[86, 172], [144, 176]].map(([x, y]) => star(x, y, 4.5, b)).join(''), null, (a, b) => edge('M81 198H149L154 250Q115 258 76 250z', a) + L('M120 202Q122 232 112 254', LINE, 1.3) + [[92, 224], [138, 234], [100, 243]].map(([x, y]) => star(x, y, 5, b)).join('')],
  ['tank', 'Áo ba lỗ', 10, true, () => [0], (a, b) => P('M66 130H98C97 156 92 172 76 182L66 182zM164 130H132C133 156 138 172 154 182L164 182z', 'var(--fur)') + L('M98 130C97 158 92 174 76 184M132 130C133 158 138 174 154 184', b, 3.2) + rib(b) + folds],
  ['polo', 'Áo polo', 20, true, (a, b) => [42, a, b], (a, b) => R(70, 184, 90, 8, b) + L('M115 158V178', LINE, 1.2) + C(115, 166, 1.6, '#ffffff') + C(115, 173, 1.6, '#ffffff') + P('M131 168l5-3 5 3-5 4z', b), (a, b) => flaps(b)],
  ['bomber', 'Áo khoác gió', 40, true, (a, b) => [90, b, a], (a, b) => R(70, 160, 90, 12, b) + R(70, 172, 90, 4, '#ffffff'), null, null, (a) => ({ jk: 1, trim: a })],
  ['hero', 'Bộ siêu nhân', 50, true, (a) => [90, a, dk(a)], (a, b) => P('M97 160H133L139 171L115 196L91 171z', b) + L('M97 160H133L139 171L115 196L91 171z', LINE, 1, 'opacity=".4"') + star(115, 175, 10, a) + R(70, 202, 90, 9, b) + R(108, 200, 14, 13, '#f2c230', 2), (a, b) => band(b, 5)],
];
const CAPE = (b) => edge('M90 144Q66 186 58 250Q90 264 115 256Q140 264 172 250Q164 186 140 144z', b) + L('M80 170Q74 210 72 250M150 170Q156 210 158 250', '#2a1030', 1.6, 'opacity=".25"');

const LEG_FOLD = L('M92 222q6 5 13 3M138 224q-6 5-13 3M90 238q8 5 15 2M140 240q-8 4-15 1', '#2a1030', 1.6, 'opacity=".18"');
const BOTTOMS = [
  ['cargo', 'Quần túi hộp', 30, false, 'pt', () => ''],
  ['jeans', 'Quần bò', 20, false, 'ptc', (a) => L('M80 200V250M110 206V250M120 206V250M150 200V250', '#ffd9a0', 1.3, 'stroke-dasharray="3 2.2"'), (a) => lt(a)],
  ['ripped', 'Quần bò rách', 30, false, 'ptc', () => [[94, 230], [136, 226]].map(([x, y]) => P(`M${x - 7} ${y}Q${x} ${y - 5} ${x + 7} ${y}Q${x} ${y + 6} ${x - 7} ${y}z`, 'var(--fur)') + L(`M${x - 6} ${y - 1}l12 0M${x - 5} ${y + 2}l10 0`, '#ffffff', 1.1)).join('') + L('M110 206V250M120 206V250', '#ffd9a0', 1.3, 'stroke-dasharray="3 2.2"')],
  ['jogger', 'Quần thể thao', 20, true, 'ptc', (a, b) => L('M81 196V256M149 196V256', b, 5) + L('M86.5 196V256M143.5 196V256', b, 1.6), (a) => dk(a)],
  ['plaidp', 'Quần kẻ caro', 30, true, 'ptc', (a, b) => [80, 94, 108, 122, 136, 150].map((x) => R(x - 2.5, 194, 5, 76, b, 0, 'opacity=".5"')).join('') + [204, 220, 236, 252].map((y) => R(60, y, 110, 5, b, 0, 'opacity=".5"')).join('')],
  ['stripep', 'Quần ngủ sọc', 20, true, 'ptc', (a, b) => [78, 87, 96, 105, 114, 123, 132, 141, 150].map((x) => R(x - 1.7, 194, 3.4, 76, b)).join('')],
  ['suitp', 'Quần âu', 30, false, 'ptc', (a) => L('M96 206V256M134 206V256', dk(a, 0.76), 1.8)],
  ['short', 'Quần đùi', 10, true, 'sp', () => '', (a, b) => b],
  ['sportsh', 'Quần bóng rổ', 20, true, 'sp', (a, b) => L('M80 196V240M150 196V240', b, 7) + star(97, 222, 5, b)],
  ['swim', 'Quần đi biển', 20, true, 'sp', (a, b) => [[84, 212], [98, 222], [86, 231], [109, 210], [121, 212], [132, 222], [146, 212], [144, 231], [120, 231]].map(([x, y]) => [0, 72, 144, 216, 288].map((r) => C(+(x + Math.sin(r / 57.3) * 3).toFixed(1), +(y - Math.cos(r / 57.3) * 3).toFixed(1), 2.2, b)).join('') + C(x, y, 1.6, '#ffffff')).join('')],
  ['skirt', 'Chân váy xếp ly', 20, false, 'skirt', (a) => edge('M81 194H149L163 232Q115 248 67 232z', a) + L('M94 198L85 236M105 198L100 240M115 200V242M125 198L130 240M136 198L145 236', '#2a1030', 1.5, 'opacity=".32"')],
  ['tutu', 'Váy công chúa', 40, true, 'skirt', (a, b) => edge('M83 194H147L170 224Q164 236 154 232Q146 242 133 236Q124 245 115 238Q106 245 97 236Q84 242 76 232Q66 236 60 224z', a) + P('M84 195H146L159 217Q115 229 71 217z', lt(a)) + [[79, 222], [98, 228], [118, 230], [137, 226], [154, 220]].map(([x, y]) => star(x, y, 4, b)).join('')],
];

const shoe = (d, f, more = '') => edge(d, f) + more;
const LOW = 'M88 256Q101 261 114 256C117 264 117 271 114 276H79C73 274 73 267 79 263C84 260 86 260 88 256z';
const sole = (f) => edge('M75 271H115.5V276Q115.5 279 112 279H79Q74 279 75 271z', f, 1.4);
const SHOES = [
  ['high', 'Giày cổ cao', 30, true, null],
  ['run', 'Giày chạy', 20, true, (a, b) => shoe(LOW, a) + L('M98 272L106 260M103 272L111 260', b, 2.6) + L('M89 262L97 265M86 266L93 268.5', '#ffffff', 1.8) + L(LOW, LINE, 1.6) + sole('#ffffff') + L('M78 276H113', b, 1.6)],
  ['slipon', 'Giày lười', 20, true, (a, b) => shoe(LOW, a) + P('M90 259Q101 263 112 259L110 267Q100 270 90 267z', b) + L(LOW, LINE, 1.6) + sole('#fdf6e3')],
  ['boot', 'Bốt da', 40, false, (a) => shoe('M88 236H114C116 252 116 268 114 276H79C74 274 74 267 80 263C87 259 89 250 88 236z', a, L('M88 242Q101 246 114 242', dk(a, 0.6), 1.8) + L('M97 253L107 256M94 259L104 262', '#e9d8b4', 1.8)) + sole(dk(a, 0.5))],
  ['rainb', 'Ủng đi mưa', 30, true, (a, b) => shoe('M87 234H115C116 252 116 268 114 276H79C73 274 74 266 81 262C87 258 88 248 87 234z', a, R(86.5, 233, 29, 7, b, 2, `stroke="${LINE}" stroke-width="1.2"`) + L('M84 268Q88 262 92 262', '#ffffff', 2.4, 'opacity=".7"')) + sole(dk(a))],
  ['sandal', 'Dép xăng đan', 10, false, (a) => L('M79 269Q88 258 101 267M96 259Q107 254 114 262', LINE, 7.4) + L('M79 269Q88 258 101 267M96 259Q107 254 114 262', a, 5) + sole(dk(a, 0.8))],
  ['flip', 'Dép lê', 10, true, (a, b) => edge('M75 271Q77 257 92 257L106 259L104 272z', a) + heart(90, 260, 0.34, b) + sole(b)],
  ['catsl', 'Dép tai mèo', 30, false, (a) => shoe(LOW, a, P('M77 264L78 253L86 260zM95 262L100 253L103 263z', a, `stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"`) + C(84, 266, 1.5, '#222222') + C(95, 267, 1.5, '#222222') + L('M87.5 269q2 2 4 0', '#222222', 1.3)) + sole('#fff6ea')],
  ['bunnysl', 'Dép tai thỏ', 30, false, (a) => `<g>${edge('M82 263C75 248 79 241 84 244.5C88 248 88 258 88 263z', a, 1.3)}${edge('M93 262C91 247 96 241 99.5 245.5C102 250 99 259 98 263z', a, 1.3)}</g>` + shoe(LOW, a, C(84, 267, 1.5, '#222222') + C(94, 267, 1.5, '#222222') + C(89, 269.5, 1.4, '#ff7eb6')) + sole('#ffffff')],
  ['skate', 'Giày trượt', 50, true, (a, b) => shoe('M88 242H114C116 256 116 268 114 274H79C74 272 74 267 79 263C86 259 89 254 88 242z', a, R(87.5, 241, 27, 6, b, 2, `stroke="${LINE}" stroke-width="1.1"`) + L('M94 253L105 256M91 258.5L102 261.5', '#ffffff', 2) + star(108, 263, 3.6, b)) + R(76, 271, 39, 4.5, dk(a, 0.7), 1, `stroke="${LINE}" stroke-width="1"`) + [82, 95, 108].map((x) => `<circle cx="${x}" cy="278" r="4.4" fill="${b}" stroke="${LINE}" stroke-width="1.4"/>`).join('')],
  ['sock', 'Tất sọc', 10, true, (a, b) => { const d = 'M88 238H114C115 254 116 268 113 277H80C73 276 73 267 79 263C87 259 89 250 88 238z'; return shoe(d, a, L('M88 244H114M88.5 251H114.500', b, 3) + P('M80 277C73 276 73 267 79 263L86 277z', b)) + L(d, LINE, 1.6); }],
];

const stick = (y, f = '#b07a4a', w = 3.4) => L(`M170 190V${y}`, LINE, w + 2.4) + L(`M170 190V${y}`, f, w);
const HANDS = [
  ['balloon', 'Bóng bay', 10, false, (a) => L('M170 182C176 160 164 146 172 126', '#8a8590', 1.4) + edge('M172 82C190 82 194 112 172 126C150 112 154 82 172 82z', a) + edge('M172 125l4 6h-8z', a, 1.2) + `<ellipse cx="165" cy="95" rx="4" ry="7" fill="#ffffff" opacity=".6" transform="rotate(20 165 95)"/>`],
  ['lolly', 'Kẹo mút', 10, true, (a, b) => stick(150, '#ffffff', 2.6) + `<circle cx="170" cy="138" r="14" fill="${a}" stroke="${LINE}" stroke-width="1.6"/>` + L('M170 138c4-4 8 2 3 6s-12-1-9-8 14-7 17 1', b, 3) + C(165, 131, 2.4, '#ffffff')],
  ['tea', 'Trà sữa', 20, true, (a, b) => L('M172 132L168 160', b, 4) + edge('M158 146H184L180 184H162z', '#f3dcc0') + P('M160 164H182L180 184H162z', '#c99a6b') + [[165, 180], [170, 178], [175, 180], [168, 174], [174, 173]].map(([x, y]) => C(x, y, 2, '#3a2418')).join('') + edge('M155 140H187V147H155z', a, 1.4) + heart(171, 152, 0.4, a)],
  ['cone', 'Kem ốc quế', 20, true, (a, b) => edge('M160 152H180L171 186z', '#e2ad68') + L('M164 156L175 170M176 156L167 172', '#b9803f', 1.3) + `<circle cx="164" cy="146" r="9" fill="${a}" stroke="${LINE}" stroke-width="1.5"/><circle cx="177" cy="146" r="9" fill="${b}" stroke="${LINE}" stroke-width="1.5"/><circle cx="170" cy="134" r="9.5" fill="${a}" stroke="${LINE}" stroke-width="1.5"/>` + C(170, 123, 3.2, '#e5484d')],
  ['bouquet', 'Bó hoa', 20, true, (a, b) => edge('M156 154L184 154L174 190H166z', '#fdf3e1') + [[160, 148, a], [172, 142, b], [183, 149, a], [166, 136, b], [178, 134, a]].map(([x, y, f]) => [0, 72, 144, 216, 288].map((r) => `<circle cx="${(x + Math.sin(r / 57.3) * 4).toFixed(1)}" cy="${(y - Math.cos(r / 57.3) * 4).toFixed(1)}" r="3.6" fill="${f}" stroke="${LINE}" stroke-width=".7"/>`).join('') + C(x, y, 2.6, '#ffc83d')).join('') + L('M160 168H180', a, 4)],
  ['wand', 'Đũa phép', 40, true, (a, b) => stick(140, a, 3.2) + `<g transform="translate(170 130)"><g stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round">${star(0, 0, 14, b)}</g></g>` + star(188, 116, 4, b) + star(154, 112, 3.4, b)],
  ['rod', 'Cần câu', 30, false, (a) => L('M170 192L190 100', LINE, 5) + L('M170 192L190 100', a, 2.8) + L('M190 100Q202 120 200 146', '#8a8590', 1.2) + fish(200, 154, 0.8, '#7fb6d6') + C(175, 178, 4, dk(a))],
  ['flag', 'Cờ nhỏ', 10, true, (a, b) => stick(120, '#cfd6de', 2.6) + edge('M171 121Q184 114 196 121T216 121V143Q206 150 196 143T171 143z', a) + star(192, 132, 7, b)],
  ['umbrella', 'Ô che mưa', 30, true, (a, b) => stick(108, '#8d5a3b', 3) + edge('M132 122C134 88 206 88 208 122Q199 114 189 122Q180 114 170 122Q160 114 151 122Q141 114 132 122z', a) + L('M170 97Q152 104 151 122M170 97Q188 104 189 122', b, 2) + C(170, 94, 3, b)],
  ['mic', 'Mi-crô', 20, false, (a) => edge('M165 160H175L173 192H167z', a) + `<circle cx="170" cy="152" r="9.5" fill="#cfd6de" stroke="${LINE}" stroke-width="1.6"/>` + L('M163 148H177M162 153H178M166 144V160M174 144V160', '#8a929c', 1.2)],
  ['sword', 'Kiếm gỗ', 30, true, (a, b) => edge('M166 164V112L170 104L174 112V164z', '#e2c08a') + L('M170 112V160', '#b98f55', 1.3) + edge('M158 162H182V169H158z', a, 1.4) + edge('M167 169H173V190H167z', b, 1.4)],
  ['camera', 'Máy ảnh', 40, false, (a) => edge('M152 150H164L167 144H177L180 150H192V174H152z', a) + `<circle cx="172" cy="162" r="9" fill="#e9eef3" stroke="${LINE}" stroke-width="1.5"/><circle cx="172" cy="162" r="5.5" fill="#2b3a55"/><circle cx="170" cy="160" r="1.8" fill="#ffffff"/>` + R(156, 153, 6, 4, '#fff3b0', 1)],
];

const tress = (d, a, lines = '', shine = '') => L(d, LINE, 3) + P(d, a) + P(d, 'url(#g-cloth)') + (lines ? L(lines, dk(a, 0.6), 1.1, 'opacity=".55"') : '') + (shine ? L(shine, '#ffffff', 2.4, 'opacity=".34"') : '');
const flip = (g) => g + `<g transform="translate(230 0) scale(-1 1)">${g}</g>`;
const curls = (list, a) => list.map(([x, y, r]) => C(x, y, r + 1.5, LINE)).join('') + list.map(([x, y, r]) => C(x, y, r, a) + C(x, y, r, 'url(#g-cloth)') + L(`M${(x - r * 0.45).toFixed(1)} ${(y + r * 0.25).toFixed(1)}a${(r * 0.5).toFixed(1)} ${(r * 0.5).toFixed(1)} 0 1 1 ${(r * 0.62).toFixed(1)} ${(r * 0.3).toFixed(1)}`, dk(a, 0.6), 1.1, 'opacity=".5"')).join('');
const tie = (x, y, b, r = 3.6) => C(x, y, r + 1.4, LINE) + C(x, y, r, b) + C(x - r * 0.3, y - r * 0.35, r * 0.32, '#ffffffaa');
const crownHair = (a) => tress('M83 101C82 83 95 73 115 73C135 73 148 83 147 101C139 92.5 128 88.5 115 88.5C102 88.5 91 92.5 83 101z', a, 'M115 75C104 78 94 86 87 96M115 75C109 79 104 84 101 90M115 75C121 79 126 84 129 90M115 75C126 78 136 86 143 96', 'M93 86.5Q101 79.5 110 78.5');
const HAIRS = [
  ['bangs', 'Tóc mái ngố', 20, (a) => tress('M81.500 108C78 84 91 70.5 115 70C139 70.5 152 84 148.5 108C145.500 107 143.7 103.5 143 99.5C139 102 134 101.3 131 96.5C127.500 101.5 121 102 117 97C112.500 102 105.5 102 102 96.5C98 102 92 102.5 87.5 99C87 103.5 85 107 81.5 108z', a, 'M115 72C110 80 104 88 102 96M115 72C117 82 117.5 90 117 97M115 72C122 79 129 87 131 96M108 72C98 77 90 87 87.5 98M122 72C133 77 141 87 143 99', 'M90 88Q98 78.5 109 77M125 77.5Q132 79.5 137 84.5')],
  ['curly', 'Tóc xoăn', 30, (a) => curls([[81, 98, 8], [149, 98, 8], [84.5, 88, 8.5], [145.5, 88, 8.5], [92, 80, 9], [138, 80, 9], [101.5, 75.5, 9], [128.5, 75.5, 9], [115, 74, 9.5], [106, 85, 7.5], [124, 85, 7.5], [115, 87, 7]], a)],
  ['tuft', 'Chỏm tóc', 10, (a) => tress('M104 85C98 74 102 63 113 57C110.500 64.5 112 69.5 117.5 71C116.500 63.5 120.5 58.5 128 57.5C124 64 127.5 73 125.5 85Q115 80.5 104 85z', a, 'M109 82C106 75 106.5 68 110 63M116.500 81C117 77 117.5 74 117.5 71M121.500 82C122.500 75 121.5 68 124 62')],
  ['mohawk', 'Tóc mohican', 30, (a) => tress('M102 88C98 78 97 68 98 59C103.500 63 107 69 109 75C108 65 110 56 114.5 49C118.500 56 120 65 120 74C121.500 67 125 60.5 130 56.5C132.500 67 131.5 78 128 88Q115 83 102 88z', a, 'M106 85C104.500 78 103 72 101.5 67M114.500 83C114.500 74 114.5 66 114.5 58M123.500 85C125.500 78 127 71 128 64', 'M104 79Q109 75.5 114 75')],
  ['bun', 'Tóc búi', 20, (a, b) => C(115, 63, 12.5, LINE) + C(115, 63, 11, a) + C(115, 63, 11, 'url(#g-cloth)') + L('M107 63C107.500 56 118 53.5 121.5 59.5C124 66 116 70.5 112.5 66.5C110.500 63 114 60 116.5 62', dk(a, 0.6), 1.1, 'opacity=".55"') + crownHair(a) + P('M107 72.5Q115 69.5 123 72.5L122 77.5Q115 75 108 77.5z', b, `stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"`)],
  ['pigtails', 'Tóc hai bím', 30, (a, b) => flip(tress('M84 95C75 86 64 91 61.5 104C59.500 116 65 126 75 127C72.500 122 75 118 79.5 115C86 111 88 102 84 95z', a, 'M82 96C75 95 69 100 67 108M83 99C78 101 73 107 71.5 118', 'M66.500 102Q69 95.5 75 93.5')) + crownHair(a) + tie(84, 95.5, b) + tie(146, 95.5, b)],
  ['side', 'Tóc mái lệch', 20, (a) => tress('M81.500 107C77 82 93 69.5 115 69.5C139 69.5 153 82 148.5 107C143.500 104 140 98 138.5 91C128 101 108 105 91 99.5C98 97.5 103 94 106 89.5C99 98 90 105 81.5 107z', a, 'M138.500 91C132 83 122 78.5 111 78M106 89.5C113 88 119 84.5 123 80M100 74C91 79 85.5 89 84.5 100M129 74.5C138 79 144 88 146 98', 'M93 84Q101 76 112 74.5')],
  ['long', 'Tóc dài', 40, (a) => tress('M80 112C75 84 92 70 115 70C138 70 155 84 150 112C146 108 143 102 141.5 95.5C131 94.5 121 88.5 115 80C109 88.5 99 94.5 88.5 95.5C87 102 84 108 80 112z', a, 'M115 72C112 80 104 88 90 93M112 71.5C100 75 89 84 85 99M115 72C118 80 126 88 140 93M118 71.5C130 75 141 84 145 99', 'M92 85Q99 77.5 108 75.5M126 76.5Q134 80 138.5 86'), (a) => flip(tress('M79 100C71 114 73 128 70 146C69.500 153 72 158 77 160C78 157 79 155 80.5 153C82 157 85 160 89 161C93 154 94 146 94 134L92 104z', a, 'M80 122C78 134 77.5 146 80.5 153M88 128C89.500 140 89.5 150 89 159'))],
  ['pony', 'Tóc đuôi ngựa', 30, (a, b) => tress('M137 80C150 66 170 74 173 94C175 110 167 122 155 128C161 116 160 105 152 98.5C146 93.5 140 90 137 85z', a, 'M142 81C154 76 165 84 166 98C166.500 108 163 117 158 123M143 86C152 88 159 95 160.5 104', 'M150 76.5Q160 77.5 164.5 86') + crownHair(a) + tie(140, 83, b)],
  ['spiky', 'Tóc gai', 20, (a) => tress('M82 106C78.500 96 79 86 83 76C87.500 79 91 82.5 93.5 87C93.500 78 96.5 70 102 63.5C106 68.5 108 74 109 79.5C110 70.5 113.5 62.5 118.5 56.5C122.500 63.5 124 71 124 78.5C127 71.5 132 66 138.5 63.5C140.500 71 140 79 137.5 86.5C141.500 82 146 79.5 150 78.5C151.500 89 151 98 148 106C140 95 128 90.5 115 90.5C102 90.5 90 95 82 106z', a, 'M88 97C86.500 91 86 86 86 82M101 90C100.500 82 101 75 102.5 69M117.500 88C117 80 117.5 72 118.5 64M131 90C132 82 134 75 137 69M143.500 97C145.500 91 147 87 148 83', 'M96 89Q104 85.5 112 84.5')],
  ['afro', 'Tóc xù', 40, (a) => curls([[80, 96, 9], [150, 96, 9], [82, 84, 11], [148, 84, 11], [90, 72, 12], [140, 72, 12], [103, 64, 13], [127, 64, 13], [115, 62, 13], [98, 80, 11], [132, 80, 11], [115, 76, 13], [106, 88, 8.5], [124, 88, 8.5], [92, 91, 7.5], [138, 91, 7.5]], a)],
  ['wolf', 'Tóc layer', 30, (a) => tress('M78 118C74.500 104 74 88 82 79C91 70 103 68.5 115 68.5C127 68.5 139 70 148 79C156 88 155.5 104 152 118C148.500 114 146 108.5 145 102C142.500 105 140 106 137 106C137 101.5 135.5 97.5 133 94C130 98.5 125.5 101.5 120.5 101.5C121.500 98.5 121.5 95.5 120.5 92.5C115 98.5 107.5 101.5 101 101C103 98.5 104 95.5 104 92.5C99 99 93 103.5 87.5 104C86.500 109.5 82.5 115 78 118z', a, 'M115 70.5C112 78 108 86 104 92.5M115 70.5C118 78 120 86 120.5 92.5M118 70.5C125 77 130 86 133 94M112 70.5C101 75 90 88 87.5 104M121 70.5C133 75 142 88 145 102', 'M89 84.5Q97 76 107 74.5M126 75.5Q134 78.5 139 84')],
  ['part', 'Tóc rẽ ngôi', 20, (a) => tress('M81 114C76 88 89 70.5 113 69.5C114 72 115 74.5 115 77.5C115 74.5 116.5 72 118 69.5C142 71 154 88 149 114C146.500 105 142 98.5 135.5 93.5C127 89 119 85 115 77.5C111 85 103 89 94.5 93.5C88 98.5 83.5 105 81 114z', a, 'M112 71.5C104 82 92 88 86.5 101M107 71.5C96 77 86.5 86 83.5 102M118 71.5C126 82 138 88 143.5 101M123 71.5C134 77 143.5 86 146.5 102', 'M90 86Q96 78 105 75')],
  ['braid', 'Tóc bím dài', 40, (a, b) => { const g = [0, 1, 2, 3, 4], e = (i, k, f) => `<ellipse cx="${(80.5 - i * 1.3).toFixed(1)}" cy="${103 + i * 10}" rx="${(7.6 - i * 0.5 + k).toFixed(1)}" ry="${(6.8 + k).toFixed(1)}" fill="${f}"/>`; return flip(P('M70.500 150C67 157 68 163 70 167C72.500 165.5 74 164 75 162C76 164.5 77.5 166 80 167C81.500 162 81.5 156 79.5 150z', a, `stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"`) + g.map((i) => e(i, 1.5, LINE)).join('') + g.slice().reverse().map((i) => e(i, 0, a) + e(i, 0, 'url(#g-cloth)') + L(`M${(75.5 - i * 1.1).toFixed(1)} ${100 + i * 10}Q${(80.5 - i * 1.3).toFixed(1)} ${106.5 + i * 10} ${(85.5 - i * 1.5).toFixed(1)} ${100 + i * 10}`, dk(a, 0.6), 1.1, 'opacity=".55"')).join('') + P('M69.500 147.5Q75 150 80.5 147.5L80 152Q75 154 70 152z', b, `stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"`)) + crownHair(a); }],
];

const HATS = [
  ['cap', 'Mũ lưỡi trai', 20, (a, b) => `<path d="M86 92Q86 62 115 60Q144 62 144 92z" fill="${a}"/><path d="M86 92Q68 92 58 99Q84 101 116 95z" fill="${dk(a)}"/><circle cx="115" cy="61" r="3" fill="${b}"/>`],
  ['beanie', 'Mũ len', 20, (a, b) => `<path d="M84 96Q84 58 115 56Q146 58 146 96z" fill="${a}"/><rect x="82" y="88" width="66" height="12" rx="5" fill="${dk(a)}"/><circle cx="115" cy="54" r="8" fill="${b}"/>`],
  ['witch', 'Mũ phù thuỷ', 40, (a, b) => `<ellipse cx="115" cy="88" rx="42" ry="8" fill="${dk(a)}"/><path d="M92 88L122 28L138 88z" fill="${a}"/><rect x="94" y="77" width="44" height="8" fill="${b}"/>` + star(126, 64, 5, b)],
  ['cowboy', 'Mũ cao bồi', 40, (a, b) => `<path d="M90 88Q88 60 102 58Q115 66 128 58Q142 60 140 88z" fill="${a}"/><rect x="90" y="80" width="50" height="6" fill="${b}"/><path d="M64 84Q115 106 166 84Q162 96 115 100Q68 96 64 84z" fill="${dk(a)}"/>`],
  ['beret', 'Mũ beret', 20, (a) => `<ellipse cx="110" cy="80" rx="35" ry="12" transform="rotate(-10 110 80)" fill="${a}"/><circle cx="111" cy="66" r="3.4" fill="${dk(a)}"/>`],
  ['tophat', 'Mũ chóp', 50, (a, b) => `<ellipse cx="115" cy="86" rx="36" ry="6" fill="${dk(a)}"/><rect x="96" y="40" width="38" height="46" rx="3" fill="${a}"/><rect x="96" y="72" width="38" height="8" fill="${b}"/>`],
  ['helmet', 'Mũ bảo hiểm', 30, (a, b) => `<path d="M80 100Q80 58 115 56Q150 58 150 100z" fill="${a}"/><rect x="110" y="57" width="10" height="42" fill="${b}"/><path d="M82 98Q115 104 148 98L146 105Q115 111 84 105z" fill="${dk(a)}"/>`],
  ['sunhat', 'Mũ rộng vành', 30, (a, b) => `<ellipse cx="115" cy="86" rx="50" ry="10" fill="${a}"/><path d="M92 86Q92 62 115 62Q138 62 138 86z" fill="${lt(a)}"/><rect x="92" y="78" width="46" height="7" fill="${b}"/><circle cx="135" cy="80" r="5" fill="#ff6fa5"/>`],
  ['santa', 'Mũ Noel', 30, (a) => `<path d="M86 92Q90 52 122 50Q150 54 158 82L150 84Q140 66 126 66Q138 76 142 92z" fill="${a}"/><rect x="82" y="86" width="66" height="12" rx="6" fill="#fff"/><circle cx="155" cy="84" r="7" fill="#fff"/>`],
  ['bucket', 'Mũ tai bèo', 20, (a, b) => `<path d="M92 84Q94 62 115 62Q136 62 138 84z" fill="${a}"/><path d="M78 94L92 82H138L152 94Q115 100 78 94z" fill="${dk(a)}"/><circle cx="104" cy="74" r="2.4" fill="${b}"/><circle cx="116" cy="70" r="2.4" fill="${b}"/><circle cx="127" cy="75" r="2.4" fill="${b}"/>`],
  ['bunny', 'Băng đô tai thỏ', 30, (a, b) => `<ellipse cx="100" cy="56" rx="7" ry="21" transform="rotate(-12 100 56)" fill="${a}"/><ellipse cx="130" cy="56" rx="7" ry="21" transform="rotate(12 130 56)" fill="${a}"/><ellipse cx="100" cy="57" rx="3.4" ry="14" transform="rotate(-12 100 57)" fill="${b}"/><ellipse cx="130" cy="57" rx="3.4" ry="14" transform="rotate(12 130 57)" fill="${b}"/><path d="M84 94Q115 70 146 94" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  ['crown', 'Vương miện', 50, (a, b) => `<path d="M95 86l-3-22 11 9 12-16 12 16 11-9-3 22z" fill="${a}" stroke="${dk(a)}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="115" cy="78" r="3" fill="${b}"/><circle cx="103" cy="81" r="2.2" fill="${b}"/><circle cx="127" cy="81" r="2.2" fill="${b}"/>`],
  ['chef', 'Mũ đầu bếp', 30, (a) => `<circle cx="98" cy="64" r="12" fill="${a}"/><circle cx="115" cy="56" r="14" fill="${a}"/><circle cx="132" cy="64" r="12" fill="${a}"/><rect x="92" y="64" width="46" height="24" rx="3" fill="${a}"/><path d="M92 80h46" stroke="${dk(a, 0.88)}" stroke-width="2"/>`],
  ['frog', 'Mũ ếch', 40, (a, b) => `<path d="M82 98Q80 62 115 60Q150 62 148 98Q115 86 82 98z" fill="${a}"/><circle cx="99" cy="62" r="9" fill="${a}"/><circle cx="131" cy="62" r="9" fill="${a}"/><circle cx="99" cy="61" r="5.5" fill="#fff"/><circle cx="131" cy="61" r="5.5" fill="#fff"/><circle cx="100" cy="61" r="2.6" fill="#222222"/><circle cx="130" cy="61" r="2.6" fill="#222222"/><circle cx="92" cy="80" r="3" fill="${b}"/><circle cx="138" cy="80" r="3" fill="${b}"/><path d="M106 76Q115 82 124 76" stroke="#222222" stroke-width="2" fill="none"/>`],
  ['grad', 'Mũ tốt nghiệp', 40, (a, b) => `<path d="M92 72H138V88Q115 96 92 88z" fill="${dk(a)}"/><path d="M68 66L115 50L162 66L115 82z" fill="${a}"/><path d="M115 66L152 70V90" stroke="${b}" stroke-width="2.4" fill="none"/><path d="M148 88h8l1 11h-10z" fill="${b}"/>`],
  ['wreath', 'Vòng hoa', 30, (a, b) => `<path d="M84 94Q115 70 146 94" stroke="#4c9a57" stroke-width="5" fill="none"/>` + [[86, 92], [97, 84], [109, 79.5], [121, 79.5], [133, 84], [144, 92]].map(([x, y], i) => [0, 72, 144, 216, 288].map((r) => `<circle cx="${(x + Math.sin(r / 57.3) * 4).toFixed(1)}" cy="${(y - Math.cos(r / 57.3) * 4).toFixed(1)}" r="3.4" fill="${i % 2 ? b : a}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffc83d"/>`).join('')],
  ['pirate', 'Mũ cướp biển', 50, (a, b) => `<path d="M70 92Q76 58 115 56Q154 58 160 92Q138 78 115 80Q92 78 70 92z" fill="${a}"/><path d="M72 92Q94 80 115 82Q136 80 158 92" stroke="${b}" stroke-width="3" fill="none"/><circle cx="115" cy="67" r="6" fill="#ffffff"/><rect x="111.5" y="70" width="7" height="5" rx="1" fill="#ffffff"/><circle cx="112.7" cy="67" r="1.6" fill="#222222"/><circle cx="117.3" cy="67" r="1.6" fill="#222222"/>`],
];

const FACES = [
  ['round', 'Kính tròn', 20, (a) => `<circle cx="101" cy="112" r="9.5" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><circle cx="129" cy="112" r="9.5" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><path d="M110.5 111q4.5-4 9 0M91.5 110l-9-3M138.5 110l9-3" stroke="${a}" stroke-width="2.4" fill="none"/>`],
  ['shades', 'Kính râm', 30, (a) => `<rect x="88" y="105" width="25" height="14" rx="6" fill="${a}"/><rect x="117" y="105" width="25" height="14" rx="6" fill="${a}"/><path d="M113 110h4M88 108l-6-2M142 108l6-2" stroke="${dk(a, 0.6)}" stroke-width="2.4"/><path d="M92 109l5-2M121 109l5-2" stroke="#fff" stroke-width="1.8" opacity=".7"/>`],
  ['hearts', 'Kính trái tim', 30, (a) => `<path d="M108 111h14" stroke="${dk(a)}" stroke-width="2.6"/>` + heart(101, 106, 0.95, a) + heart(129, 106, 0.95, a)],
  ['stars', 'Kính ngôi sao', 30, (a) => `<path d="M106 112h18" stroke="${dk(a)}" stroke-width="2.6"/>` + star(101, 113, 11, a) + star(129, 113, 11, a)],
  ['square', 'Kính vuông', 20, (a) => `<rect x="90" y="104" width="22" height="16" rx="2" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><rect x="118" y="104" width="22" height="16" rx="2" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><path d="M112 110h6" stroke="${a}" stroke-width="2.4"/>`],
];
const NECKS = [
  ['bell', 'Vòng cổ chuông', 20, (a) => L('M103 140Q103 158 115 159Q127 158 127 140', LINE, 7.4) + L('M103 140Q103 158 115 159Q127 158 127 140', a, 5) + `<circle cx="115" cy="165" r="6.6" fill="#ffc83d" stroke="${LINE}" stroke-width="1.4"/>` + L('M110.5 167H119.5M115 167V170', '#8a5a00', 1.4) + `<ellipse cx="112.6" cy="161.8" rx="2" ry="1.3" fill="#fff" opacity=".8"/>`],
  ['bowtie', 'Nơ cổ', 20, (a, b) => L('M103.5 139Q104 154 115 156.5Q126 154 126.5 139', LINE, 5) + L('M103.5 139Q104 154 115 156.5Q126 154 126.5 139', dk(a, 0.8), 2.6) + edge('M115 160L98 150C95 154 95 167 98 171zM115 160L132 150C135 154 135 167 132 171z', a, 1.5) + L('M109 160L101 156M109 161.5L101 165M121 160L129 156M121 161.5L129 165', '#2a1030', 1.2, 'opacity=".3"') + `<rect x="110.5" y="155" width="9" height="10.5" rx="3" fill="${b}" stroke="${LINE}" stroke-width="1.4"/>`],
  ['scarf', 'Khăn quàng', 30, (a, b) => edge('M122 156L137 158L139 191Q131 195 123 192z', a, 1.5) + L('M124 176Q131 179 138 175.5M124 184Q131 187 138.5 183.5', b, 3) + edge('M97 138C91 150 96 163 115 166C134 163 139 150 133 138C129 152 101 152 97 138z', a, 1.5) + L('M99 150Q103 158 108 161M122 162Q128 159 131 151', b, 3)],
  ['bandana', 'Khăn bandana', 20, (a, b) => edge('M99 139C100 151 106 156 115 156C124 156 130 151 131 139L137 150Q127 170 115 184Q103 170 93 150z', a, 1.5) + [[104, 158], [115, 163], [126, 158], [109, 168], [121, 168], [115, 175]].map(([x, y]) => C(x, y, 1.9, b)).join('')],
  ['pearls', 'Vòng ngọc trai', 40, (a) => Array.from({ length: 13 }, (_, i) => { const t = Math.PI * i / 12; return `<circle cx="${(115 - Math.cos(t) * 15.5).toFixed(1)}" cy="${(143 + Math.sin(t) * 19).toFixed(1)}" r="3.2" fill="${a}" stroke="${LINE}" stroke-width="1"/><circle cx="${(114.2 - Math.cos(t) * 15.5).toFixed(1)}" cy="${(142 + Math.sin(t) * 19).toFixed(1)}" r="1" fill="#fff" opacity=".8"/>`; }).join('')],
  ['phones', 'Tai nghe', 40, null],
  ['medal', 'Huy chương', 30, (a, b) => L('M103 139L115 180L127 139', LINE, 7) + L('M103 139L115 180L127 139', a, 4.8) + `<circle cx="115" cy="187" r="9.4" fill="#f2c230" stroke="${LINE}" stroke-width="1.5"/>` + star(115, 187, 5.8, b)],
  ['tag', 'Dây chuyền thẻ tên', 20, (a) => L('M106 141Q107 164 115 170Q123 164 124 141', LINE, 2.8) + L('M106 141Q107 164 115 170Q123 164 124 141', '#b9bec8', 1.4) + edge('M115 168C122.5 168 122.5 185 115 185C107.5 185 107.5 168 115 168z', a, 1.4) + L('M112 176.5a3 3 0 0 0 6 0', '#ffffff', 1.4) + C(112.5, 173.5, .9, '#ffffff') + C(117.5, 173.5, .9, '#ffffff')],
  ['tie', 'Cà vạt', 20, (a, b) => L('M103.5 139Q104 154 115 156.5Q126 154 126.5 139', LINE, 5) + L('M103.5 139Q104 154 115 156.5Q126 154 126.5 139', dk(a, 0.8), 2.6) + `<g transform="translate(0 -2)">${edge('M109.5 155H120.5L118.5 163L124 190L115 200L106 190L111.5 163z', a, 1.4) + L('M110 173L120.5 177M108.5 183L122 188', b, 2.4)}</g>`],
  ['lei', 'Vòng hoa cổ', 30, (a, b) => [[95, 143], [96, 153], [101, 162], [110, 167], [120, 167], [129, 162], [134, 153], [135, 143]].map(([x, y], i) => [0, 72, 144, 216, 288].map((r) => `<circle cx="${(x + Math.sin(r / 57.3) * 4).toFixed(1)}" cy="${(y - Math.cos(r / 57.3) * 4).toFixed(1)}" r="3.6" fill="${i % 2 ? b : a}" stroke="${LINE}" stroke-width=".6"/>`).join('') + C(x, y, 2.4, '#ffc83d')).join('')],
];
const ACCC = ['black', 'red', 'pink', 'blue', 'gold', 'purple'];
FACES.push(
  ['goggle', 'Kính bơi', 30, (a) => `<path d="M81 111H88M142 111H149" stroke="${dk(a)}" stroke-width="5"/><path d="M111 109h8" stroke="${a}" stroke-width="4"/><rect x="87" y="101" width="26" height="19" rx="9" fill="${a}"/><rect x="117" y="101" width="26" height="19" rx="9" fill="${a}"/><rect x="90.5" y="104.5" width="19" height="12" rx="6" fill="#8fd3ff" opacity=".96"/><rect x="120.5" y="104.5" width="19" height="12" rx="6" fill="#8fd3ff" opacity=".96"/><path d="M94 109l4-2.5M124 109l4-2.5" stroke="#fff" stroke-width="1.8" opacity=".8"/>`],
  ['patch', 'Bịt mắt hải tặc', 20, (a) => `<path d="M82 100L148 104" stroke="${a}" stroke-width="3"/><path d="M117 102H142C143 116 136 124 129 124C122 124 117 114 117 102z" fill="${a}"/>`],
  ['mono', 'Kính một mắt', 30, (a) => `<circle cx="129" cy="112" r="10.5" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.8"/><path d="M138 118Q148 132 142 146" stroke="${a}" stroke-width="1.6" fill="none"/>`],
  ['stache', 'Ria mép', 10, (a) => `<path d="M115 125Q106 119 100 126Q95 131 90 126Q92 136 102 134Q111 133 115 127Q119 133 128 134Q138 136 140 126Q135 131 130 126Q124 119 115 125z" fill="${a}"/>`],
  ['mask', 'Khẩu trang', 10, (a) => `<path d="M94 122Q115 114 136 122V136Q132 146 115 147Q98 146 94 136z" fill="${a}"/><path d="M94 125L82 118M136 125L148 118M95 135L84 134M135 135L146 134" stroke="${dk(a)}" stroke-width="2"/><path d="M100 128Q115 124 130 128M100 135Q115 132 130 135" stroke="${dk(a)}" stroke-width="1.4" fill="none"/>`],
);
const SKINS = [
  ['orange', 'Mướp cam', 0, '#f4a259', '#d9822b', '#fde8d0', '#f7b6b6'],
  ['snow', 'Trắng tuyết', 20, '#f7f5f2', '#dcd6cf', '#ffffff', '#f7c6c6'],
  ['ebony', 'Mun đen', 30, '#3a3a3f', '#26262a', '#5d5d63', '#c98b8b'],
  ['ash', 'Xám tro', 20, '#a3a9b0', '#7d838a', '#e6e8eb', '#f2b8b8'],
  ['cream', 'Kem sữa', 20, '#f3e1c0', '#d9be93', '#fff6e6', '#f7c3b8'],
  ['choco', 'Nâu socola', 30, '#8d5a3b', '#6b412a', '#d9b89c', '#e9a3a3'],
  ['lemon', 'Vàng chanh', 30, '#f6d365', '#ddb03b', '#fff3c8', '#f7b6b6'],
  ['peach', 'Hồng đào', 40, '#ffb3c7', '#ef8fab', '#ffe4ec', '#ff8fab'],
  ['lavender', 'Tím lavender', 40, '#c3a6ff', '#a184e6', '#efe6ff', '#f7b6d9'],
  ['mint', 'Xanh bạc hà', 40, '#9ee6c9', '#6fcaa8', '#e6fbf2', '#f7b6b6'],
  ['sky', 'Xanh trời', 40, '#9cc9ff', '#6fa8eb', '#e6f2ff', '#f7b6c6'],
  ['ocean', 'Xanh biển', 50, '#4c7bd9', '#3961b8', '#cfe0ff', '#f2a7c0'],
  ['fire', 'Đỏ lửa', 50, '#e5674d', '#c24c35', '#fdd9cf', '#f7b6b6'],
  ['clay', 'Cam đất', 20, '#c97a40', '#a85f2b', '#f3d7bd', '#f0a8a0'],
  ['smoke', 'Xám khói', 30, '#6f7b8a', '#566170', '#d3d9e0', '#e9a9b5'],
  ['goldfur', 'Vàng kim', 50, '#e8b923', '#c4950f', '#fdeeb5', '#f7b6b6'],
  ['silver', 'Bạc ánh', 40, '#cfd6de', '#aab4bf', '#f4f6f8', '#f2b6c2'],
  ['lime', 'Xanh lá non', 40, '#9fd36b', '#7bb447', '#ecf9dc', '#f7b6b6'],
  ['magenta', 'Hồng cánh sen', 50, '#ff6fae', '#e04c90', '#ffe0ef', '#ffb3d1'],
  ['indigo', 'Tím than', 50, '#5b4b8a', '#463973', '#d8d0f0', '#e8a7c8'],
];

SKINS.unshift(['tux', 'Xám khoang trắng', 0, '#786e6c', '#786e6c', '#ece5dc', '#c4867d']);
SKINS.push(
  ['tuxblack', 'Đen khoang trắng', 20, '#37353b', '#37353b', '#fdfbf7', '#c98a7e'],
  ['siam', 'Xiêm', 40, '#c9ab8c', '#8a6a52', '#fff5e6', '#8a6a52'],
  ['tiger', 'Vằn hổ', 40, '#e8923a', '#6b3517', '#fff1dc', '#f2b0a0'],
  ['gray2', 'Mướp xám', 20, '#9b948c', '#5f5a55', '#f4efe8', '#e3aaa0'],
  ['rosegold', 'Vàng hồng', 50, '#e8b4a0', '#cf9180', '#fff1ea', '#f39c9c'],
  ['galaxy', 'Ngân hà', 50, '#3d3a7c', '#8f7ff0', '#cfc8ff', '#ff9fd0'],
);
const EYES = [['amber', 'Hổ phách', 0, '#f0a020'], ['blue', 'Xanh dương', 10, '#4aa3f0'], ['green', 'Xanh lá', 10, '#5cbf5f'], ['brown', 'Nâu hạt dẻ', 10, '#a8683a'], ['gray', 'Xám bạc', 20, '#a9b4c0'], ['teal', 'Ngọc lam', 20, '#24bfae'], ['pink', 'Hồng đào', 20, '#ff86ae'], ['violet', 'Tím mộng', 30, '#9a6df0'], ['red', 'Đỏ ruby', 30, '#e5484d'], ['gold', 'Vàng ròng', 30, '#ffd23c'], ['night', 'Đêm sâu', 20, '#3a3f66'], ['lime', 'Xanh chanh', 20, '#b4dc3c']];

const TAG = /<(path|circle|ellipse|rect|polygon)\b([^>]*?)\/>/g;
const ink = (s) => {
  const under = s.replace(TAG, (m, t, at) => {
    const none = /fill="none"/.test(at) || /fill="rgba/.test(at) || !/fill="/.test(at);
    const sw = /stroke="/.test(at) ? +(at.match(/stroke-width="([\d.]+)"/) || [0, 1])[1] : 0;
    const rest = at.replace(/\s(fill|stroke|stroke-width|opacity|stroke-linejoin)="[^"]*"/g, '');
    return `<${t}${rest} fill="${none ? 'none' : LINE}" stroke="${LINE}" stroke-width="${(sw + 2.8).toFixed(1)}" stroke-linejoin="round"/>`;
  }).replace(/<text[\s\S]*?<\/text>/g, '');
  let k = 0;
  return under + s.replace(TAG, (m) => (/fill="#(?!fff"|222)/.test(m) && !/r="[1-4](\.\d+)?"/.test(m) && k++ < 8 ? m + m.replace(/fill="[^"]*"/, 'fill="url(#g-cloth)"').replace(/\sstroke(-width)?="[^"]*"/g, '') : m));
};
const lens = (s) => `<g transform="translate(115 110) scale(1.2 1.24) translate(-115 -112)">${s}</g>`;

const items = [];
const add = (x) => items.push({ price: 0, draw: () => '', ...x });
const two2 = (n, ka, kb, two) => `${n} ${cn(ka)}${two ? ' ' + cn(kb) : ''}`;
const HIGH = '#f4f0f0', PHONE = '#3f3d44';
add({ id: 'st-top', cat: 'top', name: 'Áo khoác Cá Con', jk: 1, patch: 1, c: '#f3b63c', trim: '#fbeccb', sl: [90, '#f3b63c', '#eaa838'], pat: () => '' });
add({ id: 'st-bottom', cat: 'bottom', name: 'Quần túi hộp kaki', kind: 'pt', c: '#8a7c6b', pat: () => '' });
add({ id: 'st-shoes', cat: 'shoes', name: 'Giày cổ cao đỏ', kind: 'art', c: [HIGH, '#c64f45'] });
add({ id: 'st-neck', cat: 'neck', name: 'Tai nghe đỏ', tag: 1, ph: [PHONE, '#c9463f', '#c4c3c8'], box: '166 419 378 268', draw: null });
TOPS.forEach(([k, name, price, two, sl, fn, col, low, art], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 3 + j) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `top-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'top', name: two2(name, ka, kb, two), price, c: k === 'overall' ? b : a, sl: sl(a, b), pat: () => fn(a, b), col: col && (() => col(a, b)), low: low && (() => low(a, b)), back: k === 'hero' ? () => CAPE(b) : null, ...(art ? art(a, b) : {}) });
  }
});
BOTTOMS.forEach(([k, name, price, two, kind, fn, hem2], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 5 + j * 2 + 2) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `bot-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'bottom', name: two2(name, ka, kb, two), price, kind, c: a, pat: () => fn(a, b), hem: hem2 && hem2(a, b) });
  }
});
SHOES.forEach(([k, name, price, two, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 4 + j * 3) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `shoe-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'shoes', name: two2(name, ka, kb, two), price, kind: fn ? 'foot' : 'art', cut: { run: 257, slipon: 257, catsl: 257, bunnysl: 257, boot: 240, rainb: 240, skate: 240, sock: 240 }[k] || 0, over: ['boot', 'rainb', 'skate'].includes(k), tuck: k === 'sock', c: [kb === 'white' || kb === 'beige' ? HIGH : lt(b), a], foot: fn && (() => fn(a, b)) });
  }
});
const TUCKED = {
  afro: (a) => curls([[77, 98, 8.5], [153, 98, 8.5], [82, 88, 9], [148, 88, 9], [91, 95, 7.5], [139, 95, 7.5], [101, 92, 7], [129, 92, 7], [110, 91, 6.5], [120, 91, 6.5]], a),
  curly: (a) => curls([[81, 98, 8], [149, 98, 8], [85, 89, 8], [145, 89, 8], [96, 92, 6.5], [134, 92, 6.5], [106, 90, 6.5], [124, 90, 6.5], [115, 90, 6.5]], a),
  spiky: crownHair,
  bun: crownHair,
  mohawk: () => '',
  tuft: () => ''
};
HAIRS.forEach(([k, name, price, fn, under], i) => {
  for (let j = 0; j < 5; j++) {
    const a = HAIRC[(i * 2 + j) % HAIRC.length];
    const b = HAIRC[(i * 2 + j + 5) % HAIRC.length];
    add({ id: `hair-${k}-${a}`, cat: 'hair', name: `${name} ${cn(a)}`, price, draw: () => fn(c(a), c(b)), tucked: TUCKED[k] && (() => TUCKED[k](c(a))), under: under && (() => under(c(a), c(b))) });
  }
});
const HATCUT = { cap: [29, 84], beanie: [33, 88], witch: [60, 86], cowboy: [60, 82], beret: [34, 82], tophat: [40, 86], helmet: [36, 90], sunhat: [60, 84], santa: [34, 88], bucket: [40, 86], chef: [30, 84], frog: [34, 84], grad: [44, 84], pirate: [46, 84] };
HATS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 4; j++) {
    const [a, b] = k === 'crown' ? [['gold', 'red'], ['silver', 'blue'], ['rose', 'purple'], ['gold', 'green']][j]
      : k === 'santa' ? [['red'], ['green'], ['blue'], ['pink']][j]
        : k === 'frog' ? [['green', 'pink'], ['mint', 'pink'], ['teal', 'peach'], ['yellow', 'orange']][j]
          : k === 'pirate' || k === 'grad' ? [['black', 'gold'], ['navy', 'gold'], ['wine', 'gold'], ['purple', 'yellow']][j]
            : PAIRS[(i * 2 + j) % PAIRS.length];
    add({ id: `hat-${k}-${a}${k === 'crown' ? '-' + b : ''}`, cat: 'hat', name: `${name} ${cn(a)}`, price, draw: () => (k === 'helmet' ? `<g transform="translate(0 -5)">${ink(fn(c(a), b ? c(b) : '#fff'))}</g>` : ink(fn(c(a), b ? c(b) : '#fff'))), cut: HATCUT[k] });
  }
});
FACES.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 6; j++) {
    const a = ACCC[(i + j) % ACCC.length];
    add({ id: `acc-${k}-${a}`, cat: 'acc', name: `${name} ${cn(a)}`, price, draw: () => (k === 'stache' || k === 'mask' ? ink(fn(c(a))) : lens(ink(fn(c(a))))) });
  }
});
NECKS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 6; j++) {
    const a = ACCC[(i + 5 + j) % ACCC.length];
    const b = ['white', 'yellow', 'white', 'yellow', 'white', 'yellow'][j];
    add({ id: `acc-${k}-${a}`, cat: 'neck', name: `${name} ${cn(a)}`, price, draw: fn && (() => fn(c(a), c(b))), ph: fn ? null : [PHONE, c(a), b === 'white' ? '#e6e8ec' : c(b)], box: fn ? null : '166 419 378 268' });
  }
});
const HBOX = { balloon: '413 101 494 350', lolly: '475 290 327 232', tea: '448 321 386 274', cone: '405 266 475 337', bouquet: '412 295 464 329', wand: '422 216 451 320', rod: '495 190 486 345', flag: '527 266 430 305', umbrella: '351 128 592 420', mic: '456 373 354 251', sword: '350 200 588 417', camera: '518 373 254 180' };
HANDS.forEach(([k, name, price, two, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 3 + j * 2 + 1) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `hand-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'hand', name: two2(name, ka, kb, two), price, draw: () => fn(a, b), box: HBOX[k] });
  }
});
EYES.forEach(([id, name, price, iris]) => add({ id: 'eye-' + id, cat: 'eye', name, price, iris }));
SKINS.forEach(([id, name, price, fur, stripe, belly, earin]) => add({ id: 'skin-' + id, cat: 'skin', name, price, fur, stripe, belly, earin }));

export const ITEMS = items;
export const ITEM = Object.fromEntries(items.map((x) => [x.id, x]));
export const SHOP_CATS = [['top', 'Áo', '👕'], ['bottom', 'Quần váy', '👖'], ['shoes', 'Giày dép', '👟'], ['hat', 'Mũ', '🎩'], ['hair', 'Kiểu tóc', '💇'], ['acc', 'Kính mặt nạ', '🕶️'], ['neck', 'Đồ đeo cổ', '🎧'], ['hand', 'Cầm tay', '🎈'], ['eye', 'Màu mắt', '👁️'], ['skin', 'Màu lông', '🎨']];
export const LAYERS = ['top', 'bottom', 'shoes', 'hair', 'hat', 'acc', 'neck', 'hand'];
export const STARTER = { top: 'st-top', bottom: 'st-bottom', shoes: 'st-shoes', neck: 'st-neck', eye: 'eye-amber', skin: 'skin-tux' };
export const FIXED = ['skin', 'eye'];
export function wearOf(w) {
  const out = { ...STARTER };
  for (const [k, v] of Object.entries(w || {})) if (!ITEM[v]) { if (!FIXED.includes(k) && !(k === 'acc' && out[k])) out[k] = null; }
  for (const v of Object.values(w || {})) if (ITEM[v]) out[ITEM[v].cat] = v;
  return out;
}

const NUDE = { top: null, bottom: null, shoes: null, neck: null, hand: null };
const outfit = (w) => Object.fromEntries(LAYERS.map((k) => [k, ITEM[w[k]] && ITEM[w[k]].cat === k ? ITEM[w[k]] : null]));
function tint(svg, w) {
  const s = ITEM[w.skin], t = ITEM[w.top], V = { fur: s.fur, stripe: s.stripe === s.fur ? 'transparent' : s.stripe, belly: s.belly, earin: s.earin, iris: ITEM[w.eye].iris, sleeve: t && t.sl[0] > 60 ? t.sl[1] : s.fur, cuff: t && t.sl[0] > 60 ? t.sl[2] || t.sl[1] : s.fur };
  for (const k in V) svg.style.setProperty('--' + k, V[k]);
}
let seq = 0;
export function applyOutfit(svg, wear, bare = false) {
  if (!svg) return false;
  const full = wearOf(wear), w = bare ? { ...full, ...NUDE, hat: null } : full;
  const n = svg._pose || 1;
  const key = n + JSON.stringify(w);
  if (svg._ofKey === key) return false;
  svg._ofKey = key;
  if (!svg._ofId) svg._ofId = ++seq;
  const o = outfit(w);
  const box = svg.querySelector('.p-fig');
  const last = [...box.children].find((x) => !x.classList.contains('fresh'));
  clearTimeout(svg._swap);
  [...box.children].forEach((x) => x !== last && x.remove());
  svg._turn = (svg._turn || 0) + 1;
  box.insertAdjacentHTML('afterbegin', figure(n, o, `f${svg._ofId}t${svg._turn}`));
  if (last) {
    const next = box.firstElementChild;
    next.classList.add('fresh');
    svg._swap = setTimeout(() => { next.classList.remove('fresh'); last.remove(); }, 48);
  }
  if (!poseReady(n)) {
    const show = () => box.classList.remove('wait');
    box.classList.add('wait');
    loadPose(n).then(show, show);
  }
  svg._lay = null;
  svg.setAttribute('data-pose', n);
  tint(svg, w);
  for (const k of ['hat', 'hand', 'shoes', 'hair']) svg.classList.toggle('has-' + k, !!o[k]);
  return true;
}

const THUMB = { top: '62 402 584 416', bottom: '74 744 560 398', shoes: '132 862 448 318', hair: '76 -20 558 396', hat: '34 -150 640 454', acc: '172 128 366 260', neck: '160 396 390 288', hand: '330 70 604 430', eye: '206 160 298 212', skin: '64 34 580 412' };
const DROP = { top: '.p-head, .p-tail, .p-leg, .p-foot, .of-shoes, .of-bottom', bottom: '.p-head, .p-tail, .p-nude, .arm-l, .arm-r', shoes: '.p-head, .p-tail, .p-nude, .arm-l, .arm-r', hand: '.p-head, .of-back, .p-tail, .p-nude, .p-leg, .p-foot, .of-shoes, .arm-l, .p-ba, .of-sl, .p-hr > :not(.of-hand)', neck: '.p-head, .p-tail, .p-leg, .p-foot, .arm-l, .arm-r' };
const holder = typeof document === 'undefined' ? null : document.createElement('div');
const cached = {};
export function thumbSvg(it) {
  if (cached[it.id]) return cached[it.id];
  const w = wearOf({ ...NUDE, [it.cat]: it.id });
  holder.innerHTML = `<svg viewBox="${it.box || THUMB[it.cat]}" class="shop-thumb th-${it.cat}" preserveAspectRatio="xMidYMid slice">${figure(1, outfit(w), 'x', 'art')}</svg>`;
  const svg = holder.firstElementChild;
  tint(svg, w);
  svg.querySelectorAll(DROP[it.cat] || '.p-body').forEach((n) => n.remove());
  svg.querySelectorAll('.dec, .p-listen, .p-dirt, .p-ill, .p-earfold, .p-tail2, .p-eyes-happy, .p-eyes-sleep, .p-mouth-joy, .p-mouth-sad, .p-mouth-talk, .p-thermo, .p-blush, .p-tabby:not(.keep)').forEach((n) => (it.cat === 'skin' && n.classList.contains('p-tabby') ? 0 : n.remove()));
  svg.querySelectorAll('g:empty').forEach((n) => n.remove());
  return (cached[it.id] = holder.innerHTML.replace(/>\s+</g, '><').replace(/(["#])(ce\d|pl|pr|tp|hd|wb|ph|ft|bt|hc)x\b/g, `$1$2x${it.id}`));
}
