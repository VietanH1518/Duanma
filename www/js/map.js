import { SHAPES, ISLES } from './vn.js';
import { PROVINCES } from './places.js';

const BOX = [-150, -120, 6300, 8850], TAU = Math.PI * 2;
const PATH = {}, FAR = {}, CORE = {}, IPATH = ISLES.map((i) => new Path2D(i.d));
function thin(p, t) {
  const a = p[0], b = p[p.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); if (d > far) { far = d; at = i; } }
  return far > t ? [...thin(p.slice(0, at + 1), t).slice(0, -1), ...thin(p.slice(at), t)] : [a, b];
}
function rough(id) {
  const out = new Path2D();
  let most = 0;
  for (const ring of SHAPES[id].d.split('z')) {
    const n = (ring.match(/-?\d+/g) || []).map(Number);
    if (n.length < 6) continue;
    const p = [[n[0], n[1]]];
    for (let i = 2; i < n.length; i += 2) p.push([p[p.length - 1][0] + n[i], p[p.length - 1][1] + n[i + 1]]);
    const xs = p.map((c) => c[0]), ys = p.map((c) => c[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], size = (b[2] - b[0]) * (b[3] - b[1]);
    if (size > most) { most = size; CORE[id] = b; }
    const h = p.length >> 1, q = [...thin(p.slice(0, h + 1), 7).slice(0, -1), ...thin(p.slice(h), 7)];
    if (q.length < 3) continue;
    q.forEach((c, i) => (i ? out.lineTo(...c) : out.moveTo(...c)));
    out.closePath();
  }
  return out;
}
for (const p of PROVINCES) { PATH[p.id] = new Path2D(SHAPES[p.id].d); FAR[p.id] = rough(p.id); }
const probe = document.createElement('canvas').getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
const mid = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const DARK = [hex('#223052'), hex('#3b628f')], LIT = [hex('#c98b4a'), hex('#f0a03c'), hex('#ffbd4f'), hex('#ffdc80')];
const SKY = [[hex('#0a1124'), hex('#1b6a97')], [hex('#101d3b'), hex('#3aa0bd')]];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FONT = '-apple-system, "Segoe UI", Roboto, sans-serif';

let halo = null;
function glow() {
  if (halo) return halo;
  halo = document.createElement('canvas');
  halo.width = halo.height = 160;
  const g = halo.getContext('2d'), r = g.createRadialGradient(80, 80, 0, 80, 80, 80);
  r.addColorStop(0, 'rgba(255,196,104,.75)');
  r.addColorStop(0.45, 'rgba(255,170,70,.25)');
  r.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 160, 160);
  return halo;
}

const lights = {};
function lightsOf(id) {
  if (lights[id]) return lights[id];
  const b = SHAPES[id].b, out = [];
  let seed = [...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let k = 0; k < 160 && out.length < 12; k++) {
    const x = b[0] + rnd() * (b[2] - b[0]), y = b[1] + rnd() * (b[3] - b[1]);
    if (probe.isPointInPath(PATH[id], x, y)) out.push([x, y, rnd() * TAU, 0.6 + rnd() * 1.6]);
  }
  return (lights[id] = out);
}

export class Atlas {
  constructor(cv, { tap, view }) {
    Object.assign(this, { cv, tap, g: cv.getContext('2d'), data: new Map(), lamp: new Map(), fx: [], runs: [], sel: null, pts: new Map(), vel: [0, 0], photos: new Map(), dead: false, lit: 0, sky: 0, foot: 0 });
    cv.atlas = this;
    this.until = performance.now() + 20000;
    this.stars = Array.from({ length: 90 }, (_, i) => [(i * 0.618) % 1, (i * 0.379 + 0.13) % 1, 0.4 + ((i * 7) % 10) / 9, i]);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(cv);
    this.resize(view);
    const on = (n, f, o) => cv.addEventListener(n, f, o);
    on('pointerdown', (e) => this.down(e));
    on('pointermove', (e) => this.move(e));
    for (const n of ['pointerup', 'pointercancel']) on(n, (e) => this.up(e, n === 'pointercancel'));
    on('wheel', (e) => { e.preventDefault(); this.runs = []; this.zoomAt(e.offsetX, e.offsetY, Math.exp(-clamp(e.deltaY, -120, 120) * 0.003)); }, { passive: false });
    this.vis = () => this.ask();
    document.addEventListener('visibilitychange', this.vis);
  }

