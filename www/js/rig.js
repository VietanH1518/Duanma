import { ART } from './poses.js';
import { RIG } from './rigart.js';
import { INK, DEC, FOLDS, knit, thermo } from './cat.js';
import { ITEM, outfit } from './wardrobe.js';
import { ART_DEFS } from './rooms.js';
import { PROPS } from './props.js';

const F = ART.f, Z = ART.z, D = ART.p;
const K = 0.1706, SZ = 2048, PAD = 8, RAD = Math.PI / 180;
const HANDS = Object.keys(RIG.z).filter((k) => k.startsWith('h_'));
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const step = (x, a, b) => ease((x - a) / (b - a));
const mg = (m, s) => `<g transform="matrix(${m.join(' ')})">${s}</g>`;

const limb = () => ({ s: 30.5, e: 11, w: 0, u: 0, k: 1, z: 1, m: 1, x: 0, y: 0, r: 0, t: 1, q: 1, h: 'rest' });
export const rest = () => ({
  x: 0, y: 0, r: 0, rp: 700, sx: 1, sy: 1, yw: 0, px: 0, py: 0, pr: 0, b: 0, st: 0,
  hx: 0, hy: 0, hr: 0, hw: 0, hp: 0, hz: 1,
  bl: 0, br: 0, eh: 0, he: 0, bw: 0, ba: 0, gx: 0, gy: 0, gc: 0, pu: 1, lk: 1,
  mj: 0, ms: 0, mo: 0, my: 0, mt: 0, mx: 0, bh: 0,
  el: 0, er: 0, tb: -62, tc: -140, tw: 6, tf: 0.3, ts: 1,
  it: 0, iu: 0, iv: 1, fo: 0, id: 1, ph: 0, sh: 1, al: 1, bd: 1, ht: 1, th: 1,
  L: limb(), R: limb(), props: null,
});

const pics = {};
const pic = (src) => pics[src] || (pics[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[src]; no(new Error('img')); }; i.src = src; }));
const art = () => Promise.all([pic('img/cat/rig.webp'), pic('img/cat/1.webp')]);

let ruler;
const sizes = new Map();
const breathe = () => new Promise((r) => setTimeout(r));
function measure(s) {
  const had = sizes.get(s);
  if (had) return had;
  if (!ruler) {
    ruler = document.createElementNS(NS, 'svg');
    ruler.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
    document.body.appendChild(ruler);
  }
  ruler.innerHTML = `<g>${s}</g>`;
  const b = ruler.firstChild.getBBox();
  ruler.innerHTML = '';
  const r = [Math.floor(b.x - 16), Math.floor(b.y - 16), Math.ceil(b.width + 32), Math.ceil(b.height + 32)];
  if (sizes.size > 300) sizes.clear();
  sizes.set(s, r);
  return r;
}

function shelve(list, W, q) {
  let H = 0;
  const rows = [];
  for (const c of list.slice().sort((a, b) => b.r[3] - a.r[3])) {
    const w = Math.ceil(c.r[2] * q) + PAD, h = Math.ceil(c.r[3] * q) + PAD;
    let r = rows.find((x) => x.w + w <= W && x.h >= h);
    if (!r) { r = { y: H, w: 0, h }; rows.push(r); H += h; }
    c.x = r.w + PAD / 2; c.y = r.y + PAD / 2; c.w = c.r[2] * q; c.h = c.r[3] * q;
    r.w += w;
  }
  return H;
}

const spr = (g, im, c) => g.drawImage(im, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]);
function paint(g, list) {
  list = list.filter((x) => x[0]);
  if (!list.length) return;
  g.save();
  g.clip(new Path2D(list.map((x) => x[0]).join('')));
  for (const [d, c] of list) { const p = new Path2D(d); g.fillStyle = g.strokeStyle = c; g.lineWidth = 1.8; g.fill(p); g.stroke(p); }
  g.restore();
}
const ellipse = (g, x, y, a, b, f) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = f; g.fill(); };
const glow = (g, x, y, a, b, stops) => { g.save(); g.translate(x, y); g.scale(1, b / a); const k = g.createRadialGradient(0, 0, 0, 0, 0, a); stops.forEach(([o, c]) => k.addColorStop(o, c)); g.fillStyle = k; g.beginPath(); g.arc(0, 0, a, 0, 7); g.fill(); g.restore(); };

