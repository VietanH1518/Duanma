import { LINE, ARM, COAT, PANTS, SHORTS, SKIRT, sleeve, pair, CAT_BODY } from './cat.js';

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
const cap = (a) => `<path d="M86 98Q88 76 115 76Q142 76 144 98Q130 88 115 88Q100 88 86 98z" fill="${a}"/>`;

const R = (x, y, w, h, f, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (d, s, w = 2, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const edge = (d, f, w = 1.6) => P(d, f) + P(d, 'url(#g-cloth)') + L(d, LINE, w);
const hem = (a) => R(74, 208, 82, 14, dk(a)) + L('M78 208Q115 213 152 208', LINE, 1.2, 'opacity=".5"');
const folds = L('M92 178q6 6 5 16M138 176q-6 7-5 18M100 204q6-3 8-9', '#2a1030', 1.6, 'opacity=".22"');
const buttons = (f, ys = [162, 176, 190, 204]) => ys.map((y) => C(115, y, 2.3, f)).join('');
const TEE = '#fdfcf8';
const fish = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})">${edge('M-9 0C-4-7 5-6 9-1L15-5L14 1L15 7L9 2C4 7-5 6-9 0z', f, 1.2)}<circle cx="-3.5" cy="-1.4" r="1.3" fill="#1d2b3a"/></g>`;
const varsity = (a, b, trim) => R(74, 140, 82, 84, a) + P('M103 146H128L124 222H98C100 196 101 170 103 146z', TEE) + L('M103 146C101 172 100 196 98 222M128 146C127 172 126 196 124 222', LINE, 1.5)
  + R(74, 206, 25, 16, a) + R(123.5, 206, 34, 16, a) + L('M74 206H99M124 206H156', LINE, 1.2) + L('M74 211.5H98.5M124.5 211.5H156', trim, 2.4)
  + [162, 180, 198].map((y) => C(97.5, y, 1.9, '#e9e4d6') + C(128.5, y, 1.9, '#e9e4d6')).join('') + L('M84 203L89 191M147 205L143 196', trim, 3.2) + L('M104 180q4 8 3 20M119 172q-3 8-2 16', '#2a1030', 1.2, 'opacity=".18"') + b;