  resize(view) {
    const w = this.cv.clientWidth, h = this.cv.clientHeight;
    if (!w || !h) return;
    const mid0 = this.v && [this.v.x + this.w / 2 / this.v.k, this.v.y + this.h / 2 / this.v.k], old = this.k0;
    this.w = w; this.h = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(w * this.dpr);
    this.cv.height = Math.round(h * this.dpr);
    this.k0 = Math.min(w / (BOX[2] - BOX[0]), (h - 84) / (BOX[3] - BOX[1]));
    if (view && view.k) this.v = { ...view };
    else if (this.v && this.v.k < old * 1.03) this.v = this.whole();
    else if (this.v) { const k = this.v.k * (this.k0 / old); this.v = { k, x: mid0[0] - w / 2 / k, y: mid0[1] - h / 2 / k }; }
    else this.v = this.whole();
    this.draw(performance.now());
    this.ask();
  }

  whole() {
    const k = this.k0;
    return { k, x: (BOX[0] + BOX[2]) / 2 - this.w / 2 / k, y: (BOX[1] + BOX[3]) / 2 - (this.h + 76) / 2 / k };
  }

  hold(v) {
    v.k = clamp(v.k, this.k0 * 0.9, this.k0 * 16);
    const hw = this.w / 2 / v.k, hh = this.h / 2 / v.k;
    v.x = clamp(v.x + hw, BOX[0], BOX[2] + 2000) - hw;
    v.y = clamp(v.y + hh, BOX[1], BOX[3]) - hh;
    return v;
  }

  zoomAt(x, y, f) {
    const v = this.v, wx = v.x + x / v.k, wy = v.y + y / v.k, k = clamp(v.k * f, this.k0 * 0.9, this.k0 * 16);
    this.v = this.hold({ k, x: wx - x / k, y: wy - y / k });
    this.ask(true);
  }

