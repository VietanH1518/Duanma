import { bare, trim, scan } from './deed.js';

const B = '(?<![\\p{L}\\p{M}\\p{N}])', E = '(?![\\p{L}\\p{M}\\p{N}])';
const TUBE = new RegExp(`${B}(?:you\\s?tube|yt)${E}`, 'iu');
const GMAP = new RegExp(`${B}(?:google|gg)\\s*maps?${E}`, 'iu');
const MAP = new RegExp(`${B}(?:(?:google|gg)\\s*maps?|bản đồ|maps?)${E}`, 'iu');
const VERB = new RegExp(`${B}(?:mở|bật|phát|play|nghe|xem|tìm|kiếm|search|chỉ|tra)${E}`, 'iu');
const WAY = new RegExp(`(?:${B}(?:chỉ|tìm|xem|mở|dẫn|tra)\\s+(?:(?:giúp|hộ|cho)\\s+)?(?:(?:mình|tôi|tớ|em|anh|chị|bọn mình|tụi mình)\\s+)?đường|^đường(?=\\s+(?:đi|đến|tới|ra|về|sang|lên|xuống|vào)\\s))\\s+(?:đi\\s+)?(?:(?:đến|tới|ra|về|qua|sang|lên|xuống|vào)\\s+)?(.+)$`, 'isu');
const SONG = new RegExp(`^(?:(?:hãy|nhờ|giúp|làm ơn|ê|hey|bạn|ơi)[\\s,]+)*(?:mở|bật|phát|play)\\s+(?:(?:giúp|hộ|cho|mình|tôi|tớ|em|anh|chị|nghe)\\s+)*(?:(?:bài hát|ca khúc|bài|mv|video|clip|playlist)\\s+(?!(?:tập|viết|thi|học|báo|làm)${E})|(?=nhạc\\s))(.+)$`, 'isu');
const FILL = new RegExp(`^(?:(?:hãy|nhờ|giúp|hộ|làm ơn|ê|hey|bạn|ơi|cho|mình|tôi|tớ|em|anh|chị|mở|bật|phát|play|nghe|xem|tìm|kiếm|search|tra|chỉ|lên|vào|ở|trên|trong|bằng|qua|của|đến|tới|và|rồi|thử|bài hát|ca khúc|bài|mv|video|clip|địa điểm|vị trí)${E}[\\s,:]*)+`, 'iu');
const LAST = new RegExp(`[\\s,]*${B}(?:trên|ở|trong|bằng|qua|lên|vào|đi|coi|xem|nghe)$`, 'iu');
const tidy = (s) => { let a = s.replace(/\s+/g, ' ').trim(), b; do { b = a; a = trim(a).replace(LAST, '').replace(/^[\s,:"'“”]+|[\s,:"'“”]+$/g, ''); } while (a !== b); return a.slice(0, 120).trim(); };
const inner = (s) => tidy(tidy(s).replace(FILL, ''));

export function seek(text) {
  const t = trim(bare(text));
  const w = t.match(WAY);
  if (w) { const q = tidy(w[1].replace(MAP, ' ')); return q.length > 1 && !/^(?:nào|đâu|này|đó)/iu.test(q) ? { k: 'way', q } : null; }
  if (TUBE.test(t) && VERB.test(t)) return { k: 'yt', q: inner(t.replace(TUBE, ' ')) };
  if (MAP.test(t) && VERB.test(t)) { const q = inner(t.replace(MAP, ' ')); return q || GMAP.test(t) ? { k: 'map', q } : null; }
  const s = t.match(SONG), q = s && tidy(s[1]);
  return q && q.length > 1 && !/^(?:này|đó|kia|nào|gì)$/iu.test(q) ? { k: 'yt', q } : null;
}

export const GUIDE = `NÚT MỞ ỨNG DỤNG KHÁC: bạn không tự mở được YouTube hay Google Maps, nhưng gắn được nút để người dùng bấm. Khi họ muốn nghe nhạc, xem video, tìm chỗ, cần chỉ đường, hoặc khi bạn gợi ý bài hát, video, quán hay địa điểm cụ thể, ghi ở cuối câu trả lời mỗi nút đúng một dòng theo một trong ba mẫu:
NUT: {"youtube":"Nơi này có anh Sơn Tùng M-TP"}
NUT: {"bando":"Văn Miếu Quốc Tử Giám, Hà Nội"}
NUT: {"duongdi":"Hồ Gươm, Hà Nội"}
Nội dung là từ khoá tìm kiếm, kèm tên ca sĩ hoặc tên tỉnh thành cho đúng. Tối đa 4 nút, câu hỏi không liên quan thì không gắn. Người dùng chỉ thấy nút, không thấy dòng NUT, nên không nhắc tới nó, không tự viết đường link và không nói là đã mở.`;

const KEYS = { youtube: 'yt', bando: 'map', duongdi: 'way' };
export function buttons(raw) {
  const mark = /(?:^|\n)[ \t]*(?:```\w*\s*)?[*_`•-]*[ \t]*N[UÚ]T[*_`]*\s*:?[*_`]*\s*(?=\{)/giu, go = [];
  let text = '', at = 0, m;
  while ((m = mark.exec(raw))) {
    const r = scan(raw, m.index + m[0].length);
    text += raw.slice(at, m.index);
    if (!r) { const n = raw.indexOf('\n', m.index + m[0].length); at = n < 0 ? raw.length : n; break; }
    try { for (const [k, v] of Object.entries(JSON.parse(raw.slice(...r)))) if (KEYS[k] && typeof v === 'string') { const q = v.replace(/\s+/g, ' ').trim().slice(0, 120); if (q && !go.some((x) => x.k === KEYS[k] && x.q === q)) go.push({ k: KEYS[k], q }); } } catch {}
    at = mark.lastIndex = r[1];
  }
  return { text: (text + raw.slice(at)).trim(), go: go.slice(0, 4) };
}

const KIND = { yt: ['▶️', 'YouTube'], map: ['📍', 'Google Maps'], way: ['🧭', 'Chỉ đường bằng Google Maps'] };
export const kind = (g) => KIND[g && g.k];
export function link(g) {
  const q = encodeURIComponent(g.q || '');
  if (g.k === 'yt') return q ? `https://www.youtube.com/results?search_query=${q}` : 'https://www.youtube.com/';
  if (g.k === 'way') return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  return q ? `https://www.google.com/maps/search/?api=1&query=${q}` : 'https://www.google.com/maps';
}
export const say = (g) => (g.k === 'yt' ? (g.q ? `Bấm nút bên dưới để mở ${g.q} trên YouTube nhé` : 'Bấm nút bên dưới để mở YouTube nhé') : g.k === 'way' ? `Đường đến ${g.q} đây nhé` : g.q ? `Vị trí ${g.q} đây nhé` : 'Bấm nút bên dưới để mở Google Maps nhé');