async function bake(w, st) {
  const [RI, PI] = await art();
  const o = outfit(w), T = o.top, N = o.neck, S = o.shoes;
  const B = T && T.low && o.bottom && o.bottom.kind === 'skirt' ? null : o.bottom;
  const skin = ITEM[w.skin], C = { fur: skin.fur, belly: skin.belly, earin: skin.earin, iris: ITEM[w.eye].iris, stripe: skin.stripe === skin.fur ? '' : skin.stripe };
  const cells = [], vecs = [];
  let sheet;
  const vec = (m, s) => { const v = { s: mg(m, s).replace(/var\(--([a-z]+)(?:,[^()]*)?\)/g, (_, k) => C[k] || 'none') }; v.r = measure(v.s); vecs.push(v); return v; };
  const put = (g, v) => v && g.drawImage(sheet, v.x, v.y, v.w, v.h, v.r[0], v.r[1], v.r[2], v.r[3]);
  const cell = (k, r, d) => cells.push({ k, r, d });
  const vcell = (k, m, s) => { if (s) { const v = vec(m, s); cell(k, v.r, (g) => put(g, v)); } };
  const box = (z, m = 3) => [z[4] - m, z[5] - m, z[6] + m * 2, z[7] + m * 2];
  const G = RIG.p, X = RIG.z;
  const strip = (k, list) => cell(k, box(X[k]), (g) => { paint(g, list); spr(g, RI, X[k]); });

  if (T && T.back) vcell('cape', F.body, T.back());
  strip(st.fluff ? 'tf' : 'tail', st.fluff ? [[G.tf, C.fur], [G.tfw, C.belly]] : [[G.tail, C.fur], [G.tailw, C.belly]]);
  cells[cells.length - 1].k = 'tail';

  const [len, sc, cc] = (T && T.sl) || [0];
  const long = len > 60, short = len > 0 && !long;
  if (long) cell('sl', box(X.sl), (g) => {
    paint(g, [[G.sl, sc], [G.cuff, cc || sc], [G.cufft, (T.jk && T.trim) || cc || sc]]); spr(g, RI, X.sl);
    if (T.patch) { g.rotate(-30.5 * RAD); g.translate(-228, -538); spr(g, PI, Z.patchL[0]); }
  });
  if (short) strip('ssl', [[G.ssl, sc]]);
  if (!long) strip('ba', [[G.ba, C.fur]]);
  for (const h of HANDS) strip(h, [[G[h + 'd'], C.fur], [G[h + 'w'], C.belly]]);

  const bare = !B || B.kind === 'sp' || B.kind === 'skirt';
  if (bare) [[192, 736, 164, 320], [352, 736, 168, 320]].forEach((r, i) => cell('bl' + i, r, (g) => { paint(g, [[D.bl, C.fur]]); spr(g, PI, Z.bl[i]); }));
  const sock = !S || S.kind !== 'art';
  const foot = S && S.foot && S.foot();
  [[138, 950, 186, 184], [386, 950, 190, 184]].forEach((r, i) => {
    const m = i ? F.footR : F.footL;
    const v = foot && vec(m, foot);
    const R = v ? [Math.min(r[0], v.r[0]), Math.min(r[1], v.r[1])] : r;
    if (v) { R[2] = Math.max(r[0] + r[2], v.r[0] + v.r[2]) - R[0]; R[3] = Math.max(r[1] + r[3], v.r[1] + v.r[3]) - R[1]; }
    cell('ft' + i, R, (g) => {
      const cut = (d) => { const p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix(m)); g.clip(p); };
      if (sock) { g.save(); if (S && S.cut) cut(`M62 200H130V${S.tuck && !bare ? 256 : S.cut}H62z`); paint(g, [[D.bf, C.belly]]); spr(g, PI, Z.bf[i]); g.restore(); }
      if (S && S.kind === 'art') { paint(g, [[D.sh, S.c[0]], [D.shr, S.c[1]]]); spr(g, PI, Z.sh[i]); }
      if (v) { g.save(); if (S.tuck && !bare) cut('M58 253H134V330H58z'); put(g, v); g.restore(); }
    });
  });

  if (B && B.kind === 'skirt') vcell('skirt', F.hip, B.pat());
  else if (B) {
    const k = B.kind, pl = B.pat(), vl = pl && vec(k === 'sp' ? F.thL : F.legL, pl), vr = pl && vec(k === 'sp' ? F.thR : F.legR, pl);
    cell('leg', box(X[k]), (g) => {
      paint(g, [[G[k + 'L'] + G[k + 'R'], B.c]]);
      if (pl) for (const [q, v] of [['L', vl], ['R', vr]]) { g.save(); g.clip(new Path2D(G[k + q])); put(g, v); g.restore(); }
      if (B.hem) { g.fillStyle = B.hem; g.fill(new Path2D(G[k + 'H'])); }
      spr(g, RI, X[k]);
    });
  }
  if (T && T.low) vcell('low', F.hip, T.low());

  if (T) {
    const k = T.jk ? 'jk' : 'top', pat = T.pat(), vp = pat && vec(F.body, pat), col = T.col && vec(F.body, T.col()), kn = T.jk && vec(F.body, knit(cc || T.c));
    cell('tor', [160, 374, 392, 456], (g) => {
      paint(g, [[G[k], T.c]]);
      if (vp) { g.save(); g.clip(new Path2D(G[k])); put(g, vp); g.restore(); }
      if (T.jk) { paint(g, [[G.tee, T.tee || '#f4f0e8']]); paint(g, [[G.trim, T.trim || T.c]]); }
      spr(g, RI, X[k]);
      if (T.jk) { paint(g, [[D.neck, C.fur]]); Z.neck.forEach((c) => spr(g, PI, c)); put(g, kn); } else paint(g, [[D.neckc, C.fur]]);
      if (col) put(g, col);
      if (T.patch) spr(g, PI, [199.5, 1483, 78, 52, 396, 538, 104, 69.3]);
    });
  } else cell('tor', [200, 420, 306, 416], (g) => { paint(g, [[D.nt, C.fur], [D.ntb, C.belly]]); Z.nt.forEach((c) => spr(g, PI, c)); });

  if (N) {
    const [nx, ny] = F.neckb, [tx, ty] = F.tag;
    const v = N.draw && vec(F.neck, N.draw());
    if (N.tag) cell('nk', [298, 480, 112, 164], (g) => {
      const p = new Path2D(`M${nx - 34} ${ny + 2}Q${nx - 26} ${ny + 56} ${tx} ${ty - 30}Q${nx + 26} ${ny + 56} ${nx + 34} ${ny + 2}`);
      g.strokeStyle = INK; g.lineWidth = 7; g.stroke(p); g.strokeStyle = '#a9afba'; g.lineWidth = 3.4; g.stroke(p);
      Z.tag.forEach((c) => spr(g, PI, c));
    });
    else if (v) cell('nk', v.r, (g) => put(g, v));
    if (N.ph) Z.ph.forEach((z) => cell(z[4] > 354 ? 'ph1' : 'ph0', box(z), (g) => { paint(g, [[D.ph, N.ph[0]]]); paint(g, [[D.phr, N.ph[1]]]); paint(g, [[D.phl, N.ph[2]]]); spr(g, PI, z); }));
  }

  Z.ear.forEach((z, i) => cell('ear' + i, box(z), (g) => { paint(g, [[D.ear, C.fur]]); paint(g, [[D.earin, C.earin]]); spr(g, PI, z); }));
  if (st.fold) FOLDS.forEach((s, i) => vcell('fold' + i, F.face, s));
  const tab = C.stripe && vec(F.face, `<path d="M106 78l2.5 11M115 76v11M124 78l-2.5 11M80 110l8.5 1.5M80.5 118l8-.5M150 110l-8.5 1.5M149.5 118l-8-.5" fill="none" stroke="${C.stripe}" stroke-width="3" stroke-linecap="round"/>`);
  cell('head', [138, 74, 446, 374], (g) => {
    paint(g, [[D.head, C.fur]]);
    if (tab) { g.save(); g.clip(new Path2D(D.head)); put(g, tab); g.restore(); }
    paint(g, [[D.white, C.belly]]);
    Z.head.forEach((c) => spr(g, PI, c));
    if (st.sick) { g.fillStyle = 'rgba(139,191,90,.34)'; g.fill(new Path2D(D.head)); }
  });
  Z.nose.forEach((z) => cell('nose', box(z), (g) => spr(g, PI, z)));
  cell('br0', [222, 156, 96, 52], (g) => paint(g, [[D.browL, C.belly]]));
  cell('br1', [390, 154, 98, 54], (g) => paint(g, [[D.browR, C.belly]]));
  if (o.hair && o.hair.under) vcell('hairb', F.face, o.hair.under());
  if (o.hair) {
    const hc = o.hat && o.hat.cut, hs = hc && o.hair.tucked ? o.hair.tucked() : o.hair.draw();
    if (hs) vcell('hair', F.face, hc ? `<clipPath id="hc"><path d="M-60-60H${115 - hc[0]}V${hc[1]}H${115 + hc[0]}V-60H290V300H-60z"/></clipPath><g clip-path="url(#hc)">${hs}</g>` : hs);
  }
  if (o.acc) vcell('acc', F.face, o.acc.draw());
  if (o.hat) vcell('hat', F.face, o.hat.draw());
  if (st.dec && DEC[st.dec]) vcell('dec', F.face, DEC[st.dec]);
  if (o.hand) vcell('item', F.item, o.hand.draw());
  if (st.sick) vcell('thm', F.face, thermo.replace(' class="p-thermo"', ''));
  if (st.dirty) {
    cell('dt0', [236, 146, 250, 220], (g) => [[97, 92, 3.2], [138, 124, 2.8]].forEach(([x, y, r]) => ellipse(g, x * 5.061 - 227.5, y * 5.061 - 290.7, r * 5, r * 4.4, '#8d6e4f')));
    cell('dt1', [250, 680, 220, 360], (g) => [[97, 176, 4], [133, 190, 3.4], [100, 236, 3.6]].forEach(([x, y, r]) => ellipse(g, 354 + 4.34 * (x - 115), 1141 + 4.34 * (y - 276), r * 4.3, r * 3.8, '#8d6e4f')));
  }
  cell('shd', [0, 0, 160, 80], (g) => glow(g, 80, 40, 80, 40, [[0, 'rgba(0,0,0,.36)'], [0.55, 'rgba(0,0,0,.17)'], [1, 'rgba(0,0,0,0)']]));
  if (!long && !short) cell('dsk', [-50, -50, 100, 100], (g) => ellipse(g, 0, 0, 47, 47, INK));
  cell('blu', [0, 0, 64, 40], (g) => glow(g, 32, 20, 32, 20, [[0, 'rgba(255,120,130,.75)'], [0.6, 'rgba(255,120,130,.5)'], [1, 'rgba(255,120,130,0)']]));
  if (st.glow) cell('aura', [0, 0, 200, 200], (g) => glow(g, 100, 100, 100, 100, [[0, 'rgba(255,224,138,.95)'], [0.6, 'rgba(255,210,77,.35)'], [1, 'rgba(255,210,77,0)']]));
  const ph = N && N.ph ? N.ph : ['#3f3d44', '#c9463f', '#c4c3c8'];
  let t0 = performance.now();
  const pause = async () => { if (performance.now() - t0 > 6) { await breathe(); t0 = performance.now(); } };
  for (const k in PROPS) { vcell('p_' + k, [1, 0, 0, 1, 0, 0], PROPS[k](C, ph)); await pause(); }

  const vh = shelve(vecs, 1600, 0.9);
  sheet = await pic('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" width="1600" height="${vh}" viewBox="0 0 1600 ${vh}"><defs>${ART_DEFS}</defs>${vecs.map((v) => `<svg x="${v.x}" y="${v.y}" width="${v.w}" height="${v.h}" viewBox="${v.r.join(' ')}" preserveAspectRatio="none">${v.s}</svg>`).join('')}</svg>`));
  let q = 0.9, H = shelve(cells, SZ, q);
  while (H > SZ) { q -= 0.05; H = shelve(cells, SZ, q); }
  const cv = document.createElement('canvas');
  cv.width = SZ; cv.height = H > SZ / 2 ? SZ : SZ / 2;
  const g = cv.getContext('2d');
  g.imageSmoothingQuality = 'high';
  const at = {};
  for (const c of cells) {
    g.save();
    g.beginPath(); g.rect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); g.clip();
    g.translate(c.x, c.y); g.scale(q, q); g.translate(-c.r[0], -c.r[1]);
    c.d(g);
    g.restore();
    at[c.k] = { r: c.r, u: c.x / cv.width, v: c.y / cv.height, du: q / cv.width, dv: q / cv.height, grid: {} };
    await pause();
  }
  Object.keys(pics).forEach((k) => k.startsWith('data:') && delete pics[k]);
  return { cv, at, q, H, long, short, bare, top: !!T, bot: !!B, skirt: !!(B && B.kind === 'skirt'), over: !!(S && S.over && !bare), item: !!o.hand, hat: !!o.hat, iris: C.iris, eye: PI, fold: st.fold, chub: st.chub, slim: st.slim };
}

