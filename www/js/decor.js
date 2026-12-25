import { shade, rr, lit, el, ball, pa, ln, shadow, box, star, heart, paw, leaf } from './art.js';

const list = (cat, rows, keys) => rows.map(([id, name, price, ...v]) => ({ id, cat, name, price, ...Object.fromEntries(keys.map((k, i) => [k, v[i]])) }));
export const DECOR_ITEMS = [
  ...list('sofa', [['so1', 'Sofa xanh biển', 0, '#6fa8c9', '#ffd166', 'plain'], ['so2', 'Sofa hồng phấn', 20, '#f2a3b8', '#ffffff', 'plain'], ['so3', 'Sofa da nâu', 30, '#8d5a3b', '#e9d8b4', 'button'], ['so4', 'Sofa tai mèo', 40, '#f0b36a', '#fff3e0', 'cat'], ['so5', 'Sofa mây', 40, '#e8eff8', '#a9d4ff', 'cloud'], ['so6', 'Sofa rừng xanh', 30, '#5b9a78', '#ffd9a0', 'stripe'], ['so7', 'Sofa hoàng gia', 50, '#8f3d5b', '#e3b23c', 'button'], ['so8', 'Sofa cầu vồng', 50, '#ff8fa8', '#ffffff', 'rainbow'], ['so9', 'Sofa dưa hấu', 40, '#ff6b7d', '#5bb56b', 'melon']], ['c', 'c2', 'p']),
  ...list('table', [['ta1', 'Bàn gỗ tròn', 0, '#c98d5b', '#8b5a3c', 'one'], ['ta2', 'Bàn trắng', 10, '#ffffff', '#cfd6de', 'one'], ['ta3', 'Bàn khăn caro', 20, '#e5574d', '#ffffff', 'cloth'], ['ta4', 'Bàn gốc cây', 30, '#e2b67c', '#8b5a3c', 'stump'], ['ta5', 'Bàn nấm', 40, '#e5574d', '#fbe6c8', 'mush'], ['ta6', 'Bàn đá cẩm thạch', 50, '#eef0f4', '#e3b23c', 'one'], ['ta7', 'Bàn thùng gỗ', 20, '#b07a4a', '#6d432a', 'barrel'], ['ta8', 'Bàn khăn hồng', 30, '#ffb7ca', '#ffffff', 'cloth'], ['ta9', 'Bàn cá', 40, '#8cc9e0', '#ff9d5c', 'fish']], ['c', 'c2', 'p']),
  ...list('fridge', [['fr1', 'Tủ lạnh bạc hà', 0, '#a9dce3', '#ffd166', 'plain'], ['fr2', 'Tủ lạnh đỏ cổ điển', 30, '#e5574d', '#ffffff', 'retro'], ['fr3', 'Tủ lạnh tai mèo', 40, '#ffd9e4', '#ff8fa8', 'cat'], ['fr4', 'Tủ lạnh thép', 40, '#c3ccd6', '#7fb3f0', 'plain'], ['fr5', 'Tủ lạnh vàng bơ', 20, '#ffe08a', '#e58a5c', 'retro'], ['fr6', 'Tủ lạnh bò sữa', 50, '#ffffff', '#3a3d47', 'cow'], ['fr7', 'Tủ lạnh cửa kính', 50, '#4a5568', '#ffb347', 'glass'], ['fr8', 'Tủ lạnh tím mộng', 30, '#c9b8ec', '#ffd166', 'retro']], ['c', 'c2', 'p']),
  ...list('tub', [['tu1', 'Bồn sứ trắng', 0, '#ffffff', '#e3b23c', 'plain'], ['tu2', 'Bồn hồng', 20, '#ffc6d6', '#ffffff', 'plain'], ['tu3', 'Bồn gỗ', 30, '#c98d5b', '#8b5a3c', 'wood'], ['tu4', 'Bồn vịt vàng', 40, '#ffd93b', '#ff8c42', 'duck'], ['tu5', 'Bồn vỏ sò', 50, '#ffb8a3', '#ffffff', 'shell'], ['tu6', 'Bồn dát vàng', 50, '#f2c230', '#ffffff', 'plain'], ['tu7', 'Bồn chấm bi', 30, '#9fd6f2', '#ffffff', 'dot'], ['tu8', 'Bồn trái tim', 40, '#e8536f', '#ffd9e4', 'heart']], ['c', 'c2', 'p']),
  ...list('arcade', [['ar1', 'Máy hồng', 0, '#e5487d', '#ffd166', 'MEO'], ['ar2', 'Máy xanh biển', 20, '#3b82f6', '#ffffff', 'FISH'], ['ar3', 'Máy đen neon', 40, '#2b2d31', '#8ff0c0', 'NEON'], ['ar4', 'Máy tím', 30, '#8b5cf6', '#ffd166', 'STAR'], ['ar5', 'Máy vàng', 30, '#f2b53c', '#e5484d', 'PLAY'], ['ar6', 'Máy hoàng kim', 50, '#e3b23c', '#fff3d0', 'GOLD'], ['ar7', 'Máy bạc hà', 20, '#5cc9a7', '#ffffff', 'MINT']], ['c', 'c2', 'p']),
  ...list('curtain', [['cu1', 'Rèm san hô', 0, '#f39c8f'], ['cu2', 'Rèm oải hương', 0, '#8f7fd6'], ['cu3', 'Rèm bạc hà', 10, '#7cc9ae'], ['cu4', 'Rèm nắng vàng', 10, '#f5c451'], ['cu5', 'Rèm chấm bi', 20, '#ff9fb8', 'dot', '#ffffff'], ['cu6', 'Rèm trời sao', 40, '#2d2a5e', 'star', '#ffe28a'], ['cu7', 'Rèm sọc biển', 20, '#ffffff', 'stripe', '#5aa9d6'], ['cu8', 'Rèm trái tim', 30, '#ffe3e3', 'heart', '#e8536f'], ['cu9', 'Rèm lá xanh', 30, '#e6f5dc', 'leaf', '#5bb56b'], ['cu10', 'Rèm nhung đỏ', 50, '#8e2b4a']], ['c', 'p', 'c2']),
  ...list('rug', [['ru1', 'Thảm sọc biển', 10, '#5aa9d6', '#ffffff', 'ring'], ['ru2', 'Thảm mặt mèo', 40, '#f0b36a', '#fff3e0', 'cat'], ['ru3', 'Thảm dấu chân', 20, '#ffe0b0', '#c98d5b', 'paw'], ['ru4', 'Thảm trái tim', 30, '#ffc2cd', '#e8536f', 'heart'], ['ru5', 'Thảm dưa hấu', 30, '#ff6b7d', '#5bb56b', 'melon'], ['ru6', 'Thảm hoa cúc', 30, '#ffffff', '#ffc83d', 'flower'], ['ru7', 'Thảm ngôi sao', 20, '#3b3f7d', '#ffe28a', 'star'], ['ru8', 'Thảm cầu vồng', 40, '#ff8f8f', '#ffffff', 'rainbow'], ['ru9', 'Thảm hoàng gia', 50, '#8e2b4a', '#e3b23c', 'ring'], ['ru10', 'Thảm cỏ non', 10, '#8fd07c', '#5fae4c', 'grass'], ['ru11', 'Thảm cá', 30, '#bfe9f2', '#ff9d5c', 'fish'], ['ru12', 'Thảm bàn cờ', 20, '#fafafa', '#40414a', 'check']], ['c', 'c2', 'p']),
  ...list('art', [['pi1', 'Tranh núi tuyết', 20, '#8a5a3b', 'mount'], ['pi2', 'Tranh biển hoàng hôn', 20, '#ffffff', 'sunset'], ['pi3', 'Chân dung mèo', 30, '#e3b23c', 'cat'], ['pi4', 'Tranh cá vàng', 20, '#4f8fe0', 'fish'], ['pi5', 'Tranh hướng dương', 30, '#6d432a', 'sun'], ['pi6', 'Tranh đêm trăng', 30, '#3a3d47', 'moon'], ['pi7', 'Đồng hồ mèo', 40, '#3a3d47', 'clock'], ['pi8', 'Bản đồ kho báu', 30, '#8b5a3c', 'map'], ['pi9', 'Tranh trái tim', 10, '#ff8fa8', 'heart'], ['pi10', 'Gương mặt trời', 40, '#e3b23c', 'mirror'], ['pi11', 'Tranh trừu tượng', 40, '#2b2d31', 'abs'], ['pi12', 'Tranh cầu vồng', 20, '#ffffff', 'rainbow'], ['pi13', 'Bảng ảnh kỷ niệm', 30, '#c98d5b', 'photos'], ['pi14', 'Khung bướm', 50, '#6d432a', 'fly']], ['c', 'p']),
  ...list('lamp', [['la1', 'Đèn chụp vàng', 10, '#f4c542', 'cone'], ['la2', 'Đèn cầu trắng', 20, '#fff6dc', 'globe'], ['la3', 'Đèn lồng đỏ', 30, '#e5484d', 'lantern'], ['la4', 'Đèn chùm pha lê', 50, '#cfe9ff', 'chand'], ['la5', 'Đèn ngôi sao', 40, '#ffd93b', 'star'], ['la6', 'Đèn mây', 40, '#ffffff', 'cloud'], ['la7', 'Đèn nấm', 30, '#e5574d', 'mush'], ['la8', 'Đèn cá', 40, '#7fc4e8', 'fish'], ['la9', 'Đèn tre', 20, '#d9b06f', 'bamboo'], ['la10', 'Đèn chụp bạc hà', 10, '#7cc9ae', 'cone']], ['c', 'p']),
  ...list('plant', [['pl1', 'Trầu bà lá xẻ', 20, '#e58a5c', 'mon'], ['pl2', 'Lưỡi hổ', 10, '#ffffff', 'snake'], ['pl3', 'Xương rồng nở hoa', 20, '#f2b53c', 'cactus'], ['pl4', 'Hoa hướng dương', 30, '#4f8fe0', 'sun'], ['pl5', 'Hoa tulip', 30, '#ff9fb8', 'tulip'], ['pl6', 'Cây bonsai', 40, '#5a6b7a', 'bonsai'], ['pl7', 'Cây hoa đào', 50, '#8e2b4a', 'sakura'], ['pl8', 'Cây thông Noel', 50, '#e5484d', 'xmas'], ['pl9', 'Cây cọ', 30, '#c98d5b', 'palm'], ['pl10', 'Tre may mắn', 20, '#8ad9c4', 'bamboo'], ['pl11', 'Cây kim tiền', 40, '#e3b23c', 'coin']], ['c', 'p']),
  ...list('gard', [['ga1', 'Xích đu gỗ', 40, '#c98d5b', '#ff9fb8', 'swing'], ['ga2', 'Đài phun nước', 50, '#cfd6de', '#8fd3ff', 'fount'], ['ga3', 'Nhà mèo mái đỏ', 40, '#fbe6c8', '#e5574d', 'house'], ['ga4', 'Lều cắm trại', 30, '#ffb347', '#fff3e0', 'tent'], ['ga5', 'Người tuyết', 30, '#ffffff', '#e5484d', 'snow'], ['ga6', 'Bếp nướng', 20, '#3a3d47', '#ff6b5e', 'bbq'], ['ga7', 'Bàn trà ô dù', 40, '#ffffff', '#5aa9d6', 'tea'], ['ga8', 'Đèn sân vườn', 20, '#3a3d47', '#ffe28a', 'light'], ['ga9', 'Hồ cát', 20, '#f1d9a7', '#e5574d', 'sand'], ['ga10', 'Cầu trượt', 50, '#ffd93b', '#3b82f6', 'slide']], ['c', 'c2', 'p']),
  ...list('fence', [['fe1', 'Hàng rào trắng', 0, '#fff8ee', 'point'], ['fe2', 'Hàng rào gỗ', 10, '#b07a4a', 'flat'], ['fe3', 'Hàng rào hồng', 20, '#ffb7ca', 'heart'], ['fe4', 'Bờ cây xanh', 30, '#58b368', 'hedge'], ['fe5', 'Hàng rào cầu vồng', 40, '#ff8f8f', 'rainbow'], ['fe6', 'Hàng rào mèo', 40, '#f0b36a', 'cat'], ['fe7', 'Tường gạch', 20, '#d9947a', 'brick']], ['c', 'p']),
];

