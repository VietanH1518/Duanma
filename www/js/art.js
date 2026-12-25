const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
export function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16);
  const t = p < 0 ? 0 : 255, k = Math.abs(p) / 100;
  const f = (v) => clampN(Math.round(v + (t - v) * k), 0, 255);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}

export const rr = (x, y, w, h, r, f, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
export const lit = (x, y, w, h, r, f, g = 'g-top') => rr(x, y, w, h, r, f) + rr(x, y, w, h, r, `url(#${g})`);
export const el = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
export const ball = (cx, cy, r, f, ry = r) => el(cx, cy, r, ry, f) + el(cx, cy, r, ry, 'url(#g-ball)');
export const pa = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
export const ln = (d, s, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const shadow = (cx, cy, rx, ry) => el(cx, cy, rx, ry, 'url(#g-shadow)');
export function box(x, y, w, h, c, { d = 14, s = 1, r = 0 } = {}) {
  const k = d * 0.55;
  const top = pa(`M${x} ${y + 1}H${x + w}L${x + w + s * k} ${y - k}H${x + s * k}z`, shade(c, 26));
  const side = s > 0 ? pa(`M${x + w - 1} ${y}l${k + 1} ${-k}v${h}l${-k - 1} ${k}z`, shade(c, -30)) : s < 0 ? pa(`M${x + 1} ${y}l${-k - 1} ${-k}v${h}l${k + 1} ${k}z`, shade(c, -30)) : '';
  return side + top + lit(x, y, w, h, r, c);
}
export const star = (cx, cy, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; } return pa(d + 'z', f); };
export const heart = (cx, cy, s, f) => pa(`M${cx} ${cy + s}C${cx - s * 1.7} ${cy - s * 0.2} ${cx - s * 0.8} ${cy - s * 1.3} ${cx} ${cy - s * 0.4}C${cx + s * 0.8} ${cy - s * 1.3} ${cx + s * 1.7} ${cy - s * 0.2} ${cx} ${cy + s}z`, f);
export const paw = (cx, cy, s, f) => el(cx, cy + s * 0.3, s * 0.6, s * 0.48, f) + [[-0.7, -0.25], [-0.25, -0.65], [0.25, -0.65], [0.7, -0.25]].map(([a, b]) => el(cx + a * s, cy + b * s, s * 0.2, s * 0.26, f)).join('');
export const leaf = (x, y, l, a, f) => `<g transform="translate(${x} ${y}) rotate(${a})">${pa(`M0 0C${-l * 0.35} ${-l * 0.4} ${-l * 0.2} ${-l * 0.9} 0 ${-l}C${l * 0.2} ${-l * 0.9} ${l * 0.35} ${-l * 0.4} 0 0z`, f)}${ln(`M0 0V${-l * 0.8}`, 'rgba(0,0,0,.18)', 1)}</g>`;