function mesh(c, nx, ny) {
  const k = nx * 100 + ny;
  if (c.grid[k]) return c.grid[k];
  const n = (nx + 1) * (ny + 1), m = { n, X: new Float32Array(n), Y: new Float32Array(n), U: new Float32Array(n), V: new Float32Array(n), I: [] };
  const [x, y, w, h] = c.r;
  for (let j = 0, i = 0; j <= ny; j++) for (let a = 0; a <= nx; a++, i++) {
    m.X[i] = x + (w * a) / nx; m.Y[i] = y + (h * j) / ny;
    m.U[i] = c.u + (m.X[i] - x) * c.du; m.V[i] = c.v + (m.Y[i] - y) * c.dv;
    if (a < nx && j < ny) m.I.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1);
  }
  return (c.grid[k] = m);
}

const split = (p) => { const o = [p[0], p[1]]; for (let i = 0; i + 7 < p.length; i += 6) { const [a, b, c, d, e, f, g, h] = p.slice(i, i + 8), m = (x, y) => (x + y) / 2; const x1 = m(a, c), y1 = m(b, d), x2 = m(c, e), y2 = m(d, f), x3 = m(e, g), y3 = m(f, h), x4 = m(x1, x2), y4 = m(y1, y2), x5 = m(x2, x3), y5 = m(y2, y3); o.push(x1, y1, x4, y4, m(x4, x5), m(y4, y5), x5, y5, x3, y3, g, h); } return o; };
const back = (p) => { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
const oval = (x, y, a, b) => { const k = 0.5523; return [split([x - a, y, x - a, y - b * k, x - a * k, y - b, x, y - b, x + a * k, y - b, x + a, y - b * k, x + a, y]), split([x + a, y, x + a, y + b * k, x + a * k, y + b, x, y + b, x - a * k, y + b, x - a, y + b * k, x - a, y])]; };
const okU = [287, 341, 292, 352, 306, 363, 324, 363, 338, 363, 349, 361, 354, 354, 360, 361, 371, 364, 386, 364, 404, 364, 416, 354, 421, 341];
const joyU = [288, 340, 296, 354, 310, 361, 325, 361, 339, 361, 349, 358, 354, 352, 360, 358, 370, 361, 384, 361, 399, 361, 413, 354, 421, 340];
const sadU = split([306, 374, 322, 357, 340, 351, 354, 351, 368, 351, 386, 357, 402, 374]);
const MOUTH = {
  ok: [okU, back(okU)], mj: [joyU, split([421, 340, 420, 372, 394, 402, 355, 402, 316, 402, 291, 372, 288, 340])], ms: [sadU, back(sadU)],
  mo: oval(354, 374, 17, 20), my: oval(354, 380, 38, 34), mt: oval(354, 375, 36, 21),
};
const MK = ['mj', 'ms', 'mo', 'my', 'mt'];
const LIDS = D.eyeO.split('M').slice(1).map((s) => 'M' + s);
const EYE = [
  { c: 271, i: [281, 268, 32.5, 34.5], p: [285, 267, 21.5, 28.4], h: [274, 252, 7.6], b: [298, 283, 3.6] },
  { c: 438, i: [430, 268, 33, 34.5], p: [429.5, 267, 21.5, 28.4], h: [418.5, 252, 7.6], b: [443, 283, 3.6] },
];
const LASH = Z.eye.slice().sort((a, b) => a[4] - b[4]);

function drawEye(g, i, c, p, iris, im, lid) {
  const E = EYE[i], s = c < 0 ? 1 - c : 1 - c * 0.95, ya = c < 0 ? 266 : 293 - p.eh * 30;
  const gx = p.gx * 10 + (i ? -1 : 1) * p.gc * 9, gy = p.gy * 8;
  if (c < 0.86) {
    g.save();
    g.translate(0, ya); g.scale(1, s); g.translate(0, -ya);
    g.fillStyle = '#fbf7ef'; g.fill(lid[i]); g.save(); g.clip(lid[i]);
    g.translate(0, ya); g.scale(1, 1 / s); g.translate(gx, gy - ya);
    if (p.he > 0.5) {
      const [x, y] = E.i;
      g.translate(x, y - 4); g.scale(1.9 * p.pu, 1.9 * p.pu);
      g.beginPath(); g.moveTo(0, 17); g.bezierCurveTo(-26, 0, -14, -21, 0, -8); g.bezierCurveTo(14, -21, 26, 0, 0, 17);
      g.fillStyle = '#ff4d74'; g.fill(); ellipse(g, -6.5, -6, 3, 3.6, 'rgba(255,255,255,.85)');
    } else {
      ellipse(g, ...E.i, iris);
      const k = g.createLinearGradient(0, E.i[1] - 34, 0, E.i[1] + 34);
      k.addColorStop(0, 'rgba(74,34,0,.55)'); k.addColorStop(0.5, 'rgba(74,34,0,0)'); k.addColorStop(1, 'rgba(255,242,176,.6)');
      ellipse(g, ...E.i, k);
      g.beginPath(); g.ellipse(E.i[0], E.i[1], 31.2, 33, 0, 0, 7); g.strokeStyle = 'rgba(84,40,10,.6)'; g.lineWidth = 3.4; g.stroke();
      ellipse(g, E.p[0], E.p[1], E.p[2] * p.pu, E.p[3] * (0.4 + 0.6 * p.pu), '#1d1512');
      ellipse(g, E.h[0], E.h[1], E.h[2], E.h[2], '#fff'); ellipse(g, E.b[0], E.b[1], E.b[2], E.b[2], 'rgba(255,255,255,.8)');
    }
    g.restore();
    spr(g, im, LASH[i]);
    g.restore();
  }
  if (c > 0.6) {
    const q = 1 - 2 * p.eh, y = 273 - 11 * q + (1 - Math.abs(q)) * 8, x = E.c;
    g.globalAlpha = step(c, 0.6, 0.88);
    g.beginPath(); g.moveTo(x - 42, y); g.bezierCurveTo(x - 27, y + q * 38, x + 27, y + q * 38, x + 42, y); g.bezierCurveTo(x + 25, y + q * 25, x - 25, y + q * 25, x - 42, y); g.closePath();
    g.fillStyle = g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.fill(); g.stroke();
    g.globalAlpha = 1;
  }
}

function drawMouth(g, p) {
  const U = MOUTH.ok[0].slice(), L = MOUTH.ok[1].slice();
  let open = 0;
  for (const k of MK) {
    const v = p[k];
    if (v < 0.004) continue;
    const [a, b] = MOUTH[k];
    for (let i = 0; i < 26; i++) { U[i] += (a[i] - MOUTH.ok[0][i]) * v; L[i] += (b[i] - MOUTH.ok[1][i]) * v; }
    if (k !== 'ms') open += v;
  }
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  g.beginPath(); g.moveTo(354, 335); g.lineTo(U[12], U[13]); g.lineWidth = 3.6; g.stroke();
  const line = () => { g.moveTo(U[0], U[1]); for (let i = 2; i < 26; i += 6) g.bezierCurveTo(U[i], U[i + 1], U[i + 2], U[i + 3], U[i + 4], U[i + 5]); };
  if (open > 0.03) {
    const ring = () => { g.beginPath(); line(); for (let i = 2; i < 26; i += 6) g.bezierCurveTo(L[i], L[i + 1], L[i + 2], L[i + 3], L[i + 4], L[i + 5]); g.closePath(); };
    ring(); g.fillStyle = '#73292f'; g.fill();
    g.save(); g.clip();
    if (p.mj > 0.3) { g.save(); g.beginPath(); line(); g.strokeStyle = '#f6f1ea'; g.lineWidth = 15 * p.mj; g.stroke(); g.restore(); }
    const by = L[13], bh = by - U[13];
    ellipse(g, L[12], by + 3, 15 + 19 * Math.min(1, p.mj + p.my + p.mt * 0.6), Math.max(4, bh * 0.42), '#e8979a');
    g.restore();
    ring(); g.strokeStyle = INK; g.lineWidth = 4.8; g.stroke();
  } else { g.beginPath(); line(); g.lineWidth = 5; g.stroke(); }
}

const VS = 'attribute vec2 p;attribute vec3 t;uniform vec2 z;varying vec2 v;varying float o;void main(){v=t.xy;o=t.z;gl_Position=vec4(p.x*z.x-1.,1.-p.y*z.y,0.,1.);}';
const FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform sampler2D s;varying vec2 v;varying float o;void main(){gl_FragColor=texture2D(s,v,-.6)*o;}';
const FW = 512, FH = 256;

export function createRig(canvas) {
  const opt = { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false };
  const gl = canvas.getContext('webgl', opt) || canvas.getContext('experimental-webgl', opt);
  if (!gl) return null;
  const VB = new Float32Array(5 * 9000), IB = new Uint16Array(48000);
  let vbo, ibo, prog, uz, ftex, lost = false;
  let set = null, nV = 0, nI = 0, cuts = [];
  const face = document.createElement('canvas');
  face.width = FW; face.height = FH;
  const fg = face.getContext('2d', { willReadFrequently: true });
  const lid = LIDS.map((d) => new Path2D(d));
  const view = { a: 1, x: 0, y: 0, w: 0, h: 0 };
  const M = new Float32Array(6), M0 = new Float32Array(6);
  let ox = 0, oy = 0;

  function boot() {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 't');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    uz = gl.getUniformLocation(prog, 'z');
    vbo = gl.createBuffer(); ibo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    ftex = gl.createTexture();
    fkey = '';
    return true;
  }
  const load = (t, src) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  let fkey = '';
  const q3 = (v) => Math.round(v * 40) / 40;
  function drawFace(p) {
    const k = [p.bl, p.br, p.eh, p.he > 0.5 ? 1 : 0, q3(p.gx), q3(p.gy), q3(p.gc), q3(p.pu), ...MK.map((m) => q3(p[m]))].map((v) => (typeof v === 'number' ? q3(v) : v)).join() + set.iris;
    if (k === fkey) return;
    fkey = k;
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, FW, FH);
    fg.translate(6 - 208, 6 - 200);
    drawEye(fg, 0, p.bl, p, set.iris, set.eye, lid); drawEye(fg, 1, p.br, p, set.iris, set.eye, lid);
    fg.setTransform(1, 0, 0, 1, 6 - 270, 142 - 324);
    drawMouth(fg, p);
    load(ftex, face);
  }

  const cut = (t) => { const l = cuts[cuts.length - 1]; if (l && l.t === t) return; cuts.push({ t, a: nI }); };
  const quad = (m, fn, al, A) => {
    const b = nV, X = m.X, Y = m.Y, U = m.U, V = m.V, I = m.I;
    for (let i = 0, o = nV * 5; i < m.n; i++, o += 5) {
      fn(X[i], Y[i]);
      VB[o] = A[0] * ox + A[2] * oy + A[4]; VB[o + 1] = A[1] * ox + A[3] * oy + A[5];
      VB[o + 2] = U[i]; VB[o + 3] = V[i]; VB[o + 4] = al;
    }
    nV += m.n;
    for (let i = 0; i < I.length; i++) IB[nI++] = b + I[i];
  };
  const put = (k, nx, ny, fn, al = 1, A = M) => { const c = set.at[k]; if (!c || al < 0.004) return; cut(set.tex); quad(mesh(c, nx, ny), fn, al, A); };
  const FACE = {
    eyes: { r: [208, 200, 296, 130], u: 6 / FW, v: 6 / FH, du: 1 / FW, dv: 1 / FH, grid: {} },
    mouth: { r: [270, 324, 170, 104], u: 6 / FW, v: 142 / FH, du: 1 / FW, dv: 1 / FH, grid: {} },
  };

  const B = { x: 0, y: 0, a: 0, b: 0, st: 0, yw: 0, br: 0, wx: 1 };
  function torso(x, y) {
    const u = (800 - y) / 306, d0 = x - 354, f = 1 - (d0 / 178) * (d0 / 178);
    let dx = d0 * B.wx * (1 + B.br * 0.013 * clamp(u, 0, 1)) * (1 - 0.05 * Math.abs(B.yw));
    if (f > 0) dx += 46 * B.yw * f;
    if (u <= 0) {
      const c = Math.cos(B.a), s = Math.sin(B.a), dy = y - 800;
      ox = B.x + dx * c - dy * s; oy = B.y + dx * s + dy * c;
    } else {
      const h = 306 * u * (1 + B.st) + B.br * 3 * u, a = B.a + B.b * u * 0.5, e = B.a + B.b * u;
      ox = B.x + Math.sin(a) * h + Math.cos(e) * dx; oy = B.y - Math.cos(a) * h + Math.sin(e) * dx;
    }
  }
  const H = { x: 0, y: 0, c: 1, s: 0, w: 0, p: 0, z: 1, a: 0 };
  function head(x, y, d = 1) {
    let dx = x - 354, dy = y - 470;
    const fx = 1 - (dx / 215) * (dx / 215), v = (y - 270) / 188, fy = 1 - v * v;
    if (fx > 0) dx += d * 70 * H.w * fx;
    if (fy > 0) dy += d * 30 * H.p * fy;
    dx *= H.z; dy *= H.z;
    ox = H.x + dx * H.c - dy * H.s; oy = H.y + dx * H.s + dy * H.c;
  }
  const NA = 41, DS = 8.25;
  const arms = [0, 1].map(() => ({ T: new Float32Array(NA * 5), sx: 0, sy: 0, f: 0 }));
  const mix = (a, b, t) => a + (b - a) * t;
  function armTable(A, g, sx, sy, psi, s, e, w, k) {
    const f1 = -g * s * RAD + psi, f2 = -g * (s - e) * RAD + psi, f3 = -g * (s - e - w) * RAD + psi, T = A.T;
    let cx = sx, cy = sy, pf = f1;
    A.sx = sx; A.sy = sy; A.f = f2;
    for (let j = 0, o = 0; j < NA; j++, o += 5) {
      const q = j * DS, f = f1 + (f2 - f1) * step(q, 66, 158) + (f3 - f2) * step(q, 208, 250);
      if (j) { const m = (f + pf) / 2; cx -= Math.sin(m) * DS * k; cy += Math.cos(m) * DS * k; }
      T[o] = cx; T[o + 1] = cy; T[o + 2] = Math.cos(f); T[o + 3] = Math.sin(f); T[o + 4] = j ? (f - pf) / (DS * k) : 0;
      pf = f;
    }
  }
  function armAt(A, g, x, y) {
    const T = A.T;
    let q = y / DS, n = -g * x;
    if (q <= 0) { ox = T[0] - T[3] * y + T[2] * n; oy = T[1] + T[2] * y + T[3] * n; return; }
    q = Math.min(q, NA - 1.001);
    const j = q | 0, r = q - j, o = j * 5, a = o + 5, c = mix(T[o + 2], T[a + 2], r), s = mix(T[o + 3], T[a + 3], r), kf = T[a + 4];
    if (n * kf < -0.86) n = -0.86 / kf;
    ox = mix(T[o], T[a], r) + c * n; oy = mix(T[o + 1], T[a + 1], r) + s * n;
  }
  const legs = [0, 1].map(() => ({ T: new Float32Array(17 * 4), g: 1, kx: 0, ky: 0, c: 1, s: 0, t: 1, w: 1, q: 1 }));
  function legFrame(i, g, q, p) {
    const A = legs[i], T = A.T, hw = 84 * (1 - 0.2 * Math.abs(p.yw));
    const c = Math.cos(B.a), s = Math.sin(B.a), hx = B.x + g * hw * c - 15 * s, hy = B.y + g * hw * s + 15 * c;
    A.g = g; A.kx = 354 + g * 84 + q.x; A.ky = 1000 - q.y; A.t = q.t; A.q = q.q;
    const ro = -(g * (q.t < 0 ? -1 : 1)) * q.r * RAD;
    A.c = Math.cos(ro); A.s = Math.sin(ro);
    const dx = A.kx - hx, dy = A.ky - hy, d = Math.max(1, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d;
    let ax = mix(-s, ux, 0.45), ay = mix(c, uy, 0.45), bx = mix(-A.s, ux, 0.5), by = mix(A.c, uy, 0.5);
    const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1, mm = Math.min(185, d * 1.05), bu = clamp(185 - d, 0, 120) * 0.42;
    ax *= mm / la; ay *= mm / la; bx *= mm / lb; by *= mm / lb;
    A.w = 1 + 0.2 * clamp((185 - d) / 185, 0, 1);
    for (let j = 0, o = 0; j < 17; j++, o += 4) {
      const t = j / 16, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2, bb = Math.sin(Math.PI * t) * bu * g;
      T[o] = h0 * hx + h1 * ax + h2 * A.kx + h3 * bx + bb * uy; T[o + 1] = h0 * hy + h1 * ay + h2 * A.ky + h3 * by - bb * ux;
    }
    for (let j = 0, o = 0; j < 17; j++, o += 4) {
      const a = Math.max(0, o - 4), b = Math.min(64, o + 4), tx = T[b] - T[a], ty = T[b + 1] - T[a + 1], l = Math.hypot(tx, ty) || 1;
      T[o + 2] = ty / l; T[o + 3] = -tx / l;
    }
  }
  function legAt(A, x, y) {
    const T = A.T, n = (x - 354 - A.g * 84) * A.w, q = (y - 815) / 185 * 16;
    if (q >= 16) { const e = (y - 1000); ox = T[64] + T[66] * n - T[67] * e; oy = T[65] + T[67] * n + T[66] * e; } else {
      const z = Math.max(0, q), j = Math.min(15, z | 0), r = z - j, o = j * 4;
      ox = mix(T[o], T[o + 4], r) + mix(T[o + 2], T[o + 6], r) * n; oy = mix(T[o + 1], T[o + 5], r) + mix(T[o + 3], T[o + 7], r) * n;
    }
    const u = clamp(Math.abs(x - 354) / 90, 0, 1), w = step(y, 866 - 66 * u, 985 - 105 * u);
    if (w < 1) { const a = ox, b = oy; torso(x, Math.min(y, 870)); ox = mix(ox, a, w); oy = mix(oy, b, w); }
  }
  function footAt(A, x, y) {
    const dx = (x - 354 - A.g * 84) * A.t * A.q, dy = (y - 1000) * A.q, fx = A.kx + dx * A.c - dy * A.s, fy = A.ky + dx * A.s + dy * A.c;
    const w = step(y, 1004, 930);
    if (w <= 0) { ox = fx; oy = fy; return; }
    legAt(A, 354 + A.g * 84 + (x - 354 - A.g * 84) * A.t, y);
    ox = mix(fx, ox, w); oy = mix(fy, oy, w);
  }
  const NT = 31, tail = { T: new Float32Array(NT * 4) };
  let wag = 0;
  function tailTable(p) {
    torso(430, 846);
    const T = tail.T, L = 366, d = L / (NT - 1), a0 = p.tb * RAD + B.a + spr1.a, cu = p.tc * RAD;
    let cx = ox, cy = oy, pf = a0;
    for (let j = 0, o = 0; j < NT; j++, o += 4) {
      const s = j / (NT - 1), f = a0 + cu * s * s * (1.6 - 0.6 * s) + p.tw * RAD * (0.4 + 1.5 * s) * Math.sin((wag - s * 0.34) * Math.PI * 2) + spr2.a * s * s;
      if (j) { const m = (f + pf) / 2; cx -= Math.sin(m) * d * p.ts; cy += Math.cos(m) * d * p.ts; }
      T[o] = cx; T[o + 1] = cy; T[o + 2] = Math.cos(f); T[o + 3] = Math.sin(f);
      pf = f;
    }
  }
  function tailAt(x, y) {
    const T = tail.T, q = clamp(y / 366 * (NT - 1), 0, NT - 1.001), j = q | 0, r = q - j, o = j * 4;
    ox = mix(T[o], T[o + 4], r) + mix(T[o + 2], T[o + 6], r) * x; oy = mix(T[o + 1], T[o + 5], r) + mix(T[o + 3], T[o + 7], r) * x;
    if (y < 0) { ox -= T[3] * y; oy += T[2] * y; }
  }
  const spring = (k, c) => ({ a: 0, v: 0, k, c });
  const spr1 = spring(90, 9), spr2 = spring(60, 6), sEar = [spring(260, 13), spring(230, 12)], sHair = spring(150, 11), sNeck = spring(110, 7), sLow = spring(90, 8), sCape = spring(50, 6), sItem = spring(120, 9);
  const all = [spr1, spr2, ...sEar, sHair, sNeck, sLow, sCape, sItem];
  const trace = {};
  const speed = (k, x, y, dt) => { const o = trace[k] || (trace[k] = { x, y, vx: 0, vy: 0, ax: 0, ay: 0 }); const vx = clamp((x - o.x) / dt, -2600, 2600), vy = clamp((y - o.y) / dt, -2600, 2600), f = Math.min(1, dt * 22); const nx = o.vx + (vx - o.vx) * f, ny = o.vy + (vy - o.vy) * f; o.ax = clamp((nx - o.vx) / dt, -14000, 14000); o.ay = clamp((ny - o.vy) / dt, -14000, 14000); o.vx = nx; o.vy = ny; o.x = x; o.y = y; return o; };
  const kick = (s, f, dt, lim) => { s.v += f * dt; const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-s.k * s.a - s.c * s.v) * h; s.a += s.v * h; } if (Math.abs(s.a) > lim) { s.a = lim * Math.sign(s.a); s.v *= 0.4; } };

  function solve(p) {
    B.x = 354 + p.px; B.y = 800 + p.py; B.a = p.pr * RAD; B.b = p.b * RAD; B.st = p.st; B.yw = p.yw;
    torso(354, 470);
    const a = p.pr * 0.5 + p.b * 0.55 + p.hr;
    H.x = ox + p.hx + p.hw * 9; H.y = oy + p.hy; H.a = a * RAD; H.c = Math.cos(H.a); H.s = Math.sin(H.a); H.w = p.hw; H.p = p.hp; H.z = p.hz;
  }
  function shoulder(g, p, q) {
    torso(354 + g * 126 * (1 - 0.13 * Math.abs(p.yw)), 538);
    const c = Math.cos(B.a + B.b), s = Math.sin(B.a + B.b);
    ox += s * q.u; oy -= c * q.u;
  }
  const scratch = { T: new Float32Array(NA * 5) };
  const reach = (p, side, tx, ty, o = {}) => {
    const g = side === 'L' ? -1 : 1, q = p[side];
    solve(p);
    if (o.in === 'head') { head(tx, ty, o.d ?? 0); tx = ox; ty = oy; } else if (o.in === 'body') { torso(tx, ty); tx = ox; ty = oy; }
    shoulder(g, p, q);
    const sx = ox, sy = oy, psi = (B.a + B.b) / RAD, L1 = 112 * q.k, L2 = 119 * q.k;
    let X = tx, Y = ty, s = 0, e = 0;
    for (let i = 0; i < 4; i++) {
      const dx = (X - sx) * g, dy = Y - sy, d = clamp(Math.hypot(dx, dy), 20, (L1 + L2) * 0.998);
      let th = Math.atan2(dx, dy) / RAD;
      if (th < -110) th += 360;
      const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) / RAD, C = Math.acos(clamp((L2 * L2 + d * d - L1 * L1) / (2 * L2 * d), -1, 1)) / RAD;
      const f = (o.flip ?? ty < sy - 30) ? -1 : 1;
      s = th + f * A; e = f * (A + C);
      armTable(scratch, g, sx, sy, B.a + B.b, s + g * psi, e, 0, q.k);
      armAt(scratch, g, 0, 231);
      X += (tx - ox) * 0.9; Y += (ty - oy) * 0.9;
    }
    q.s = s + g * psi; q.e = e;
    if (o.a != null) { const f = q.s - q.e; q.w = f - o.a - 360 * Math.round((f - o.a) / 360); }
    return q;
  };

  const grip = (p, up = 0) => {
    const v = clamp(p.hw, 0, 1);
    reach(p, 'R', 616 + p.px * 0.8 + 62 * v, 566 + p.py * 0.7 - 14 * v + up, { flip: true });
    p.R.w = 0; p.R.z = v > 0.12 ? 2 : 1; p.iu = 1;
  };
  const loc = (p, k, x, y) => { solve(p); if (k === 'head') head(x, y, 0); else torso(x, y); return [ox, oy]; };

  function frame(p, dt, t, area) {
    box = area || null;
    B.br = Math.sin(t * 1.95) * p.id;
    B.wx = set.chub ? 1.12 : set.slim ? 0.91 : 1;
    solve(p);
    nV = nI = 0; cuts = [];
    const h = 1141 - p.rp, cr = Math.cos(p.r * RAD), sr = Math.sin(p.r * RAD), a = view.a;
    const fx = 354 + p.x, fy = 1141 - p.y;
    const ma = cr * p.sx, mb = sr * p.sx, mc = -sr * p.sy, md = cr * p.sy, me = fx - sr * h, mf = fy + cr * h - h;
    M[0] = a * ma; M[1] = a * mb; M[2] = a * mc; M[3] = a * md; M[4] = a * (me - ma * 354 - mc * 1141) + view.x; M[5] = a * (mf - mb * 354 - md * 1141) + view.y;
    M0[0] = M0[3] = a; M0[1] = M0[2] = 0; M0[4] = view.x + a * p.x; M0[5] = view.y;
    const wx = (x, y) => (M[0] * x + M[2] * y + M[4]) / a, wy = (x, y) => (M[1] * x + M[3] * y + M[5]) / a;
    if (dt > 0) {
      torso(354, 830);
      const hip = speed('hip', wx(ox, oy), wy(ox, oy), dt);
      const hd = speed('head', wx(H.x - H.s * -200, H.y - 200 * H.c), wy(H.x - H.s * -200, H.y - 200 * H.c), dt);
      torso(354, 520);
      const nk = speed('neck', wx(ox, oy), wy(ox, oy), dt);
      const G = 1 / 1000;
      kick(spr1, hip.ax * 0.7 * G + hip.ay * 1.1 * G, dt, 0.5); kick(spr2, hip.ax * 1.5 * G + hip.ay * 2.4 * G, dt, 0.9);
      kick(sEar[0], -hd.ax * 2.4 * G - hd.ay * 2.2 * G, dt, 0.3); kick(sEar[1], -hd.ax * 2.4 * G + hd.ay * 2.2 * G, dt, 0.3);
      kick(sHair, -hd.ax * 1.6 * G, dt, 0.16); kick(sNeck, nk.ax * 4.5 * G, dt, 0.5); kick(sLow, hip.ax * 3 * G, dt, 0.24); kick(sCape, hip.ax * 2.6 * G, dt, 0.5); kick(sItem, nk.ax * 1.6 * G, dt, 0.3);
    }
    const qL = p.L, qR = p.R;
    shoulder(-1, p, qL); armTable(arms[0], -1, ox, oy, B.a + B.b, qL.s, qL.e, qL.w, qL.k);
    shoulder(1, p, qR); armTable(arms[1], 1, ox, oy, B.a + B.b, qR.s, qR.e, qR.w, qR.k);
    legFrame(0, -1, qL, p); legFrame(1, 1, qR, p);
    wag = dt < 0 ? (t * p.tf) % 1 : (wag + dt * p.tf) % 1;
    tailTable(p);
    drawFace(p);

    let al = p.al;
    if (p.sh > 0) {
      const sk = clamp(1 - p.y / 900, 0.35, 1) * p.sh, sw = 340 * (0.55 + 0.45 * sk), cx = 354 + (qL.x + qR.x) * 0.3 + p.px * 0.4;
      put('shd', 2, 2, (x, y) => { ox = cx + (x / 160 - 0.5) * sw * 2.1; oy = 1132 + (y / 80 - 0.5) * 112 * (0.6 + 0.4 * sk); }, al * sk, M0);
    }
    if (set.at.aura) { const k = 560 * (1 + 0.05 * Math.sin(t * 2.2)); put('aura', 2, 2, (x, y) => { ox = 354 + p.px + (x / 100 - 1) * k; oy = 600 + p.py + (y / 100 - 1) * k; }, al * (0.62 + 0.18 * Math.sin(t * 2.2))); }
    const props = p.props;
    const prop = (z) => props && props.forEach((r) => r.z === z && drawProp(r, al));
    prop(-2);
    if (p.bd < 0.02) { drawHead(p, al); prop(2); prop(3); return flush(); }
    const hal = al;
    al *= p.bd;
    const ar = (z) => { const o = p.yw < 0 ? [0, 1] : [1, 0]; o.forEach((i) => { const q = i ? qR : qL; if (q.z === z) drawArm(i, i ? 1 : -1, q, p, al); }); };
    if (set.at.cape) put('cape', 6, 10, (x, y) => { torso(x, y); const k = step(y, 560, 1000); ox += Math.sin(sCape.a) * 330 * k; oy -= Math.abs(sCape.a) * 60 * k; }, al);
    if (p.ts > 0.02) { const tk = set.at.tail.r[2] > 160 ? 1.1 : 1; put('tail', 4, 22, (x, y) => tailAt(x * tk, y), al); }
    ar(0);
    const near = p.yw < 0 ? 1 : 0, ord = [1 - near, near];
    if (set.bare) ord.forEach((i) => put('bl' + i, 4, 12, (x, y) => legAt(legs[i], x, y), al));
    if (!set.over) ord.forEach((i) => put('ft' + i, 4, 6, (x, y) => footAt(legs[i], x, y), al));
    if (set.at.dsk) [0, 1].forEach((i) => { if ((i ? qR : qL).z > 0) put('dsk', 3, 3, (x, y) => { ox = arms[i].sx + x; oy = arms[i].sy + y; }, al); });
    if (!set.top) put('tor', 8, 10, torso, al);
    const legsOn = () => {
      if (set.at.leg) {
        put('leg', 8, 5, (x, y) => torso(x, Math.min(y, 868)), al);
        ord.forEach((i) => half(i, al));
      }
    };
    legsOn();
    if (set.over) ord.forEach((i) => put('ft' + i, 4, 8, (x, y) => footAt(legs[i], x, y), al));
    const sway = (x, y) => { torso(x, y); const k = step(y, 780, 960), l = (qL.x + qR.x) * 0.5, w = Math.max(0, qR.x - qL.x) * 0.16; ox += (Math.sin(sLow.a) * 150 + (l - p.px) * 0.45 + w * Math.sign(x - 354) * Math.min(1, Math.abs(x - 354) / 120)) * k; oy -= (Math.max(0, qL.y) * step(354 - x, -40, 120) + Math.max(0, qR.y) * step(x - 354, -40, 120)) * 0.35 * k; };
    put('skirt', 10, 7, sway, al); put('low', 10, 7, sway, al);
    if (set.top) put('tor', 8, 10, torso, al);
    if (set.at.dt1) put('dt1', 4, 5, torso, al * (1 - p.fo));
    prop(0);
    ar(1);
    const pend = (x, y) => { torso(x, y); const k = step(y, 500, 640), an = sNeck.a * k; const a1 = ox, b1 = oy; torso(354, 500); const dx = a1 - ox, dy = b1 - oy; ox += dx * Math.cos(an) - dy * Math.sin(an); oy += dx * Math.sin(an) + dy * Math.cos(an); };
    put('nk', 4, 8, pend, al);
    const cups = (x, y) => { torso(x, y); const k = 1 - step(y, 440, 530); ox += (p.hw * 40 - Math.sin(H.a - B.a - B.b) * 30) * k; oy += (Math.abs(p.hw) * -8 + Math.max(0, p.hy) * 0.3) * k; };
    put('ph0', 3, 4, cups, al * (1 - p.ph)); put('ph1', 3, 4, cups, al * (1 - p.ph));

    prop(1);
    drawHead(p, hal);
    prop(2);
    ar(2);
    prop(3);
    if (p.fo > 0) FOAM.forEach(([x, y, r, hd], i) => put('p_foam', 1, 1, (a1, b1) => { const k = r * (0.9 + 0.12 * Math.sin(t * 5 + i * 2)) / 40; if (hd) head(x, y); else torso(x, y); ox += a1 * k; oy += b1 * k + Math.sin(t * 3 + i) * 3; }, al * p.fo));
    flush();
  }
  let box = null;
  const FOAM = [[262, 116, 62, 1], [354, 74, 76, 1], [448, 112, 62, 1], [300, 150, 46, 1], [410, 150, 48, 1], [240, 590, 62, 0], [462, 604, 66, 0], [318, 610, 56, 0], [396, 588, 52, 0], [350, 690, 58, 0]];

  function half(i, al) {
    const c = set.at.leg, k = 'h' + i;
    let m = c.grid[k];
    if (!m) {
      const s = mesh(c, 16, 14), n = s.n;
      m = { n, X: s.X, Y: s.Y, U: s.U, V: s.V, I: [] };
      for (let q = 0; q < s.I.length; q += 3) { const cx = (s.X[s.I[q]] + s.X[s.I[q + 1]] + s.X[s.I[q + 2]]) / 3; if (i ? cx > 354 : cx < 354) m.I.push(s.I[q], s.I[q + 1], s.I[q + 2]); }
      const used = [...new Set(m.I)].sort((a, b) => a - b), map = {}; used.forEach((v, j) => { map[v] = j; });
      const f = (A) => Float32Array.from(used, (v) => A[v]);
      m = { n: used.length, X: f(s.X), Y: f(s.Y), U: f(s.U), V: f(s.V), I: m.I.map((v) => map[v]) };
      const mid = 354, w = c.r[2] / 16;
      for (let j = 0; j < m.n; j++) if (Math.abs(m.X[j] - mid) < w * 0.75) { const d = mid - m.X[j]; m.X[j] = mid; m.U[j] += d * c.du; }
      c.grid[k] = m;
    }
    cut(set.tex);
    quad(m, (x, y) => legAt(legs[i], x, y), al, M);
  }

  function drawArm(i, g, q, p, al) {
    const A = arms[i], h = 'h_' + q.h;
    const hand = () => put(h, 3, 7, (x, y) => armAt(A, g, x * q.m, 231 + y), al);
    if (i && set.item && p.iv > 0.02) drawItem(A, g, p, al * p.iv);
    if (set.long) { hand(); put('sl', 4, 26, (x, y) => armAt(A, g, x, y), al); return; }
    put('ba', 4, 24, (x, y) => armAt(A, g, x, y), al);
    hand();
    if (set.short) put('ssl', 4, 10, (x, y) => armAt(A, g, x, y), al);
  }
  function drawItem(A, g, p, al) {
    armAt(A, g, -2, 281);
    const f = A.f - (B.a + B.b) + 2.2, w = 0.1 + (B.a + B.b) * 0.35, d = Math.atan2(Math.sin(w - f), Math.cos(w - f));
    const gx = ox, gy = oy, o = f + d * p.iu + p.it * RAD + sItem.a, c = Math.cos(o), s = Math.sin(o);
    put('item', 4, 8, (x, y) => { const dx = x - 604, dy = y - 508; ox = gx + dx * c - dy * s; oy = gy + dx * s + dy * c; }, al);
  }
  function drawProp(r, al) {
    const c = Math.cos((r.r || 0) * RAD), s = Math.sin((r.r || 0) * RAD), kx = (r.s ?? 1) * (r.f ?? 1), ky = r.s ?? 1;
    let X = r.x, Y = r.y, C = c, Q = s;
    if (r.in === 'head') { head(r.x, r.y, r.d ?? 0); X = ox; Y = oy; C = c * H.c - s * H.s; Q = s * H.c + c * H.s; } else if (r.in === 'body') { torso(r.x, r.y); X = ox; Y = oy; const e = B.a + B.b * clamp((800 - r.y) / 306, 0, 1), a = Math.cos(e), b = Math.sin(e); C = c * a - s * b; Q = s * a + c * b; } else if (r.in === 'L' || r.in === 'R') { const i = r.in === 'L' ? 0 : 1, g = i ? 1 : -1; armAt(arms[i], g, r.x, 231 + r.y); X = ox; Y = oy; if (r.turn) { const f = arms[i].f; const a = Math.cos(f), b = Math.sin(f); C = c * a - s * b; Q = s * a + c * b; } }
    put('p_' + r.k, r.nx || 1, r.ny || 1, (x, y) => { const dx = x * kx, dy = y * ky; ox = X + dx * C - dy * Q; oy = Y + dx * Q + dy * C; }, al * (r.a ?? 1), r.g ? M0 : M);
  }

  function drawHead(p, al) {
    const ha = sHair.a, ew = H.w;
    const lag = (x, y, d) => { head(x, y, d); const k = (430 - y) / 330; ox -= Math.sin(ha) * 60 * k * k; };
    const ear = (i, k) => {
      const g = i ? 1 : -1, bx = 354 + g * 142, by = 196, an = (i ? p.er : -p.el) * RAD * -1 + sEar[i].a, c = Math.cos(an), s = Math.sin(an);
      const far = Math.max(0, g * ew), sx = 1 - 0.24 * far;
      put(k + i, 5, 7, (x, y) => { const nx = (x - 354) / 215, ny = (y - 290) / 190, v = clamp((nx * nx + ny * ny - 1) / 0.6, 0, 1), q = 1 - (1 - sx) * v, dx = (x - bx) * q, dy = (y - by) * (1 - Math.abs(H.p) * 0.08 * v); head(bx + dx * c - dy * s - ew * 15 * v, by + dx * s + dy * c - H.p * 10 * v, 1 - v); }, al);
    };
    if (!set.fold) { ear(0, 'ear'); ear(1, 'ear'); }
    put('hairb', 8, 10, (x, y) => { lag(x, y, 0.1); if (y > 420) { const k = step(y, 420, 700); ox += Math.sin(sCape.a) * 120 * k - Math.sin(H.a) * (y - 470) * 0.6 * k; } }, al);
    if (props2(p, 'headb')) drawSet(p, al, 0);
    put('head', 14, 12, head, al);
    put('br0', 4, 2, (x, y) => brow(p, 270, 184, 1, x, y), al); put('br1', 4, 2, (x, y) => brow(p, 438, 182, -1, x, y), al);
    cut(ftex);
    quad(mesh(FACE.eyes, 10, 4), (x, y) => head(x, y, 1), al, M);
    const mx = p.mx * 8;
    quad(mesh(FACE.mouth, 6, 4), (x, y) => { const dx = x - 354; head(354 + mx + dx * (1 + p.mx * 0.04 * Math.sign(dx)), y, 1.12); }, al, M);
    put('nose', 2, 2, (x, y) => head(x, y, 1.22), al);
    if (p.bh > 0) { put('blu', 2, 2, (x, y) => head(222 + x - 32, 334 + y - 20, 1), al * p.bh); put('blu', 2, 2, (x, y) => head(487 + x - 32, 334 + y - 20, 1), al * p.bh); }
    if (set.at.dt0) put('dt0', 4, 4, (x, y) => head(x, y, 1), al * (1 - p.fo));
    if (set.fold) { ear(0, 'fold'); ear(1, 'fold'); }
    put('dec', 5, 5, (x, y) => lag(x, y, 0.6), al);
    if (p.th > 0) put('thm', 2, 2, (x, y) => head(x, y, 1.15), al * p.th);
    put('hair', 12, 12, (x, y) => lag(x, y, 0.75), al);
    put('acc', 10, 6, (x, y) => head(x, y, 0.95), al * p.ht);
    put('hat', 10, 8, (x, y) => { const dx = x - 354, k = 1 - (dx / 330) * (dx / 330); lag(x, y, 0); const q = 40 * ew * Math.max(0, k); ox += q * H.c; oy += q * H.s; }, al * p.ht);
    if (props2(p, 'headf')) drawSet(p, al, 1);
  }
  const props2 = (p, k) => p.ph > 0.01 && (k === 'headf') === (p.ph > 0.55);
  function drawSet(p, al) {
    const dy = (1 - step(p.ph, 0.1, 1)) * 250, a = al * step(p.ph, 0.02, 0.2);
    put('p_set', 8, 6, (x, y) => { const k = 1 - Math.pow((x - 354) / 260, 2); lagless(x + 26 * H.w * Math.max(0, k), y + dy); }, a);
  }
  const lagless = (x, y) => head(x, y, 0);
  function brow(p, cx, cy, g, x, y) {
    const a = g * -p.ba * RAD, c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
    head(cx + dx * c - dy * s, cy - p.bw * 14 + dx * s + dy * c, 0.96);
  }

  function flush() {
    if (lost) return;
    const W = box ? box[0] : canvas.width, h = box ? box[1] : canvas.height, x0 = box ? box[2] || 0 : 0;
    gl.viewport(x0, canvas.height - h, W, h);
    if (box) { gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, canvas.height - h, W, h); } else gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!nI) return;
    gl.uniform2f(uz, 2 / W, 2 / h);
    gl.bufferData(gl.ARRAY_BUFFER, VB.subarray(0, nV * 5), gl.DYNAMIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IB.subarray(0, nI), gl.DYNAMIC_DRAW);
    cuts.forEach((c, i) => { const e = i + 1 < cuts.length ? cuts[i + 1].a : nI; if (e > c.a) { gl.bindTexture(gl.TEXTURE_2D, c.t); gl.drawElements(gl.TRIANGLES, e - c.a, gl.UNSIGNED_SHORT, c.a * 2); } });
  }

  let want = 0, last = null, worn = null;
  const kept = new Map();
  function use(s) { set = s; fkey = ''; }
  function store(s) {
    if (lost) throw new Error('gl');
    s.tex = gl.createTexture();
    load(s.tex, s.cv);
    s.cv.width = s.cv.height = 0;
    s.cv = null;
    s.held = 1;
    return s;
  }
  const free = (s) => { if (s && s !== set && !s.pin && !s.held && s.tex) { gl.deleteTexture(s.tex); s.tex = null; } };
  const toss = (k) => { const j = kept.get(k); kept.delete(k); if (j) j.then((s) => { s.held = 0; free(s); }, () => {}); };
  const keyOf = (w, st) => JSON.stringify([w, st]);
  function prep(w, st = {}) {
    const k = keyOf(w, st);
    let j = kept.get(k);
    if (j) kept.delete(k); else { j = bake(w, st).then(store); j.catch(() => { if (kept.get(k) === j) kept.delete(k); }); }
    kept.set(k, j);
    if (kept.size > 3) toss([...kept.keys()].find((x) => x !== last));
    return j;
  }
  async function wear(w, st = {}) {
    const k = keyOf(w, st);
    if (k === last) return false;
    last = k; worn = [w, st];
    const n = ++want;
    let s;
    try { s = await prep(w, st); } catch (e) { if (n === want) last = null; throw e; }
    if (n !== want) return false;
    if (s !== set) { const was = set; use(s); free(was); }
    return true;
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; set = null; last = null; kept.clear(); if (boot() && worn) wear(...worn).catch(() => {}); });
  if (!boot()) return null;

  const at = (x, y) => ({ x: (M[0] * x + M[2] * y + M[4]) , y: (M[1] * x + M[3] * y + M[5]) });
  function hit(px, py) {
    if (!set) return null;
    const det = M[0] * M[3] - M[1] * M[2];
    if (!det) return null;
    const ux = px - M[4], uy = py - M[5], x = (M[3] * ux - M[2] * uy) / det, y = (M[0] * uy - M[1] * ux) / det;
    const dx = x - H.x, dy = y - H.y, hx = dx * H.c + dy * H.s, hy = -dx * H.s + dy * H.c;
    const d = { head: hy < -230 && hy > -420 && Math.abs(Math.abs(hx) - 150) < 60 ? -1 : (Math.hypot(hx / 225, (hy + 205) / 178) - 1) * 200, armL: 1e4, armR: 1e4, tail: 1e4, foot: 1e4, leg: 1e4 };
    for (let i = 0; i < 2; i++) for (let j = NA - 1; j > 3; j -= 3) {
      const k = i ? 'armR' : 'armL';
      d[k] = Math.min(d[k], Math.hypot(x - arms[i].T[j * 5], y - arms[i].T[j * 5 + 1]) - (j === NA - 1 ? 84 : 50));
    }
    for (let j = 6; j < NT; j += 2) d.tail = Math.min(d.tail, Math.hypot(x - tail.T[j * 4], y - tail.T[j * 4 + 1]) - 78);
    torso(354, 650);
    d.belly = (Math.hypot((x - ox) / 175, (y - oy) / 200) - 1) * 185;
    for (const L of legs) {
      d.foot = Math.min(d.foot, Math.hypot(x - L.kx, y - L.ky - 60) - 105);
      d.leg = Math.min(d.leg, Math.hypot(x - L.T[32], y - L.T[33]) - 90);
    }
    if (d.head < 0) return 'head';
    const arm = d.armR < d.armL ? 'armR' : 'armL';
    if (d[arm] < 0 && (d.belly < 0 || d[arm] <= d.tail)) return arm;
    for (const k of ['belly', 'foot', 'leg', 'tail']) if (d[k] < 0) return k;
    let best = null, lo = 64;
    for (const k in d) if (d[k] < lo) { lo = d[k]; best = k; }
    return best;
  }

  return {
    canvas, view, frame, wear, prep, use, reach, grip, hit, loc,
    pin(s, on) { s.pin = on; if (!on) free(s); },
    get set() { return set; },
    get ready() { return !!set && !lost; },
    get lost() { return lost; },
    point: (x, y, d = 0) => { head(x, y, d); return at(ox, oy); },
    body: (x, y) => { torso(x, y); return at(ox, oy); },
    stats: () => ({ v: nV, i: nI, h: set && set.H, q: set && set.q, kept: kept.size }),
    calm() { all.forEach((s) => { s.a = s.v = 0; }); for (const k in trace) delete trace[k]; },
    size(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    place(k, x, y) { view.a = k * K; view.x = x - 354 * view.a; view.y = y - 1141 * view.a; },
  };
}