  fly(to, ms = 750) {
    if (!this.v) return;
    const a = { ...this.v }, b = this.hold({ ...to }), w = this.w / 2, h = this.h / 2, ca = [a.x + w / a.k, a.y + h / a.k], cb = [b.x + w / b.k, b.y + h / b.k];
    this.vel = [0, 0];
    this.runs = [{ at: performance.now(), ms: calm.matches ? 1 : ms, step: (t) => { const q = ease(t), k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * q), s = Math.abs(a.k - b.k) < 1e-6 ? q : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k); const c = mid(ca, cb, s); this.v = { k, x: c[0] - w / k, y: c[1] - h / k }; } }];
    this.ask(true);
  }

  step(f) { if (!this.v) return; const k = clamp(this.v.k * f, this.k0 * 0.9, this.k0 * 16), cx = this.v.x + this.w / 2 / this.v.k, cy = this.v.y + this.h / 2 / this.v.k; this.fly({ k, x: cx - this.w / 2 / k, y: cy - this.h / 2 / k }, 320); }
  home() { this.fly(this.whole()); }

  focus(id, foot = 0) {
    const b = SHAPES[id].b, room = this.h - foot - 90, k = clamp(Math.min((this.w - 90) / (b[2] - b[0]), (room * 0.72) / (b[3] - b[1])), this.k0 * 1.5, this.k0 * 9), y = 84 + room / 2;
    this.fly({ k, x: (b[0] + b[2]) / 2 - this.w / 2 / k, y: (b[1] + b[3]) / 2 - y / k });
  }

  pick(id) { this.sel = id; this.ask(true); }

  set(data) {
    this.data = data;
    this.lit = [...data.values()].filter((d) => d.lv && !d.gift).length;
    for (const [id, d] of data) {
      const want = d.lv && !d.gift ? 1 : 0;
      if (!this.lamp.has(id) || !want) this.lamp.set(id, want);
      else if (!this.fx.some((f) => f.id === id) && this.lamp.get(id) < 1) this.lamp.set(id, 1);
      if (d.photo && !this.photos.has(d.photo)) { const im = new Image(); this.photos.set(d.photo, im); im.onload = () => this.ask(); im.src = d.photo; }
    }
    for (const id of this.lamp.keys()) if (!data.has(id)) this.lamp.delete(id);
    this.ask();
  }

  wave(ids) {
    const list = [...ids].sort((a, b) => SHAPES[a].c[1] - SHAPES[b].c[1]), gap = Math.min(90, 1600 / Math.max(1, list.length)), t = performance.now() + 250;
    list.forEach((id, i) => { this.lamp.set(id, 0); this.fx.push({ id, kind: 'lamp', at: t + i * gap, ms: 650 }); });
    this.ask(true);
  }

  reveal(id) {
    const t = performance.now(), c = SHAPES[id].c;
    this.lamp.set(id, 0);
    this.fx.push({ id, kind: 'lamp', at: t, ms: 900 }, { id, kind: 'ring', at: t, ms: 1100 }, { id, kind: 'ring', at: t + 260, ms: 1100 });
    if (!calm.matches) for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, s = 40 + Math.random() * 130; this.fx.push({ id, kind: 'spark', at: t + Math.random() * 180, ms: 800 + Math.random() * 700, c, a, s, r: 1.2 + Math.random() * 2.4 }); }
    this.ask(true);
  }

  at(x, y) {
    const wx = this.v.x + x / this.v.k, wy = this.v.y + y / this.v.k;
    for (const p of PROVINCES) { const b = SHAPES[p.id].b; if (wx >= b[0] && wx <= b[2] && wy >= b[1] && wy <= b[3] && probe.isPointInPath(PATH[p.id], wx, wy)) return p.id; }
    probe.lineWidth = 30 / this.v.k;
    for (const [i, s] of ISLES.entries()) if (probe.isPointInStroke(IPATH[i], wx, wy) || Math.hypot(s.c[0] - wx, s.c[1] - wy) * this.v.k < 30) return s.id;
    let best = null, far = 22 / this.v.k;
    for (const p of PROVINCES) { const c = SHAPES[p.id].c, d = Math.hypot(c[0] - wx, c[1] - wy); if (d < far) { far = d; best = p.id; } }
    return best;
  }

  spot(id) { const c = SHAPES[id].c; return [(c[0] - this.v.x) * this.v.k, (c[1] - this.v.y) * this.v.k]; }

  down(e) {
    try { this.cv.setPointerCapture(e.pointerId); } catch { this.pts.size; }
    this.pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    this.runs = [];
    this.vel = [0, 0];
    if (this.pts.size === 1) this.press = { x: e.offsetX, y: e.offsetY, t: performance.now(), moved: false };
    else if (this.press) this.press.moved = true;
    this.grip();
  }

  grip() {
    const p = [...this.pts.values()];
    this.g0 = p.length > 1 ? { d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, c: mid(p[0], p[1], 0.5) } : null;
  }

  move(e) {
    const old = this.pts.get(e.pointerId);
    if (!old) return;
    const now = [e.offsetX, e.offsetY];
    this.pts.set(e.pointerId, now);
    if (this.pts.size === 1) {
      if (this.press && !this.press.moved && Math.hypot(now[0] - this.press.x, now[1] - this.press.y) < 7) { this.pts.set(e.pointerId, old); return; }
      if (this.press) this.press.moved = true;
      const dx = now[0] - old[0], dy = now[1] - old[1];
      this.v = this.hold({ k: this.v.k, x: this.v.x - dx / this.v.k, y: this.v.y - dy / this.v.k });
      this.vel = [this.vel[0] * 0.6 + dx * 0.4, this.vel[1] * 0.6 + dy * 0.4];
      this.last = performance.now();
      this.ask(true);
    } else if (this.g0) {
      const p = [...this.pts.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, c = mid(p[0], p[1], 0.5);
      this.v.x -= (c[0] - this.g0.c[0]) / this.v.k;
      this.v.y -= (c[1] - this.g0.c[1]) / this.v.k;
      this.zoomAt(c[0], c[1], d / this.g0.d);
      this.g0 = { d, c };
    }
  }

  up(e, off) {
    if (!this.pts.delete(e.pointerId)) return;
    const p = this.press, t = performance.now();
    this.grip();
    if (this.pts.size) return;
    this.press = null;
    if (off || !p) return;
    if (p.moved) { if (t - (this.last || 0) > 70 || calm.matches) this.vel = [0, 0]; this.ask(true); return; }
    if (t - p.t > 600) return;
    if (this.tapped && t - this.tapped.t < 300 && Math.hypot(this.tapped.x - p.x, this.tapped.y - p.y) < 30) {
      this.tapped = null;
      const v = this.v, k = clamp(v.k * 2.2, this.k0 * 0.9, this.k0 * 16), wx = v.x + p.x / v.k, wy = v.y + p.y / v.k;
      this.fly({ k, x: wx - p.x / k, y: wy - p.y / k }, 320);
      return;
    }
    this.tapped = { x: p.x, y: p.y, t };
    this.tap(this.at(p.x, p.y));
  }

  ask(now) {
    if (this.dead || !this.v || document.hidden) return;
    if (now) { clearTimeout(this.nap); this.nap = 0; this.until = performance.now() + 20000; }
    if (this.raf || this.nap) return;
    this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  tick(t) {
    this.raf = 0;
    if (!this.cv.isConnected) return this.close();
    t = performance.now();
    let busy = this.pts.size > 0;
    this.runs = this.runs.filter((r) => { const q = clamp((t - r.at) / r.ms, 0, 1); r.step(q); busy = true; return q < 1; });
    if (!this.pts.size && Math.hypot(...this.vel) > 0.25) {
      this.v = this.hold({ k: this.v.k, x: this.v.x - this.vel[0] / this.v.k, y: this.v.y - this.vel[1] / this.v.k });
      this.vel = this.vel.map((x) => x * 0.93);
      busy = true;
    }
    for (const f of this.fx) if (f.kind === 'lamp' && t >= f.at) this.lamp.set(f.id, clamp((t - f.at) / f.ms, 0, 1));
    this.fx = this.fx.filter((f) => t < f.at + f.ms);
    if (this.fx.length) busy = true;
    const want = Math.sqrt(this.lit / 63);
    if (Math.abs(want - this.sky) > 0.004) { this.sky += (want - this.sky) * 0.06; busy = true; }
    this.draw(t);
    if (busy) this.ask();
    else if (!calm.matches && t < this.until && [...this.data.values()].some((d) => d.lv || d.plan)) this.nap = setTimeout(() => { this.nap = 0; this.ask(); }, 85);
  }

  ground() {
    const { w, h, dpr } = this, v = this.v, k = v.k, s = this.sky, b = this.bv, mx = Math.round(w * 0.22), my = Math.round(h * 0.22);
    const sig = [w, h, dpr, Math.round(s * 50), ...[...this.lamp].filter((x) => x[1] === 1).map(([id]) => { const d = this.data.get(id) || {}; return id + (d.mark ? 0 : d.lv); })].join();
    const busy = this.pts.size > 0 || this.runs.length > 0 || Math.hypot(...this.vel) > 0.25;
    if (b && b.sig === sig) {
      if (v.x === b.at[0] && v.y === b.at[1] && k === b.k) return;
      const z = k / b.k, inside = v.x >= b.x && v.y >= b.y && v.x + w / k <= b.x + b.w / b.k && v.y + h / k <= b.y + b.h / b.k;
      if (busy && inside && z < 1.7) return;
    }
    if (!this.base) { this.base = document.createElement('canvas'); this.bg = this.base.getContext('2d'); }
    const W = w + mx * 2, H = h + my * 2, g = this.bg, px = 1 / k, P = k < this.k0 * 2.6 ? FAR : PATH, x0 = v.x - mx / k, y0 = v.y - my / k;
    if (this.base.width !== Math.ceil(W * dpr) || this.base.height !== Math.ceil(H * dpr)) { this.base.width = Math.ceil(W * dpr); this.base.height = Math.ceil(H * dpr); } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.base.width, this.base.height); }
    this.bv = { sig, k, x: x0, y: y0, w: W, h: H, at: [v.x, v.y] };
    this.rect = [x0, y0, x0 + W / k, y0 + H / k];
    g.setTransform(dpr * k, 0, 0, dpr * k, -x0 * k * dpr, -y0 * k * dpr);
    const all = PROVINCES.filter((p) => this.seen(SHAPES[p.id].b)), dark = mid(...DARK, s);
    g.lineJoin = 'round';
    g.strokeStyle = `rgba(130,190,255,${0.1 + s * 0.12})`;
    g.lineWidth = 7 * px;
    for (const p of all) g.stroke(FAR[p.id]);
    g.fillStyle = mix(dark, dark, 0);
    for (const p of all) if (this.lamp.get(p.id) !== 1) g.fill(P[p.id]);
    g.strokeStyle = `rgba(190,212,255,${0.2 + s * 0.15})`;
    g.lineWidth = 0.9 * px;
    for (const p of all) g.stroke(P[p.id]);
    this.shine(g, P, px, dark, (q) => q === 1);
    ISLES.forEach((i, n) => {
      if (!this.seen(i.b)) return;
      const q = this.lamp.get(i.id) || 0;
      g.fillStyle = g.strokeStyle = q ? mix(mid(dark, LIT[2], q), dark, 0) : `rgba(150,184,235,${0.75 + s * 0.2})`;
      g.lineWidth = 1.8 * px;
      g.fill(IPATH[n]);
      g.stroke(IPATH[n]);
    });
  }

  halo(g, id, a) {
    const b = CORE[id], r = Math.max(260, Math.hypot(b[2] - b[0], b[3] - b[1]) * 0.85), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2;
    if (!this.seen([x - r, y - r, x + r, y + r])) return;
    g.globalAlpha = a;
    g.drawImage(glow(), x - r, y - r, r * 2, r * 2);
  }

  shine(g, P, px, dark, take) {
    const on = [...this.lamp].filter(([id, q]) => q && take(q) && this.data.get(id));
    g.globalCompositeOperation = 'lighter';
    for (const [id, q] of on) this.halo(g, id, q * 0.42);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    for (const [id, q] of on) {
      if (!this.seen(SHAPES[id].b)) continue;
      const d = this.data.get(id), flash = this.fx.some((f) => f.id === id && f.kind === 'ring') ? 1 - q : 0;
      g.fillStyle = mix(mid(dark, LIT[d.mark ? 0 : clamp(d.lv, 1, 3)], q), [255, 255, 255], flash * 0.7);
      g.fill(P[id]);
      g.strokeStyle = `rgba(255,246,220,${0.75 * q})`;
      g.lineWidth = 1.1 * px;
      g.stroke(P[id]);
    }
  }

  seen(b) { const r = this.rect; return b[2] > r[0] && b[0] < r[2] && b[3] > r[1] && b[1] < r[3]; }

  draw(t) {
    const { g, v, w, h, dpr } = this, k = v.k, px = 1 / k, s = this.sky, P = k < this.k0 * 2.6 ? FAR : PATH;
    this.ground();
    this.rect = [v.x, v.y, v.x + w / k, v.y + h / k];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sea = g.createLinearGradient(0, 0, 0, h);
    sea.addColorStop(0, mix(...SKY[0], s));
    sea.addColorStop(1, mix(...SKY[1], s));
    g.fillStyle = sea;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    for (const [x, y, r, i] of this.stars) { g.globalAlpha = (0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t / 900 + i))) * (1 - s * 0.85); g.fillRect(((x * 1.2 * w - v.x * k * 0.06) % w + w) % w, ((y * 1.2 * h - v.y * k * 0.06) % h + h) % h, r, r); }
    g.globalAlpha = 1;
    const b = this.bv, z = k / b.k;
    if (z === 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.base, Math.round((b.x - v.x) * k * dpr), Math.round((b.y - v.y) * k * dpr)); } else g.drawImage(this.base, (b.x - v.x) * k, (b.y - v.y) * k, (this.base.width / dpr) * z, (this.base.height / dpr) * z);
    g.setTransform(dpr * k, 0, 0, dpr * k, -v.x * k * dpr, -v.y * k * dpr);
    const all = PROVINCES.filter((p) => this.seen(SHAPES[p.id].b)), dark = mid(...DARK, s), lamp = (id) => this.lamp.get(id) || 0;
    g.lineJoin = 'round';
    const breath = 0.1 + 0.1 * Math.sin(t / 900);
    g.globalCompositeOperation = 'lighter';
    for (const [id, q] of this.lamp) if (q === 1) this.halo(g, id, breath);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    this.shine(g, P, px, dark, (q) => q < 1);
    for (const p of all) {
      const d = this.data.get(p.id);
      if (!d || !(d.plan || d.gift) || lamp(p.id)) continue;
      const c = d.gift ? '255,205,96' : '94,234,212';
      g.fillStyle = `rgba(${c},${(d.gift ? 0.22 : 0.1) + 0.07 * Math.sin(t / 700)})`;
      g.fill(P[p.id]);
      g.strokeStyle = `rgba(${c},.9)`;
      g.lineWidth = 1.5 * px;
      g.setLineDash([5 * px, 4 * px]);
      g.lineDashOffset = calm.matches ? 0 : (-t / 90) * px;
      g.stroke(P[p.id]);
      g.setLineDash([]);
    }
    if (this.sel) {
      g.strokeStyle = '#fff';
      g.lineWidth = 2.4 * px;
      g.stroke(P[this.sel]);
      ISLES.forEach((i, n) => { if (i.id === this.sel) { g.lineWidth = 2 * px; g.stroke(IPATH[n]); } });
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const X = (x) => (x - v.x) * k, Y = (y) => (y - v.y) * k, zoom = k / this.k0;
    for (const p of all) {
      const q = lamp(p.id), d = this.data.get(p.id);
      if (!q || !d) continue;
      const list = lightsOf(p.id), n = Math.min(list.length, 3 + d.lv * 3);
      g.fillStyle = '#fffbe8';
      for (let i = 0; i < n; i++) { const [x, y, a, sp] = list[i], r = clamp(0.5 * Math.sqrt(zoom), 0.7, 1.9); g.globalAlpha = q * (0.25 + 0.75 * Math.max(0, Math.sin(t / 620 * sp + a))); g.fillRect(X(x) - r, Y(y) - r, r * 2, r * 2); }
    }
    g.globalAlpha = 1;
    this.names(g, all, X, Y, k, lamp);
    for (const f of this.fx) {
      if (f.kind === 'lamp' || t < f.at) continue;
      const q = (t - f.at) / f.ms, c = SHAPES[f.id].c;
      if (f.kind === 'ring') {
        g.strokeStyle = `rgba(255,226,150,${(1 - q) * 0.9})`;
        g.lineWidth = 3 * (1 - q) + 0.5;
        g.beginPath();
        g.arc(X(c[0]), Y(c[1]), 12 + ease(q) * 150, 0, TAU);
        g.stroke();
      } else {
        const r = f.s * (1 - (1 - q) ** 2);
        g.fillStyle = `rgba(255,${200 + Math.round(f.r * 12)},130,${1 - q})`;
        g.beginPath();
        g.arc(X(c[0]) + Math.cos(f.a) * r, Y(c[1]) + Math.sin(f.a) * r + q * q * 46, f.r * (1 - q * 0.5), 0, TAU);
        g.fill();
      }
    }
  }

  names(g, all, X, Y, k, lamp) {
    const took = [], free = (x, y, w, h) => { const b = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; if (took.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false; took.push(b); return true; };
    const size = (p) => { const b = SHAPES[p.id].b; return [(b[2] - b[0]) * k, (b[3] - b[1]) * k]; };
    const rank = (p) => (p.id === this.sel ? 1e9 : 0) + (lamp(p.id) ? 1e6 : 0) + size(p)[0];
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const write = (text, x, y, f, color, edge) => { g.font = f; g.lineWidth = 3; g.strokeStyle = edge; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y); };
    for (const p of [...all].sort((a, b) => rank(b) - rank(a))) {
      const c = SHAPES[p.id].c, x = X(c[0]), y = Y(c[1]), [bw, bh] = size(p), d = this.data.get(p.id) || {}, q = lamp(p.id), on = p.id === this.sel;
      const im = q && d.photo && bw > 62 && bh > 52 && this.photos.get(d.photo), pic = im && im.complete && im.naturalWidth;
      const f = `600 ${clamp(9 + bw / 34, 10.5, 15)}px ${FONT}`;
      g.font = f;
      const tw = g.measureText(p.n).width, show = on || tw + 6 < bw * 1.02 || (q && tw < bw * 1.5), dy = pic ? 23 : q && bw > 26 ? 10 : 0;
      if (pic) {
        const r = 17, m = Math.min(im.naturalWidth, im.naturalHeight);
        if (free(x, y - 6, r * 2 + 4, r * 2 + 4)) {
          g.save();
          g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8;
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 6, r + 2, 0, TAU); g.fill();
          g.shadowBlur = 0;
          g.beginPath(); g.arc(x, y - 6, r, 0, TAU); g.clip();
          g.drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, x - r, y - 6 - r, r * 2, r * 2);
          g.restore();
        }
      } else if (q && bw > 26) {
        g.globalAlpha = q;
        g.font = `${clamp(bw * 0.34, 9, 19)}px ${FONT}`;
        if (free(x, y - (show ? 6 : 0), 12, 12)) g.fillText('👣', x, y - (show ? 7 : 0));
        g.globalAlpha = 1;
      }
      if (d.gift && !q) { g.font = `20px ${FONT}`; free(x, y, 24, 24); g.fillText('🎁', x, y - (calm.matches ? 0 : Math.abs(Math.sin(performance.now() / 420)) * 4)); continue; }
      if (show && free(x, y + dy, tw, 13)) write(p.n, x, y + dy, f, q ? '#3a2205' : '#eaf1ff', q ? 'rgba(255,236,190,.75)' : 'rgba(12,20,42,.75)');
    }
    for (const i of ISLES) { const x = X(i.c[0]), y = Y(i.c[1]); if (x > -40 && x < this.w + 40 && free(x, y, 64, 14)) write(i.n, x, y, `600 ${clamp(8 + k / this.k0 * 2.4, 10.5, 14)}px ${FONT}`, lamp(i.id) ? '#ffdf9a' : '#c9dcff', 'rgba(10,17,36,.7)'); }
  }

  close() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.nap);
    this.ro.disconnect();
    document.removeEventListener('visibilitychange', this.vis);
  }
}

