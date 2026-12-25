import { POSE } from './poses.js';

export const LINE = '#33272a';
export const INK = '#231a1d';
const FUR = 'var(--fur)', BELLY = 'var(--belly)';
const MODEL = 'translate(115 211) scale(.74) translate(-115 -276)';
const K = 0.1706;
const HAND_ART = [4, 10];
const TUCKED = { 3: ['L', -17], 6: ['R', 5] };

const file = (n) => `img/cat/${n}.webp`;
const crop = (n, [a, b, c, d, x, y, w, h]) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${a} ${b} ${c} ${d}" preserveAspectRatio="none"><image href="${file(n)}" width="${POSE[n].s[0]}" height="${POSE[n].s[1]}" decoding="sync"/></svg>`;
const org = ([x, y]) => `style="transform-origin:${x}px ${y}px"`;
const mx = (m, s, cls = '') => (s ? `<g ${cls ? `class="${cls}" ` : ''}transform="matrix(${m.join(' ')})">${s}</g>` : '');

const kept = {};
export function loadPose(n) {
  if (kept[n]) return kept[n].ready;
  const img = new Image();
  img.src = file(n);
  const done = () => { kept[n].ok = true; };
  const ready = (img.decode ? img.decode() : new Promise((ok, no) => { img.onload = ok; img.onerror = no; })).then(done, () => { delete kept[n]; throw new Error('pose'); });
  kept[n] = { img, ready, ok: false };
  return ready;
}
export const poseReady = (n) => !!(kept[n] && kept[n].ok);
export const loadPoses = () => [2, 5, 4, 3, 7, 10, 6, 8, 9].reduce((p, n) => p.then(() => loadPose(n)).catch(() => {}), loadPose(1));

const EYES = [
  { c: [271, 267], i: [281, 268, 32.5, 34.5], p: [285, 267, 21.5, 28.4], h: [274, 252, 7.6], b: [298, 283, 3.6] },
  { c: [438, 266], i: [430, 268, 33, 34.5], p: [429.5, 267, 21.5, 28.4], h: [418.5, 252, 7.6], b: [443, 283, 3.6] },
];
const curve = (x, up) => { const s = up ? -1 : 1; const y = up ? 284 : 262; return `M${x - 42} ${y}C${x - 27} ${y + s * 38} ${x + 27} ${y + s * 38} ${x + 42} ${y}C${x + 25} ${y + s * 25} ${x - 25} ${y + s * 25} ${x - 42} ${y}z`; };

