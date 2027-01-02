const te = new TextEncoder();
export const b64u = (b) => { let s = ''; new Uint8Array(b).forEach((x) => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const unb64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...list) => { const out = new Uint8Array(list.reduce((n, x) => n + x.length, 0)); let at = 0; list.forEach((x) => { out.set(x, at); at += x.length; }); return out; };
const EC = { name: 'ECDH', namedCurve: 'P-256' };

export async function makeKeys() {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), key: (await crypto.subtle.exportKey('jwk', k.privateKey)).d };
}

async function hkdf(salt, from, info, size) {
  const k = await crypto.subtle.importKey('raw', from, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, size * 8));
}

export async function seal(text, sub) {
  const theirs = unb64u(sub.p), auth = unb64u(sub.a), salt = crypto.getRandomValues(new Uint8Array(16));
  const pair = await crypto.subtle.generateKey(EC, true, ['deriveBits']), ours = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, EC, false, []) }, pair.privateKey, 256));
  const ikm = await hkdf(auth, shared, join(te.encode('WebPush: info\0'), theirs, ours), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, join(te.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), ours, body);
}

const passes = new Map();
async function pass(url, keys, from) {
  const aud = new URL(url).origin, tag = `${aud}|${keys.pub}|${from}`, old = passes.get(tag);
  if (old && old.till > Date.now()) return old.t;
  const p = unb64u(keys.pub), enc = (o) => b64u(te.encode(JSON.stringify(o)));
  const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64u(p.slice(1, 33)), y: b64u(p.slice(33, 65)), d: keys.key }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = `${enc({ typ: 'JWT', alg: 'ES256' })}.${enc({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: from })}`;
  const t = `${head}.${b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(head)))}`;
  passes.set(tag, { t, till: Date.now() + 36e5 * 4 });
  return t;
}

export async function parcel(note, sub, keys) {
  const body = await seal(JSON.stringify(note), sub);
  let s = '';
  body.forEach((x) => { s += String.fromCharCode(x); });
  return { url: sub.url, body: btoa(s), headers: { Authorization: `vapid t=${await pass(sub.url, keys, sub.from)}, k=${keys.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' } };
}