const BOW = ['#ff8f8f', '#ffc27a', '#ffe98a', '#9fe0a4', '#8fc9f5', '#c3aef0'];
const both = (d, c, g = 'g-soft') => pa(d, c) + pa(d, `url(#${g})`);
const flower = (x, y, r, c, m = '#ffc83d') => [0, 72, 144, 216, 288].map((a) => el(+(x + Math.sin(a / 57.3) * r).toFixed(1), +(y - Math.cos(a / 57.3) * r).toFixed(1), r * 0.8, r * 0.8, c)).join('') + el(x, y, r * 0.6, r * 0.6, m);
const catFace = (x, y, k, c, m = '#fff6ea') => `<g transform="translate(${x} ${y}) scale(${k})">${pa('M-15-4L-14-20L-3-12zM15-4L14-20L3-12z', c)}${el(0, 0, 16, 14, c)}${el(0, 5, 8, 6, m)}${el(-6, -2, 2, 2.6, '#33272a')}${el(6, -2, 2, 2.6, '#33272a')}${el(0, 2, 1.8, 1.3, '#d9706c')}${ln('M0 3.5q-2 3-5 1.5M0 3.5q2 3 5 1.5', '#33272a', 1.2)}</g>`;
const goldfish = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${pa('M-12 0q8-10 20 0q-12 10-20 0zM-10 0l-9-7v14z', c)}${el(3, -1.5, 1.4, 1.4, '#222')}</g>`;

export function sofaArt(it) {
  const c = it.c, k = shade(c, -14), m = shade(c, 20);
  let back = lit(36, 206, 140, 70, 18, c);
  if (it.p === 'cat') back = both('M42 214L46 186L68 206zM170 214L166 186L144 206z', c) + pa('M49 206l2-11 9 8zM163 206l-2-11-9 8z', '#ffb7ca') + back + ln('M92 226q7 6 14 0t14 0', shade(c, -50), 2.4) + el(84, 220, 3, 4, shade(c, -60)) + el(128, 220, 3, 4, shade(c, -60));
  if (it.p === 'cloud') back = [[52, 222, 22], [80, 208, 24], [112, 204, 26], [142, 210, 23], [164, 224, 20]].map(([x, y, r]) => ball(x, y, r, c)).join('') + rr(40, 222, 132, 50, 14, c);
  if (it.p === 'button') back += [62, 84, 106, 128, 150].map((x, i) => el(x, 224 + (i % 2) * 12, 2.4, 2.4, shade(c, -40))).join('');
  if (it.p === 'stripe') back += [58, 82, 106, 130, 154].map((x) => rr(x - 4, 207, 8, 60, 0, shade(c, 30), 'opacity=".6"')).join('');
  if (it.p === 'rainbow') back = BOW.map((b, i) => rr(36 + i * 3, 206 + i * 8, 140 - i * 6, 70 - i * 8, 16, b)).join('') + rr(36, 206, 140, 70, 18, 'url(#g-top)');
  if (it.p === 'melon') back += rr(36, 206, 140, 9, 5, it.c2) + [58, 78, 98, 118, 138, 158].map((x, i) => el(x, 230 + (i % 2) * 8, 2, 3.4, '#3a2418')).join('');
  return shadow(104, 304, 96, 14) + `<g>${back}${lit(48, 252, 116, 36, 10, m)}${ln('M106 254v32', k, 2)}${lit(26, 236, 28, 58, 13, k, 'g-cyl')}${lit(158, 236, 28, 58, 13, k, 'g-cyl')}${lit(60, 228, 38, 32, 9, it.c2, 'g-soft')}${rr(40, 292, 10, 9, 2, '#6d432a')}${rr(164, 292, 10, 9, 2, '#6d432a')}</g>`;
}

export function tableArt(it) {
  const top = (c, x = '') => el(38, 176, 34, 9, shade(c, -30)) + el(38, 172, 34, 9, c) + el(38, 172, 34, 9, 'url(#g-soft)') + x;
  const base = el(38, 217, 32, 6, 'url(#g-shadow)');
  if (it.p === 'cloth') return base + rr(33, 176, 10, 38, 2, '#8b5a3c') + el(38, 215, 16, 4, '#6d432a') + both('M4 172H72L68 194L60 189L52 196L44 190L36 197L28 190L20 196L12 189L7 194z', it.c, 'g-cyl') + [12, 26, 40, 54].map((x) => rr(x, 176, 7, 14, 0, it.c2, 'opacity=".6"')).join('') + el(38, 172, 34, 9, it.c) + [14, 30, 46].map((x) => rr(x, 168, 8, 8, 0, it.c2, 'opacity=".55"')).join('') + el(38, 172, 34, 9, 'url(#g-soft)');
  if (it.p === 'stump') return base + both('M12 172H64L62 206q4 6 8 10H6q4-4 8-10z', it.c2, 'g-cyl') + ln('M22 184v22M34 186v24M48 184v22', shade(it.c2, -30), 1.6) + el(38, 172, 30, 9, it.c) + el(38, 172, 20, 6, 'none', `stroke="${it.c2}" stroke-width="1.4"`) + el(38, 172, 10, 3, 'none', `stroke="${it.c2}" stroke-width="1.4"`);
  if (it.p === 'mush') return base + both('M28 178H48L52 216H24z', it.c2, 'g-cyl') + both('M2 182q4-18 36-18t36 18q-36 10-72 0z', it.c) + [[18, 176, 5], [38, 170, 5], [58, 176, 5]].map(([x, y, r]) => el(x, y, r, r * 0.6, '#fff')).join('');
  if (it.p === 'barrel') return base + both('M14 172H62Q68 194 62 216H14Q8 194 14 172z', it.c, 'g-cyl') + ln('M12 184Q38 190 64 184M12 204Q38 210 64 204', it.c2, 4) + el(38, 172, 25, 7, shade(it.c, 24));
  if (it.p === 'fish') return base + rr(34, 178, 8, 36, 2, '#8b5a3c') + el(38, 215, 16, 4, '#6d432a') + both('M4 174Q38 156 62 172L76 162V186L62 178Q38 192 4 174z', it.c) + el(16, 172, 2.4, 2, '#222') + ln('M28 166q5 8 0 14', it.c2, 2.4);
  return base + lit(33, 178, 10, 36, 2, it.c2, 'g-cyl') + el(38, 215, 18, 5, shade(it.c2, -20)) + el(38, 213, 18, 5, it.c2) + top(it.c);
}

export function fridgeArt(it) {
  const c = it.c, r = it.p === 'retro' ? 16 : 6;
  const s = shadow(284, 302, 52, 10) + (it.p === 'cat' ? both('M248 106L252 78L276 100zM318 106L314 78L290 100z', c) + pa('M254 96l2-10 9 8zM312 96l-2-10-9 8z', it.c2) : '') + box(246, 100, 74, 198, c, { d: 18, s: -1, r });
  const line = rr(246, 164, 74, 3, 0, shade(c, -30)), h = rr(252, 120, 5, 32, 2, it.p === 'retro' ? '#e9eef3' : '#fff') + rr(252, 176, 5, 44, 2, it.p === 'retro' ? '#e9eef3' : '#fff');
  if (it.p === 'glass') return s + rr(262, 108, 52, 182, 4, '#dff3ff') + [140, 176, 212, 248].map((y) => rr(262, y, 52, 3, 0, '#9fb4c4')).join('') + [[270, 132, '#ff6b5e'], [284, 132, '#8fd07c'], [300, 132, '#ffb347'], [272, 168, '#7fb3f0'], [288, 168, '#ffd166'], [304, 168, '#ff9fb8'], [276, 204, '#c3aef0'], [298, 204, '#8ad9c4'], [280, 240, '#ffb347'], [300, 240, '#ff6b5e'], [288, 280, '#8fd07c']].map(([x, y, k]) => ball(x, y, 6.5, k)).join('') + rr(262, 108, 52, 182, 4, 'url(#g-glass)') + rr(252, 150, 5, 70, 2, '#fff');
  if (it.p === 'cow') return s + [[266, 122, 14, 10], [304, 146, 12, 14], [276, 196, 16, 12], [306, 232, 12, 16], [268, 268, 13, 10]].map(([x, y, a, b]) => el(x, y, a, b, it.c2)).join('') + line + h + el(286, 250, 10, 7, '#ffb7ca') + el(283, 250, 1.4, 2, '#8e2b4a') + el(289, 250, 1.4, 2, '#8e2b4a');
  if (it.p === 'cat') return s + line + h + catFace(288, 134, 1, '#ffffff', '#ffe9ef') + paw(284, 206, 9, it.c2) + paw(300, 236, 9, it.c2);
  return s + line + h + rr(276, 116, 18, 14, 2, it.c2) + heart(302, 140, 5, '#ff6b81') + (it.p === 'retro' ? rr(262, 250, 46, 6, 3, '#e9eef3') + rr(262, 262, 46, 6, 3, '#e9eef3') : paw(284, 198, 9, shade(c, -24)));
}

export function tubArt(it) {
  const d = it.p === 'shell' ? 'M32 234q0 24 20 40l-6 22h156l-6-22q20-16 20-40q-92 20-184 0z' : 'M32 234q4 62 40 62h104q36 0 40-62q-92 20-184 0z', c = it.c;
  const deco = { plain: '', wood: [56, 82, 108, 134, 160, 186].map((x) => ln(`M${x} 242V290`, shade(c, -28), 1.8)).join('') + ln('M36 256Q124 276 212 256', it.c2, 5), duck: catLess(150, 262), shell: [64, 94, 124, 154, 184].map((x) => ln(`M${x} 244L${124 + (x - 124) * 0.55} 294`, it.c2, 3, 'opacity=".7"')).join(''), dot: [[56, 256], [80, 272], [104, 258], [128, 276], [152, 258], [176, 272], [198, 254]].map(([x, y]) => el(x, y, 5, 5, it.c2)).join(''), heart: [[64, 260], [94, 274], [124, 260], [154, 274], [184, 260]].map(([x, y]) => heart(x, y, 7, it.c2)).join('') }[it.p];
  return `<g class="r-tub">${shadow(124, 304, 104, 13)}${ln('M36 246v-60q0-14 14-14t14 12', '#b9c0cc', 6)}${pa('M52 184h24l5 9h-34z', '#9aa3b2')}${el(124, 234, 92, 13, shade(c, -12))}${el(124, 236, 80, 8, '#8fd3ff')}${pa(d, c)}${deco}${pa(d, 'url(#g-ball)', 'opacity=".55"')}${ball(66, 299, 7, it.p === 'plain' ? it.c2 : '#e3b23c')}${ball(182, 299, 7, it.p === 'plain' ? it.c2 : '#e3b23c')}${[[84, 228, 10], [102, 224, 13], [122, 229, 10], [150, 230, 8]].map(([a, b, r]) => ball(a, b, r, '#fff')).join('')}</g>`;
}
function catLess(x, y) { return el(x, y, 16, 12, '#fff3b0') + el(x - 4, y - 3, 2.4, 3, '#222') + el(x + 6, y - 3, 2.4, 3, '#222') + pa(`M${x - 5} ${y + 2}h12l-6 6z`, '#ff8c42'); }

export function arcadeArt(it) {
  const c = it.c;
  return shadow(276, 306, 60, 13) + box(238, 116, 78, 186, c, { d: 24, s: -1, r: 5 }) + lit(242, 120, 70, 24, 4, it.c2) + `<text x="277" y="138" text-anchor="middle" font-size="15" font-weight="800" fill="${shade(c, -35)}" font-family="system-ui, sans-serif">${it.p}</text>` + rr(246, 150, 62, 54, 5, '#141a3a') + `<g class="r-screen">${rr(252, 192, 50, 4, 0, '#5bb56b')}${ball(266, 182, 7, '#ffb347')}${pa('M260 178l1-8 5 4zM272 178l-1-8-5 4z', '#ffb347')}${rr(286, 168, 9, 24, 1, '#6cc070')}${rr(286, 152, 9, 8, 1, '#6cc070')}${ball(276, 164, 3, '#ffd93b')}</g>` + rr(246, 150, 62, 54, 5, 'url(#g-glass)', 'opacity=".5"')
    + pa('M234 214h86l-6 20h-74z', shade(c, -22)) + ln('M254 224v-12', '#333', 4) + ball(254, 209, 6, '#ff6b5e') + [[278, '#ffd93b'], [290, '#8ad9c4'], [302, '#7fb3f0']].map(([x, k]) => ball(x, 223, 5, k, 4)).join('') + rr(262, 250, 30, 38, 4, shade(c, -30)) + rr(272, 262, 10, 3, 1, '#ffd166');
}

export function rugArt(it, cx, cy, k = 1) {
  const a = it.c2;
  const base = el(0, 4, 104, 25, shade(it.c, -30)) + el(0, 0, 104, 25, it.c);
  const flat = (s) => `<g transform="scale(1 .25)">${s}</g>`;
  const P = {
    ring: () => el(0, 0, 90, 21, a) + el(0, 0, 78, 18, it.c) + el(0, 0, 52, 12, a) + el(0, 0, 40, 9, it.c),
    cat: () => flat(catFace(0, 14, 4.2, a, it.c)) + el(0, 0, 104, 25, 'none', `stroke="${a}" stroke-width="3"`),
    paw: () => flat(paw(-54, 0, 26, a) + paw(4, -36, 26, a) + paw(56, 14, 26, a) + paw(-6, 52, 22, a)),
    heart: () => flat(heart(0, -4, 44, a) + heart(-68, 0, 14, a) + heart(68, 0, 14, a)),
    melon: () => el(0, 0, 104, 25, a) + el(0, 0, 94, 22.5, '#eaf7d8') + el(0, 0, 88, 21, it.c) + [[-50, -4], [-24, 7], [0, -9], [26, 6], [52, -3], [2, 14]].map(([x, y]) => el(x, y, 3.4, 1.8, '#3a2418')).join(''),
    flower: () => flat([0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse cx="0" cy="-60" rx="24" ry="38" fill="#fff" stroke="#e6dccb" stroke-width="3" transform="rotate(${r})"/>`).join('') + el(0, 0, 30, 30, a)),
    star: () => flat(star(0, 0, 50, a) + star(-68, 10, 16, a) + star(68, -10, 16, a) + star(-40, -56, 12, a) + star(44, 58, 12, a)),
    rainbow: () => BOW.map((b, i) => el(0, 0, 104 - i * 15, 25 - i * 3.6, b)).join(''),
    grass: () => ln(Array.from({ length: 40 }, (_, i) => { const t = i * 2.4, r = (i % 7) / 7.5; return `M${(Math.cos(t) * 100 * r).toFixed(0)} ${(Math.sin(t) * 24 * r).toFixed(0)}l2-5`; }).join(''), a, 2) + flower(-46, -3, 3, '#fff') + flower(38, 8, 3, '#ffb7ca'),
    fish: () => flat(goldfish(-4, 0, 5, a)) + el(0, 0, 96, 22.6, 'none', `stroke="${shade(it.c, -20)}" stroke-width="2" stroke-dasharray="8 6"`),
    check: () => `<clipPath id="rugc"><ellipse rx="104" ry="25"/></clipPath><g clip-path="url(#rugc)">${Array.from({ length: 40 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8); return (x + y) % 2 ? rr(-104 + x * 26, -25 + y * 10, 26, 10, 0, a) : ''; }).join('')}</g>`,
  }[it.p];
  return `<g class="r-rug" transform="translate(${cx} ${cy}) scale(${k})">${base}${P ? P() : ''}${el(0, 0, 104, 25, 'url(#g-soft)', 'opacity=".5"')}</g>`;
}

