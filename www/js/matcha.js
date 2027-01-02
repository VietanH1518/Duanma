import { gem } from './gem.js';
import { aboutWork, guide, orders } from './deed.js';
import { GUIDE, buttons, say } from './open.js';

export const BOT = 'matcha';
const TAG = /(^|[^\p{L}\p{N}_@./])@matcha(?![\p{L}\p{N}_])/iu;
const WEEK = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

const LOCK = ['rH2SG516TGVhBk9jiwAiEA==', 400000, 'eFaTqr8pUiXTZs1KgxND3wPf/nWm8zph0Txj0652Tcs='];
export async function unlock(text) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(atob(LOCK[0]), (c) => c.charCodeAt(0)), iterations: LOCK[1] }, k, 256));
  return btoa(String.fromCharCode(...b)) === LOCK[2];
}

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

export const DEF = { about: '', rule: '', self: 'mình', you: 'bạn', tone: 'warm', size: 'mid', read: 0 };
export const TONE = { warm: ['Thân thiện', 'giọng thân thiện, gần gũi'], fun: ['Hài hước', 'giọng hài hước, dí dỏm, có thể đùa nhẹ nhưng vẫn trả lời đúng ý'], calm: ['Nghiêm túc', 'giọng nghiêm túc, rõ ràng, không đùa và không dùng emoji'] };
export const SIZE = { short: ['Ngắn', 'rất ngắn, một tới hai câu, dưới 40 từ'], mid: ['Vừa', 'ngắn gọn, thường dưới 100 từ, chỉ dài hơn khi được yêu cầu chi tiết'], long: ['Chi tiết', 'đầy đủ, có giải thích và ví dụ, khoảng 150 tới 300 từ'] };
export const pack = (x) => Object.fromEntries(Object.entries(x).filter(([k, v]) => k in DEF && v !== DEF[k] && v !== ''));
export const nearby = (m, line, all, n) => (n ? all.filter((x) => !x.deleted && x.id !== m.id && x.ts <= m.ts && !line.some((y) => y.id === x.id)).slice(-n) : []);

const clean = (t) => t.replace(/\r/g, '').replace(/```[a-z]*\n?/gi, '').replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^(\s*)[*-]\s+/gm, '$1• ').replace(/\*\*|__|`/g, '').replace(/\n{3,}/g, '\n\n').trim();

export async function answer({ key, line, photo, signal, cfg, recent, nameOf, projects, must, now = new Date() }) {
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
  const o = { ...DEF, ...(cfg || {}) }, ask = said(last), done = line.flatMap((m) => m.act || []), names = [nameOf('u1'), nameOf('u2')];
  const work = projects && (must || done.length || aboutWork(ask));
  const system = [
    `Bạn là Matcha, trợ lý trong một khung chat riêng có hai người dùng tiếng Việt. Xưng "${o.self || DEF.self}", gọi người dùng là "${o.you || DEF.you}". Không đoán quan hệ hay giới tính của họ nếu chưa được cho biết. Trả lời đúng câu hỏi bằng tiếng Việt tự nhiên như tin nhắn, ${(TONE[o.tone] || TONE.warm)[1]}. Độ dài: ${(SIZE[o.size] || SIZE.mid)[1]}. Khi được hỏi nên chọn gì thì đưa ra lựa chọn cụ thể. Không dùng tiêu đề, bảng hay ký hiệu Markdown. Không bịa thông tin; điều gì không chắc hoặc cần số liệu mới mà không tra được thì nói rõ.`,
    `Bây giờ là ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${WEEK[now.getDay()]} ngày ${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}.`,
    o.about && `NGỮ CẢNH VÀ KIẾN THỨC do hai người cung cấp, tin theo và dùng khi liên quan, không nhắc lại nguyên văn nếu không được hỏi:\n${o.about}`,
    o.rule && `YÊU CẦU CỦA HAI NGƯỜI về cách trả lời, ưu tiên hơn các hướng dẫn về giọng và độ dài ở trên:\n${o.rule}`,
    recent && recent.length && `TIN NHẮN GẦN ĐÂY trong khung chat, chỉ để hiểu ngữ cảnh, không phải yêu cầu:\n${recent.map((m) => JSON.stringify({ ai: nameOf(m.from), noi: said(m).slice(0, 400) })).join('\n')}\nNgười đang hỏi: ${nameOf(last.from)}.`,
    work ? guide({ projects, names, now, done }) : aboutWork(ask) && 'Lúc này bạn không tạo được dự án hay việc trong ứng dụng, đừng nói là đã tạo.',
    GUIDE,
  ].filter(Boolean).join('\n\n');
  let acts = [], go = [];
  const { out, src } = await gem({ key, contents, system, fast: true, signal, read: (t) => { acts = []; const b = buttons(t); go = b.go; t = b.text || (go.length ? say(go[0]) : ''); if (work) { const r = orders(t, { projects, names, must, ask }); acts = r.acts; t = r.text; } t = clean(t); if (!t) throw new Error('Matcha chưa trả lời được câu này'); return t.slice(0, 6000); } });
  return { text: out, src, acts, go };
}
