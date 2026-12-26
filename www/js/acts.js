import { createActor } from './actor.js';
import { MOVES } from './moves.js';
import { ROOM } from './rooms.js';

const el = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const NUDE = { top: null, bottom: null, shoes: null, neck: null, hat: null, acc: null, hand: null };
const SCENES = ['eating', 'petting', 'bathing', 'pottying', 'digging', 'fishfeed', 'fresh', 'stealing', 'dipping', 'catching', 'busted'];
const AREA = {
  living: [56, 176, 374, 400], kitchen: [152, 262, 372, 392], bath: [66, 184, 376, 396],
  bed: [96, 268, 389, 405], game: [88, 270, 368, 402], garden: [60, 300, 356, 404],
};
const HABIT = {
  living: ['look', 'watch', 'scratch', 'groom', 'sit', 'stroll', 'stroll', 'wave'],
  kitchen: ['look', 'scratch', 'stroll', 'stroll', 'clap', 'thumbs', 'groom'],
  bath: ['look', 'groom', 'groom', 'sneeze', 'stroll', 'scratch'],
  bed: ['yawn', 'yawn', 'look', 'scratch', 'sit', 'stroll'],
  game: ['look', 'ball', 'hips', 'stroll', 'stroll', 'clap', 'sit', 'console'],
  garden: ['look', 'stroll', 'stroll', 'jump', 'sit', 'star', 'bow'],
};
const LOW = { sad: ['look', 'sit', 'scratch'], sick: ['look', 'sneeze', 'sneeze'], tired: ['yawn', 'yawn', 'look', 'scratch'] };
const SLEEP = [ROOM.bed.sleep[0] + ROOM.bed.sleep[2] * 115, ROOM.bed.sleep[1] + ROOM.bed.sleep[2] * 211, ROOM.bed.sleep[2]];
const LITTER = [262, 402], REACH = 138;

let A = null, tried = false, token = 0, locked = false, next = null;
let room = 'living', state = '', mood = '', bare = false, keep = false, fancy = false, soft = false, thumbs = [];
let wear = null, look = {}, seen = null, taps = [];
let cue = () => {}, quiet = () => false, revive = () => {};

function dead() {
  A.canvas.remove();
  A = null; tried = false;
  token++; locked = false; next = null;
  revive();
}

function actor() {
  if (!tried) {
    tried = true;
    try { A = createActor(); } catch { A = null; }
    if (A) { A.on.dead = dead; A.on.idle = idle; A.on.paused = () => quiet() || (state === 'away' && !thumbs.length); }
  }
  return A;
}
function scene(c, on) {
  for (const id of ['pet-svg', 'pet-top']) { const s = el(id); if (s) s.classList.toggle(c, !!on); }
}
function clean() {
  SCENES.forEach((c) => scene(c, false));
  if (bare || keep) { bare = keep = false; dressed(); }
}
function dressed() { if (A && wear) A.dress(wear, look).catch(() => {}); }
function strip() { bare = true; keep = false; A.dress({ ...wear, ...NUDE }, look).catch(() => {}); }

function run(fn, o = {}) {
  if (!A || state !== 'awake') return false;
  if (locked && !o.force) { next = [fn, o]; return true; }
  const me = ++token;
  clean();
  locked = !!o.lock;
  soft = !!o.soft;
  const live = () => me === token;
  const end = () => {
    if (!live()) return;
    locked = false; clean();
    const q = next; next = null;
    if (q) run(q[0], q[1]);
  };
  fn(live).then(end, end);
  return true;
}
function reset() {
  token++; locked = false; next = null;
  if (A) { A.drop(); clean(); }
}
const at = (x, y) => A.art(x, y);
const mid = (R) => {
  const b = A.A.base, r = AREA[room], u = 0.1706 * b.k, lo = (r[0] - b.X) / u + R, hi = (r[1] - b.X) / u - R;
  return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, 0));
};
const home = (fast) => A.home(fast);

