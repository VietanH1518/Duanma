const dk = (hex, k = 0.78) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const lt = (hex) => dk(hex, 1.18);

const COL = {
  red: ['đỏ', '#e5484d'], pink: ['hồng', '#ff7eb6'], orange: ['cam', '#ff8c42'], yellow: ['vàng', '#ffd166'],
  green: ['xanh lá', '#3fb950'], blue: ['xanh dương', '#3b82f6'], teal: ['xanh ngọc', '#14b8a6'], purple: ['tím', '#8b5cf6'],
  black: ['đen', '#2b2d31'], white: ['trắng', '#f8f9fa'], brown: ['nâu', '#8d5a3b'], gray: ['xám', '#9aa0a6'],
  beige: ['be', '#e9d8b4'], navy: ['xanh navy', '#1e3a8a'], mint: ['bạc hà', '#8fe3c0'], peach: ['đào', '#ffb4a2'],
  gold: ['vàng kim', '#f2c230'], silver: ['bạc', '#cfd6de'], rose: ['hồng phấn', '#f9c6d6'], wine: ['đỏ rượu', '#8e2b4a'],
};
const c = (k) => COL[k][1];
const cn = (k) => COL[k][0];

const PAIRS = [
  ['red', 'white'], ['pink', 'white'], ['navy', 'white'], ['green', 'yellow'], ['black', 'red'], ['yellow', 'navy'],
  ['purple', 'yellow'], ['teal', 'white'], ['orange', 'navy'], ['gray', 'pink'], ['white', 'blue'], ['brown', 'beige'],
  ['mint', 'pink'], ['peach', 'red'], ['blue', 'yellow'], ['wine', 'gold'], ['beige', 'brown'], ['rose', 'purple'],
];
const HAIRC = ['black', 'brown', 'yellow', 'pink', 'purple', 'blue', 'red', 'silver', 'orange', 'green', 'teal', 'wine'];

