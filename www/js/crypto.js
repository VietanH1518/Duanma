// Mã hoá cấu hình (token GitHub...) bằng mật khẩu chung: PBKDF2-SHA256 + AES-GCM 256.
const enc = new TextEncoder();
const dec = new TextDecoder();
const ITER = 310000;

export function bytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}
export function b64ToBytes(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export const utf8ToB64 = (s) => bytesToB64(enc.encode(s));
export const b64ToUtf8 = (b) => dec.decode(b64ToBytes(b));

async function deriveKey(password, salt, iterations) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptConfig(obj, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, ITER);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
  const payload = { v: 1, n: ITER, s: bytesToB64(salt), i: bytesToB64(iv), c: bytesToB64(ct) };
  return 'HT1.' + utf8ToB64(JSON.stringify(payload));
}

export function isConfigCode(code) {
  if (!code || !code.trim().startsWith('HT1.')) return false;
  try { const p = JSON.parse(b64ToUtf8(code.trim().slice(4))); return !!(p.s && p.i && p.c); } catch { return false; }
}

export async function decryptConfig(code, password) {
  const p = JSON.parse(b64ToUtf8(code.trim().slice(4)));
  const key = await deriveKey(password, b64ToBytes(p.s), p.n || ITER);
  try {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(p.i) }, key, b64ToBytes(p.c));
    return JSON.parse(dec.decode(pt));
  } catch {
    throw new Error('Sai mật khẩu');
  }
}