const TOPS = [
  ['tee', 'Áo thun', 10, false, (a) => [42, a, dk(a)], (a) => R(74, 140, 82, 84, a) + folds + L('M101 153Q115 163 129 153', dk(a), 3)],
  ['stripe', 'Áo sọc', 20, true, (a, b) => [88, a, b], (a, b) => R(74, 140, 82, 84, a) + [158, 170, 182, 194, 206].map((y) => L(`M74 ${y}Q115 ${y + 6} 156 ${y}`, b, 5)).join('')],
  ['sweater', 'Áo len', 30, false, (a) => [90, a, dk(a)], (a) => R(74, 140, 82, 84, a) + [168, 182, 196].map((y) => L(`M74 ${y}${Array.from({ length: 14 }, (_, i) => `l3 ${i % 2 ? 5 : -5} 3 ${i % 2 ? -5 : 5}`).join('')}`, lt(a), 2.4)).join('') + hem(a)],
  ['hoodie', 'Áo hoodie', 40, false, (a) => [90, a, dk(a)], (a) => R(74, 140, 82, 84, a) + P('M99 190H131L138 208H92z', dk(a)) + L('M99 190H131L138 208', LINE, 1, 'opacity=".5"') + L('M108 158V178M122 158V178', '#ffffff', 2.2) + C(108, 179, 2.2, '#ffffff') + C(122, 179, 2.2, '#ffffff') + hem(a), (a) => edge('M90 158C84 146 100 144 115 144C130 144 146 146 140 158C132 166 98 166 90 158z', dk(a, 0.9))],
  ['overall', 'Áo yếm', 30, true, (a, b) => [42, b, dk(b)], (a, b) => R(74, 140, 82, 84, b) + P('M98 172H132V222H98zM74 200H156V222H80z', a) + L('M102 146V174M128 146V174', a, 6) + C(102, 176, 2.6, '#ffd166') + C(128, 176, 2.6, '#ffd166') + R(107, 182, 16, 12, dk(a), 3) + L('M98 172H132', LINE, 1, 'opacity=".5"')],
  ['dress', 'Váy xoè', 40, false, (a) => [40, a, '#ffffff'], (a) => R(74, 140, 82, 84, a) + L('M103 154Q115 164 127 154', '#ffffff', 3) + R(74, 190, 82, 7, dk(a)), null, (a) => { const d = 'M85 196H145L162 240Q115 256 68 240z'; return edge(d, lt(a)) + L('M97 200L88 243M108 200L104 247M122 200L126 247M133 200L142 243', '#2a1030', 1.4, 'opacity=".2"') + L('M70 236Q115 251 160 236', '#ffffff', 2.4); }],
  ['dots', 'Áo chấm bi', 20, true, (a) => [42, a, dk(a)], (a, b) => R(74, 140, 82, 84, a) + [160, 174, 188, 202].map((y, r) => [0, 1, 2, 3, 4].map((i) => C(86 + i * 14 + (r % 2) * 7, y, 3.4, b)).join('')).join('') + L('M101 153Q115 163 129 153', dk(a), 3)],
  ['plaid', 'Áo caro', 30, true, (a, b) => [90, a, b], (a, b) => R(74, 140, 82, 84, a) + [86, 102, 122, 138].map((x) => R(x, 140, 6, 84, b, 0, 'opacity=".5"')).join('') + [160, 178, 196].map((y) => R(80, y, 70, 6, b, 0, 'opacity=".5"')).join('') + L('M115 150V222', LINE, 1.2) + buttons('#fdf6e3'), (a) => edge('M96 150L115 162L104 172L92 158zM134 150L115 162L126 172L138 158z', a, 1.3)],
  ['vest', 'Áo vest', 50, true, (a) => [90, a, dk(a)], (a, b) => R(74, 140, 82, 84, a) + P('M99 146L115 194L131 146z', '#ffffff') + P('M111 158h8l4 22-8 10-8-10z', b) + P('M110 154h10l-2 7h-6z', dk(b)) + P('M98 146L115 196L104 186L90 170L96 164L88 160z', dk(a, 0.9)) + P('M132 146L115 196L126 186L140 170L134 164L142 160z', dk(a, 0.9)) + L('M98 146L115 196L132 146', LINE, 1.2) + L('M115 196V222', LINE, 1.2) + C(119, 202, 2, '#ffd166') + C(119, 211, 2, '#ffd166') + P('M130 178l7-2 1 5-7 2z', b)],
  ['jersey', 'Áo đấu', 30, true, (a, b) => [42, b, a], (a, b) => R(74, 140, 82, 84, a) + R(74, 140, 14, 84, b) + R(142, 140, 14, 84, b) + L('M103 153L115 164L127 153', b, 3.4) + `<text x="115" y="200" text-anchor="middle" font-size="26" font-weight="800" font-family="system-ui,sans-serif" fill="${b}">10</text>`],
  ['heart', 'Áo trái tim', 20, true, (a) => [42, a, dk(a)], (a, b) => R(74, 140, 82, 84, a) + folds + heart(115, 176, 1.15, b) + L('M101 153Q115 163 129 153', dk(a), 3)],
  ['puffer', 'Áo phao', 40, false, (a) => [90, a, dk(a)], (a) => R(74, 140, 82, 84, a) + [166, 180, 194, 208].map((y) => L(`M74 ${y}Q98 ${y + 5} 115 ${y}Q132 ${y + 5} 156 ${y}`, LINE, 1.3, 'opacity=".6"') + L(`M84 ${y - 9}Q98 ${y - 6} 108 ${y - 9}`, '#ffffff', 2.6, 'opacity=".35"')).join('') + L('M115 150V222', '#e9e4d6', 2.4), (a) => edge('M91 158C88 146 142 146 139 158C130 165 100 165 91 158z', dk(a, 0.92))],
  ['varsity', 'Áo khoác bóng chày', 40, true, (a, b) => [90, b, a], (a, b) => varsity(a, heart(140, 176, 0.5, b), b)],
  ['denim', 'Áo khoác bò', 40, false, (a) => [90, a, dk(a)], (a) => R(74, 140, 82, 84, a) + P('M104 146H126V222H104z', TEE) + L('M104 146V222M126 146V222', LINE, 1.4) + L('M74 172H103M127 172H156M92 172V206M138 172V206', '#ffd9a0', 1.3, 'stroke-dasharray="3 2.4"') + R(84, 176, 14, 11, dk(a, 0.9), 2) + R(132, 176, 14, 11, dk(a, 0.9), 2) + [160, 184, 200].map((y) => C(100.5, y, 1.8, '#f2c230')).join('') + L('M74 211H103M127 211H156', dk(a), 3), (a) => edge('M96 149L108 158L100 170L88 158zM134 149L122 158L130 170L142 158z', dk(a, 0.92), 1.3)],
  ['rain', 'Áo mưa', 40, false, (a) => [90, a, lt(a)], (a) => R(74, 140, 82, 84, a) + L('M115 150V222', LINE, 1.3) + [170, 186, 202].map((y) => L(`M109 ${y}H121`, '#8d5a3b', 3.4) + C(109, y, 1.8, '#ffffff') + C(121, y, 1.8, '#ffffff')).join('') + L('M84 204H102M128 204H146', LINE, 1.2), (a) => edge('M88 158C80 142 100 144 115 144C130 144 150 142 142 158C132 168 98 168 88 158z', lt(a)), (a) => edge('M84 208H146L152 230Q115 240 78 230z', a) + L('M115 212V234', LINE, 1.2)],
  ['aodai', 'Áo dài', 50, true, (a, b) => [90, a, b], (a, b) => R(74, 140, 82, 84, a) + L('M115 153Q124 166 141 168', b, 2.4) + [[118, 157], [127, 164], [138, 167]].map(([x, y]) => C(x, y, 1.9, b)).join('') + [[100, 186], [126, 196]].map(([x, y]) => star(x, y, 6, b)).join(''), (a) => edge('M102 150H128V158Q115 164 102 158z', a, 1.3), (a, b) => edge('M87 204H143L148 252Q115 262 82 252z', a) + [[98, 226], [116, 240], [132, 224]].map(([x, y]) => star(x, y, 6, b)).join('') + L('M83 248Q115 258 147 248', b, 2.4)],
  ['kimono', 'Áo yukata', 50, true, (a, b) => [90, a, b, 23], (a, b) => R(74, 140, 82, 84, a) + P('M98 146L124 200L116 204L90 150z', '#ffffff') + P('M134 146L104 204L112 206L141 150z', b) + R(74, 190, 82, 14, b) + R(108, 188, 14, 18, dk(b), 2) + [[92, 176], [138, 182]].map(([x, y]) => star(x, y, 4, b)).join(''), null, (a, b) => edge('M85 204H145L150 250Q115 258 80 250z', a) + L('M120 206Q122 232 112 254', LINE, 1.3) + [[96, 224], [134, 236], [104, 244]].map(([x, y]) => star(x, y, 5, b)).join('')],
  ['tank', 'Áo ba lỗ', 10, true, () => [0], (a, b) => R(74, 140, 82, 84, a) + P('M74 140H92C90 160 88 172 82 180zM150 140H138C140 160 142 172 148 180z', 'var(--fur)') + L('M92 144C91 162 88 174 82 181M138 144C139 162 142 174 148 181', b, 3) + L('M102 153Q115 168 128 153', b, 3) + folds],
  ['polo', 'Áo polo', 20, true, (a, b) => [42, a, b], (a, b) => R(74, 140, 82, 84, a) + R(74, 184, 82, 7, b) + L('M115 158V176', LINE, 1.2) + C(115, 166, 1.6, '#ffffff') + C(115, 173, 1.6, '#ffffff') + P('M129 170l5-3 5 3-5 4z', b), (a, b) => edge('M97 150L115 161L106 168L93 157zM133 150L115 161L124 168L137 157z', b, 1.3)],
  ['bomber', 'Áo khoác gió', 40, true, (a, b) => [90, b, a], (a, b) => R(74, 140, 82, 84, a) + R(74, 160, 82, 12, b) + R(74, 172, 82, 4, '#ffffff') + L('M115 148V222', '#e9e4d6', 2.6) + L('M90 200L98 190M140 200L132 190', LINE, 1.8) + hem(a), (a) => edge('M93 157C90 147 140 147 137 157C130 163 100 163 93 157z', a)],
  ['hero', 'Bộ siêu nhân', 50, true, (a) => [90, a, dk(a)], (a, b) => R(74, 140, 82, 84, a) + P('M99 164H131L136 174L115 196L94 174z', b) + star(115, 177, 9, a) + R(74, 206, 82, 8, b) + R(109, 204, 12, 12, '#f2c230', 2), (a, b) => edge('M92 156Q115 170 138 156L141 166Q115 178 89 166z', b)],
];
const CAPE = (b) => edge('M92 152Q70 190 64 246Q90 258 115 252Q140 258 166 246Q160 190 138 152z', b) + L('M84 176Q78 210 76 246M146 176Q152 210 154 246', '#2a1030', 1.6, 'opacity=".25"');