const ACT = {
  async feed() {
    if (!await A.go(150)) return;
    scene('eating', 1);
    const n = [0.48, 1.34, 2.2].map((t) => [t, () => cue('crunch')]);
    const ok = await A.play('eat', { c: { bowl: at(89.7, 306.9) }, at: n });
    scene('eating', 0);
    if (!ok) return;
    cue('yum');
    if (await A.play('yum')) await home();
  },
  async cure() {
    keep = true;
    if (Math.abs(A.A.X - A.A.base.X) > 30 && !await home(true)) return;
    await A.play('cure', { at: [[1.0, () => cue('spoon')], [1.15, () => cue('bitter')], [2.35, () => { keep = false; dressed(); }], [2.7, () => cue('better')]] });
  },
  async pet() { await A.play('pet'); },
  async bath() {
    keep = true;
    await null;
    A.prep({ ...wear, ...NUDE }, look).then(() => A.prep(wear, look)).catch(() => {});
    if (!await home(true)) return;
    if (!await A.play('leap', { at: [[0.22, () => { strip(); scene('bathing', 1); }], [0.44, () => cue('splash')]] })) return;
    if (!await A.play('bath', { at: [[0.5, () => cue('scrub')], [2.35, () => cue('shake')]] })) return;
    if (!await A.play('leap', { at: [[0.2, () => { scene('bathing', 0); bare = false; dressed(); }]] })) return;
    cue('clean');
    await A.play('fresh');
  },
  async potty() {
    if (!await A.go(206, 393, { run: true })) return;
    if (!await A.play('leap', { to: LITTER, at: [[0.3, () => scene('pottying', 1)]], c: { h: 150 } })) return;
    if (!await A.play('potty', { at: [[2.25, () => { scene('digging', 1); cue('dig'); }]] })) return;
    scene('digging', 0);
    if (!await A.play('leap', { to: [196, 386], at: [[0.16, () => scene('pottying', 0)]], c: { h: 150 } })) return;
    cue('relief');
    await home();
  },
  async play() {
    if (!await home()) return;
    cue('toss');
    await A.play('yarn');
  },
  async bug() {
    if (!await home(true)) return;
    await A.play('bug', { c: { mid, night: isNight() }, at: [[0.68, () => cue('hop')], [1.92, () => cue('hop')], [3.8, () => cue('miss')]] });
  },
  async sun() {
    if (!await home()) return;
    cue('calm');
    await A.play(isNight() ? 'stars' : 'sun');
  },
  async fishfeed() {
    if (!await A.go(150)) return;
    const ok = await A.play('feedfish', { c: { lid: at(236, 186) }, at: [[0.55, () => { scene('fishfeed', 1); cue('flakes'); }]] });
    if (ok) await home();
  },
  async water() {
    scene('fresh', 1);
    cue('pour');
    if (!await A.go(118)) return;
    if (await A.play('watch')) await home();
  },
  async catch() {
    scene('catching', 1);
    if (!await A.go(104, undefined, { run: true })) return;
    const Y = A.A.base.Y;
    if (!await A.play('pounce', { to: [REACH, Y], at: [[0.2, () => cue('hop')], [0.62, () => { scene('grabbed', 1); cue('catch'); }]] })) return;
    if (await A.play('gulp', { t0: 0.15, bt: 0.12, c: { lid: at(214, 194) }, at: [[1.1, () => cue('crunch')], [1.8, () => cue('tasty')]] })) await home();
  },
  async steal() {
    scene('stealing', 1);
    if (!await A.go(REACH, undefined, { sneak: true })) return;
    await A.play('sneak', { ms: 60000, c: { lid: at(212, 190), v: 0 }, tick: (c, _, t) => { c.gone = t; }, at: [[1.9, () => { scene('dipping', 1); cue('dip'); }]] });
  },
  async snatch() {
    if (Math.abs(A.A.X - REACH) > 20 && !await A.go(REACH, undefined, { run: true })) return;
    if (await A.play('gulp', { c: { lid: at(212, 190) }, at: [[0.15, () => { scene('grabbed', 1); cue('catch'); }], [1.1, () => cue('crunch')], [1.8, () => cue('tasty')]] })) await home();
  },
  async busted() {
    scene('busted', 1);
    const ok = await A.play('busted', { bt: 0.08 });
    scene('busted', 0);
    if (ok && await home(true)) await A.play('innocent');
  },
  async spin() { await A.play('spin', { at: [[0.55, dressed]] }); },
};
const LOCK = { bath: 1, potty: 1, catch: 1, steal: 1, snatch: 1, busted: 1 };
const FORCE = { snatch: 1, busted: 1, catch: 1 };
const FLASH = { feed: ['eating', 3400], pet: ['petting', 1500], cure: ['petting', 1500], bath: ['bathing', 3300], potty: ['pottying', 3300], fishfeed: ['fishfeed', 2600], water: ['fresh', 1700], steal: ['stealing', 5000], catch: ['grabbed', 60000], snatch: ['grabbed', 60000], busted: ['busted', 900] };
function flash([c, ms]) {
  SCENES.forEach((x) => scene(x, false));
  scene(c, 1);
  clearTimeout(flash.t);
  flash.t = setTimeout(() => scene(c, 0), ms);
}
const isNight = () => { const s = el('pet-svg'); return !!s && s.classList.contains('night'); };