export function pictureArt(it, cx, cy, k = 1) {
  const c = it.c, F = (s, bg = '#fff') => rr(-31, -21, 66, 50, 4, 'rgba(0,0,0,.18)') + lit(-34, -26, 68, 52, 4, c) + rr(-28, -20, 56, 40, 1, bg) + `<svg x="-28" y="-20" width="56" height="40" viewBox="0 0 56 40">${s}</svg>` + rr(-28, -20, 56, 40, 1, 'url(#g-glass)', 'opacity=".35"');
  const P = {
    mount: () => F(pa('M0 40V26L16 8l12 14 8-9 20 20v7z', '#7f9fc4') + pa('M16 8l-6 7 4 1 3-2 4 2zM36 13l-5 5 4 1 3-1z', '#fff') + ball(46, 9, 5, '#ffd166'), '#cfe8ff'),
    sunset: () => F(rr(0, 24, 56, 16, 0, '#4a7fb8') + ball(28, 24, 9, '#ffdf6b') + rr(0, 25, 56, 15, 0, '#4a7fb8') + ln('M22 29h12M20 33h16M24 37h8', '#ffdf6b', 1.6), '#ff9d7a'),
    cat: () => F(catFace(28, 24, 1.05, '#6b676c', '#fbf8f3') + pa('M12 40q16-10 32 0z', '#f0b429'), '#f6e3c0'),
    fish: () => F(goldfish(30, 18, 1.3, '#ff9d5c') + ln('M8 40q-3-10 2-16M48 40q4-8 0-14', '#5bb56b', 2.4) + el(44, 10, 2, 2, '#fff') + el(48, 5, 1.4, 1.4, '#fff'), '#a9def5'),
    sun: () => F(ln('M28 40V20', '#5bb56b', 3) + leaf(28, 34, 12, 60, '#5bb56b') + [0, 40, 80, 120, 160, 200, 240, 280, 320].map((r) => `<ellipse cx="28" cy="7" rx="3.6" ry="7" fill="#ffc21f" transform="rotate(${r} 28 16)"/>`).join('') + el(28, 16, 6, 6, '#7a4a22'), '#e6f5ff'),
    moon: () => F(ball(38, 13, 8, '#fff3b0') + [[8, 8], [18, 16], [26, 6], [48, 26], [12, 26]].map(([x, y]) => star(x, y, 2.4, '#ffe28a')).join('') + pa('M0 40V32q14-8 28 0t28-2v10z', '#1c2350'), '#2f3a78'),
    clock: () => pa('M-22-14L-20-36L-4-24zM22-14L20-36L4-24z', c) + ball(0, 0, 25, c) + el(0, 0, 19, 19, '#fff') + [0, 90, 180, 270].map((r) => `<rect x="-1" y="-17" width="2" height="4" fill="#8a929c" transform="rotate(${r})"/>`).join('') + ln('M0 0V-11M0 0L8 4', '#33272a', 2.4) + el(0, 0, 2.4, 2.4, '#e5484d') + `<g class="r-pend">${ln('M0 24V36', c, 3)}${ball(0, 39, 5, '#e3b23c')}</g>`,
    map: () => F(pa('M6 10q10-6 18 0t14 4 12-2v18q-10 6-20 2t-24 2z', '#c9a86b') + ln('M10 30q8-10 16-6t18-10', '#e5484d', 1.8, 'stroke-dasharray="3 3"') + ln('M42 10l5 6M47 10l-5 6', '#e5484d', 2.4), '#f3e1b8'),
    heart: () => F(heart(28, 19, 11, '#e8536f') + heart(9, 10, 3, '#ff9fb8') + heart(47, 30, 3, '#ff9fb8'), '#fff0f3'),
    mirror: () => Array.from({ length: 12 }, (_, i) => `<path d="M-4-22L0-36L4-22z" fill="${c}" transform="rotate(${i * 30})"/>`).join('') + ball(0, 0, 24, c) + el(0, 0, 18, 18, '#d8f0fa') + el(0, 0, 18, 18, 'url(#g-glass)'),
    abs: () => F(rr(0, 0, 24, 22, 0, '#ffd166') + rr(26, 0, 30, 14, 0, '#4f8fe0') + rr(26, 16, 14, 24, 0, '#fff') + rr(42, 16, 14, 24, 0, '#e5574d') + rr(0, 24, 24, 16, 0, '#5bb56b') + ln('M25 0V40M0 23H25M25 15H56M41 15V40', '#2b2d31', 2.4)),
    rainbow: () => F(BOW.map((b, i) => pa(`M${4 + i * 3.4} 40a${24 - i * 3.4} ${28 - i * 3.4} 0 0 1 ${48 - i * 6.8} 0z`, b)).join('') + pa('M24.5 40a4 8 0 0 1 7 0z', '#dff1ff') + ball(6, 38, 7, '#fff') + ball(50, 38, 7, '#fff'), '#dff1ff'),
    photos: () => lit(-36, -26, 72, 54, 4, c) + rr(-32, -22, 64, 46, 2, '#e9c998') + [[-26, -18, '#a9d4ff', -5], [-4, -14, '#ffd9e4', 4], [12, -19, '#d5f0e3', -3], [-20, 4, '#fff3b0', 5], [6, 5, '#ddd3f5', -4]].map(([x, y, f, r], i) => `<g transform="rotate(${r} ${x + 8} ${y + 8})">${rr(x, y, 17, 18, 1, '#fff')}${rr(x + 2, y + 2, 13, 11, 0, f)}${i % 2 ? heart(x + 8.5, y + 7, 3, '#e8536f') : catFace(x + 8.5, y + 9, 0.3, '#6b676c')}${el(x + 8.5, y, 1.6, 1.6, '#e5484d')}</g>`).join(''),
    fly: () => F([[16, 14, '#4f8fe0'], [40, 14, '#ff9d5c'], [28, 28, '#c86fd1']].map(([x, y, f]) => el(x - 5, y - 2, 5, 6, f) + el(x + 5, y - 2, 5, 6, f) + el(x - 4, y + 5, 3.6, 3.6, shade(f, -20)) + el(x + 4, y + 5, 3.6, 3.6, shade(f, -20)) + rr(x - 0.8, y - 7, 1.6, 14, 0.8, '#33272a')).join(''), '#fdf6e3'),
  }[it.p];
  return `<g transform="translate(${cx} ${cy}) scale(${k})">${P()}</g>`;
}

