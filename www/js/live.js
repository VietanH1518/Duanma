import { b64u, unb64u } from './push.js';
const te = new TextEncoder(), td = new TextDecoder();

export const RULES = JSON.stringify({ rules: { r: { $room: {
  '.read': '$room.length >= 40',
  '.write': '$room.length >= 40',
  m: { $id: { '.validate': 'newData.isString() && newData.val().length < 60000' } },
  $other: { '.validate': false },
} } } }, null, 2);

export function cleanUrl(text) {
  const m = String(text || '').trim().match(/^(?:https:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)?\.(?:firebaseio\.com|firebasedatabase\.app))(?:[\s/:?#][\s\S]*)?$/i);
  return m ? `https://${m[1].toLowerCase()}` : '';
}

export const newRoom = () => ({ room: b64u(crypto.getRandomValues(new Uint8Array(32))), key: b64u(crypto.getRandomValues(new Uint8Array(32))) });
export const spot = (c) => `${c.url}/r/${c.room}/m`;
const stamp = (ts) => Math.max(0, Math.floor(ts)).toString(36).padStart(8, '0');
const when = (key) => parseInt(key.slice(0, 8), 36) || 0;
const from = (ts) => `orderBy=${encodeURIComponent('"$key"')}&startAt=${encodeURIComponent(`"${stamp(ts)}"`)}`;

async function call(url, opt = {}, ms = 7000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { cache: 'no-store', referrerPolicy: 'no-referrer', ...opt, signal: c.signal }); } finally { clearTimeout(t); }
}

export async function probe(c) {
  const at = `${spot(c)}/${stamp(Date.now())}thuq.json`, t0 = Date.now();
  let r;
  try { r = await call(`${at}?print=silent`, { method: 'PUT', body: '"thu"' }); } catch { return { why: 'Không kết nối được, kiểm tra lại địa chỉ và mạng' }; }
  if (r.status === 401 || r.status === 403) return { why: 'Firebase từ chối, hãy dán quy tắc bên dưới vào mục Rules rồi bấm Publish' };
  if (r.status === 404) return { why: 'Không tìm thấy cơ sở dữ liệu này' };
  if (!r.ok) return { why: `Firebase báo lỗi ${r.status}` };
  const ms = Date.now() - t0;
  try {
    const back = await (await call(at)).json();
    await call(`${at}?print=silent`, { method: 'DELETE' });
    if (back !== 'thu') return { why: 'Dữ liệu đọc lại không khớp' };
    return { ok: true, ms, open: (await call(`${c.url}/.json?shallow=true`)).ok };
  } catch { return { why: 'Kết nối bị ngắt giữa chừng, thử lại nhé' }; }
}

export class Live {
  constructor(c, { since, take, state }) {
    Object.assign(this, { c, since, take, state, seen: new Set(), old: {}, last: 0, beat: 0, wait: 2000, line: Promise.resolve(), up: false, dead: false });
    this.key = crypto.subtle.importKey('raw', unb64u(c.key), 'AES-GCM', false, ['encrypt', 'decrypt']);
    this.watch = setInterval(() => this.wake(), 20000);
    this.connect();
  }

  mark(up) { if (up !== this.up) { this.up = up; this.state(up); } }

  connect() {
    if (this.dead) return;
    clearTimeout(this.again);
    if (this.es) this.es.close();
    const es = this.es = new EventSource(`${spot(this.c)}.json?${from(this.since())}`);
    this.beat = Date.now();
    const on = (name, fn) => es.addEventListener(name, (e) => { if (es !== this.es) return; this.beat = Date.now(); this.wait = 2000; if (fn) fn(e); });
    const got = (e) => {
      const { path, data } = JSON.parse(e.data);
      this.mark(true);
      if (data == null) return;
      const list = path === '/' ? Object.entries(data) : [[path.slice(1), data]];
      this.line = this.line.then(() => this.open(list)).catch((x) => console.warn(x));
    };
    on('put', got);
    on('patch', got);
    on('keep-alive');
    const fail = () => { if (es === this.es) { es.close(); this.mark(false); this.retry(); } };
    es.addEventListener('cancel', fail);
    es.addEventListener('auth_revoked', fail);
    es.onerror = () => { if (es === this.es) { if (es.readyState === 2) fail(); else this.mark(false); } };
  }

  retry() {
    clearTimeout(this.again);
    if (this.dead) return;
    this.again = setTimeout(() => this.connect(), this.wait);
    this.wait = Math.min(this.wait * 2, 120000);
  }

  wake() {
    if (!this.dead && this.es.readyState !== 2 && Date.now() - this.beat > 45000) { this.mark(false); this.connect(); }
  }

  async open(list) {
    const k = await this.key, out = [];
    for (const [id, v] of list.sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      if (typeof v !== 'string' || this.seen.has(id)) continue;
      this.seen.add(id);
      try {
        const b = unb64u(v);
        out.push({ at: when(id), o: JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: te.encode(id) }, k, b.slice(12)))) });
      } catch { continue; }
    }
    if (this.seen.size > 3000) this.seen = new Set([...this.seen].slice(-1500));
    if (out.length && !this.dead) this.take(out);
  }

  async send(o, quiet) {
    this.last = Math.max(Date.now(), this.last + 1);
    const id = stamp(this.last) + Math.random().toString(36).slice(2, 8) + (quiet ? 'q' : 'z'), iv = crypto.getRandomValues(new Uint8Array(12));
    this.seen.add(id);
    const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(id) }, await this.key, te.encode(JSON.stringify(o)))), all = new Uint8Array(12 + box.length);
    all.set(iv);
    all.set(box, 12);
    const text = b64u(all);
    if (text.length >= 60000) throw new Error('Tin quá dài');
    const body = { [id]: text };
    if (o.k !== 'msg' && o.k !== 'up') { if (this.old[o.k]) body[this.old[o.k]] = null; this.old[o.k] = id; }
    const r = await call(`${spot(this.c)}.json?print=silent`, { method: 'PATCH', body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`Firebase báo lỗi ${r.status}`);
  }

  async trim(days = 3) {
    const r = await call(`${spot(this.c)}.json?orderBy=${encodeURIComponent('"$key"')}&endAt=${encodeURIComponent(`"${stamp(Date.now() - days * 864e5)}"`)}&limitToFirst=500`, {}, 15000);
    const old = r.ok && await r.json();
    if (old && Object.keys(old).length) await call(`${spot(this.c)}.json?print=silent`, { method: 'PATCH', body: JSON.stringify(Object.fromEntries(Object.keys(old).map((k) => [k, null]))) });
  }

  close() {
    this.dead = true;
    clearInterval(this.watch);
    clearTimeout(this.again);
    this.es.close();
    this.mark(false);
  }
}