const BODY = (s) => `<rect x="66" y="128" width="98" height="70" fill="${s}"/>`;
const hem = (a) => `<path d="M68 195h94" stroke="${dk(a)}" stroke-width="5"/>`;
const heart = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4C-6-2-12 1-12 6c0 5 6 9 12 14 6-5 12-9 12-14 0-5-6-8-12-2z" fill="${f}"/>`;
const star = (x, y, r, f) => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.45 : r; p.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`); }
  return `<polygon points="${p.join(' ')}" fill="${f}"/>`;
};
const cap = (a) => `<path d="M86 98Q88 76 115 76Q142 76 144 98Q130 88 115 88Q100 88 86 98z" fill="${a}"/>`;

const TOPS = [
  ['tee', 'Áo thun', 10, false, (a) => BODY(a) + hem(a) + `<path d="M100 140q15 9 30 0" stroke="${dk(a)}" stroke-width="3" fill="none"/>`],
  ['stripe', 'Áo sọc', 20, true, (a, b) => BODY(a) + [142, 154, 166, 178, 190].map((y) => `<rect x="66" y="${y}" width="98" height="5" fill="${b}"/>`).join('')],
  ['sweater', 'Áo len', 30, false, (a) => BODY(a) + [160, 176].map((y) => `<path d="M66 ${y}${Array.from({ length: 16 }, (_, i) => `l3 ${i % 2 ? 5 : -5} 3 ${i % 2 ? -5 : 5}`).join('')}" stroke="${lt(a)}" stroke-width="2.4" fill="none"/>`).join('') + `<rect x="66" y="190" width="98" height="10" fill="${dk(a)}"/>`],
  ['hoodie', 'Áo hoodie', 40, false, (a) => BODY(a) + `<path d="M94 176h42l6 20H88z" fill="${dk(a)}"/><path d="M107 146v22M123 146v22" stroke="#fff" stroke-width="2.2"/><circle cx="107" cy="169" r="2.4" fill="#fff"/><circle cx="123" cy="169" r="2.4" fill="#fff"/>` + hem(a)],
  ['overall', 'Quần yếm', 30, true, (a, b) => BODY(b) + `<rect x="96" y="156" width="38" height="44" rx="5" fill="${a}"/><rect x="66" y="184" width="98" height="20" fill="${a}"/><path d="M100 132v26M130 132v26" stroke="${a}" stroke-width="6"/><circle cx="100" cy="160" r="2.6" fill="#ffd166"/><circle cx="130" cy="160" r="2.6" fill="#ffd166"/><rect x="106" y="166" width="18" height="12" rx="3" fill="${dk(a)}"/>`],
  ['dress', 'Váy xoè', 40, false, (a) => BODY(a) + `<rect x="66" y="170" width="98" height="6" fill="${lt(a)}"/><path d="M66 176h98v24H66z" fill="${lt(a)}" opacity=".55"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${72 + i * 12.4}" cy="196" r="6" fill="${dk(a)}"/>`).join('')}`],
  ['dots', 'Áo chấm bi', 20, true, (a, b) => BODY(a) + [144, 160, 176, 192].map((y, r) => [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${74 + i * 16 + (r % 2) * 8}" cy="${y}" r="3.6" fill="${b}"/>`).join('')).join('')],
  ['plaid', 'Áo caro', 30, true, (a, b) => BODY(a) + [76, 98, 120, 142].map((x) => `<rect x="${x}" y="128" width="8" height="72" fill="${b}" opacity=".45"/>`).join('') + [146, 168, 190].map((y) => `<rect x="66" y="${y}" width="98" height="7" fill="${b}" opacity=".45"/>`).join('')],
  ['vest', 'Áo vest', 50, true, (a, b) => BODY(a) + `<path d="M100 132L115 176L130 132z" fill="#fff"/><path d="M112 146h6l3 16-6 8-6-8z" fill="${b}"/><path d="M100 132l15 44 15-44" stroke="${dk(a)}" stroke-width="2.6" fill="none"/><circle cx="115" cy="184" r="2.4" fill="${dk(a)}"/><circle cx="115" cy="194" r="2.4" fill="${dk(a)}"/>`],
  ['jersey', 'Áo đấu', 30, true, (a, b) => BODY(a) + `<rect x="70" y="128" width="8" height="72" fill="${b}"/><rect x="152" y="128" width="8" height="72" fill="${b}"/><text x="115" y="188" text-anchor="middle" font-size="22" font-weight="800" font-family="system-ui,sans-serif" fill="${b}">10</text>`],
  ['heart', 'Áo trái tim', 20, true, (a, b) => BODY(a) + heart(115, 168, 1.15, b) + hem(a)],
  ['puffer', 'Áo phao', 40, false, (a) => BODY(a) + [148, 164, 180].map((y) => `<path d="M66 ${y}h98" stroke="${dk(a)}" stroke-width="2.6"/>`).join('') + `<path d="M115 140v60" stroke="${dk(a)}" stroke-width="2"/><rect x="66" y="190" width="98" height="10" fill="${dk(a)}"/>`],
];

const HAIRS = [
  ['bangs', 'Tóc mái ngố', 20, (a) => `<path d="M84 102Q86 75 115 74Q144 75 146 102L140 95L134 101L128 94L122 100L115 93L108 100L102 94L96 101L90 95Z" fill="${a}"/>`],
  ['curly', 'Tóc xoăn', 30, (a) => Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (1.1 + i * 0.1); return `<circle cx="${(115 + Math.cos(t) * 33).toFixed(1)}" cy="${(110 + Math.sin(t) * 33).toFixed(1)}" r="8.5" fill="${a}"/>`; }).join('') + `<circle cx="115" cy="80" r="9" fill="${a}"/>`],
  ['tuft', 'Chỏm tóc', 10, (a) => `<path d="M110 82q-6-16 6-22q-5 9 3 12q-1-10 9-10q-8 7-4 20z" fill="${a}"/>`],
  ['mohawk', 'Tóc mohican', 30, (a) => `<path d="M104 86L100 62L110 78L112 52L118 76L124 54L126 80L132 64L128 88z" fill="${a}"/>`],
  ['bun', 'Tóc búi', 20, (a, b) => cap(a) + `<circle cx="115" cy="68" r="11" fill="${a}"/><ellipse cx="115" cy="79" rx="9" ry="3.4" fill="${b}"/>`],
  ['pigtails', 'Tóc hai bím', 30, (a, b) => cap(a) + `<circle cx="76" cy="106" r="11" fill="${a}"/><circle cx="154" cy="106" r="11" fill="${a}"/><circle cx="84" cy="98" r="4" fill="${b}"/><circle cx="146" cy="98" r="4" fill="${b}"/>`],
  ['side', 'Tóc mái lệch', 20, (a) => `<path d="M83 102Q82 74 112 72Q144 72 147 98Q132 84 112 90Q96 96 83 102z" fill="${a}"/>`],
  ['long', 'Tóc dài', 40, (a) => `<path d="M82 102Q80 76 115 73Q150 76 148 102L153 150Q146 156 139 148L137 104Q128 88 115 88Q102 88 93 104L91 148Q84 156 77 150Z" fill="${a}"/>`],
  ['pony', 'Tóc đuôi ngựa', 30, (a, b) => cap(a) + `<path d="M138 84q28-6 26 26q-2 16-12 20q8-18-2-32q-4-8-12-6z" fill="${a}"/><circle cx="141" cy="84" r="4" fill="${b}"/>`],
  ['spiky', 'Tóc gai', 20, (a) => `<path d="M85 100L86 80L95 88L99 70L108 84L115 64L122 84L131 70L135 88L144 80L145 100Q115 86 85 100z" fill="${a}"/>`],
  ['afro', 'Tóc xù', 40, (a) => [[90, 90, 13], [101, 77, 14], [115, 72, 15], [129, 77, 14], [140, 90, 13], [115, 86, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/>`).join('')],
];

const HATS = [
  ['cap', 'Mũ lưỡi trai', 20, (a, b) => `<path d="M86 92Q86 62 115 60Q144 62 144 92z" fill="${a}"/><path d="M86 92Q68 92 58 99Q84 101 116 95z" fill="${dk(a)}"/><circle cx="115" cy="61" r="3" fill="${b}"/>`],
  ['beanie', 'Mũ len', 20, (a, b) => `<path d="M84 96Q84 58 115 56Q146 58 146 96z" fill="${a}"/><rect x="82" y="88" width="66" height="12" rx="5" fill="${dk(a)}"/><circle cx="115" cy="54" r="8" fill="${b}"/>`],
  ['witch', 'Mũ phù thuỷ', 40, (a, b) => `<ellipse cx="115" cy="88" rx="42" ry="8" fill="${dk(a)}"/><path d="M92 88L122 28L138 88z" fill="${a}"/><rect x="94" y="77" width="44" height="8" fill="${b}"/>` + star(126, 64, 5, b)],
  ['cowboy', 'Mũ cao bồi', 40, (a, b) => `<path d="M90 88Q88 60 102 58Q115 66 128 58Q142 60 140 88z" fill="${a}"/><rect x="90" y="80" width="50" height="6" fill="${b}"/><path d="M64 84Q115 106 166 84Q162 96 115 100Q68 96 64 84z" fill="${dk(a)}"/>`],
  ['beret', 'Mũ beret', 20, (a) => `<ellipse cx="110" cy="80" rx="35" ry="12" transform="rotate(-10 110 80)" fill="${a}"/><circle cx="111" cy="66" r="3.4" fill="${dk(a)}"/>`],
  ['tophat', 'Mũ chóp', 50, (a, b) => `<ellipse cx="115" cy="86" rx="36" ry="6" fill="${dk(a)}"/><rect x="96" y="40" width="38" height="46" rx="3" fill="${a}"/><rect x="96" y="72" width="38" height="8" fill="${b}"/>`],
  ['helmet', 'Mũ bảo hiểm', 30, (a, b) => `<path d="M80 100Q80 58 115 56Q150 58 150 100z" fill="${a}"/><rect x="110" y="57" width="10" height="42" fill="${b}"/><path d="M82 98Q115 104 148 98L146 105Q115 111 84 105z" fill="${dk(a)}"/>`],
  ['sunhat', 'Mũ rộng vành', 30, (a, b) => `<ellipse cx="115" cy="86" rx="50" ry="10" fill="${a}"/><path d="M92 86Q92 62 115 62Q138 62 138 86z" fill="${lt(a)}"/><rect x="92" y="78" width="46" height="7" fill="${b}"/><circle cx="135" cy="80" r="5" fill="#ff6fa5"/>`],
  ['santa', 'Mũ Noel', 30, (a) => `<path d="M86 92Q90 52 122 50Q150 54 158 82L150 84Q140 66 126 66Q138 76 142 92z" fill="${a}"/><rect x="82" y="86" width="66" height="12" rx="6" fill="#fff"/><circle cx="155" cy="84" r="7" fill="#fff"/>`],
  ['bucket', 'Mũ tai bèo', 20, (a, b) => `<path d="M92 84Q94 62 115 62Q136 62 138 84z" fill="${a}"/><path d="M78 94L92 82H138L152 94Q115 100 78 94z" fill="${dk(a)}"/><circle cx="104" cy="74" r="2.4" fill="${b}"/><circle cx="116" cy="70" r="2.4" fill="${b}"/><circle cx="127" cy="75" r="2.4" fill="${b}"/>`],
  ['bunny', 'Băng đô tai thỏ', 30, (a, b) => `<ellipse cx="100" cy="56" rx="7" ry="21" transform="rotate(-12 100 56)" fill="${a}"/><ellipse cx="130" cy="56" rx="7" ry="21" transform="rotate(12 130 56)" fill="${a}"/><ellipse cx="100" cy="57" rx="3.4" ry="14" transform="rotate(-12 100 57)" fill="${b}"/><ellipse cx="130" cy="57" rx="3.4" ry="14" transform="rotate(12 130 57)" fill="${b}"/><path d="M84 94Q115 70 146 94" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  ['crown', 'Vương miện', 50, (a, b) => `<path d="M95 86l-3-22 11 9 12-16 12 16 11-9-3 22z" fill="${a}" stroke="${dk(a)}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="115" cy="78" r="3" fill="${b}"/><circle cx="103" cy="81" r="2.2" fill="${b}"/><circle cx="127" cy="81" r="2.2" fill="${b}"/>`],
  ['chef', 'Mũ đầu bếp', 30, (a) => `<circle cx="98" cy="64" r="12" fill="${a}"/><circle cx="115" cy="56" r="14" fill="${a}"/><circle cx="132" cy="64" r="12" fill="${a}"/><rect x="92" y="64" width="46" height="24" rx="3" fill="${a}"/><path d="M92 80h46" stroke="${dk(a, 0.88)}" stroke-width="2"/>`],
];

const ACCS = [
  ['round', 'Kính tròn', 20, (a) => `<circle cx="101" cy="112" r="9.5" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><circle cx="129" cy="112" r="9.5" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><path d="M110.5 111q4.5-4 9 0M91.5 110l-9-3M138.5 110l9-3" stroke="${a}" stroke-width="2.4" fill="none"/>`],
  ['shades', 'Kính râm', 30, (a) => `<rect x="88" y="105" width="25" height="14" rx="6" fill="${a}"/><rect x="117" y="105" width="25" height="14" rx="6" fill="${a}"/><path d="M113 110h4M88 108l-6-2M142 108l6-2" stroke="${dk(a, 0.6)}" stroke-width="2.4"/><path d="M92 109l5-2M121 109l5-2" stroke="#fff" stroke-width="1.8" opacity=".7"/>`],
  ['hearts', 'Kính trái tim', 30, (a) => heart(101, 106, 0.95, a) + heart(129, 106, 0.95, a) + `<path d="M110 112h10" stroke="${dk(a)}" stroke-width="2.4"/>`],
  ['stars', 'Kính ngôi sao', 30, (a) => star(101, 113, 11, a) + star(129, 113, 11, a) + `<path d="M110 112h10" stroke="${dk(a)}" stroke-width="2.4"/>`],
  ['square', 'Kính vuông', 20, (a) => `<rect x="90" y="104" width="22" height="16" rx="2" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><rect x="118" y="104" width="22" height="16" rx="2" fill="rgba(255,255,255,.18)" stroke="${a}" stroke-width="2.6"/><path d="M112 110h6" stroke="${a}" stroke-width="2.4"/>`],
  ['bell', 'Vòng cổ chuông', 20, (a) => `<path d="M88 141Q115 156 142 141" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="115" cy="153" r="6" fill="#ffc83d" stroke="#d89a00" stroke-width="1.4"/><path d="M111 155h8" stroke="#a67400" stroke-width="1.4"/>`],
  ['bowtie', 'Nơ cổ', 20, (a, b) => `<path d="M115 148l-14-9v18zM115 148l14-9v18z" fill="${a}"/><circle cx="115" cy="148" r="4" fill="${b}"/>`],
  ['scarf', 'Khăn quàng', 30, (a, b) => `<path d="M86 139Q115 158 144 139L145 150Q115 168 85 150z" fill="${a}"/><rect x="123" y="148" width="13" height="30" rx="4" fill="${a}"/><path d="M123 158h13M123 168h13" stroke="${b}" stroke-width="3"/><path d="M95 146l6 4M108 151l6 2" stroke="${b}" stroke-width="3"/>`],
  ['bandana', 'Khăn bandana', 20, (a, b) => `<path d="M89 141Q115 154 141 141L115 174z" fill="${a}"/><circle cx="108" cy="152" r="1.8" fill="${b}"/><circle cx="122" cy="152" r="1.8" fill="${b}"/><circle cx="115" cy="162" r="1.8" fill="${b}"/>`],
  ['pearls', 'Vòng ngọc trai', 40, (a) => Array.from({ length: 11 }, (_, i) => { const t = Math.PI * (0.15 + i * 0.07); return `<circle cx="${(115 - Math.cos(t) * 28).toFixed(1)}" cy="${(132 + Math.sin(t) * 16).toFixed(1)}" r="3.4" fill="${a}" stroke="${dk(a)}" stroke-width=".8"/>`; }).join('')],
];
const ACCC = ['black', 'red', 'pink', 'blue', 'gold', 'purple'];

export const SKINS = [
  ['orange', 'Mướp cam', 0, '#f4a259', '#d9822b', '#fde8d0', '#f7b6b6'],
  ['snow', 'Trắng tuyết', 20, '#f7f5f2', '#dcd6cf', '#ffffff', '#f7c6c6'],
  ['ebony', 'Mun đen', 30, '#3a3a3f', '#26262a', '#5d5d63', '#c98b8b'],
  ['ash', 'Xám tro', 20, '#a3a9b0', '#7d838a', '#e6e8eb', '#f2b8b8'],
  ['cream', 'Kem sữa', 20, '#f3e1c0', '#d9be93', '#fff6e6', '#f7c3b8'],
  ['choco', 'Nâu socola', 30, '#8d5a3b', '#6b412a', '#d9b89c', '#e9a3a3'],
  ['lemon', 'Vàng chanh', 30, '#f6d365', '#ddb03b', '#fff3c8', '#f7b6b6'],
  ['peach', 'Hồng đào', 40, '#ffb3c7', '#ef8fab', '#ffe4ec', '#ff8fab'],
  ['lavender', 'Tím lavender', 40, '#c3a6ff', '#a184e6', '#efe6ff', '#f7b6d9'],
  ['mint', 'Xanh bạc hà', 40, '#9ee6c9', '#6fcaa8', '#e6fbf2', '#f7b6b6'],
  ['sky', 'Xanh trời', 40, '#9cc9ff', '#6fa8eb', '#e6f2ff', '#f7b6c6'],
  ['ocean', 'Xanh biển', 50, '#4c7bd9', '#3961b8', '#cfe0ff', '#f2a7c0'],
  ['fire', 'Đỏ lửa', 50, '#e5674d', '#c24c35', '#fdd9cf', '#f7b6b6'],
  ['clay', 'Cam đất', 20, '#c97a40', '#a85f2b', '#f3d7bd', '#f0a8a0'],
  ['smoke', 'Xám khói', 30, '#6f7b8a', '#566170', '#d3d9e0', '#e9a9b5'],
  ['goldfur', 'Vàng kim', 50, '#e8b923', '#c4950f', '#fdeeb5', '#f7b6b6'],
  ['silver', 'Bạc ánh', 40, '#cfd6de', '#aab4bf', '#f4f6f8', '#f2b6c2'],
  ['lime', 'Xanh lá non', 40, '#9fd36b', '#7bb447', '#ecf9dc', '#f7b6b6'],
  ['magenta', 'Hồng cánh sen', 50, '#ff6fae', '#e04c90', '#ffe0ef', '#ffb3d1'],
  ['indigo', 'Tím than', 50, '#5b4b8a', '#463973', '#d8d0f0', '#e8a7c8'],
];

const items = [];
TOPS.forEach(([k, name, price, two, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const [a, b] = PAIRS[(i * 3 + j) % PAIRS.length];
    items.push({ id: `top-${k}-${a}${two ? '-' + b : ''}`, cat: 'top', name: `${name} ${cn(a)}${two ? ' ' + cn(b) : ''}`, price, draw: (uid) => `<clipPath id="ofc${uid}"><ellipse cx="115" cy="172" rx="44.4" ry="38.4"/></clipPath><g clip-path="url(#ofc${uid})">${fn(c(a), c(b))}</g>` });
  }
});
HAIRS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 5; j++) {
    const a = HAIRC[(i * 2 + j) % HAIRC.length];
    const b = HAIRC[(i * 2 + j + 5) % HAIRC.length];
    items.push({ id: `hair-${k}-${a}`, cat: 'hair', name: `${name} ${cn(a)}`, price, draw: () => fn(c(a), c(b)) });
  }
});
HATS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 4; j++) {
    const [a, b] = k === 'crown' ? [['gold', 'red'], ['silver', 'blue'], ['rose', 'purple'], ['gold', 'green']][j]
      : k === 'santa' ? [['red'], ['green'], ['blue'], ['pink']][j]
        : PAIRS[(i * 2 + j) % PAIRS.length];
    items.push({ id: `hat-${k}-${a}${k === 'crown' ? '-' + b : ''}`, cat: 'hat', name: `${name} ${cn(a)}`, price, draw: () => fn(c(a), b ? c(b) : '#fff') });
  }
});
ACCS.forEach(([k, name, price, fn], i) => {
  for (let j = 0; j < 6; j++) {
    const a = ACCC[(i + j) % ACCC.length];
    const b = ['white', 'yellow', 'white', 'yellow', 'white', 'yellow'][j];
    items.push({ id: `acc-${k}-${a}`, cat: 'acc', name: `${name} ${cn(a)}`, price, draw: () => fn(c(a), c(b)) });
  }
});
SKINS.forEach(([id, name, price, fur, stripe, belly, earin]) => {
  items.push({ id: 'skin-' + id, cat: 'skin', name, price, fur, stripe, belly, earin, draw: () => '' });
});

