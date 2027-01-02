const KEY = 'duanma_widget';
const HOME = 'https://vietanh1518.github.io/Duanma/';
const files = FileManager.local();
const store = files.joinPath(files.documentsDirectory(), 'duanma_mood.json');
let link = null;
let fresh = false;

try { if (Keychain.contains(KEY)) link = JSON.parse(Keychain.get(KEY)); } catch (e) { link = null; }

if (config.runsInApp) {
  const text = String(Pasteboard.pasteString() || '').trim();
  if (text.startsWith('DW1.')) {
    try {
      link = JSON.parse(Data.fromBase64String(text.slice(4)).toRawString());
      Keychain.set(KEY, JSON.stringify(link));
      Pasteboard.copyString(' ');
      fresh = true;
    } catch (e) {
      link = null;
    }
  }
}

async function read() {
  if (!link) return null;
  try {
    const q = new Request(`https://api.github.com/repos/${encodeURIComponent(link.owner)}/${encodeURIComponent(link.repo)}/contents/mood.json?ref=${encodeURIComponent(link.branch)}`);
    q.headers = { Authorization: `Bearer ${link.token}`, Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28', 'Cache-Control': 'no-cache' };
    q.timeoutInterval = 12;
    const body = await q.loadString();
    if (q.response.statusCode === 404) return {};
    if (q.response.statusCode === 200) {
      const data = JSON.parse(body);
      files.writeString(store, body);
      return data;
    }
  } catch (e) {}
  try { return JSON.parse(files.readString(store)); } catch (e) { return {}; }
}

function two(n) { return String(n).padStart(2, '0'); }

function when(at) {
  if (!at) return '';
  const d = new Date(at);
  return d.toDateString() === new Date().toDateString() ? `${two(d.getHours())}:${two(d.getMinutes())}` : `${two(d.getDate())}/${two(d.getMonth() + 1)}`;
}

function inkFor(bg) {
  const n = parseInt(bg.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#1b1f27' : '#ffffff';
}

function pick(data) {
  const m = data && link ? data[link.other] : null;
  if (!link) return { icon: '🔗', text: 'Chưa kết nối', bg: '#E8EFFF', foot: 'Mở Dự án ma để kết nối' };
  if (!m || !m.text) return { icon: '💭', text: 'Chưa có trạng thái', bg: '#E8EFFF', foot: link.name };
  const t = when(m.at);
  return { icon: m.icon || '', text: m.text, bg: /^#[0-9a-f]{6}$/i.test(m.bg || '') ? m.bg : '#E8EFFF', foot: t ? `${link.name} · ${t}` : link.name };
}

function put(stack, text, font, color, lines) {
  const t = stack.addText(text);
  t.font = font;
  if (color) t.textColor = color;
  t.lineLimit = lines || 1;
  t.minimumScaleFactor = 0.6;
  return t;
}

function build(x, family) {
  const w = new ListWidget();
  w.url = HOME;
  w.refreshAfterDate = new Date(Date.now() + 5 * 60000);
  if (family === 'accessoryInline') {
    put(w, `${x.icon} ${x.text}`.trim(), Font.systemFont(14));
    return w;
  }
  if (family === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    const t = put(w, x.icon || x.text.slice(0, 2), Font.systemFont(28));
    t.centerAlignText();
    return w;
  }
  if (family === 'accessoryRectangular') {
    w.addAccessoryWidgetBackground = true;
    w.setPadding(6, 10, 6, 8);
    const row = w.addStack();
    row.centerAlignContent();
    row.spacing = 8;
    if (x.icon) put(row, x.icon, Font.systemFont(26));
    const col = row.addStack();
    col.layoutVertically();
    put(col, x.text, Font.boldSystemFont(16));
    put(col, x.foot, Font.systemFont(11));
    row.addSpacer();
    return w;
  }
  const ink = new Color(inkFor(x.bg)), soft = new Color(inkFor(x.bg), 0.7);
  w.backgroundColor = new Color(x.bg);
  w.setPadding(14, 14, 14, 14);
  if (x.icon) put(w, x.icon, Font.systemFont(family === 'medium' ? 48 : 44));
  w.addSpacer();
  put(w, x.text, Font.boldSystemFont(family === 'medium' ? 24 : 20), ink, 2);
  w.addSpacer(3);
  put(w, x.foot, Font.systemFont(12), soft);
  return w;
}

const widget = build(pick(await read()), config.widgetFamily || 'small');
if (config.runsInApp) {
  const a = new Alert();
  a.title = link ? (fresh ? 'Đã kết nối' : 'Widget đang hoạt động') : 'Chưa kết nối';
  a.message = link ? `Widget sẽ hiện trạng thái của ${link.name}` : 'Mở Dự án ma, chọn Thêm widget rồi bấm Kết nối';
  a.addAction('Xem trước');
  await a.presentAlert();
  await widget.presentSmall();
} else {
  Script.setWidget(widget);
}
Script.complete();