function shapeIn(g, id, x, y, w, h) {
  const b = SHAPES[id].b, k = Math.min(w / (b[2] - b[0]), h / (b[3] - b[1]));
  const m = new DOMMatrix([k, 0, 0, k, x + (w - (b[2] - b[0]) * k) / 2 - b[0] * k, y + (h - (b[3] - b[1]) * k) / 2 - b[1] * k]), p = new Path2D();
  p.addPath(PATH[id], m);
  return p;
}

export function shapeArt(cv, id, photo) {
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(3, window.devicePixelRatio || 1), g = cv.getContext('2d');
  cv.width = W * d;
  cv.height = H * d;
  const paint = (im) => {
    g.setTransform(d, 0, 0, d, 0, 0);
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#12366a');
    bg.addColorStop(1, '#1f86a6');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.8;
    g.drawImage(glow(), W / 2 - W * 0.7, H / 2 - W * 0.7, W * 1.4, W * 1.4);
    g.globalAlpha = 1;
    const p = shapeIn(g, id, W * 0.1, H * 0.1, W * 0.8, H * 0.8);
    g.save();
    g.shadowColor = 'rgba(255,200,110,.9)'; g.shadowBlur = 26 * d;
    const f = g.createLinearGradient(0, 0, 0, H);
    f.addColorStop(0, '#ffdc80');
    f.addColorStop(1, '#f0973a');
    g.fillStyle = f;
    g.fill(p);
    g.restore();
    if (im) { g.save(); g.clip(p); const k = Math.max(W / im.naturalWidth, H / im.naturalHeight); g.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); g.restore(); }
    g.strokeStyle = '#fff6dc';
    g.lineWidth = 2;
    g.stroke(p);
  };
  paint();
  if (photo) { const im = new Image(); im.onload = () => paint(im); im.src = photo; }
}