const LEG_FOLD = L('M94 222q6 5 14 3M136 224q-6 5-14 3M92 240q8 5 16 2M138 242q-8 4-16 1', '#2a1030', 1.6, 'opacity=".25"');
const BOTTOMS = [
  ['cargo', 'Quần túi hộp', 30, false, PANTS, (a) => LEG_FOLD + [[78, 222], [137, 222]].map(([x, y]) => R(x, y, 15, 18, dk(a, 0.94), 2, `stroke="${LINE}" stroke-width="1.1"`) + R(x - 1, y - 1, 17, 6, dk(a, 0.86), 2, `stroke="${LINE}" stroke-width="1.1"`)).join('') + L('M77 249Q93 255 109 249M121 249Q137 255 153 249', LINE, 1.4)],
  ['jeans', 'Quần bò', 20, false, PANTS, (a) => LEG_FOLD + L('M115 208V226M88 212q6 6 11 0M131 212q5 6 11 0', '#ffd9a0', 1.3, 'stroke-dasharray="3 2.2"') + R(70, 246, 90, 14, lt(a)) + L('M76 246Q93 252 109 246M121 246Q137 252 154 246', LINE, 1.2)],
  ['ripped', 'Quần bò rách', 30, false, PANTS, (a) => LEG_FOLD + [[94, 234], [131, 230]].map(([x, y]) => P(`M${x - 6} ${y}Q${x} ${y - 5} ${x + 6} ${y}Q${x} ${y + 6} ${x - 6} ${y}z`, 'var(--fur)') + L(`M${x - 5} ${y - 1}l10 0M${x - 4} ${y + 2}l8 0`, '#ffffff', 1)).join('') + L('M115 208V226', '#ffd9a0', 1.3, 'stroke-dasharray="3 2.2"')],
  ['jogger', 'Quần thể thao', 20, true, PANTS, (a, b) => L('M83 206C79 224 79 240 82 254M147 206C151 224 151 240 148 254', b, 4.4) + LEG_FOLD + L('M110 206v10M120 206v12', '#ffffff', 1.8) + L('M78 251Q93 257 109 251M121 251Q137 257 152 251', dk(a), 4)],
  ['plaidp', 'Quần kẻ caro', 30, true, PANTS, (a, b) => [88, 102, 124, 138].map((x) => R(x, 200, 5, 60, b, 0, 'opacity=".5"')).join('') + [212, 228, 244].map((y) => R(78, y, 74, 5, b, 0, 'opacity=".5"')).join('')],
  ['stripep', 'Quần ngủ sọc', 20, true, PANTS, (a, b) => [86, 95, 104, 120, 129, 138].map((x) => R(x, 200, 3.4, 60, b)).join('') + LEG_FOLD],
  ['suitp', 'Quần âu', 30, false, PANTS, (a) => L('M100 208V252M130 208V252', dk(a, 0.8), 1.6) + R(80, 200, 70, 7, '#3a2a22') + R(110, 200, 10, 8, '#f2c230', 1)],
  ['short', 'Quần đùi', 10, true, SHORTS, (a, b) => L('M82 232Q99 240 114 234M117 234Q132 240 148 232', b, 3.4) + L('M111 206v9M119 206v10', '#ffffff', 1.8)],
  ['sportsh', 'Quần bóng rổ', 20, true, SHORTS, (a, b) => L('M86 206L83 236M144 206L147 236', b, 6) + star(130, 226, 5, b)],
  ['swim', 'Quần đi biển', 20, true, SHORTS, (a, b) => [[92, 214], [106, 226], [126, 214], [140, 228], [92, 232], [124, 232]].map(([x, y]) => [0, 72, 144, 216, 288].map((r) => C(+(x + Math.sin(r / 57.3) * 3).toFixed(1), +(y - Math.cos(r / 57.3) * 3).toFixed(1), 2.2, b)).join('') + C(x, y, 1.6, '#ffffff')).join('')],
  ['skirt', 'Chân váy xếp ly', 20, false, SKIRT, (a) => L('M97 202L88 238M106 202L101 242M115 202V244M124 202L129 242M133 202L142 238', '#2a1030', 1.5, 'opacity=".32"')],
  ['tutu', 'Váy công chúa', 40, true, 'M87 200H143L166 228Q160 240 150 236Q142 246 131 240Q123 248 115 242Q107 248 99 240Q88 246 80 236Q70 240 64 228z', (a, b) => P('M87 200H143L156 220Q115 232 74 220z', lt(a)) + [[82, 226], [100, 232], [118, 234], [136, 230], [152, 224]].map(([x, y]) => star(x, y, 4, b)).join('')],
];

