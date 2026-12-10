import { utf8ToB64, b64ToUtf8 } from './crypto.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');

class Serial {
  constructor() { this.q = Promise.resolve(); }
  run(fn) { const p = this.q.then(fn, fn); this.q = p.catch(() => {}); return p; }
}

export class GitHubStore {
  constructor(cfg) {
    this.cfg = cfg;
    this.branch = cfg.branch || '';
    this.base = `${cfg.api || 'https://api.github.com'}/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
    this.head = null;
    this.dirty = true;
    this.files = new Map();
    this.blobCache = new Map();
    this.serial = new Serial();
    this.lastOwnHead = null;
    this.lastOwnAt = 0;
    this.rateRemaining = null;
    this.writeSeq = 0;
    this.refEtag = null;
  }

  async req(path, { method = 'GET', body, accept, raw, etag } = {}) {
    const headers = { Authorization: `Bearer ${this.cfg.token}`, Accept: accept || 'application/vnd.github+json' };
    if (body) headers['Content-Type'] = 'application/json';
    if (etag) headers['If-None-Match'] = etag;
    let res;
    try {
      res = await fetch(path.startsWith('http') ? path : this.base + path, {
        method, headers, cache: 'no-store', body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      const err = new Error('Không có kết nối mạng'); err.status = 0; err.offline = true; throw err;
    }
    const rl = res.headers.get('x-ratelimit-remaining');
    if (rl != null) this.rateRemaining = +rl;
    if (res.status === 304) return { notModified: true };
    if (!res.ok) {
      let msg = '';
      try { msg = (await res.json()).message || ''; } catch {}
      const err = new Error(`GitHub ${res.status}${msg ? ': ' + msg : ''}`);
      err.status = res.status;
      throw err;
    }
    if (raw) return res.blob();
    if (res.status === 204) return null;
    const json = await res.json();
    if (json && typeof json === 'object') Object.defineProperty(json, '_etag', { value: res.headers.get('etag') });
    return json;
  }

  async init() {
    const repo = await this.req('');
    if (!repo.permissions || !repo.permissions.push) throw new Error('Token chưa có quyền ghi Contents vào repo này');
    if (!this.branch) this.branch = repo.default_branch || 'main';
    try {
      await this.req(`/git/ref/heads/${encodeURIComponent(this.branch)}`);
    } catch (e) {
      if (e.status === 409 || e.status === 404) {
        await this.req('/contents/README.md', {
          method: 'PUT',
          body: { message: 'Khởi tạo dữ liệu', content: utf8ToB64('# Duanma data\n') },
        });
        const r2 = await this.req('');
        this.branch = this.cfg.branch || r2.default_branch || 'main';
      } else throw e;
    }
    return repo;
  }

  async snapshot() {
    const seq = this.writeSeq;
    const ref = await this.req(`/git/ref/heads/${encodeURIComponent(this.branch)}`, { etag: this.dirty ? null : this.refEtag });
    if (ref.notModified) return false;
    this.refEtag = ref._etag;
    const sha = ref.object.sha;
    if (sha === this.head && !this.dirty) return false;
    if (this.lastOwnHead && sha !== this.lastOwnHead && Date.now() - this.lastOwnAt < 30000) {
      try {
        const cmp = await this.req(`/compare/${this.lastOwnHead}...${sha}`);
        if (cmp.status === 'behind') return false;
      } catch {}
    }
    const tree = await this.req(`/git/trees/${sha}?recursive=1`);
    if (seq !== this.writeSeq) { this.dirty = true; this.refEtag = null; return false; }
    const files = new Map();
    for (const t of tree.tree) if (t.type === 'blob') files.set(t.path, t.sha);
    this.files = files;
    this.head = sha;
    this.dirty = false;
    return true;
  }

  exportState() { return { head: this.head, files: [...this.files], refEtag: this.refEtag, dirty: this.dirty }; }

  seed(st, blobs) {
    if (!st || !st.head) return;
    this.head = st.head;
    this.files = new Map(st.files);
    this.refEtag = st.dirty ? null : st.refEtag;
    this.dirty = !!st.dirty;
    for (const [sha, data] of blobs) if (sha) this.blobCache.set(sha, data);
  }

  list(prefix) { return [...this.files.keys()].filter((p) => p.startsWith(prefix)); }
  has(path) { return this.files.has(path); }

  async blobJson(sha) {
    if (this.blobCache.has(sha)) return this.blobCache.get(sha);
    const b = await this.req(`/git/blobs/${sha}`);
    const data = JSON.parse(b64ToUtf8(b.content));
    this.blobCache.set(sha, data);
    return data;
  }

  async readJson(path, def) {
    const sha = this.files.get(path);
    if (!sha) return clone(def);
    return clone(await this.blobJson(sha));
  }

  _afterWrite(res, path, prevHead) {
    const commit = res.commit;
    const parent = commit.parents && commit.parents[0] && commit.parents[0].sha;
    this.files.set(path, res.content.sha);
    if (parent && parent === prevHead) { this.head = commit.sha; } else { this.dirty = true; }
    this.lastOwnHead = commit.sha;
    this.lastOwnAt = Date.now();
    this.writeSeq++;
  }

  update(path, mutate, def, message) {
    return this.serial.run(async () => {
      for (let attempt = 0; attempt < 7; attempt++) {
        if (attempt > 0 || !this.head) { this.dirty = true; await this.snapshot(); }
        const prevHead = this.head;
        const sha = this.files.get(path);
        const cur = sha ? clone(await this.blobJson(sha)) : clone(def);
        const next = mutate(cur);
        if (next === undefined) return null;
        const text = JSON.stringify(next);
        try {
          const body = { message: message || `Cập nhật ${path}`, content: utf8ToB64(text), branch: this.branch };
          if (sha) body.sha = sha;
          const res = await this.req(`/contents/${encPath(path)}`, { method: 'PUT', body });
          this.blobCache.set(res.content.sha, JSON.parse(text));
          this._afterWrite(res, path, prevHead);
          return next;
        } catch (e) {
          if (e.status === 409 || e.status === 422) { await sleep(120 + Math.random() * 300 * (attempt + 1)); continue; }
          throw e;
        }
      }
      throw new Error('Không ghi được do xung đột, thử lại sau');
    });
  }

  putBinary(path, base64, message) {
    return this.serial.run(async () => {
      const prevHead = this.head;
      const res = await this.req(`/contents/${encPath(path)}`, {
        method: 'PUT', body: { message: message || `Tải lên ${path}`, content: base64, branch: this.branch },
      });
      this._afterWrite(res, path, prevHead);
      return path;
    });
  }

  putLarge(path, base64, message, onProgress) {
    return this.serial.run(async () => {
      const prevHead = this.head;
      const body = JSON.stringify({ message: message || `Tải lên ${path}`, content: base64, branch: this.branch });
      const res = await new Promise((resolve, reject) => {
        const x = new XMLHttpRequest();
        x.open('PUT', `${this.base}/contents/${encPath(path)}`);
        x.setRequestHeader('Authorization', `Bearer ${this.cfg.token}`);
        x.setRequestHeader('Accept', 'application/vnd.github+json');
        x.setRequestHeader('Content-Type', 'application/json');
        if (onProgress) x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
        x.onload = () => {
          const rl = x.getResponseHeader('x-ratelimit-remaining');
          if (rl != null) this.rateRemaining = +rl;
          let json = null;
          try { json = JSON.parse(x.responseText); } catch {}
          if (x.status >= 200 && x.status < 300) return resolve(json);
          const err = new Error(`GitHub ${x.status}${json && json.message ? ': ' + json.message : ''}`);
          err.status = x.status;
          reject(err);
        };
        x.onerror = () => { const err = new Error('Không có kết nối mạng'); err.status = 0; err.offline = true; reject(err); };
        x.send(body);
      });
      this._afterWrite(res, path, prevHead);
      return path;
    });
  }

  deleteFile(path, message) {
    return this.serial.run(async () => {
      for (let attempt = 0; attempt < 4; attempt++) {
        if (attempt > 0) { this.dirty = true; await this.snapshot(); }
        const sha = this.files.get(path);
        if (!sha) return false;
        const prevHead = this.head;
        try {
          const res = await this.req(`/contents/${encPath(path)}`, { method: 'DELETE', body: { message: message || `Xoá ${path}`, sha, branch: this.branch } });
          const parent = res.commit.parents && res.commit.parents[0] && res.commit.parents[0].sha;
          this.files.delete(path);
          if (parent && parent === prevHead) this.head = res.commit.sha; else this.dirty = true;
          this.lastOwnHead = res.commit.sha;
          this.lastOwnAt = Date.now();
          this.writeSeq++;
          return true;
        } catch (e) {
          if (e.status === 404) { this.files.delete(path); return false; }
          if (e.status === 409 || e.status === 422) { await sleep(150 + Math.random() * 300); continue; }
          throw e;
        }
      }
      return false;
    });
  }

  async fetchBinary(path) {
    return this.req(`/contents/${encPath(path)}?ref=${encodeURIComponent(this.branch)}`, {
      accept: 'application/vnd.github.raw+json', raw: true,
    });
  }
}

const DEMO_KEY = 'duanma_demo_db';
export class DemoStore {
  constructor() {
    this.head = null;
    this.files = new Map();
    this.rateRemaining = null;
    this.branch = 'demo';
  }
  _db() { try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || { head: 0, files: {} }; } catch { return { head: 0, files: {} }; } }
  _save(db) { db.head++; localStorage.setItem(DEMO_KEY, JSON.stringify(db)); }
  async init() { return { private: true, full_name: 'demo/local' }; }
  async snapshot() {
    const db = this._db();
    if (db.head === this.head) return false;
    this.head = db.head;
    this.files = new Map(Object.keys(db.files).map((k) => [k, k + '@' + db.head]));
    this._data = db.files;
    return true;
  }
  list(prefix) { return [...this.files.keys()].filter((p) => p.startsWith(prefix)); }
  has(path) { return this.files.has(path); }
  async readJson(path, def) { const v = this._data && this._data[path]; return clone(v === undefined ? def : v); }
  async update(path, mutate, def) {
    await sleep(120);
    const db = this._db();
    const cur = db.files[path] === undefined ? clone(def) : db.files[path];
    const next = mutate(cur);
    if (next === undefined) return null;
    db.files[path] = next;
    this._save(db);
    return next;
  }
  async putBinary(path, base64, _m, mime = 'image/jpeg') {
    const db = this._db();
    db.files[path] = `data:${mime};base64,${base64}`;
    this._save(db);
    return path;
  }
  async putLarge(path, base64, message, onProgress, mime) {
    const r = await this.putBinary(path, base64, message, mime);
    if (onProgress) onProgress(1);
    return r;
  }
  async deleteFile(path) {
    const db = this._db();
    if (!(path in db.files)) return false;
    delete db.files[path];
    this._save(db);
    return true;
  }
  async fetchBinary(path) {
    const db = this._db();
    const url = db.files[path];
    if (!url) throw new Error('Không tìm thấy ảnh');
    return (await fetch(url)).blob();
  }
}
