// Bộ sticker có sẵn (vẽ bằng SVG) + sticker emoji cỡ lớn.

function face({ bg, eyes = 'dot', mouth = 'smile', extra = '', cheeks = true, label = '', labelColor = '#fff' }) {
  const E = {
    dot: '<circle cx="46" cy="58" r="6" fill="#2b2b2b"/><circle cx="82" cy="58" r="6" fill="#2b2b2b"/><circle cx="48" cy="56" r="2" fill="#fff"/><circle cx="84" cy="56" r="2" fill="#fff"/>',
    happy: '<path d="M38 60q8-10 16 0M74 60q8-10 16 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    heart: '<path d="M46 66l-9-9a5.5 5.5 0 0 1 9-6a5.5 5.5 0 0 1 9 6z" fill="#e8336b"/><path d="M82 66l-9-9a5.5 5.5 0 0 1 9-6a5.5 5.5 0 0 1 9 6z" fill="#e8336b"/>',
    sad: '<path d="M38 56q8 6 16 0M74 56q8 6 16 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    angry: '<path d="M36 48l16 8M92 48l-16 8" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="62" r="5" fill="#2b2b2b"/><circle cx="82" cy="62" r="5" fill="#2b2b2b"/>',
    sleep: '<path d="M38 60h16M74 60h16" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/>',
    star: '<path d="M46 50l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd400" stroke="#2b2b2b" stroke-width="2"/><path d="M82 50l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd400" stroke="#2b2b2b" stroke-width="2"/>',
    wink: '<circle cx="46" cy="58" r="6" fill="#2b2b2b"/><path d="M74 60q8-10 16 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
  }[eyes];
  const M = {
    smile: '<path d="M52 76q12 12 24 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    open: '<path d="M50 74q14 20 28 0z" fill="#7a1f2b" stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round"/>',
    sad: '<path d="M52 84q12-12 24 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    flat: '<path d="M54 80h20" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/>',
    o: '<ellipse cx="64" cy="80" rx="6" ry="8" fill="#7a1f2b" stroke="#2b2b2b" stroke-width="4"/>',
    kiss: '<path d="M60 72q8 4 0 8q8 4 0 8" stroke="#2b2b2b" stroke-width="4" fill="none" stroke-linecap="round"/>',
    tongue: '<path d="M52 74q12 10 24 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M62 79q6 12 12 0" fill="#ff7b93" stroke="#2b2b2b" stroke-width="3"/>',
  }[mouth];
  const ck = cheeks ? '<ellipse cx="34" cy="74" rx="8" ry="5" fill="#ff8fa3" opacity=".7"/><ellipse cx="94" cy="74" rx="8" ry="5" fill="#ff8fa3" opacity=".7"/>' : '';
  const lb = label
    ? `<text x="64" y="124" text-anchor="middle" font-family="system-ui,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="19" fill="${labelColor}" stroke="#2b2b2b" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${label}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 132"><path d="M64 14c30 0 50 18 50 50s-20 46-50 46-50-14-50-46 20-50 50-50z" fill="${bg}" stroke="#2b2b2b" stroke-width="5"/>${E}${M}${ck}${extra}${lb}</svg>`;
}

const heart = (x, y, s = 1, c = '#e8336b') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8l-9-9a5.5 5.5 0 0 1 9-6a5.5 5.5 0 0 1 9 6z" fill="${c}" stroke="#2b2b2b" stroke-width="2"/>`;

