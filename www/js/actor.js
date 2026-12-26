import { createRig, rest, ease } from './rig.js';
import { MOVES, idle } from './moves.js';

const K = 0.1706, COLS = 4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const R0 = rest();
const NUM = Object.keys(R0).filter((k) => typeof R0[k] === 'number');
const LIMB = Object.keys(R0.L).filter((k) => typeof R0.L[k] === 'number' && !['z', 'm'].includes(k));
const copy = (p) => ({ ...p, L: { ...p.L }, R: { ...p.R }, props: p.props });

function blend(a, b, k) {
  const e = ease(k), turn = ((b.r - a.r + 540) % 360) - 180;
  for (const n of NUM) if (n !== 'r') b[n] = mix(a[n], b[n], e);
  b.r -= turn * (1 - e);
  for (const s of ['L', 'R']) {
    const x = a[s], y = b[s];
    for (const n of LIMB) y[n] = mix(x[n], y[n], e);
    if (Math.abs(y.t) < 0.4) y.t = 0.4 * (y.t < 0 ? -1 : 1);
    if (k < 0.4) { y.h = x.h; y.z = x.z; y.m = x.m; }
  }
  if (a.props && k < 1) b.props = (b.props || []).concat(a.props.map((q) => ({ ...q, a: (q.a ?? 1) * (1 - e) })));
  return b;
}