export function lampArt(it, x, y = 44) {
  const c = it.c, cord = ln(`M0-260V-6`, '#6b6470', 2), glow = `<g class="r-lampglow">${el(0, 16, 62, 58, 'url(#g-glow)', 'opacity=".55"')}</g>`;
  const P = {
    cone: () => cord + both('M-20 14Q-16-12 0-12T20 14z', c, 'g-cyl') + el(0, 14, 20, 4, shade(c, -30)) + el(0, 15, 9, 5, '#fff6c2'),
    globe: () => cord + rr(-5, -8, 10, 7, 2, '#8a5a3b') + ball(0, 14, 17, c),
    lantern: () => cord + rr(-10, -8, 20, 5, 2, '#e3b23c') + both('M-12-3H12Q24 14 12 31H-12Q-24 14-12-3z', c) + ln('M-7-3Q-14 14-7 31M0-3V31M7-3Q14 14 7 31', shade(c, -28), 1.4) + rr(-10, 31, 20, 5, 2, '#e3b23c') + ln('M-4 36v12M0 36v15M4 36v12', '#e3b23c', 1.8),
    chand: () => cord + rr(-3, -8, 6, 20, 2, '#e3b23c') + ln('M0 12Q-18 26-30 8M0 12Q18 26 30 8M0 12Q-8 24-14 10M0 12Q8 24 14 10', '#e3b23c', 2.6) + [-30, -14, 14, 30].map((a, i) => rr(a - 2.5, (i % 3 ? 10 : 8) - 11, 5, 10, 1, '#fff') + el(a, (i % 3 ? 10 : 8) - 14, 3.4, 5, '#ffe28a')).join('') + [[-22, 22], [-10, 27], [0, 32], [10, 27], [22, 22]].map(([a, b]) => pa(`M${a} ${b - 6}l4 6-4 7-4-7z`, c) + pa(`M${a} ${b - 6}l4 6-4 7z`, '#fff', 'opacity=".6"')).join(''),
    star: () => cord + star(0, 14, 24, c) + star(-3, 11, 13, '#fff6c2') + star(-30, 34, 6, c) + star(30, 30, 6, c),
    cloud: () => cord + ball(-16, 14, 12, c) + ball(16, 14, 12, c) + ball(0, 8, 16, c) + rr(-24, 14, 48, 12, 6, c) + [[-12, 34], [2, 40], [14, 33]].map(([a, b]) => ln(`M${a} 26V${b}`, '#cfd6de', 1) + star(a, b + 4, 5, '#ffd93b')).join(''),
    mush: () => cord + rr(-7, 10, 14, 16, 5, '#fff6e6') + both('M-26 14Q-22-14 0-14T26 14Q0 22-26 14z', c) + [[-12, 4, 4], [2, -4, 5], [14, 6, 3.6]].map(([a, b, r]) => el(a, b, r, r * 0.8, '#fff')).join(''),
    fish: () => cord + both('M-22 12Q-4-8 16 10L30-2V26L16 14Q-4 32-22 12z', c) + el(-10, 9, 2.6, 2.6, '#33272a') + ln('M0 4q5 8 0 16M7 5q4 7 0 14', '#fff', 1.6, 'opacity=".8"'),
    bamboo: () => cord + both('M-14-6H14L24 24H-24z', c, 'g-cyl') + ln('M-9-6L-15 24M-3-6L-5 24M3-6L5 24M9-6L15 24M-17 4H17M-21 14H21', shade(c, -26), 1.4) + el(0, 24, 24, 4, shade(c, -30)) + el(0, 25, 9, 4, '#fff6c2'),
  }[it.p];
  return `<g transform="translate(${x} ${y})">${glow}${P()}</g>`;
}

