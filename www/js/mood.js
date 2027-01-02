export const COLORS = ['#FFB74D', '#FFE082', '#FFAB91', '#F8BBD0', '#CE93D8', '#9FA8DA', '#90CAF9', '#80DEEA', '#A5D68F', '#B0BEC5', '#E57373', '#37474F'];
export const MOODS = [
  ['🍜', 'Đói', '#FFB74D'], ['🍵', 'Thèm matcha', '#A5D68F'], ['😩', 'Mệt quá', '#B0BEC5'], ['😴', 'Buồn ngủ', '#9FA8DA'],
  ['☕', 'Thèm cà phê', '#D7B899'], ['🧋', 'Thèm trà sữa', '#F8BBD0'], ['💻', 'Đang bận', '#90CAF9'], ['📅', 'Đang họp', '#80DEEA'],
  ['🎉', 'Xong việc rồi', '#FFE082'], ['🙌', 'Đang rảnh', '#A5D68F'], ['💬', 'Muốn nói chuyện', '#90CAF9'], ['🤫', 'Đừng làm phiền', '#37474F'],
  ['😄', 'Vui quá', '#FFE082'], ['😢', 'Buồn ghê', '#9FA8DA'], ['🤯', 'Căng thẳng', '#FFAB91'], ['😤', 'Đang bực', '#E57373'],
  ['🛵', 'Đang trên đường', '#80DEEA'], ['🏖️', 'Muốn đi chơi', '#FFE082'], ['🤒', 'Không khoẻ', '#CE93D8'], ['🆘', 'Cần giúp', '#E57373'],
].map(([icon, text, bg]) => ({ icon, text, bg }));
export const ICONS = ['🍜', '🍵', '☕', '🧋', '🍚', '🍰', '🍺', '😄', '😢', '😩', '😴', '😤', '🤯', '🤒', '🤔', '🥳', '😎', '🥺', '💻', '📅', '📚', '🎮', '🎧', '🎬', '🏃', '🛵', '✈️', '🏖️', '🏠', '🛒', '🎉', '💬', '🤫', '🙌', '🆘', '🌧️', '☀️', '🔥', '💤', '⭐'];

export const ink = (bg) => { const n = parseInt(String(bg).slice(1), 16) || 0; return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#1b1f27' : '#ffffff'; };
export const okColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#E8EFFF');
export const moodOf = (d, u) => { const m = d && d[u]; return m && m.text ? { ...m, bg: okColor(m.bg) } : null; };
export const sameMood = (a, b) => !!a && !!b && a.icon === b.icon && a.text === b.text && a.bg === b.bg;

const b64 = (s) => { const b = new TextEncoder().encode(s); let o = ''; b.forEach((x) => { o += String.fromCharCode(x); }); return btoa(o); };
export const linkCode = (x) => `DW1.${b64(JSON.stringify(x))}`;
