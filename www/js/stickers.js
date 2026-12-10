function face({ bg, eyes = 'dot', mouth = 'smile', extra = '', cheeks = true, label = '', labelColor = '#fff' }) {
  const E = {
    dot: '<circle cx="46" cy="58" r="6" fill="#2b2b2b"/><circle cx="82" cy="58" r="6" fill="#2b2b2b"/><circle cx="48" cy="56" r="2" fill="#fff"/><circle cx="84" cy="56" r="2" fill="#fff"/>',
    happy: '<path d="M38 60q8-10 16 0M74 60q8-10 16 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    sad: '<path d="M38 56q8 6 16 0M74 56q8 6 16 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    angry: '<path d="M36 48l16 8M92 48l-16 8" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="62" r="5" fill="#2b2b2b"/><circle cx="82" cy="62" r="5" fill="#2b2b2b"/>',
    sleep: '<path d="M38 60h16M74 60h16" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/>',
    star: '<path d="M46 50l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd400" stroke="#2b2b2b" stroke-width="2"/><path d="M82 50l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd400" stroke="#2b2b2b" stroke-width="2"/>',
    wink: '<circle cx="46" cy="58" r="6" fill="#2b2b2b"/><path d="M74 60q8-10 16 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    side: '<circle cx="50" cy="58" r="6" fill="#2b2b2b"/><circle cx="86" cy="58" r="6" fill="#2b2b2b"/>',
    big: '<circle cx="46" cy="58" r="9" fill="#fff" stroke="#2b2b2b" stroke-width="3"/><circle cx="82" cy="58" r="9" fill="#fff" stroke="#2b2b2b" stroke-width="3"/><circle cx="46" cy="58" r="4" fill="#2b2b2b"/><circle cx="82" cy="58" r="4" fill="#2b2b2b"/>',
  }[eyes];
  const M = {
    smile: '<path d="M52 76q12 12 24 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    open: '<path d="M50 74q14 20 28 0z" fill="#7a1f2b" stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round"/>',
    sad: '<path d="M52 84q12-12 24 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>',
    flat: '<path d="M54 80h20" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/>',
    o: '<ellipse cx="64" cy="80" rx="6" ry="8" fill="#7a1f2b" stroke="#2b2b2b" stroke-width="4"/>',
    wave: '<path d="M50 80q5-6 10 0t10 0 10 0" stroke="#2b2b2b" stroke-width="4" fill="none" stroke-linecap="round"/>',
    tongue: '<path d="M52 74q12 10 24 0" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M62 79q6 12 12 0" fill="#ff7b93" stroke="#2b2b2b" stroke-width="3"/>',
  }[mouth];
  const ck = cheeks ? '<ellipse cx="34" cy="74" rx="8" ry="5" fill="#ff9f9f" opacity=".55"/><ellipse cx="94" cy="74" rx="8" ry="5" fill="#ff9f9f" opacity=".55"/>' : '';
  const lb = label
    ? `<text x="64" y="124" text-anchor="middle" font-family="system-ui,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="19" fill="${labelColor}" stroke="#2b2b2b" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${label}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 132"><path d="M64 14c30 0 50 18 50 50s-20 46-50 46-50-14-50-46 20-50 50-50z" fill="${bg}" stroke="#2b2b2b" stroke-width="5"/>${E}${M}${ck}${extra}${lb}</svg>`;
}

const badge = (color, inner) => `<circle cx="104" cy="28" r="14" fill="${color}" stroke="#2b2b2b" stroke-width="3"/>${inner}`;
const hand = '<path d="M8 66q-4-18 8-24l6 10" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/>';

