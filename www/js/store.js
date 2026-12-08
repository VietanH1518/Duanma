// Lớp lưu trữ: GitHubStore (dữ liệu thật trong repo GitHub riêng tư) và DemoStore (localStorage, để dùng thử).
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
    this.files = new Map(); // path -> blob sha
    this.blobCache = new Map();
    this.serial = new Serial();
    this.lastOwnHead = null;
    this.lastOwnAt = 0;
    this.rateRemaining = null;
  }

  async req(path, { method = 'GET', body, accept, raw } = {}) {
    const headers = { Authorization: `Bearer ${this.cfg.token}`, Accept: accept || 'application/vnd.github+json' };
    if (body) headers['Content-Type'] = 'application/json';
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
    if (!res.ok) {
      let msg = '';
      try { msg = (await res.json()).message || ''; } catch {}
      const err = new Error(`GitHub ${res.status}${msg ? ': ' + msg : ''}`);
      err.status = res.status;
      throw err;
    }
    if (raw) return res.blob();
    if (res.status === 204) return null;
    return res.json();
  }

  /** Kiểm tra token + repo; khởi tạo repo trống. Trả về thông tin repo. */
  async init() {
    const repo = await this.req('');
    if (!repo.permissions || !repo.permissions.push) throw new Error('Token không có quyền ghi (Contents: Read and write) vào repo này');
    if (!this.branch) this.branch = repo.default_branch || 'main';
    try {
      await this.req(`/git/ref/heads/${encodeURIComponent(this.branch)}`);
    } catch (e) {
      if (e.status === 409 || e.status === 404) {
        // Repo trống: tạo commit đầu tiên
        await this.req('/contents/README.md', {
          method: 'PUT',
          body: { message: 'Khởi tạo dữ liệu HaiTa', content: utf8ToB64('# Dữ liệu ứng dụng HaiTa\n\nKhông sửa tay các file trong repo này.\n') },
        });
        const r2 = await this.req('');
        this.branch = this.cfg.branch || r2.default_branch || 'main';
      } else throw e;
    }
    return repo;
  }

  /** Lấy trạng thái mới nhất. Trả về true nếu dữ liệu đã thay đổi. */
  async snapshot() {
    const ref = await this.req(`/git/ref/heads/${encodeURIComponent(this.branch)}`);
    const sha = ref.object.sha;
    if (sha === this.head && !this.dirty) return false;
    // Tránh đọc phải bản cũ ngay sau khi chính mình vừa ghi
    if (this.lastOwnHead && sha !== this.lastOwnHead && Date.now() - this.lastOwnAt < 30000) {
      try {
        const cmp = await this.req(`/compare/${this.lastOwnHead}...${sha}`);
        if (cmp.status === 'behind') return false;
      } catch {}
    }
    const tree = await this.req(`/git/trees/${sha}?recursive=1`);
    const files = new Map();
    for (const t of tree.tree) if (t.type === 'blob') files.set(t.path, t.sha);
    this.files = files;
    this.head = sha;
    this.dirty = false;
    return true;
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
  }

  /** Cập nhật file JSON an toàn khi 2 người cùng ghi: đọc - sửa - ghi, thử lại nếu xung đột. */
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
          if (e.status === 409 || e.status === 422) { await sleep(250 + Math.random() * 900 * (attempt + 1)); continue; }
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

  async fetchBinary(path) {
    return this.req(`/contents/${encPath(path)}?ref=${encodeURIComponent(this.branch)}`, {
      accept: 'application/vnd.github.raw+json', raw: true,
    });
  }
}

// ---------------- Chế độ dùng thử: lưu trong localStorage, đồng bộ giữa các tab ----------------
const DEMO_KEY = 'haita_demo_db';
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
  async fetchBinary(path) {
    const db = this._db();
    const url = db.files[path];
    if (!url) throw new Error('Không tìm thấy ảnh');
    return (await fetch(url)).blob();
  }
}
