const SIDE = 512, MOST = 5;

export const load = (file) => new Promise((res, rej) => {
  const im = new Image();
  im.onload = () => (im.naturalWidth && im.naturalHeight ? res(im) : rej(new Error('Không đọc được ảnh')));
  im.onerror = () => rej(new Error('Không đọc được ảnh'));
  im.src = URL.createObjectURL(file);
});

export function cropper(box, im, bar) {
  const side = box.clientWidth, w = im.naturalWidth, h = im.naturalHeight, base = side / Math.min(w, h), at = new Map();
  let k = 1, x = (side - w * base) / 2, y = (side - h * base) / 2;
  im.draggable = false;
  im.alt = '';
  box.prepend(im);
  const paint = () => {
    const s = base * k;
    x = Math.min(0, Math.max(side - w * s, x));
    y = Math.min(0, Math.max(side - h * s, y));
    im.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x}px,${y}px) scale(${s})`;
    bar.value = k;
  };
  const zoom = (to, cx = side / 2, cy = side / 2) => {
    const n = Math.min(MOST, Math.max(1, to)), r = n / k;
    x = cx - (cx - x) * r;
    y = cy - (cy - y) * r;
    k = n;
    paint();
  };
  const spot = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  box.onpointerdown = (e) => { e.preventDefault(); if (at.size > 1) return; at.set(e.pointerId, spot(e)); try { box.setPointerCapture(e.pointerId); } catch {} };
  box.onpointermove = (e) => {
    const was = at.get(e.pointerId);
    if (!was) return;
    const now = spot(e), two = [...at].find(([id]) => id !== e.pointerId);
    at.set(e.pointerId, now);
    if (!two) { x += now[0] - was[0]; y += now[1] - was[1]; return paint(); }
    const q = two[1], far = (p) => Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
    x += (now[0] - was[0]) / 2;
    y += (now[1] - was[1]) / 2;
    zoom(k * far(now) / far(was), (now[0] + q[0]) / 2, (now[1] + q[1]) / 2);
  };
  box.onpointerup = box.onpointercancel = (e) => at.delete(e.pointerId);
  box.onwheel = (e) => { e.preventDefault(); zoom(k * Math.exp(-e.deltaY / 400), ...spot(e)); };
  bar.min = 1;
  bar.max = MOST;
  bar.step = 0.01;
  bar.oninput = () => zoom(+bar.value);
  paint();
  return async () => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), m = SIDE / side, s = base * k * m;
    c.width = c.height = SIDE;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, SIDE, SIDE);
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, x * m, y * m, w * s, h * s);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
    if (!b) throw new Error('Không đọc được ảnh');
    return b;
  };
}