export function plantArt(it, x, y, k = 1) {
  const c = it.c, G = '#4caf50', D = '#3b8f4a';
  const pot = shadow(0, 2, 30, 6) + both('M-19-30H19L14 2H-14z', c, 'g-cyl') + rr(-21, -34, 42, 8, 3, shade(c, 12)) + rr(-21, -34, 42, 8, 3, 'url(#g-top)');
  const P = {
    mon: () => [-62, -34, -8, 18, 44, 66].map((r, i) => `<g transform="translate(0 -32) rotate(${r})">${ln('M0 0V-34', D, 2.4)}${pa('M0-28C-22-34-20-62 0-72C20-62 22-34 0-28z', i % 2 ? G : '#5fc268')}${ln('M0-30V-66M0-40l-10-6M0-40l10-6M0-52l-10-6M0-52l10-6', D, 1.4)}</g>`).join(''),
    snake: () => [[-10, 62, -8], [0, 78, 0], [10, 66, 8], [-4, 50, -14], [6, 48, 14]].map(([a, h, r]) => `<g transform="translate(${a} -30) rotate(${r})">${pa(`M-5 0Q-8-${h / 2} 0-${h}Q8-${h / 2} 5 0z`, '#e4d774')}${pa(`M-3 0Q-5-${h / 2} 0-${h - 5}Q5-${h / 2} 3 0z`, D)}</g>`).join(''),
    cactus: () => lit(-12, -96, 24, 68, 12, '#5bb56b', 'g-cyl') + lit(-30, -76, 12, 28, 6, '#5bb56b', 'g-cyl') + rr(-26, -58, 18, 10, 5, '#5bb56b') + lit(18, -84, 12, 30, 6, '#5bb56b', 'g-cyl') + rr(8, -64, 18, 10, 5, '#5bb56b') + ln('M-5-84v44M0-88v50M5-84v44', '#8fd69b', 1.4) + flower(0, -98, 5, '#ff8fa8') + flower(24, -86, 3.4, '#ff8fa8'),
    sun: () => [[-13, 66, -6], [12, 82, 5]].map(([a, h, r]) => `<g transform="translate(${a} -32) rotate(${r})">${ln(`M0 0V-${h}`, D, 3)}${leaf(0, -h * 0.4, 18, 60, G)}${leaf(0, -h * 0.3, 18, -60, G)}${Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-${h + 13}" rx="4" ry="8" fill="#ffc21f" transform="rotate(${i * 30} 0 -${h})"/>`).join('')}${ball(0, -h, 9, '#7a4a22')}</g>`).join(''),
    tulip: () => [[-14, 44, -12, '#e5484d'], [-5, 58, -4, '#ffd166'], [6, 62, 5, '#ff8fa8'], [15, 46, 14, '#c3aef0']].map(([a, h, r, f]) => `<g transform="translate(${a} -32) rotate(${r})">${ln(`M0 0V-${h}`, D, 2.4)}${leaf(0, 0, 32, 16, G)}${both(`M-9-${h + 14}Q-10-${h - 2} 0-${h - 2}T9-${h + 14}L4-${h + 8}L0-${h + 16}L-4-${h + 8}z`, f)}</g>`).join(''),
    bonsai: () => ln('M0-32Q-12-48 4-58T-4-82', '#7a4a2a', 8) + ln('M2-58Q16-62 22-68', '#7a4a2a', 5) + [[-10, -88, 24, 13], [12, -98, 20, 12], [28, -72, 17, 10], [-24, -68, 14, 8]].map(([a, b, r, q]) => ball(a, b, r, '#58a55c', q)).join(''),
    sakura: () => ln('M0-32Q-4-56 4-70M2-60Q-14-70-22-82M4-70Q18-78 24-92', '#6d432a', 5) + [[-22, -88, 17], [2, -100, 20], [26, -94, 16], [-6, -78, 14], [16, -76, 13]].map(([a, b, r]) => ball(a, b, r, '#ffb7ca')).join('') + [[-24, -92], [0, -104], [22, -96], [-4, -78], [14, -80]].map(([a, b]) => flower(a, b, 3.4, '#fff', '#ff6b9a')).join(''),
    xmas: () => rr(-4, -40, 8, 12, 1, '#6d432a') + [[0, -36, 34, 34], [0, -58, 27, 30], [0, -80, 20, 28]].map(([a, b, w, h]) => both(`M${a - w} ${b}L${a} ${b - h}L${a + w} ${b}Q${a} ${b + 8} ${a - w} ${b}z`, '#2f8f57')).join('') + star(0, -110, 9, '#ffd93b') + [[-18, -42, '#e5484d'], [4, -46, '#ffd166'], [20, -40, '#7fb3f0'], [-10, -62, '#ffd166'], [12, -66, '#e5484d'], [0, -84, '#ff9fb8']].map(([a, b, f]) => ball(a, b, 4, f)).join(''),
    palm: () => ln('M0-32Q-6-58 4-80', '#a8744a', 8) + ln('M-3-44h7M-4-54h7M-2-64h7', '#7a4a2a', 1.6) + [-100, -64, -24, 20, 62, 98].map((r) => `<g transform="translate(4 -80) rotate(${r})">${pa('M0 0C-12-14-8-36 4-46C8-32 10-12 0 0z', r % 40 ? G : '#6cc070')}</g>`).join(''),
    bamboo: () => [[-10, 60], [0, 84], [10, 70]].map(([a, h]) => Array.from({ length: Math.floor(h / 14) }, (_, i) => lit(a - 3.5, -46 - i * 14, 7, 13, 2, '#7cc96b', 'g-cyl')).join('') + leaf(a, -30 - h, 16, 40, G) + leaf(a, -30 - h, 16, -40, G)).join('') + rr(-16, -56, 32, 5, 2, '#e5484d'),
    coin: () => ln('M0-32Q-2-56 0-66', '#7a4a2a', 5) + ball(-14, -74, 16, '#58b368') + ball(14, -76, 16, '#58b368') + ball(0, -90, 18, '#6cc97a') + [[-16, -72], [12, -72], [0, -92], [-4, -60], [22, -84]].map(([a, b]) => ball(a, b, 6, '#ffc83d') + star(a, b, 3, '#fff3b0')).join(''),
  }[it.p];
  return `<g class="r-plant" transform="translate(${x} ${y}) scale(${k})">${P()}${pot}</g>`;
}

export function gardenArt(it, x, y, k = 1) {
  const c = it.c, a = it.c2, bar = (d, w = 6, f = c) => ln(d, shade(f, -30), w + 1.5) + ln(d, f, w);
  const P = {
    swing: () => shadow(0, 4, 64, 11) + bar('M-52 4L-40-104M-28 4L-40-104M52 4L40-104M28 4L40-104') + bar('M-46-104H46', 8) + `<g class="r-swing">${ln('M-24-102V-34M24-102V-34', '#d9c7a0', 2.4)}${lit(-32, -64, 64, 24, 6, a)}${lit(-34, -40, 68, 10, 4, shade(a, -14))}${heart(0, -52, 6, '#fff')}</g>`,
    fount: () => shadow(0, 6, 60, 12) + both('M-54-18H54Q48 8 30 8H-30Q-48 8-54-18z', c) + el(0, -18, 54, 10, shade(c, 30)) + el(0, -17, 46, 7.5, a) + lit(-6, -58, 12, 42, 3, c, 'g-cyl') + both('M-26-62H26Q20-48 0-48T-26-62z', c) + el(0, -62, 26, 5, a) + `<g class="r-steam">${ln('M0-64V-86M0-86Q-16-92-20-66M0-86Q16-92 20-66M-26-60Q-34-44-34-24M26-60Q34-44 34-24', '#dff3ff', 3)}</g>`,
    house: () => shadow(4, 6, 62, 11) + box(-40, -56, 72, 60, c, { d: 18 }) + both('M-52-54L-4-96L44-54z', a) + pa('M44-54L-4-96L8-102L58-62z', shade(a, -26)) + pa('M-22 4V-24A18 18 0 0 1 14-24V4z', '#5a3a2a') + rr(-24, -52, 40, 9, 3, '#8b5a3c') + paw(-4, -66, 9, '#fff'),
    tent: () => shadow(0, 4, 66, 11) + both('M-58 2L0-88L58 2z', c) + pa('M0-88L58 2H34z', shade(c, -22)) + pa('M-16 2L0-60L18 2z', '#6d432a') + pa('M-16 2L0-60L-4-20Q-8-4-22 2z', a) + ln('M0-88V-98', '#8b5a3c', 3) + pa('M0-98l14 5-14 5z', '#e5574d') + [[-34, -14], [-22, -34], [34, -10]].map(([p, q]) => star(p, q, 5, a)).join(''),
    snow: () => shadow(0, 4, 40, 9) + ball(0, -20, 26, c) + ball(0, -58, 20, c) + ball(0, -86, 14, c) + el(-5, -88, 1.8, 2.2, '#222') + el(5, -88, 1.8, 2.2, '#222') + pa('M0-85l14 3-14 3z', '#ff8c42') + rr(-14, -76, 28, 7, 3, a) + rr(6, -74, 7, 20, 3, a) + rr(-16, -100, 32, 5, 2, '#33272a') + rr(-10, -118, 20, 20, 2, '#33272a') + rr(-10, -105, 20, 4, 0, a) + ln('M-18-60L-38-74M18-60L38-72', '#7a4a2a', 3) + el(0, -62, 2, 2, '#222') + el(0, -52, 2, 2, '#222'),
    bbq: () => shadow(0, 4, 44, 8) + ln('M-18-40L-30 4M18-40L30 4M0-38V4', '#8a929c', 4) + both('M-36-62H36Q30-34 0-34T-36-62z', c) + el(0, -62, 36, 7, '#8a929c') + el(0, -62, 32, 5, a) + [[-16, -65], [0, -67], [15, -65]].map(([p, q]) => ln(`M${p - 8} ${q}h16`, '#a8683a', 6)).join('') + `<g class="r-steam">${ln('M-12-76q-6-8 0-14t0-14M10-76q-6-8 0-14t0-14', '#fff', 3)}</g>`,
    tea: () => shadow(0, 4, 60, 11) + ln('M0-30V-118', '#cfd6de', 4) + both('M-58-92Q-50-126 0-128T58-92Q44-98 29-92T0-92T-29-92T-58-92z', a) + pa('M-29-92Q-26-122 0-128Q26-122 29-92Q14-98 0-92Q-14-98-29-92z', '#fff') + ln('M0-34V2', '#b9c0cc', 5) + el(0, -30, 36, 8, shade(c, -20)) + el(0, -34, 36, 8, c) + ball(-12, -40, 6, '#ffb7ca', 5) + rr(6, -46, 9, 9, 2, '#8ad9c4') + ln('M-46-20v22M-46-20h-12v-20M46-20v22M46-20h12v-20', '#b9c0cc', 4),
    light: () => [[-34, 0, 0.8], [8, 6, 1.05]].map(([p, q, s]) => `<g transform="translate(${p} ${q}) scale(${s})">${shadow(0, 2, 16, 4)}<g class="r-lampglow">${el(0, -92, 40, 40, 'url(#g-glow)')}</g>${lit(-3, -80, 6, 82, 2, c, 'g-cyl')}${lit(-8, -4, 16, 7, 2, c)}${both('M-12-82H12L9-104H-9z', a)}${ln('M-12-82L-9-104M12-82L9-104M0-82V-104', c, 1.8)}${pa('M-14-104L0-116L14-104z', c)}</g>`).join(''),
    sand: () => shadow(0, 4, 62, 13) + el(0, -8, 58, 16, '#c98d5b') + el(0, -11, 52, 13, c) + both('M-26-12Q-22-36-14-36H2Q10-36 12-12z', shade(c, -8)) + rr(-20, -46, 7, 12, 1, shade(c, -12)) + rr(-1, -46, 7, 12, 1, shade(c, -12)) + pa('M2-46v-12l10 4-10 4z', a) + both('M22-14H42L38-34H26z', a) + ln('M24-34q8-12 16 0', '#fff', 2.4) + ln('M-42-10l10-18', '#7fb3f0', 4),
    slide: () => shadow(0, 4, 66, 11) + ln('M-40 4V-84M-18 4V-84', '#e5574d', 5) + [-8, -26, -44, -62].map((q) => ln(`M-40 ${q}H-18`, '#e5574d', 4)).join('') + ln('M-42-84Q-30-104-16-84', '#e5574d', 5) + both('M-22-74H-8Q14-70 24-34T58-4V6H40Q20 0 8-34T-22-62z', c) + pa('M-22-66Q0-66 14-34T52 2H58V6H40Q20 0 8-34T-22-62z', a, 'opacity=".55"') + rr(-44, -72, 30, 6, 2, a),
  }[it.p];
  return `<g transform="translate(${x} ${y}) scale(${k})">${P()}</g>`;
}

export function fenceArt(it) {
  const xs = Array.from({ length: 17 }, (_, i) => -140 + i * 38), c = it.c;
  if (it.p === 'hedge') return xs.map((x, i) => ball(x + 10, 262 - (i % 2) * 4, 27, i % 2 ? c : shade(c, 12), 30)).join('') + xs.map((x, i) => (i % 2 ? flower(x + 6, 250, 3.4, '#ffb7ca') : flower(x + 14, 268, 3.4, '#fff'))).join('');
  if (it.p === 'brick') return rr(-160, 234, 700, 56, 0, c) + rr(-160, 234, 700, 56, 0, 'url(#g-top)') + ln([246, 258, 270, 282].map((y) => `M-160 ${y}H540`).join('') + Array.from({ length: 30 }, (_, i) => `M${-150 + i * 24} ${i % 2 ? 234 : 246}v12M${-138 + i * 24} ${i % 2 ? 258 : 270}v12`).join(''), shade(c, 40), 1.8) + rr(-164, 228, 708, 9, 2, shade(c, -18));
  const post = (x, i) => {
    const f = it.p === 'rainbow' ? BOW[(i + 6) % 6] : c;
    const d = it.p === 'flat' ? `M${x} 288v-58h22v58z` : it.p === 'heart' ? `M${x} 288v-46C${x} 226 ${x + 11} 228 ${x + 11} 236C${x + 11} 228 ${x + 22} 226 ${x + 22} 242v46z` : it.p === 'cat' ? `M${x} 288v-62l7 8h8l7-8v62z` : `M${x} 288v-52l11-10 11 10v52z`;
    return pa(d, f) + pa(d, 'url(#g-cyl)', 'opacity=".6"') + (it.p === 'cat' ? el(x + 7, 243, 1.4, 1.8, '#33272a') + el(x + 15, 243, 1.4, 1.8, '#33272a') + el(x + 11, 247, 1.4, 1, '#d9706c') : '');
  };
  const rail = it.p === 'rainbow' ? '#ffffff' : shade(c, -10);
  return rr(-160, 254, 680, 7, 2, rail) + rr(-160, 272, 680, 7, 2, rail) + xs.map(post).join('');
}