export const BUILTIN = [
  { id: 'chao', name: 'Chào', svg: face({ bg: '#ffe066', eyes: 'happy', mouth: 'open', extra: hand, label: 'Chào!' }) },
  { id: 'hihi', name: 'Hihi', svg: face({ bg: '#ffd8a8', eyes: 'happy', mouth: 'open', label: 'Hihi' }) },
  { id: 'ok', name: 'OK', svg: face({ bg: '#8ce99a', eyes: 'wink', mouth: 'smile', label: 'Ok nha' }) },
  { id: 'duyet', name: 'Duyệt', svg: face({ bg: '#74c0fc', eyes: 'dot', mouth: 'smile', cheeks: false, extra: badge('#2f9e44', '<path d="M97 28l5 5 9-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'), label: 'Duyệt!' }) },
  { id: 'camon', name: 'Cảm ơn', svg: face({ bg: '#99e9f2', eyes: 'happy', mouth: 'smile', label: 'Cảm ơn!' }) },
  { id: 'colen', name: 'Cố lên', svg: face({ bg: '#ffa94d', eyes: 'star', mouth: 'open', label: 'Cố lên!' }) },
  { id: 'xong', name: 'Xong', svg: face({ bg: '#69db7c', eyes: 'happy', mouth: 'open', extra: badge('#2f9e44', '<path d="M97 28l5 5 9-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'), label: 'Xong rồi!' }) },
  { id: 'danglam', name: 'Đang làm', svg: face({ bg: '#b197fc', eyes: 'side', mouth: 'flat', cheeks: false, extra: '<path d="M100 14v8M114 28h-8M100 42v-8M86 28h8" stroke="#5f3dc4" stroke-width="4" stroke-linecap="round"/>', label: 'Đang làm' }) },
  { id: 'doichut', name: 'Đợi chút', svg: face({ bg: '#e9ecef', eyes: 'dot', mouth: 'wave', cheeks: false, extra: badge('#fff', '<path d="M104 20v8l5 4" stroke="#2b2b2b" stroke-width="3" fill="none" stroke-linecap="round"/>'), label: 'Đợi chút' }) },
  { id: 'gap', name: 'Gấp', svg: face({ bg: '#ff8787', eyes: 'angry', mouth: 'o', cheeks: false, extra: badge('#fa5252', '<text x="104" y="35" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="20" fill="#fff">!</text>'), label: 'Gấp!' }) },
  { id: 'ha', name: 'Hả', svg: face({ bg: '#fff3bf', eyes: 'big', mouth: 'flat', cheeks: false, extra: '<text x="98" y="36" font-family="sans-serif" font-weight="900" font-size="26" fill="#f08c00" stroke="#2b2b2b" stroke-width="2">?</text>', label: 'Hả?' }) },
  { id: 'wow', name: 'Wow', svg: face({ bg: '#fff3bf', eyes: 'big', mouth: 'o', label: 'Wow!' }) },
  { id: 'toang', name: 'Toang', svg: face({ bg: '#a5d8ff', eyes: 'sad', mouth: 'sad', cheeks: false, extra: '<path d="M40 68q-4 10 0 14q4-4 0-14z" fill="#4dabf7" stroke="#2b2b2b" stroke-width="2"/>', label: 'Toang rồi' }) },
  { id: 'dian', name: 'Đi ăn', svg: face({ bg: '#ffd8a8', eyes: 'dot', mouth: 'tongue', label: 'Đi ăn?' }) },
  { id: 'tien', name: 'Tiền', svg: face({ bg: '#b2f2bb', eyes: 'star', mouth: 'smile', extra: badge('#fcc419', '<text x="104" y="35" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="18" fill="#2b2b2b">₫</text>'), label: 'Tiết kiệm' }) },
  { id: 'ngu', name: 'Ngủ', svg: face({ bg: '#d0bfff', eyes: 'sleep', mouth: 'o', cheeks: false, extra: '<text x="94" y="34" font-family="sans-serif" font-weight="900" font-size="20" fill="#5f3dc4">z</text><text x="106" y="20" font-family="sans-serif" font-weight="900" font-size="14" fill="#5f3dc4">z</text>', label: 'Ngủ đây' }) },
];

export const EMOJI_STICKERS = ['👍', '👏', '🙏', '💪', '🎉', '🔥', '✅', '❌', '👀', '🫡', '🚀', '💰', '📌', '📅', '⏰', '☕', '🍜', '😂', '🤣', '😅', '😭', '😡', '😴', '🤔', '🥰', '😎', '🤩', '🥳', '😱', '🤯', '🥺', '🫠', '🙃', '😬', '🤝', '👌', '❤️', '💯', '⭐', '🎂', '🍻', '🧋', '🏆', '📈', '📉', '🛠️', '🏠', '✈️', '🌧️', '☀️', '🐶', '🐱', '🌸', '🎁', '💸', '🧾', '📦', '🚗'];