const shoe = (d, f, more = '') => edge(d, f) + more;
const SH = 'M90 250H112C115 258 116 268 114 276H79C74 274 74 268 79 264C85 260 90 260 90 250z';
const LOW = 'M89 259Q100 264 113 259C116 265 116 271 114 276H79C74 274 74 268 79 264C84 261 87 262 89 259z';
const sole = (f) => edge('M75 271H115.5V276Q115.5 279 112 279H79Q74 279 75 271z', f, 1.4);
const laces = (f) => { const d = 'M92 257L103 260M90 261.5L101 264.5M87 265.5L97 268'; return L(d, LINE, 3.2) + L(d, f, 1.8); };
const SHOES = [
  ['high', 'Giày cổ cao', 30, true, (a, b) => shoe(SH, '#fbf7ee') + P('M104 251H112C115 258 116 266 115 271H104z', a) + P('M76 270C76 266 80 263 85 262L88 271H76z', a) + P('M90 250H112L113 255Q100 259 89.5 255z', a) + star(108, 262, 3.4, b) + laces(b) + L(SH, LINE, 1.6) + sole('#fdfcf8')],
  ['run', 'Giày chạy', 20, true, (a, b) => shoe(LOW, a) + L('M98 272L106 262M103 272L111 262', b, 2.6) + L('M89 263L97 266M86 266.5L93 269', '#ffffff', 1.8) + L(LOW, LINE, 1.6) + sole('#ffffff') + L('M78 276H113', b, 1.6)],
  ['slipon', 'Giày lười', 20, true, (a, b) => shoe(LOW, a) + P('M92 261Q101 265 110 261L108 268Q100 271 92 268z', b) + L(LOW, LINE, 1.6) + sole('#fdf6e3')],
  ['boot', 'Bốt da', 40, false, (a) => shoe('M89 240H113C115 254 116 268 114 276H79C74 274 74 267 80 263C87 259 89 252 89 240z', a, L('M89 246Q101 250 113 246', dk(a, 0.6), 1.8) + L('M97 254L106 257M95 259.5L104 262.5', '#e9d8b4', 1.8)) + sole(dk(a, 0.5))],
  ['rainb', 'Ủng đi mưa', 30, true, (a, b) => shoe('M88 238H114C115 254 116 268 114 276H79C73 274 74 266 81 262C87 258 88 250 88 238z', a, R(87.5, 238, 27, 6, b, 2, `stroke="${LINE}" stroke-width="1.2"`) + L('M84 268Q88 262 92 262', '#ffffff', 2.4, 'opacity=".7"')) + sole(dk(a))],
  ['sandal', 'Dép xăng đan', 10, false, (a) => L('M80 270Q88 260 100 268M96 262Q106 258 113 266', a, 5) + sole(dk(a, 0.8))],
  ['flip', 'Dép lê', 10, true, (a, b) => edge('M76 271Q78 260 92 261L104 263L102 272z', a) + heart(89, 263, 0.3, b) + sole(b)],
  ['catsl', 'Dép tai mèo', 30, false, (a) => shoe(LOW, a, P('M77 265L78 256L85 261zM95 263L99 256L102 264z', a, `stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"`) + C(84, 267, 1.4, '#222222') + C(94, 268, 1.4, '#222222') + L('M87 270q2 2 4 0', '#222222', 1.3)) + sole('#fff6ea')],
  ['bunnysl', 'Dép tai thỏ', 30, false, (a) => `<g>${edge('M82 263C76 250 80 244 84 247C88 250 88 258 88 263z', a, 1.3)}${edge('M92 262C90 249 95 244 98 248C101 252 98 259 97 263z', a, 1.3)}</g>` + shoe(LOW, a, C(84, 268, 1.4, '#222222') + C(93, 268, 1.4, '#222222') + C(88.5, 270, 1.3, '#ff7eb6')) + sole('#ffffff')],
  ['skate', 'Giày trượt', 50, true, (a, b) => shoe(SH, a, L('M92 257L103 260M90 261.5L101 264.5', '#ffffff', 2) + star(108, 262, 3.4, b)) + L(SH, LINE, 1.6) + R(76, 272, 39, 4, dk(a, 0.7), 1) + [82, 95, 108].map((x) => `<circle cx="${x}" cy="278.5" r="4.2" fill="${b}" stroke="${LINE}" stroke-width="1.4"/>`).join('')],
  ['sock', 'Tất sọc', 10, true, (a, b) => { const d = 'M91 244H112C114 256 115 268 113 276H81C75 276 75 268 80 265C87 261 91 256 91 244z'; return shoe(d, a, L('M91 249H112M91 255H113', b, 3) + P('M81 276C75 276 75 268 80 265L86 276z', b)) + L(d, LINE, 1.6); }],
];

