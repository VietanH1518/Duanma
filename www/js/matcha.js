import { gem } from './gem.js';

export const BOT = 'matcha';
const TAG = /(^|[^\p{L}\p{N}_@./])@matcha(?![\p{L}\p{N}_])/iu;
const WEEK = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

export const called = (text) => TAG.test(String(text || '').normalize('NFC'));
export const paintTag = (html) => html.replace(new RegExp(TAG.source, 'giu'), (x, a) => `${a}<b class="at">${x.slice(a.length)}</b>`);

export function isAsk(m, index) {
  if (!m || m.deleted || m.kind || m.from === BOT || (m.type !== 'text' && m.type !== 'image')) return false;
  if (called(m.text)) return true;
  const r = m.replyTo && index.get(m.replyTo);
  return !!(r && r.from === BOT);
}

export function thread(m, index, all) {
  const out = [], seen = new Set();
  let cur = m;
  while (cur && out.length < 16 && !seen.has(cur.id)) {
    seen.add(cur.id);
    if (!cur.deleted) out.unshift(cur);
    let up = cur.replyTo && index.get(cur.replyTo);
    if (!up && cur === m && !m.replyTo) up = all.filter((x) => x.from === BOT && !x.deleted && x.ts < m.ts && m.ts - x.ts < 18e5).pop();
    cur = up;
  }
  return out;
}

const said = (m) => {
  const t = String(m.text || '').trim();
  if (m.type === 'image') return t || 'Ảnh đính kèm';
  if (m.type === 'poll') return `Bình chọn: ${(m.poll && m.poll.q) || ''} ${((m.poll && m.poll.opts) || []).map((o) => o.t).join(', ')}`;
  if (m.type === 'text') return t;
  return m.type === 'audio' ? 'Một tin nhắn thoại' : m.type === 'gif' ? 'Một ảnh GIF' : 'Một sticker';
};

const clean = (t) => t.replace(/\r/g, '').replace(/```[a-z]*\n?/gi, '').replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^(\s*)[*-]\s+/gm, '$1• ').replace(/\*\*|__|`/g, '').replace(/\n{3,}/g, '\n\n').trim();

export async function answer({ key, line, photo, signal, now = new Date() }) {
  const contents = [], last = line[line.length - 1], shots = new Set(line.filter((x) => x.type === 'image').slice(-2).map((x) => x.id));
  const put = (role, parts) => { const p = contents[contents.length - 1]; if (p && p.role === role) p.parts.push(...parts); else contents.push({ role, parts }); };
  for (const m of line) {
    const bot = m.from === BOT, parts = [];
    let t = bot ? said(m) : said(m).normalize('NFC').replace(new RegExp(TAG.source, 'giu'), '$1').replace(/[ \t]{2,}/g, ' ').trim();
    if (!t) t = m === last && line.length > 1 ? 'Bạn nghĩ sao về tin nhắn phía trên?' : 'Chào Matcha';
    if (bot && !contents.length) { put('user', [{ text: `Trước đó bạn đã trả lời: ${t.slice(0, 3000)}` }]); continue; }
    if (shots.has(m.id)) { const b = await photo(m).catch(() => null); if (b) parts.push({ inlineData: b }); }
    parts.push({ text: t.slice(0, 4000) });
    put(bot ? 'model' : 'user', parts);
  }
  const system = `Bạn là Matcha, trợ lý trong một khung chat riêng có hai người dùng tiếng Việt. Xưng "mình", gọi người dùng là "bạn", không đoán quan hệ hay giới tính của họ. Trả lời đúng câu hỏi bằng tiếng Việt tự nhiên, thân thiện và ngắn gọn như tin nhắn, thường dưới 100 từ, chỉ dài hơn khi được yêu cầu chi tiết. Khi được hỏi nên chọn gì thì đưa ra vài lựa chọn cụ thể. Không dùng tiêu đề, bảng hay ký hiệu Markdown. Không bịa thông tin; điều gì không chắc hoặc cần số liệu mới mà không tra được thì nói rõ. Bây giờ là ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${WEEK[now.getDay()]} ngày ${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}.`;
  const { out, src } = await gem({ key, contents, system, fast: true, signal, read: (t) => { t = clean(t); if (!t) throw new Error('Matcha chưa trả lời được câu này'); return t.slice(0, 6000); } });
  return { text: out, src };
}