export function createActor() {
  const canvas = document.createElement('canvas');
  canvas.id = 'pet-gl';
  const rig = createRig(canvas);
  if (!rig) return null;
  canvas._rig = rig;
  let API = null;
  const A = { X: 180, Y: 380, k: 1.36, base: { X: 180, Y: 380, k: 1.36 }, ph: 0, dir: 1, run: 0, v: 0, amp: 0 };
  const view = { W: 0, H: 0, s: 1, tx: 0, ty: 0, dpr: 1, q: 1 };
  const on = { paused: () => false, idle: null, move: null, dead: null };
  let stage = null, raf = 0, last = 0, clock = 0, cur = null, goal = null, hold = '', holdT = 0, mood = '', lv = 0;
  let snap = null, bt = 0, bl = 0, out = rest(), shown = out, rested = 0, wait = 4, lock = 0, items = 1;
  let live = false, ox = null, oy = 0, slow = 0, slowN = 0, thumbs = [], turnT = 0, cost = 1.6, gone = 0, trial = null, firm = false;
  const eye = { x: 0, y: 0, hx: 0, hy: 0, tx: 0, ty: 0, until: 0, next: 1.5 };
  const blink = { at: 2, t: -1, two: false }, twitch = { at: 4, t: -1, s: 'el' };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const zoom = (Y) => A.base.k * (1 + (Y - A.base.Y) * 0.0022);
  const art = (sx, sy) => [354 + (sx - A.X) / (K * A.k), 1141 + (sy - A.Y) / (K * A.k)];
  const begin = (s = 0.22) => { snap = copy(out); snap.r = ((snap.r + 540) % 360) - 180; bl = 0; bt = s; };

  function fit() {
    if (!stage) return;
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const max = Math.sqrt(2400000 / (W * H));
    view.dpr = Math.max(0.75, Math.min(window.devicePixelRatio || 1, 2.6, max) * view.q);
    view.W = W; view.H = H;
    view.s = Math.min(W / 360, H / 420);
    view.tx = (W - 360 * view.s) / 2; view.ty = (H - 420 * view.s) / 2;
    if (!thumbs.length) rig.size(Math.round(W * view.dpr), Math.round(H * view.dpr));
  }
  const ro = window.ResizeObserver ? new ResizeObserver(fit) : null;

  function drop(ok = false) {
    if (cur) { const c = cur; cur = null; c.ok(ok); }
    if (goal) { const g = goal; goal = null; g.ok(ok); }
  }
  function play(n, o = {}) {
    const m = MOVES[n];
    if (!m) return Promise.resolve(false);
    const again = cur && cur.n === n;
    drop();
    begin(o.bt);
    rested = 0;
    return new Promise((ok) => {
      cur = { n, m, t: o.t0 || (again && m.loop ? m.loop : 0), ms: o.ms || m.ms, ok, c: { rig, set: rig.set, ...(o.c || {}) }, to: o.to, span: o.span, from: [A.X, A.Y, A.k], at: o.at ? o.at.slice() : null, tick: o.tick };
    });
  }
  function go(X, Y = A.base.Y, o = {}) {
    drop();
    rested = 0;
    const d = Math.hypot(X - A.X, Y - A.Y);
    if (d < 4) return Promise.resolve(true);
    begin(0.16);
    return new Promise((ok) => { goal = { X, Y, run: o.run ?? d > 90, sneak: o.sneak, d0: d, ok }; });
  }
  const home = (run) => go(A.base.X, A.base.Y, { run });

  function walk(dt) {
    const g = goal, dx = g.X - A.X, dy = g.Y - A.Y, d = Math.hypot(dx, dy), run = g.run ? 1 : 0;
    const top = (g.sneak ? 60 : run ? 205 : 84) * (A.k / 1.36), want = Math.min(top, Math.max(26, d * (run ? 5 : 4)));
    A.v += clamp(want - A.v, -900 * dt, (run ? 620 : 300) * dt);
    A.run = run;
    if (Math.abs(dx) > 1) A.dir = Math.sign(dx);
    A.amp = clamp(A.v / top, 0.35, 1);
    const m = Math.min(d, A.v * dt), len = (run ? 438 : 186) * K * A.k * A.amp;
    A.X += (dx / (d || 1)) * m; A.Y += (dy / (d || 1)) * m; A.k = zoom(A.Y);
    A.ph += m / len;
    if (d - m < 0.6) { A.X = g.X; A.Y = g.Y; A.v = 0; begin(0.2); goal = null; g.ok(true); }
  }

  function step(dt) {
    const p = rest();
    if (goal) {
      walk(dt);
      if (goal && goal.sneak) MOVES.sneak.f(p, 0, { rig, v: 1, ph: A.ph, dir: A.dir });
      else MOVES.walk.f(p, 0, { ph: A.ph, dir: A.dir, run: A.run, amp: A.amp });
      if (['sad', 'sick', 'tired'].includes(mood)) { p.mj = 0; p.ms = mood === 'tired' ? 0 : 0.8; p.bl = p.br = 0.3; p.hp = 0.3; }
    } else if (cur) {
      const u = cur;
      u.t += dt;
      if (u.to) { const [a, b] = u.span || [0.12 * u.ms / 1000, 0.82 * u.ms / 1000], e = ease((u.t - a) / (b - a)); A.X = mix(u.from[0], u.to[0], e); A.Y = mix(u.from[1], u.to[1], e); A.k = u.to[2] ? mix(u.from[2], u.to[2], e) : zoom(A.Y); }
      u.c.k = u.t * 1000 / u.ms;
      if (u.tick) u.tick(u.c, art, u.t);
      u.m.f(p, Math.min(u.t, u.ms / 1000), u.c);
      if (u.at) while (u.at.length && u.t >= u.at[0][0]) u.at.shift()[1]();
      if (cur === u && u.t * 1000 >= u.ms) {
        if (Math.abs(p.x) > 1) { A.X += p.x * K * A.k; p.x = 0; }
        out = p; cur = null; begin(0.24); rested = 0; u.ok(true);
      }
    } else if (hold) { holdT += dt; MOVES[hold].f(p, holdT, { rig, lv }); } else { rested += dt; idle(p, clock, { mood }); }
    if (snap) { bl += dt / bt; if (bl >= 1) snap = null; else blend(snap, p, bl); }
    out = copy(p);
    shown = p;
    layers(p, dt);
  }

  function layers(q, dt) {
    if (clock > eye.until) {
      eye.next -= dt;
      if (eye.next < 0) { const r = Math.random(); eye.next = 0.9 + Math.random() * 2.6; if (r < 0.42) { eye.tx = eye.ty = 0; } else { eye.tx = (Math.random() - 0.5) * 1.7; eye.ty = (Math.random() - 0.5) * 0.9; } }
    }
    const f = 1 - Math.exp(-dt * 16), h = 1 - Math.exp(-dt * 5.5);
    eye.x += (eye.tx - eye.x) * f; eye.y += (eye.ty - eye.y) * f; eye.hx += (eye.tx - eye.hx) * h; eye.hy += (eye.ty - eye.hy) * h;
    const l = q.lk;
    if (l > 0) { q.gx += eye.x * 0.85 * l; q.gy += eye.y * 0.8 * l; q.hw += eye.hx * 0.52 * l; q.hp += eye.hy * 0.42 * l; q.hr += eye.hx * 2.6 * l; q.yw += eye.hx * 0.14 * l; }
    q.gx = clamp(q.gx, -1, 1); q.gy = clamp(q.gy, -1, 1); q.hw = clamp(q.hw, -0.95, 0.95);
    if (blink.t >= 0) {
      blink.t += dt;
      const u = blink.t / 0.16, c = u < 1 ? Math.sin(u * Math.PI) : 0;
      if (q.bl < 0.7 && q.he < 0.5) { q.bl = Math.max(q.bl, Math.min(1, c * 1.25)); q.br = Math.max(q.br, Math.min(1, c * 1.25)); }
      if (u >= 1) { blink.t = blink.two ? 0 : -1; blink.two = false; }
    } else if (clock > blink.at) { blink.at = clock + 1.8 + Math.random() * 3.8; blink.t = 0; blink.two = Math.random() < 0.18; }
    if (twitch.t >= 0) { twitch.t += dt; const u = twitch.t / 0.3; if (u < 1) q[twitch.s] += Math.sin(u * Math.PI * 3) * 9 * (1 - u); else twitch.t = -1; } else if (clock > twitch.at) { twitch.at = clock + 2.5 + Math.random() * 6; twitch.t = 0; twitch.s = Math.random() < 0.5 ? 'el' : 'er'; }
    if (rig.set && rig.set.item) {
      const m = goal ? null : cur ? cur.m : hold ? MOVES[hold] : null, want = m && (m.free || m === MOVES.sleep || m === MOVES.tobed) ? 0 : 1;
      items += clamp(want - items, -dt * 7, dt * 5);
      q.iv = items * q.bd;
      if (items > 0) {
        const a = q.R, s = a.s, e = a.e, w = a.w, z = a.z;
        if (!(m && m.swing)) { rig.grip(q, Math.sin(clock * 1.7) * 4); a.s = mix(s, a.s, items); a.e = mix(e, a.e, items); a.w = mix(w, a.w, items); if (items < 0.4) a.z = z; }
        if (items > 0.4) { a.h = 'fist'; a.m = 1; }
      }
    }
  }

  function idler(dt) {
    if (goal || cur || hold || !on.idle || lock > 0) { wait = 2.5 + Math.random() * 2; return; }
    wait -= dt;
    if (wait > 0) return;
    wait = 3 + Math.random() * 5;
    if (Math.hypot(A.X - A.base.X, A.Y - A.base.Y) > 14 && rested > 5) { home(); return; }
    on.idle(calm);
  }

  function place() {
    const u = view.s * view.dpr;
    rig.place(A.k * u, (view.tx + A.X * view.s) * view.dpr, (view.ty + A.Y * view.s) * view.dpr);
  }
  function drawThumbs() {
    const show = thumbs.filter((h) => h.on), n = Math.min(COLS, show.length, Math.max(1, Math.floor(7 / cost))), was = rig.set, one = thumbs.length === 1, did = [], t0 = performance.now();
    for (let i = 0; i < n; i++) {
      turnT = (turnT + 1) % show.length;
      const h = show[turnT], w = h.c.width, H = h.c.height;
      if (h.set) rig.use(h.set);
      const m = MOVES[h.n], T = m ? m.ms / 1000 : 0, p = rest(), t = h.once ? clock - (h.at ?? (h.at = clock)) : (clock + h.o) % (T + 0.5), act = m && t < T;
      if (act) m.f(p, t, { rig }); else idle(p, clock, {});
      if (h.once && !act) { h.n = null; h.once = false; }
      const b = (clock + h.o) % 3.7;
      if (b < 0.16 && p.bl < 0.7) p.bl = p.br = Math.sin((b / 0.16) * Math.PI);
      if (rig.set.item) {
        p.iv = act && m.free ? 0 : 1;
        if (p.iv) { if (!(act && m.swing)) rig.grip(p); p.R.h = 'fist'; p.R.m = 1; }
      }
      rig.place((H / (h.tall || 1400)) / K, w / 2, H * 0.95);
      rig.frame(p, one ? Math.min(0.05, clock - (h.w || clock)) : -1, clock, [w, H, i * w]);
      h.w = clock;
      did.push(h);
    }
    if (was) rig.use(was);
    did.forEach((h, i) => { const w = h.c.width, H = h.c.height; h.g.clearRect(0, 0, w, H); h.g.drawImage(canvas, i * w, 0, w, H, 0, 0, w, H); });
    if (n) cost += ((performance.now() - t0) / n - cost) * 0.1;
  }
  function setThumbs(l) {
    const had = thumbs.length;
    thumbs = l; turnT = 0;
    if (!l.length && !had) return;
    rig.calm();
    canvas.style.visibility = l.length ? 'hidden' : '';
    if (l.length) rig.size(l[0].c.width * Math.min(COLS, l.length), l[0].c.height);
    else { fit(); if (rig.ready && canvas.isConnected && view.W) { place(); rig.frame(shown, 0, clock); } }
  }

  function pace(avg) {
    if (trial && avg > trial.avg * 0.88) { view.q = trial.q; trial = null; firm = true; fit(); return; }
    trial = null;
    if (avg > 23 && view.q > 0.6 && !firm) { trial = { avg, q: view.q }; view.q *= 0.8; fit(); }
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!canvas.isConnected) { stop(); return; }
    if (rig.lost && !document.hidden) {
      gone = gone || now;
      if (now - gone > 2500 && on.dead) { gone = 0; stop(); on.dead(); return; }
    } else gone = 0;
    if (document.hidden || on.paused() || !rig.ready || !view.W) { last = 0; return; }
    const gap = last ? now - last : 16.7;
    if (last && gap < 9.5) return;
    if (last && gap < 250) {
      slow += gap; slowN++;
      if (slowN >= 120) { pace(slow / slowN); slow = slowN = 0; }
    }
    last = now;
    const dt = Math.min(0.05, gap / 1000);
    clock += dt;
    if (lock > 0) lock -= dt;
    if (thumbs.length) { drawThumbs(); return; }
    step(dt);
    place();
    rig.frame(shown, dt, clock);
    if (!live) { live = true; canvas.classList.add('on'); }
    const mx = A.X + shown.x * K * A.k, my = A.Y - shown.y * K * A.k;
    if (on.move && (ox == null || Math.abs(ox - mx) > 0.4 || Math.abs(oy - my) > 0.6)) { ox = mx; oy = my; on.move(); }
    idler(dt);
  }
  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  API = {
    canvas, rig, A, on, calm, play, go, home, art, start, stop, fit,
    get ready() { return rig.ready; },
    get busy() { return !!(cur || goal); },
    get now() { return cur ? cur.n : goal ? 'walk' : hold || 'idle'; },
    get lag() { return slowN ? slow / slowN : 0; },
    mount(st, after) { if (ro && stage) ro.unobserve(stage); stage = st; live = false; canvas.classList.remove('on'); after.after(canvas); fit(); if (ro) ro.observe(st); start(); },
    base(a, jump) { A.base = { X: a[0] + a[2] * 115, Y: a[1] + a[2] * 211, k: a[2] }; if (jump) { drop(); Object.assign(A, { X: A.base.X, Y: A.base.Y, k: A.base.k }); rig.calm(); begin(0.01); } },
    at(X, Y, k) { drop(); A.X = X; if (Y != null) A.Y = Y; A.k = k || zoom(A.Y); ox = null; rig.calm(); begin(0.01); },
    hold(n) { if (n === hold) return; begin(0.24); hold = n; holdT = 0; rested = 0; },
    mood(m) { if (m === mood) return; begin(0.5); mood = m; },
    voice(v) { lv = v; },
    look(x, y, ms = 2600) { eye.tx = clamp(x, -1, 1); eye.ty = clamp(y, -1, 1); eye.until = clock + ms / 1000; },
    rest(s) { lock = s; },
    drop,
    dress: (w, s) => rig.wear(w, s),
    prep: (w, s) => rig.prep(w, s),
    hit(cx, cy) { if (!rig.ready) return null; const b = canvas.getBoundingClientRect(); return rig.hit((cx - b.left) * view.dpr, (cy - b.top) * view.dpr); },
    spot(mx, my) { return { x: view.tx + (A.X + (shown.x * K + mx - 115) * A.k) * view.s, y: view.ty + (A.Y + (my - 211 - shown.y * K) * A.k) * view.s, w: view.W, h: view.H }; },
    scene(cx, cy) { const b = canvas.getBoundingClientRect(); return [(cx - b.left - view.tx) / view.s, (cy - b.top - view.ty) / view.s]; },
    thumbs: setThumbs,
    get clock() { return clock; },
  };
  canvas._cat = API;
  return API;
}