export const BUILTIN = [
  { id: 'yeu', name: 'Yêu', svg: face({ bg: '#ffb3c6', eyes: 'heart', mouth: 'open', extra: heart(108, 20, 1.3) + heart(18, 26, 0.9), label: 'Yêu lắm!' }) },
  { id: 'hihi', name: 'Hihi', svg: face({ bg: '#ffe066', eyes: 'happy', mouth: 'open', label: 'Hihi' }) },
  { id: 'hon', name: 'Hôn', svg: face({ bg: '#ffc9a8', eyes: 'happy', mouth: 'kiss', extra: heart(100, 76, 0.9), label: 'Chụt!' }) },
  { id: 'nho', name: 'Nhớ', svg: face({ bg: '#c3b5ff', eyes: 'sad', mouth: 'smile', extra: heart(108, 22, 1) , label: 'Nhớ quá' }) },
  { id: 'buon', name: 'Buồn', svg: face({ bg: '#a5d8ff', eyes: 'sad', mouth: 'sad', extra: '<path d="M40 68q-4 10 0 14q4-4 0-14z" fill="#4dabf7" stroke="#2b2b2b" stroke-width="2"/>', cheeks: false, label: 'Buồn...' }) },
  { id: 'gian', name: 'Giận', svg: face({ bg: '#ff8787', eyes: 'angry', mouth: 'sad', cheeks: false, extra: '<path d="M96 22l6 6m0-6l-6 6M104 30l6 6m0-6l-6 6" stroke="#c92a2a" stroke-width="4" stroke-linecap="round"/>', label: 'Hứ!' }) },
  { id: 'ok', name: 'OK', svg: face({ bg: '#8ce99a', eyes: 'wink', mouth: 'smile', label: 'Ok nha' }) },
  { id: 'ngu', name: 'Ngủ', svg: face({ bg: '#d0bfff', eyes: 'sleep', mouth: 'o', cheeks: false, extra: '<text x="94" y="34" font-family="sans-serif" font-weight="900" font-size="20" fill="#5f3dc4">z</text><text x="106" y="20" font-family="sans-serif" font-weight="900" font-size="14" fill="#5f3dc4">z</text>', label: 'Ngủ ngon' }) },
  { id: 'doi', name: 'Đói', svg: face({ bg: '#ffd8a8', eyes: 'dot', mouth: 'tongue', label: 'Đói quá' }) },
  { id: 'camon', name: 'Cảm ơn', svg: face({ bg: '#99e9f2', eyes: 'happy', mouth: 'smile', extra: heart(106, 24, 1.1), label: 'Cảm ơn!' }) },
  { id: 'colen', name: 'Cố lên', svg: face({ bg: '#ffa94d', eyes: 'star', mouth: 'open', label: 'Cố lên!' }) },
  { id: 'xong', name: 'Xong', svg: face({ bg: '#69db7c', eyes: 'happy', mouth: 'open', extra: '<circle cx="104" cy="28" r="14" fill="#2f9e44" stroke="#2b2b2b" stroke-width="3"/><path d="M97 28l5 5 9-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>', label: 'Xong rồi!' }) },
  { id: 'tien', name: 'Tiền', svg: face({ bg: '#b2f2bb', eyes: 'star', mouth: 'smile', extra: '<circle cx="104" cy="28" r="14" fill="#fcc419" stroke="#2b2b2b" stroke-width="3"/><text x="104" y="35" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="18" fill="#2b2b2b">₫</text>', label: 'Tiết kiệm' }) },
  { id: 'wow', name: 'Wow', svg: face({ bg: '#fff3bf', eyes: 'dot', mouth: 'o', label: 'Wow!' }) },
  { id: 'dangiu', name: 'Dỗi', svg: face({ bg: '#fcc2d7', eyes: 'sleep', mouth: 'flat', cheeks: true, label: 'Dỗi rồi' }) },
  { id: 'om', name: 'Ôm', svg: face({ bg: '#ffdeeb', eyes: 'happy', mouth: 'smile', extra: '<path d="M8 80q-6-24 14-30M120 80q6-24-14-30" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>' + heart(64, 20, 1.2), label: 'Ôm cái nè' }) },
];

export const EMOJI_STICKERS = ['❤️', '😍', '🥰', '😘', '🤗', '😂', '🤣', '😭', '😢', '😡', '😴', '🤔', '👍', '👏', '🙏', '💪', '🎉', '🔥', '✅', '💰', '🍜', '☕', '🌹', '🎁'];

export const EMOJIS = '😀 😁 😂 🤣 😊 😍 🥰 😘 😗 😋 😜 🤪 😎 🤩 🥳 😏 😒 😞 😔 😟 😢 😭 😤 😡 🤬 😱 😳 🥺 😴 🤔 🤫 🙄 😬 🤗 🤭 👍 👎 👌 ✌️ 🤞 🙏 👏 💪 🫶 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💕 💖 ✨ 🎉 🔥 ⭐ ✅ ❌ ⚠️ 💰 💵 📌 📅 🏠 🚗 ✈️ 🍜 🍕 ☕ 🍺 🎂 🌹 🎁 📷'.split(' ');

const svgUrlCache = new Map();
export function builtinUrl(id) {
  if (svgUrlCache.has(id)) return svgUrlCache.get(id);
  const s = BUILTIN.find((x) => x.id === id);
  if (!s) return '';
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
  svgUrlCache.set(id, url);
  return url;
}