const stick = (y, f = '#b07a4a', w = 3.4) => L(`M170 186V${y}`, LINE, w + 2.4) + L(`M170 186V${y}`, f, w);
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

const HAIRS = [
  ['bangs', 'Tóc mái ngố', 20, (a) => `<path d="M84 102Q86 75 115 74Q144 75 146 102L140 95L134 101L128 94L122 100L115 93L108 100L102 94L96 101L90 95Z" fill="${a}"/>`],
  ['curly', 'Tóc xoăn', 30, (a) => Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (1.1 + i * 0.1); return `<circle cx="${(115 + Math.cos(t) * 33).toFixed(1)}" cy="${(110 + Math.sin(t) * 33).toFixed(1)}" r="8.5" fill="${a}"/>`; }).join('') + `<circle cx="115" cy="80" r="9" fill="${a}"/>`],
  ['tuft', 'Chỏm tóc', 10, (a) => `<path d="M110 82q-6-16 6-22q-5 9 3 12q-1-10 9-10q-8 7-4 20z" fill="${a}"/>`],
  ['mohawk', 'Tóc mohican', 30, (a) => `<path d="M104 86L100 62L110 78L112 52L118 76L124 54L126 80L132 64L128 88z" fill="${a}"/>`],
  ['bun', 'Tóc búi', 20, (a, b) => cap(a) + `<circle cx="115" cy="68" r="11" fill="${a}"/><ellipse cx="115" cy="79" rx="9" ry="3.4" fill="${b}"/>`],
  ['pigtails', 'Tóc hai bím', 30, (a, b) => cap(a) + `<circle cx="76" cy="106" r="11" fill="${a}"/><circle cx="154" cy="106" r="11" fill="${a}"/><circle cx="84" cy="98" r="4" fill="${b}"/><circle cx="146" cy="98" r="4" fill="${b}"/>`],
  ['side', 'Tóc mái lệch', 20, (a) => `<path d="M83 102Q82 74 112 72Q144 72 147 98Q132 84 112 90Q96 96 83 102z" fill="${a}"/>`],
  ['long', 'Tóc dài', 40, (a) => `<path d="M82 102Q80 76 115 73Q150 76 148 102L153 150Q146 156 139 148L137 104Q128 88 115 88Q102 88 93 104L91 148Q84 156 77 150Z" fill="${a}"/>`],
  ['pony', 'Tóc đuôi ngựa', 30, (a, b) => cap(a) + `<path d="M138 84q28-6 26 26q-2 16-12 20q8-18-2-32q-4-8-12-6z" fill="${a}"/><circle cx="141" cy="84" r="4" fill="${b}"/>`],
  ['spiky', 'Tóc gai', 20, (a) => `<path d="M85 100L86 80L95 88L99 70L108 84L115 64L122 84L131 70L135 88L144 80L145 100Q115 86 85 100z" fill="${a}"/>`],
  ['afro', 'Tóc xù', 40, (a) => [[90, 90, 13], [101, 77, 14], [115, 72, 15], [129, 77, 14], [140, 90, 13], [115, 86, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/>`).join('')],
  ['wolf', 'Tóc layer', 30, (a) => `<path d="M82 112L80 92Q86 70 115 70Q144 70 150 92L148 112L141 100L143 116L135 97L129 104L126 92L116 102L112 91L103 104L99 94L93 108L91 98z" fill="${a}"/>`],
  ['part', 'Tóc rẽ ngôi', 20, (a) => `<path d="M83 106Q82 72 113 71L111 77Q98 88 83 106zM147 106Q148 72 117 71L119 77Q132 88 147 106z" fill="${a}"/>`],
  ['braid', 'Tóc bím dài', 40, (a, b) => cap(a) + [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${80 - i * 0.6}" cy="${104 + i * 11}" rx="${7.4 - i * 0.6}" ry="7" fill="${a}"/><ellipse cx="${150 + i * 0.6}" cy="${104 + i * 11}" rx="${7.4 - i * 0.6}" ry="7" fill="${a}"/>`).join('') + `<circle cx="77" cy="154" r="4" fill="${b}"/><circle cx="153" cy="154" r="4" fill="${b}"/>`],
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
  ['hearts', 'Kính trái tim', 30, (a) => heart(101, 106, 0.95, a) + heart(129, 106, 0.95, a) + `<path d="M110 112h10" stroke="${dk(a)}" stroke-width="2.4"/>`],
  ['stars', 'Kính ngôi sao', 30, (a) => star(101, 113, 11, a) + star(129, 113, 11, a) + `<path d="M110 112h10" stroke="${dk(a)}" stroke-width="2.4"/>`],
  ['square', 'Kính vuông', 20, (a) => `<rect x="90" y="104" width="22" height="16" rx="2" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><rect x="118" y="104" width="22" height="16" rx="2" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><path d="M112 110h6" stroke="${a}" stroke-width="2.4"/>`],
];
const NECKS = [
  ['bell', 'Vòng cổ chuông', 20, (a) => `<path d="M88 141Q115 156 142 141" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="115" cy="153" r="6" fill="#ffc83d" stroke="#d89a00" stroke-width="1.4"/><path d="M111 155h8" stroke="#a67400" stroke-width="1.4"/>`],
  ['bowtie', 'Nơ cổ', 20, (a, b) => `<path d="M115 148l-14-9v18zM115 148l14-9v18z" fill="${a}"/><circle cx="115" cy="148" r="4" fill="${b}"/>`],
  ['scarf', 'Khăn quàng', 30, (a, b) => `<path d="M86 139Q115 158 144 139L145 150Q115 168 85 150z" fill="${a}"/><rect x="123" y="148" width="13" height="30" rx="4" fill="${a}"/><path d="M123 158h13M123 168h13" stroke="${b}" stroke-width="3"/><path d="M95 146l6 4M108 151l6 2" stroke="${b}" stroke-width="3"/>`],
  ['bandana', 'Khăn bandana', 20, (a, b) => `<path d="M89 141Q115 154 141 141L115 174z" fill="${a}"/><circle cx="108" cy="152" r="1.8" fill="${b}"/><circle cx="122" cy="152" r="1.8" fill="${b}"/><circle cx="115" cy="162" r="1.8" fill="${b}"/>`],
  ['pearls', 'Vòng ngọc trai', 40, (a) => Array.from({ length: 11 }, (_, i) => { const t = Math.PI * (0.15 + i * 0.07); return `<circle cx="${(115 - Math.cos(t) * 28).toFixed(1)}" cy="${(132 + Math.sin(t) * 16).toFixed(1)}" r="3.4" fill="${a}" stroke="${dk(a)}" stroke-width=".8"/>`; }).join('')],
];
const ACCC = ['black', 'red', 'pink', 'blue', 'gold', 'purple'];
FACES.push(
  ['goggle', 'Kính bơi', 30, (a) => `<path d="M80 111H86M144 111H150" stroke="${dk(a)}" stroke-width="5"/><rect x="86" y="102" width="27" height="19" rx="9" fill="#8fd3ff" stroke="${a}" stroke-width="4" opacity=".85"/><rect x="117" y="102" width="27" height="19" rx="9" fill="#8fd3ff" stroke="${a}" stroke-width="4" opacity=".85"/><path d="M113 110h4" stroke="${a}" stroke-width="4"/>`],
  ['patch', 'Bịt mắt hải tặc', 20, (a) => `<path d="M82 100L148 104" stroke="${a}" stroke-width="3"/><path d="M117 102H142C143 116 136 124 129 124C122 124 117 114 117 102z" fill="${a}"/>`],
  ['mono', 'Kính một mắt', 30, (a) => `<circle cx="129" cy="112" r="10.5" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.8"/><path d="M138 118Q148 132 142 146" stroke="${a}" stroke-width="1.6" fill="none"/>`],
  ['stache', 'Ria mép', 10, (a) => `<path d="M115 125Q106 119 100 126Q95 131 90 126Q92 136 102 134Q111 133 115 127Q119 133 128 134Q138 136 140 126Q135 131 130 126Q124 119 115 125z" fill="${a}"/>`],
  ['mask', 'Khẩu trang', 10, (a) => `<path d="M94 122Q115 114 136 122V136Q132 146 115 147Q98 146 94 136z" fill="${a}"/><path d="M94 125L82 118M136 125L148 118M95 135L84 134M135 135L146 134" stroke="${dk(a)}" stroke-width="2"/><path d="M100 128Q115 124 130 128M100 135Q115 132 130 135" stroke="${dk(a)}" stroke-width="1.4" fill="none"/>`],
);
NECKS.push(
  ['phones', 'Tai nghe', 40, null, (a, b) => headphones(a, b)],
  ['medal', 'Huy chương', 30, null, (a, b) => L('M99 154L115 184L131 154', a, 5) + `<circle cx="115" cy="190" r="9" fill="#f2c230" stroke="${LINE}" stroke-width="1.5"/>` + star(115, 190, 5.5, b)],
  ['tag', 'Dây chuyền thẻ tên', 20, null, (a) => L('M98 155Q106 176 115 180Q124 176 132 155', '#8a929c', 1.8) + edge('M115 178C122 178 122 194 115 194C108 194 108 178 115 178z', a, 1.4) + C(115, 184, 1.4, '#ffffff')],
  ['tie', 'Cà vạt', 20, null, (a, b) => edge('M110 156H120L118 164L123 188L115 198L107 188L112 164z', a, 1.4) + L('M110 174L120 178M109 184L119 188', b, 2.4)],
  ['lei', 'Vòng hoa cổ', 30, null, (a, b) => [[91, 157], [96, 167], [105, 174], [115, 177], [125, 174], [134, 167], [139, 157]].map(([x, y], i) => [0, 72, 144, 216, 288].map((r) => `<circle cx="${(x + Math.sin(r / 57.3) * 4).toFixed(1)}" cy="${(y - Math.cos(r / 57.3) * 4).toFixed(1)}" r="3.6" fill="${i % 2 ? b : a}" stroke="${LINE}" stroke-width=".6"/>`).join('') + C(x, y, 2.4, '#ffc83d')).join('')],
);
function headphones(a, b) {
  const cup = (x, m) => `<g transform="translate(${x} 160) rotate(${m * 14}) scale(.9)"><ellipse cx="${m * -4}" rx="10" ry="14.5" fill="${LINE}"/><ellipse cx="${m * -4}" rx="8.5" ry="13" fill="#3b3a40"/><ellipse cx="${m * 2}" rx="10" ry="13.5" fill="${LINE}"/><ellipse cx="${m * 2}" rx="8.6" ry="12" fill="${a}"/><ellipse cx="${m * 4.4}" rx="7.6" ry="10.6" fill="${b}"/><ellipse cx="${m * 4.4}" rx="7.6" ry="10.6" fill="url(#g-cloth)"/><ellipse cx="${m * 4.8}" rx="3.8" ry="5.4" fill="none" stroke="${LINE}" stroke-width="1" opacity=".5"/></g>`;
  return L('M88 158C78 138 90 136 98 140M142 158C152 138 140 136 132 140', LINE, 8.5) + L('M88 158C78 138 90 136 98 140M142 158C152 138 140 136 132 140', b, 5.6) + cup(85, -1) + cup(145, 1);
}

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