function idle(calm) {
  if (state !== 'awake' || locked || quiet()) return;
  const held = A.rig.set && A.rig.set.item;
  let l = LOW[mood] || HABIT[room] || HABIT.living;
  if (calm) l = ['look'];
  if (held) l = l.filter((n) => !MOVES[n] || !MOVES[n].free);
  const n = pick(l);
  if (n === 'stroll') { const r = AREA[room], x = r[0] + Math.random() * (r[1] - r[0]); run(() => A.go(x, Math.min(r[3], Math.max(r[2], A.A.base.Y + (Math.random() - 0.5) * 14)), { run: false }), { soft: true }); return; }
  run(() => A.play(n), { soft: true });
}

export const cat = {
  SLEEP,
  setup(o) { cue = o.cue; quiet = o.quiet; revive = o.revive; },
  get live() { return !!A; },
  get ready() { return !!(A && A.ready); },
  get actor() { return A; },
  get locked() { return locked; },
  get busy() { return !!A && !soft && A.busy; },
  warm(w, l) { if (actor()) A.prep(w, l).catch(() => {}); },
  mount() {
    const s = el('pet-stage'), v = el('pet-svg');
    if (!actor()) return false;
    reset();
    A.mount(s, v);
    v.classList.add('gl');
    state = '';
    return true;
  },
  dress(w, l) {
    wear = w; look = l;
    if (!A) return;
    const k = JSON.stringify(w);
    const news = seen && seen !== k;
    seen = k;
    if (bare || keep) return;
    if (news && state === 'awake') { fancy = true; if (!quiet() && !document.querySelector('#overlay .sheet')) { this.show(); return; } }
    dressed();
  },
  show() { if (fancy && A && state === 'awake') { fancy = false; run(ACT.spin); } },
  enter(id, dir) {
    room = id;
    if (!A) return;
    reset();
    A.base(ROOM[id].cat || ROOM[id].actor, true);
    state = '';
    this.from = dir;
  },
  state(asleep) {
    if (!A) { scene('sleeping', asleep && room === 'bed'); return; }
    const to = !asleep ? 'awake' : room === 'bed' ? 'asleep' : 'away', was = state;
    if (to === was) return;
    state = to;
    const bed = (v) => scene('sleeping', v);
    if (to === 'away') { reset(); bed(false); A.hold(''); return; }
    if (to === 'asleep') {
      if (was !== 'awake') { reset(); bed(true); A.at(...SLEEP); A.hold('sleep'); return; }
      const me = ++token;
      locked = true; next = null; clean();
      (async () => {
        if (!await home()) return;
        if (!await A.play('tobed', { to: SLEEP, span: [1.05, 1.67], at: [[1.36, () => me === token && bed(true)]] })) return;
        A.hold('sleep');
      })().then(() => { if (me === token) locked = false; });
      return;
    }
    if (was === 'asleep') {
      A.hold('');
      const b = A.A.base;
      run(() => A.play('wake', { to: [b.X, b.Y, b.k], span: [0.12, 0.74], bt: 0.05, at: [[0.34, () => bed(false)]] }), { force: true, lock: true });
      return;
    }
    bed(false);
    A.hold(this.ear || '');
    const dir = this.from;
    this.from = 0;
    if (dir && !A.calm) { A.at(dir > 0 ? -46 : 406); run(() => home(true)); }
  },
  act(n) {
    if (!A) { if (FLASH[n]) flash(FLASH[n]); return false; }
    if (!ACT[n]) return false;
    return run(ACT[n], { lock: !!LOCK[n], force: !!FORCE[n] });
  },
  stop() { reset(); if (A && state === 'awake') run(() => home()); },
  pose(n, at) {
    if (!A || !MOVES[n]) return false;
    return run(async () => {
      const b = A.A.base, far = MOVES[n].wide ? 14 : 60;
      if (Math.abs(A.A.X - b.X) > far && !await home(true)) return;
      await A.play(n, { c: { mid }, at: at || [] });
    });
  },
  react(n) { if (A && !locked) run(() => A.play(n)); },
  tap(area, side) {
    if (!A || locked) return '';
    const now = Date.now();
    taps = taps.filter((t) => now - t < 3200).concat(now);
    let n = { head: 'pet', belly: 'belly', foot: 'foot', leg: 'foot', tail: 'tail', armL: 'five', armR: 'five' }[area] || 'pet';
    if (taps.length >= 8) { n = 'dizzy'; taps = []; }
    if (A.now === 'dizzy') return 'dizzy';
    if (['foot', 'tail', 'five'].includes(A.now) && A.now === n) return n;
    const s = area === 'armL' ? -1 : area === 'armR' ? 1 : side;
    run(() => A.play(n, { c: { side: s } }));
    return n;
  },
  stroke(x) {
    if (!A || locked) return;
    this.px = Math.max(-1, Math.min(1, x));
    if (A.now !== 'pet') run(() => A.play('pet', { ms: 1e6, tick: (c) => { c.px = (c.px || 0) + (this.px - (c.px || 0)) * 0.16; } }));
  },
  unstroke() { if (A && A.now === 'pet') run(async () => { await A.play('pet', { t0: 1.15, bt: 0.12 }); }); },
  floor(x, y) {
    if (!A || locked || state !== 'awake') return false;
    const r = AREA[room];
    if (y < r[2] - 60) return false;
    const X = Math.max(r[0], Math.min(r[1], x)), Y = Math.max(r[2], Math.min(r[3], y));
    if (Math.hypot(X - A.A.X, Y - A.A.Y) < 12) return false;
    return run(() => A.go(X, Y));
  },
  hold(n) { this.ear = n; if (A && state === 'awake') A.hold(n); },
  mood(m) { mood = m; if (A) A.mood(m); },
  voice(v) { if (A) A.voice(v); },
  look(x, y, ms) { if (A) A.look(x, y, ms); },
  hit(x, y) { return A && state !== 'away' ? A.hit(x, y) : null; },
  thumbs(l) { if (thumbs.pin) A.rig.pin(thumbs.pin, 0); thumbs = l; if (A) A.thumbs(l); },
  preview(c) {
    const r = Math.min(2.4, window.devicePixelRatio || 1), h = { c, g: c.getContext('2d'), n: null, o: 0.4, on: false, tall: 1430 };
    c.width = Math.round((c.clientWidth || 128) * r);
    c.height = Math.round((c.clientHeight || 152) * r);
    this.thumbs([h]);
    let turn = 0;
    return (w, l, n) => {
      const me = ++turn;
      A.prep(w, l).then((s) => {
        if (me !== turn || thumbs[0] !== h) return;
        const was = h.set;
        A.rig.pin(s, 1);
        h.set = thumbs.pin = s;
        if (was && was !== s) A.rig.pin(was, 0);
        h.on = true;
        if (n) { h.n = n; h.once = true; h.at = null; }
      }, () => {});
    };
  },
  get thumbing() { return thumbs.length; },
  wait,
};