export function foil(cv, { rub, done }) {
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), g = cv.getContext('2d', { willReadFrequently: true });
  cv.width = W * d;
  cv.height = H * d;
  g.scale(d, d);
  const f = g.createLinearGradient(0, 0, W, H);
  ['#aab4c6', '#e6ebf3', '#b6c0d1', '#f3f6fa', '#a9b4c8'].forEach((c, i) => f.addColorStop(i / 4, c));
  g.fillStyle = f;
  g.fillRect(0, 0, W, H);
  g.font = '20px sans-serif';
  g.globalAlpha = 0.2;
  for (let y = 24; y < H; y += 46) for (let x = (y / 46) % 2 < 1 ? 18 : 44; x < W; x += 52) g.fillText('👣', x - 10, y);
  g.globalAlpha = 1;
  g.fillStyle = '#4b5871';
  g.font = `700 21px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('Cào để mở', W / 2, H / 2 + 7);
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = Math.max(44, W * 0.17);
  let last = null, over = false, n = 0;
  const spot = (e) => { const b = cv.getBoundingClientRect(); return [((e.clientX - b.left) * W) / b.width, ((e.clientY - b.top) * H) / b.height]; };
  const open = () => { if (over) return; over = true; cv.classList.add('gone'); done(); };
  const bare = () => { const a = g.getImageData(0, 0, cv.width, cv.height).data; let c = 0, all = 0; for (let i = 3; i < a.length; i += 4 * 97) { all++; if (a[i] < 60) c++; } return c / all; };
  const draw = (e) => { const p = spot(e); g.beginPath(); g.moveTo(...(last || p)); g.lineTo(p[0] + 0.01, p[1]); g.stroke(); last = p; rub(); if (++n % 9 === 0 && bare() > 0.5) open(); };
  cv.onpointerdown = (e) => { try { cv.setPointerCapture(e.pointerId); } catch { n += 0; } last = null; draw(e); };
  cv.onpointermove = (e) => { if (last) draw(e); };
  cv.onpointerup = cv.onpointercancel = () => { last = null; if (!over && bare() > 0.45) open(); };
  return open;
}