export const ITEMS = items;
export const ITEM = Object.fromEntries(items.map((x) => [x.id, x]));
export const SHOP_CATS = [['top', 'Quần áo', '👕'], ['hair', 'Kiểu tóc', '💇'], ['hat', 'Mũ', '🎩'], ['acc', 'Phụ kiện', '🕶️'], ['skin', 'Màu lông', '🎨']];
export const LAYERS = ['top', 'hair', 'hat', 'acc'];
export const DEFAULT_SKIN = 'skin-orange';

let seq = 0;
export function applyOutfit(svg, wear) {
  if (!svg) return;
  const w = wear || {};
  const key = JSON.stringify(w);
  if (svg._ofKey === key) return;
  svg._ofKey = key;
  if (!svg._ofId) svg._ofId = ++seq;
  for (const k of LAYERS) {
    const g = svg.querySelector('.of-' + k);
    const it = ITEM[w[k]];
    if (g) g.innerHTML = it && it.cat === k ? it.draw(svg._ofId) : '';
  }
  const s = ITEM[w.skin] && ITEM[w.skin].cat === 'skin' ? ITEM[w.skin] : ITEM[DEFAULT_SKIN];
  svg.style.setProperty('--fur', s.fur);
  svg.style.setProperty('--stripe', s.stripe);
  svg.style.setProperty('--belly', s.belly);
  svg.style.setProperty('--earin', s.earin);
  svg.classList.toggle('has-hat', !!(ITEM[w.hat] && ITEM[w.hat].cat === 'hat'));
}