SKINS.unshift(['tux', 'Xám khoang trắng', 0, '#6b676c', '#6b676c', '#fbf8f3', '#c98a7e']);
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
  const over = (s.match(TAG) || []).filter((m) => /fill="#(?!fff"|222)/.test(m) && !/r="[1-4](\.\d+)?"/.test(m)).slice(0, 6).map((m) => m.replace(/fill="[^"]*"/, 'fill="url(#g-cloth)"').replace(/\sstroke(-width)?="[^"]*"/g, '')).join('');
  return under + s + over;
};
const lens = (s) => `<g transform="translate(115 110) scale(1.2 1.240) translate(-115 -112)">${s}</g>`;
const collar = (s) => `<g transform="translate(115 162) scale(.86) translate(-115 -147)">${s}</g>`;
const clothed = (shape, inner, uid, k) => `<clipPath id="of${k}${uid}"><path d="${shape}"/></clipPath><g clip-path="url(#of${k}${uid})">${inner}</g><path d="${shape}" fill="url(#g-cloth)"/><path d="${shape}" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linejoin="round"/>`;

const items = [];
const add = (x) => items.push({ price: 0, draw: () => '', ...x });
add({ id: 'st-top', cat: 'top', name: 'Áo khoác Cá Con', sl: [90, '#f0b429', '#e79a1f'], cuff: '#f4e3bd', draw: (u) => clothed(COAT, varsity('#f0b429', fish(139, 188, 0.8, '#8cbcd4'), '#fbeecb'), u, 'c') });
add({ id: 'st-bottom', cat: 'bottom', name: 'Quần túi hộp kaki', draw: (u) => clothed(PANTS, R(76, 198, 78, 62, '#86796a') + BOTTOMS[0][5]('#86796a'), u, 'p') });
add({ id: 'st-shoes', cat: 'shoes', name: 'Giày cổ cao đỏ', foot: () => SHOES[0][4]('#d8433a', '#ffffff') });
add({ id: 'st-neck', cat: 'neck', name: 'Tai nghe đỏ', draw: () => headphones('#d8433a', '#e6e8ec') + L('M100 156Q108 178 115 181Q122 178 130 156', '#8a929c', 1.5) + edge('M115 179C122 179 122 195 115 195C108 195 108 179 115 179z', '#a9c3d6', 1.3) + L('M112 189q3 2 6 0', LINE, 1) });
TOPS.forEach(([k, name, price, two, sl, fn, col, low], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 3 + j) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `top-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'top', name: `${name} ${cn(ka)}${two ? ' ' + cn(kb) : ''}`, price, sl: sl(a, b), back: k === 'hero' ? CAPE(b) : '', draw: (u) => (low ? low(a, b) : '') + clothed(COAT, fn(a, b), u, 'c') + (col ? col(a, b) : '') });
  }
});
BOTTOMS.forEach(([k, name, price, two, shape, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 5 + j * 2 + 2) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `bot-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'bottom', name: `${name} ${cn(ka)}${two ? ' ' + cn(kb) : ''}`, price, draw: (u) => clothed(shape, R(60, 196, 110, 66, a) + fn(a, b), u, 'p') });
  }
});
SHOES.forEach(([k, name, price, two, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 4 + j * 3) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `shoe-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'shoes', name: `${name} ${cn(ka)}${two ? ' ' + cn(kb) : ''}`, price, foot: () => fn(a, b) });
  }
});
HAIRS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const a = HAIRC[(i * 2 + j) % HAIRC.length];
    const b = HAIRC[(i * 2 + j + 5) % HAIRC.length];
    add({ id: `hair-${k}-${a}`, cat: 'hair', name: `${name} ${cn(a)}`, price, draw: () => ink(fn(c(a), c(b))) });
  }
});
HATS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 4; j++) {
    const [a, b] = k === 'crown' ? [['gold', 'red'], ['silver', 'blue'], ['rose', 'purple'], ['gold', 'green']][j]
      : k === 'santa' ? [['red'], ['green'], ['blue'], ['pink']][j]
        : k === 'frog' ? [['green', 'pink'], ['mint', 'pink'], ['teal', 'peach'], ['yellow', 'orange']][j]
          : k === 'pirate' || k === 'grad' ? [['black', 'gold'], ['navy', 'gold'], ['wine', 'gold'], ['purple', 'yellow']][j]
            : PAIRS[(i * 2 + j) % PAIRS.length];
    add({ id: `hat-${k}-${a}${k === 'crown' ? '-' + b : ''}`, cat: 'hat', name: `${name} ${cn(a)}`, price, draw: () => ink(fn(c(a), b ? c(b) : '#fff')) });
  }
});
FACES.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 6; j++) {
    const a = ACCC[(i + j) % ACCC.length];
    add({ id: `acc-${k}-${a}`, cat: 'acc', name: `${name} ${cn(a)}`, price, draw: () => (k === 'stache' || k === 'mask' ? ink(fn(c(a))) : lens(ink(fn(c(a))))) });
  }
});
NECKS.forEach(([k, name, price, fn, fresh], i) => {
  for (let j = 0; j < 6; j++) {
    const a = ACCC[(i + 5 + j) % ACCC.length];
    const b = ['white', 'yellow', 'white', 'yellow', 'white', 'yellow'][j];
    add({ id: `acc-${k}-${a}`, cat: 'neck', name: `${name} ${cn(a)}`, price, draw: () => (fresh ? fresh(c(a), c(b)) : collar(ink(fn(c(a), c(b))))) });
  }
});
HANDS.forEach(([k, name, price, two, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const [ka, kb] = PAIRS[(i * 3 + j * 2 + 1) % PAIRS.length], a = c(ka), b = c(kb);
    add({ id: `hand-${k}-${ka}${two ? '-' + kb : ''}`, cat: 'hand', name: `${name} ${cn(ka)}${two ? ' ' + cn(kb) : ''}`, price, draw: () => fn(a, b) });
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

let seq = 0;
export function applyOutfit(svg, wear) {
  if (!svg) return;
  const w = wearOf(wear);
  const key = JSON.stringify(w);
  if (svg._ofKey === key) return;
  svg._ofKey = key;
  if (!svg._ofId) svg._ofId = ++seq;
  const on = (k) => (ITEM[w[k]] && ITEM[w[k]].cat === k ? ITEM[w[k]] : null);
  for (const k of LAYERS) {
    const g = svg.querySelector('.of-' + k), it = on(k);
    if (g) g.innerHTML = !it ? '' : it.foot ? pair(it.foot()) : it.draw(svg._ofId);
  }
  const top = on('top'), back = svg.querySelector('.of-back');
  if (back) back.innerHTML = (top && top.back) || '';
  const [len, col, cuff, wide] = (top && top.sl) || [0];
  svg.querySelectorAll('.of-sl').forEach((g) => {
    const [side, st] = g.dataset.arm.split(':');
    g.innerHTML = len ? `<g stroke-linecap="butt">${sleeve(ARM[side][st], wide || (len > 60 ? 18.5 : 16.5), col, len, cuff)}</g>` : '';
  });
  const s = ITEM[w.skin], V = { fur: s.fur, stripe: s.stripe, belly: s.belly, earin: s.earin, iris: ITEM[w.eye].iris, sleeve: len > 60 ? col : s.fur };
  for (const k in V) svg.style.setProperty('--' + k, V[k]);
  for (const k of ['hat', 'hand', 'shoes', 'hair']) svg.classList.toggle('has-' + k, !!on(k));
}

const THUMB = { top: '46 132 138 122', bottom: '56 188 118 94', shoes: '64 230 102 56', hair: '56 42 118 118', hat: '46 24 138 124', acc: '66 78 98 80', neck: '66 126 98 86', hand: '92 74 156 124', eye: '80 90 70 42', skin: '46 40 138 126' };
const NUDE = { top: null, bottom: null, shoes: null, neck: null };
const holder = typeof document === 'undefined' ? null : document.createElement('div');
const cached = {};
export function thumbSvg(it) {
  if (cached[it.id]) return cached[it.id];
  holder.innerHTML = `<svg viewBox="${THUMB[it.cat]}" class="shop-thumb th-${it.cat}" preserveAspectRatio="xMidYMid slice">${CAT_BODY.replace('class="p-model" transform="translate(115 211) scale(.74) translate(-115 -276)"', 'class="p-model"')}</svg>`;
  const svg = holder.firstElementChild;
  applyOutfit(svg, { ...NUDE, [it.cat]: it.id });
  svg.querySelectorAll('.p-foam, .p-dirt, .p-stink, .p-listen, .p-thermo, .p-aura, .dec, .p-ill, .p-earfold, .p-eyes-happy, .p-eyes-sleep, .p-mouth-joy, .p-mouth-sad, .p-mouth-talk, .p-bigheart, .al:not(.al-hip), .ar:not(.ar-peace):not(.ar-hold)').forEach((n) => n.remove());
  svg.querySelectorAll(it.cat === 'hand' ? '.ar-peace' : '.ar-hold').forEach((n) => n.remove());
  if (['shoes', 'bottom'].includes(it.cat)) svg.querySelectorAll('.p-head, .arm-l, .arm-r').forEach((n) => n.remove());
  if (it.cat === 'shoes') svg.querySelectorAll('.p-tail').forEach((n) => n.remove());
  if (['hair', 'hat', 'acc', 'eye', 'skin'].includes(it.cat)) svg.querySelectorAll('.p-low, .arm-l, .arm-r').forEach((n) => n.remove());
  svg.querySelectorAll('g:empty, .of-sl:empty').forEach((n) => n.remove());
  return (cached[it.id] = holder.innerHTML.replace(/>\s+</g, '><'));
}