export const EMOJI_CATS = [
  { id: 'mat', icon: '😀', name: 'Mặt cười', list: '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 🫠 😉 😊 😇 🥰 😍 🤩 😘 😗 ☺️ 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 😮‍💨 🤥 🫨 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 😵‍💫 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 ☹️ 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 ☠️ 💩 🤡 👹 👺 👻 👽 👾 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾 🙈 🙉 🙊'.split(' ') },
  { id: 'tay', icon: '👍', name: 'Cử chỉ và người', list: '👋 🤚 🖐️ ✋ 🖖 🫱 🫲 🫳 🫴 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 🫵 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🦵 🦶 👂 👃 🧠 👀 👁️ 👅 👄 🫦 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👨‍💻 👩‍💻 👨‍🔧 👩‍🔧 👨‍🍳 👩‍🍳 👷 💂 🕵️ 🧑‍🎓 🧑‍🏫 🧑‍⚕️ 🧑‍🌾 🧑‍🎨 🧑‍🚀 🦸 🦹 🧙 🧚 🧛 🧜 🧝 🧞 🧟 💆 💇 🚶 🧍 🧎 🏃 💃 🕺 👯 🧖 🧗 🤺 🏇 ⛷️ 🏂 🏌️ 🏄 🚣 🏊 ⛹️ 🏋️ 🚴 🚵 🤸 🤼 🤽 🤾 🤹 🧘 🛀 🛌 👭 👫 👬 💏 💑 👪 🗣️ 👤 👥 🫂'.split(' ') },
  { id: 'tim', icon: '❤️', name: 'Trái tim và ký hiệu', list: '❤️ 🧡 💛 💚 💙 🩵 💜 🤎 🖤 🩶 🤍 🩷 💔 ❤️‍🔥 ❤️‍🩹 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💌 💯 💢 💥 💫 💦 💨 🕳️ 💬 👁️‍🗨️ 🗨️ 🗯️ 💭 💤 ✨ ⭐ 🌟 ⚡ 🔥 ✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ➗ ✖️ ♾️ ‼️ ⁉️ ❓ ❔ ❕ ❗ 〰️ ⚠️ 🚫 ⛔ 📛 🔞 ♻️ 🔰 🆗 🆕 🆒 🆓 🆙 🆘 🔝 🔜 🔙 🔛 🔚 🔴 🟠 🟡 🟢 🔵 🟣 🟤 ⚫ ⚪ 🟥 🟧 🟨 🟩 🟦 🟪 🟫 ⬛ ⬜ 🔶 🔷 🔸 🔹 🔺 🔻 💠 🔘 🔳 🔲 ▶️ ⏸️ ⏹️ ⏺️ ⏭️ ⏮️ ⏩ ⏪ 🔀 🔁 🔂 ⬆️ ⬇️ ⬅️ ➡️ ↗️ ↘️ ↙️ ↖️ ↕️ ↔️ 🔄 #️⃣ *️⃣ 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🎵 🎶 ☮️ ☯️ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🏁 🚩 🎌 🏴 🏳️ 🏳️‍🌈 🇻🇳'.split(' ') },
  { id: 'thu', icon: '🐶', name: 'Động vật và thiên nhiên', list: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🪰 🪲 🦟 🦗 🕷️ 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐈 🐈‍⬛ 🪶 🐓 🦃 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦫 🦦 🦥 🐁 🐀 🐿️ 🦔 🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🪴 🎋 🍃 🍂 🍁 🍄 🐚 🪨 🌾 💐 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ ☄️ 💥 🔥 🌪️ 🌈 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 💧 💦 🫧 ☔ ☂️ 🌊 🌫️'.split(' ') },
  { id: 'an', icon: '🍜', name: 'Đồ ăn và thức uống', list: '🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🫒 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧀 🥚 🍳 🧈 🥞 🧇 🥓 🥩 🍗 🍖 🦴 🌭 🍔 🍟 🍕 🫓 🥪 🥙 🧆 🌮 🌯 🫔 🥗 🥘 🫕 🥫 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🦪 🍤 🍙 🍚 🍘 🍥 🥠 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 🍼 🫖 ☕ 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾 🧊 🥄 🍴 🍽️ 🥣 🥡 🥢 🧂'.split(' ') },
  { id: 'choi', icon: '⚽', name: 'Hoạt động và du lịch', list: '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🎭 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩 🎉 🎊 🎈 🎁 🎀 🎃 🎄 🎆 🎇 🧨 🧧 🎑 🎐 🎏 🎎 🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🛵 🏍️ 🛺 🚲 🛴 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩️ 💺 🛰️ 🚀 🛸 🚁 🛶 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ 🪝 ⛽ 🚧 🚦 🚥 🚏 🗺️ 🗿 🗽 🗼 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ ⛱️ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🛖 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🛕 🕍 ⛩️ 🌅 🌄 🌠 🎇 🌇 🌆 🏙️ 🌃 🌌 🌉 🌁'.split(' ') },
  { id: 'vat', icon: '💡', name: 'Đồ vật', list: '⌚ 📱 📲 💻 ⌨️ 🖥️ 🖨️ 🖱️ 💽 💾 💿 📀 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 📡 🔋 🪫 🔌 💡 🔦 🕯️ 🧯 🛢️ 💸 💵 💴 💶 💷 🪙 💰 💳 🧾 💎 ⚖️ 🪜 🧰 🪛 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪚 🔩 ⚙️ 🧱 ⛓️ 🧲 🔫 💣 🔪 🗡️ 🛡️ 🚬 ⚰️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 💊 💉 🩸 🩹 🩺 🌡️ 🧹 🧺 🧻 🚽 🚰 🚿 🛁 🧼 🪥 🪒 🧽 🪣 🧴 🛎️ 🔑 🗝️ 🚪 🪑 🛋️ 🛏️ 🧸 🪆 🖼️ 🪞 🪟 🛍️ 🛒 🎁 🎈 🎏 🎀 🪄 🪅 🎊 🎉 🎎 🏮 🎐 🧧 ✉️ 📩 📨 📧 💌 📥 📤 📦 🏷️ 📪 📫 📬 📭 📮 📯 📜 📃 📄 📑 🧾 📊 📈 📉 🗒️ 🗓️ 📆 📅 🗑️ 📇 🗃️ 🗳️ 🗄️ 📋 📁 📂 🗂️ 🗞️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🧷 🔗 📎 🖇️ 📐 📏 🧮 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓'.split(' ') },
];

export const EMOJIS = EMOJI_CATS.flatMap((c) => c.list);

const svgUrlCache = new Map();
export function builtinUrl(id) {
  if (svgUrlCache.has(id)) return svgUrlCache.get(id);
  const s = BUILTIN.find((x) => x.id === id);
  if (!s) return '';
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
  svgUrlCache.set(id, url);
  return url;
}