function face(p, I, uid) {
  const lids = p.eyeO.split('M').slice(1).map((s) => 'M' + s);
  const over = POSE[1].z.eye.slice().sort((a, b) => a[4] - b[4]);
  const el = ([x, y, a, b], f, k = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${k}/>`;
  const eye = (e, i) => `<g class="p-blink" ${org(e.c)}><path d="${lids[i]}" fill="#fbf7ef"/><clipPath id="ce${i}${uid}"><path d="${lids[i]}"/></clipPath><g clip-path="url(#ce${i}${uid})"><g class="lk-pupil">${el(e.i, 'var(--iris)')}${el(e.i, 'url(#g-eye)')}${el([e.i[0], e.i[1], e.i[2] - 1.5, e.i[3] - 1.5], 'none', ' stroke="#54280a" stroke-width="3.4" opacity=".6"')}${el(e.p, '#1d1512')}<circle cx="${e.h[0]}" cy="${e.h[1]}" r="${e.h[2]}" fill="#fff"/><circle cx="${e.b[0]}" cy="${e.b[1]}" r="${e.b[2]}" fill="#fff" opacity=".8"/></g></g>${crop(1, over[i])}</g>`;
  const line = (d, w = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<g class="p-brows"><path d="${p.browL}" class="p-browl" fill="${BELLY}"/><path d="${p.browR}" class="p-browr" fill="${BELLY}"/></g>
    <g class="p-eyes-open">${EYES.map(eye).join('')}</g>
    <g class="p-eyes-happy" fill="${INK}"><path d="${curve(271, true)}"/><path d="${curve(438, true)}"/></g>
    <g class="p-eyes-sleep" fill="${INK}"><path d="${curve(271, false)}"/><path d="${curve(438, false)}"/>${line('M236 279l-11 9M249 289l-6 11M473 279l11 9M460 289l6 11', 4)}</g>
    <ellipse cx="222" cy="334" rx="30" ry="17" class="p-blush"/><ellipse cx="487" cy="334" rx="30" ry="17" class="p-blush"/>
    ${I('nose')}
    <g class="p-mouth-ok">${line('M354 337V354', 3.6)}${line('M287 341C292 352 306 363 324 363C338 363 349 361 354 354C360 361 371 364 386 364C404 364 416 354 421 341')}</g>
    <g class="p-mouth-joy">${line('M354 337V353', 3.6)}<path d="M288 340C296 354 310 361 325 361C339 361 349 358 354 352C360 358 370 361 384 361C399 361 413 354 421 340C420 372 394 402 355 402C316 402 291 372 288 340z" fill="#73292f"/><path d="M303 353C310 358 318 361 325 361C339 361 349 358 354 352C360 358 370 361 384 361C391 361 399 359 406 354C403 362 394 368 382 368C368 369 359 365 354 361C348 366 339 369 326 368C314 368 306 361 303 353z" fill="#f6f1ea"/><path d="M322 391C330 376 380 376 388 391C379 398 368 402 355 402C342 402 331 398 322 391z" fill="#e8979a"/>${line('M288 340C296 354 310 361 325 361C339 361 349 358 354 352C360 358 370 361 384 361C399 361 413 354 421 340C420 372 394 402 355 402C316 402 291 372 288 340z', 4.6)}</g>
    <g class="p-mouth-sad">${line('M354 337V351', 3.6)}${line('M306 374C322 357 340 351 354 351C368 351 386 357 402 374')}</g>
    ${mx(POSE[1].f.face, '<ellipse cx="115" cy="130.5" rx="6.4" ry="1" class="p-mouth-talk"/>')}`;
}

const knit = (c) => { const e = `<path d="M103 138.5C104.2 146.5 104.6 153.5 108.4 160.4C110.6 154 110.3 146 107.8 137.5z" fill="${c}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M105.2 143.500l3.200-.8M105.6 148.200l3.900-.6M106.3 152.700l3.200-.3" stroke="${INK}" stroke-width=".7" opacity=".4"/>`; return e + `<g transform="translate(230.5 0) scale(-1 1)">${e}</g>`; };
const thermo = `<g class="p-thermo"><path d="M121 129l24 11" stroke="${LINE}" stroke-width="5.6" stroke-linecap="round"/><path d="M121 129l24 11" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M121 129l14 6.4" stroke="#e5484d" stroke-width="2" stroke-linecap="round"/></g>`;
const fold = '<path d="M105 80.5C100 71.5 88 71 81.5 78.5C76 85 75 93.5 77.5 101C82 102.5 86.5 101 89.5 97.5C95.5 93 101.5 87.5 105 80.5z"';
const folds = (() => { const e = `${fold} fill="${FUR}"/>${fold} fill="url(#g-cloth)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M101.5 79.5C97 75.5 89.5 75.5 84.5 81C81 85 80 90 80.5 95" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".28"/>`; return e + `<g transform="translate(230 0) scale(-1 1)">${e}</g>`; })();
const decs = `<g class="dec dec-bow" transform="translate(140 80)"><path d="M0 0l-13-9v18zM0 0l13-9v18z" fill="#ff6fa5" stroke="${LINE}" stroke-width="1.2"/><circle r="4" fill="#ff3d87" stroke="${LINE}" stroke-width="1.2"/></g>
  <g class="dec dec-flower" transform="translate(91 84)"><g fill="#fff" stroke="${LINE}" stroke-width=".8"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/></g><circle r="3.8" fill="#ffc83d"/></g>
  <g class="dec dec-party"><path d="M100 82l15-36 15 36z" fill="#7c5cff" stroke="${LINE}" stroke-width="1.4"/><path d="M109.5 69h11M106.6 76h16.8" stroke="#ffd166" stroke-width="3"/><circle cx="115" cy="46" r="5" fill="#ff6fa5" stroke="${LINE}" stroke-width="1.2"/></g>
  <g class="dec dec-crown"><path d="M94 82l-3-22 12 10 12-17 12 17 12-10-3 22z" fill="#ffc83d" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="115" cy="74" r="2.8" fill="#ff4d6d"/><circle cx="103" cy="77" r="2.2" fill="#4dabf7"/><circle cx="127" cy="77" r="2.2" fill="#4dabf7"/></g>`;

const mitten = ([x, y], a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-31-4C-37 24-26 47-2 48C24 49 36 26 31-4C16 5-14 5-31-4z" fill="${BELLY}" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/><path d="M-11 45V29M10 45V29" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`;

export function figure(n, o, uid, part = '') {
  const { p, f, z } = POSE[n];
  const A = (k, c, x = '') => (p[k] ? `<path d="${p[k]}" fill="${c}"${x}/>` : '');
  const I = (k) => (z[k] || []).map((c) => crop(n, c)).join('');
  const clip = (id, d, s, x = '') => (s && d ? `<clipPath id="${id}${uid}"><path d="${d}"${x}/></clipPath><g clip-path="url(#${id}${uid})">${s}</g>` : '');
  const T = o.top, S = o.shoes, N = o.neck;
  const B = T && T.low && o.bottom && o.bottom.kind === 'skirt' ? null : o.bottom;
  const item = o.hand && f.item && (n === 1 || HAND_ART.includes(n)) ? o.hand : null;
  const R = n === 1 && item ? 'H' : 'R';
  const [len, sc, cc] = (T && T.sl) || [0];
  const long = len > 60, short = len > 0 && !long;
  const fur = (s) => A('ba' + s, FUR) + I('ba' + s);
  const bare = (s) => `<g class="p-ba p-ba${s === 'L' ? 'l' : 'r'}">${short && p['bs' + s] ? clip('bs' + s, p['bs' + s], fur(s)) : fur(s)}</g>`;
  const hand = (s) => (z['hand' + s] ? `<g class="p-h${s === 'L' ? 'l' : 'r'}" ${org(f['w' + s] || f.wR)}>${s !== 'L' && item ? `<g class="of-hand">${mx(f.item, item.draw())}</g>` : ''}${!long && z['bh' + s] ? A('bw' + s, BELLY) + A('bd' + s, FUR) + I('bh' + s) : A('h' + s, BELLY) + A('hd' + s, FUR) + I('hand' + s)}</g>` : '');
  const sleeve = (s) => (long ? A('sl' + s, sc) + A('cuff' + s, cc || sc) + A('cufft' + s, (T.jk && T.trim) || cc || sc) + I('arm' + s) + (T.patch && s !== 'H' ? I('patch' + s) : '') : short ? A('ssl' + s, sc, ` stroke="${sc}" stroke-width="3"`) + I('sa' + s) : '');
  const inFront = n === 7 || n === 9;
  const arm = (s) => (inFront || n === 8 ? '' : hand(s)) + (!T || (!long && n === 8 && s !== 'L') ? bare(s) : '') + (!T && TUCKED[n] && TUCKED[n][0] === s ? mitten(f['w' + s], TUCKED[n][1]) : '') + `<g class="of-sl">${sleeve(s)}</g>`;
  const legs = !B || B.kind === 'sp' || B.kind === 'skirt';
  const socks = !S || S.kind !== 'art';

  let body = `<g class="of-back">${T && T.back ? mx(f.body, T.back()) : ''}</g>`;
  body += `<g class="p-tail" ${org(f.tail)}><g class="p-tail1">${A('tail', FUR)}${A('tailw', BELLY)}${I('tail')}</g><g class="p-tail2" ${org(f.tail)}>${A('tf', FUR)}${A('tfw', BELLY)}${I('tf')}</g></g>`;
  if (legs) body += `<g class="p-leg">${A('bl', FUR)}${I('bl')}</g>`;
  const feet = (id, d, s) => `<clipPath id="${id}${uid}"><path transform="matrix(${f.footL.join(' ')})" d="${d}"/><path transform="matrix(${f.footR.join(' ')})" d="${d}"/></clipPath><g clip-path="url(#${id}${uid})">${s}</g>`;
  if (socks) {
    const s = A('bf', BELLY) + I('bf');
    body += `<g class="p-foot">${S && S.cut ? feet('ft', `M62 200H130V${S.tuck && !legs ? 256 : S.cut}H62z`, s) : s}</g>`;
  }
  if (!T) body += `<g class="p-nude">${A('nt', FUR)}${A('ntb', BELLY)}${I('nt')}</g>`;
  if (T && !long) body += bare('L') + (n === 8 ? '' : bare(R));
  const pairOf = () => mx(f.footL, S.foot()) + mx(f.footR, S.foot());
  const shoes = `<g class="of-shoes">${!S ? '' : S.kind === 'art' ? A('sh', S.c[0]) + A('shr', S.c[1]) + I('sh') : S.tuck && !legs ? feet('bt', 'M58 253H134V330H58z', pairOf()) : pairOf()}</g>`;
  const over = S && S.over && !legs;
  if (!over) body += shoes;
  if (B) {
    const pair = (l, r) => A(l, B.c, ` stroke="${B.c}" stroke-width="2"`) + A(r, B.c, ` stroke="${B.c}" stroke-width="2"`);
    const pant = (k, l, r) => (k === 'pt' ? A(k, B.c) : pair(l, r)) + clip('pl', p[l], mx(f.legL, B.pat())) + clip('pr', p[r], mx(f.legR, B.pat())) + (B.hem ? A('pth', B.hem) + clip('ph', p.pth, `<path d="${p.pth}" fill="none" stroke="${INK}" stroke-width="8" opacity=".75"/>`) : '') + I(k);
    const s = B.kind === 'skirt' ? mx(f.hip, B.pat()) : B.kind === 'sp' ? pair('spL', 'spR') + clip('pl', p.spL, mx(f.thL, B.pat())) + clip('pr', p.spR, mx(f.thR, B.pat())) + (B.hem ? A('sph', B.hem) : '') + I('sp') : pant(B.kind, 'ptL', 'ptR');
    body += `<g class="of-bottom">${T || B.kind === 'skirt' ? s : clip('wb', `M-300-300H1300V1700H-300z${p.jkw}`, s, ' clip-rule="evenodd"') + I('wb')}</g>`;
  } else body += '<g class="of-bottom"></g>';
  if (over) body += shoes;
  if (T) {
    body += `<g class="of-top">${T.low ? mx(f.hip, T.low()) : ''}`;
    if (T.jk) body += A('jk', T.c) + clip('tp', p.jk, mx(f.body, T.pat())) + A('tee', T.tee || '#f4f0e8') + A('trim', T.trim || T.c) + I('jk') + A('neck', FUR) + I('neck') + mx(f.body, knit(cc || T.c));
    else body += A('top', T.c) + clip('tp', p.top, mx(f.body, T.pat()) + `<path d="${p.top}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`) + I('top') + A('neckc', FUR);
    body += (T.col ? mx(f.body, T.col()) : '') + '</g>';
  } else body += '<g class="of-top"></g>';
  body += I('board');
  body += `<g class="arm-l">${arm('L')}</g><g class="arm-r">${arm(R)}</g>`;
  if (T && T.patch) body += I('patch');
  body += '<g class="of-neck">';
  if (N) {
    if (N.tag) { const [x, y] = f.neckb, t = f.tag || [x, y + 110], c = `M${x - 34} ${y + 2}Q${x - 26} ${y + 56} ${t[0]} ${t[1] - 30}Q${x + 26} ${y + 56} ${x + 34} ${y + 2}`; body += `<path d="${c}" fill="none" stroke="${INK}" stroke-width="7"/><path d="${c}" fill="none" stroke="#a9afba" stroke-width="3.4"/>${I('tag')}`; }
    if (N.draw) body += mx(f.neck, N.draw());
    if (N.ph && n !== 7) body += A('ph', N.ph[0]) + A('phr', N.ph[1]) + A('phl', N.ph[2]) + I('ph');
  }
  body += '</g>';
  if (z.console) body += I('console') + hand('L') + hand('R');

  const mid = [Math.round(f.face[0] * 115 + f.face[2] * 110 + f.face[4]), Math.round(f.face[1] * 115 + f.face[3] * 110 + f.face[5])];
  let head = `<g class="lk-ears"><g class="p-ears" ${org(mid)}>${A('ear', FUR)}${A('earin', 'var(--earin)')}${I('ear')}</g></g>`;
  head += `<g class="lk-half"><g class="of-hairb">${o.hair && o.hair.under ? mx(f.face, o.hair.under()) : ''}</g></g>`;
  head += A('head', FUR) + clip('hd', p.head, mx(f.face, '<path d="M106 78l2.5 11M115 76v11M124 78l-2.5 11M80 110l8.5 1.5M80.5 118l8-.5M150 110l-8.5 1.5M149.5 118l-8-.5" class="p-stripe"/>', 'p-tabby')) + A('white', BELLY) + A('iris', 'var(--iris)') + I('head');
  head += `<g class="lk-half"><g class="p-earfold">${mx(f.face, folds)}</g></g>`;
  if (n === 1) head += `<path d="${p.head}" class="p-ill"/><g class="lk-face">${face(p, I, uid)}${mx(f.face, thermo)}</g>`;
  else if (p.eyeO) head += `<g class="p-lid">${A('eyeO', FUR)}<path d="${p.lash}" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const hc = o.hat && o.hat.cut, hs = !o.hair ? '' : hc && o.hair.tucked ? o.hair.tucked() : o.hair.draw();
  const hairs = hs && hc ? `<clipPath id="hc${uid}"><path d="M-60-60H${115 - hc[0]}V${hc[1]}H${115 + hc[0]}V-60H290V300H-60z"/></clipPath><g clip-path="url(#hc${uid})">${hs}</g>` : hs;
  head += mx(f.face, `<g class="p-listen"><path d="M165 92q6 8 0 16M172 86q10 14 0 28M179 80q14 20 0 40"/></g><g class="p-dirt"><circle cx="97" cy="92" r="3.2"/><circle cx="138" cy="124" r="2.8"/></g><g class="lk-half">${decs}<g class="of-hair">${hairs}</g></g><g class="lk-half"><g class="of-acc">${o.acc ? o.acc.draw() : ''}</g></g><g class="lk-half"><g class="of-hat">${o.hat ? o.hat.draw() : ''}</g></g>`);
  if (n === 7) head += I('set') + hand('L') + hand('R');
  if (n === 9) head += hand('L');
  const box = `transform="${part ? '' : `translate(115 211) scale(${K}) `}translate(${part ? '0 0' : `${-f.cx} ${-f.gy}`})"`;
  return `<g class="fig fig${n}" ${box}><g class="p-body" ${org([f.cx, f.gy])}>${body}</g><g class="p-head" ${org(f.neckb)}><g class="lk-head" data-c="${f.neckb.join(' ')}">${head}</g></g>${n === 9 ? hand('R') : ''}</g>`;
}

export function stealHand() {
  const { p, z } = POSE[1];
  return `<g transform="rotate(54) scale(${K}) translate(-660 -334)"><path d="${p.hS}" fill="${BELLY}"/>${z.handS.map((c) => crop(1, c)).join('')}</g>`;
}

export const CAT_BODY = `<g class="p-breath"><g class="p-model">
    <circle cx="115" cy="118" r="100" class="p-aura" fill="url(#g-glow)"/>
    <g class="p-sq"><g class="p-fig"></g></g>
    <g transform="${MODEL}"><g class="p-bigheart"><path d="M115 206C88 188 94 168 108 170Q114 171 115 177Q116 171 122 170C136 168 142 188 115 206z" fill="#ff5c7a" stroke="${LINE}" stroke-width="1.5"/></g>
    <g class="p-dirt p-dirtb"><circle cx="97" cy="176" r="4"/><circle cx="133" cy="190" r="3.4"/><circle cx="100" cy="236" r="3.6"/><circle cx="134" cy="244" r="3"/></g>
    <g class="p-stink"><path d="M48 190q-7-9 0-18t0-18M186 220q7-9 0-18t0-18"/></g>
    <g class="p-foam"><circle cx="90" cy="48" r="13"/><circle cx="113" cy="36" r="16"/><circle cx="138" cy="46" r="13"/><circle cx="76" cy="150" r="13"/><circle cx="152" cy="154" r="14"/><circle cx="102" cy="152" r="12"/><circle cx="128" cy="146" r="11"/></g></g>
  </g></g>`;

export const CAT_DEFS = `<linearGradient id="g-cloth" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#2a1030" stop-opacity=".05"/><stop offset="1" stop-color="#2a1030" stop-opacity=".32"/></linearGradient>
  <linearGradient id="g-eye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2200" stop-opacity=".55"/><stop offset=".5" stop-color="#4a2200" stop-opacity="0"/><stop offset="1" stop-color="#fff2b0" stop-opacity=".6"/></linearGradient>`;