export function thumbSvg(it) {
  const vb = it.cat === 'top' ? '58 100 114 114' : it.cat === 'skin' ? '62 52 112 162' : it.cat === 'acc' ? '62 70 106 100' : '50 26 130 110';
  const w = { [it.cat]: it.id };
  const s = it.cat === 'skin' ? it : ITEM[DEFAULT_SKIN];
  const t = ++seq;
  return `<svg viewBox="${vb}" class="shop-thumb" style="--fur:${s.fur};--stripe:${s.stripe};--belly:${s.belly};--earin:${s.earin}">
    <path d="M152 188c26-4 34-34 18-54" class="p-tailp"/>
    <ellipse cx="115" cy="172" rx="44" ry="38" class="p-fur"/><ellipse cx="115" cy="182" rx="22" ry="25" class="p-belly"/>
    <ellipse cx="98" cy="207" rx="11" ry="6" class="p-fur"/><ellipse cx="132" cy="207" rx="11" ry="6" class="p-fur"/>
    <ellipse cx="115" cy="172" rx="44" ry="38" fill="url(#g-ball)"/>${w.top ? ITEM[w.top].draw('t' + t) : ''}
    <path d="M84 100l4-36 26 22zM146 100l-4-36-26 22z" class="p-fur"/><path d="M90 92l2-20 13 12zM140 92l-2-20-13 12z" class="p-earin"/>
    <circle cx="115" cy="114" r="35" class="p-fur"/><path d="M108 82l2 9M115 80v10M122 82l-2 9" class="p-stripe"/><circle cx="115" cy="114" r="35" fill="url(#g-ball)"/>
    <ellipse cx="101" cy="112" rx="5" ry="7" class="p-eye"/><ellipse cx="129" cy="112" rx="5" ry="7" class="p-eye"/>
    <path d="M111 121h8l-4 5z" class="p-nose"/><path d="M115 126q-3 6-8 3M115 126q3 6 8 3" class="p-line"/>
    ${w.hair ? ITEM[w.hair].draw() : ''}${w.hat ? ITEM[w.hat].draw() : ''}${w.acc ? ITEM[w.acc].draw() : ''}
  </svg>`;
}
