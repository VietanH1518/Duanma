export const LINE = '#33272a';
const mir = (s) => `<g transform="translate(230 0) scale(-1 1)">${s}</g>`;
const pt = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
export const pair = (s) => { const g = `<g transform="translate(-6 0)">${s}</g>`; return g + mir(g); };
export const inked = (d, f, w = 1.7) => pt(d, f) + pt(d, 'url(#g-cloth)') + `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round"/>`;

export const TORSO = 'M94 153Q115 147 136 153C146 158 149 172 149 188L148 214Q115 221 82 214L81 188C81 172 84 158 94 153z';
export const COAT = 'M93 151Q115 144 137 151C149 156 153 172 153 188L152 212Q115 220 78 212L77 188C77 172 81 156 93 151z';
export const LEGS = 'M83 205H147C150 226 148 246 146 262H123C122 246 120 234 115 224C110 234 108 246 107 262H84C82 246 80 226 83 205z';
export const PANTS = 'M81 203H149C154 222 154 240 151 254Q137 261 122 255C122 244 121 234 115 225C109 234 108 244 108 255Q93 261 79 254C76 240 76 222 81 203z';
export const SHORTS = 'M81 203H149C153 214 155 224 156 236Q139 243 121 238L115 225L109 238Q91 243 74 236C75 224 77 214 81 203z';
export const SKIRT = 'M83 199H147L163 236Q115 252 67 236z';
const FOOT = 'M91 254H111C115 262 115 270 112 276H82C76 276 76 269 80 266C85 262 90 262 91 254z';

export const ARM = {
  L: { hip: 'M90 162C75 169 63 182 66 194C68 203 80 205 89 203', down: 'M90 162C78 174 74 188 75 203', up: 'M90 162C74 178 54 191 52 176C51 168 53 161 54 154', heart: 'M90 162C71 174 77 190 103 188' },
  R: { down: 'M142 162C153 174 156 188 155 203', peace: 'M143 162C158 177 177 189 179 175C180 168 178 161 177 154', hold: 'M142 162C150 176 158 186 167 177', heart: 'M140 162C159 174 153 190 127 188' },
};
const HOLD = [170, 172];
const strokes = (d, w, main, dash = '') => {
  const s = (width, col, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${width}" pathLength="100" ${dash} ${x}/>`;
  return s(w + 3, LINE) + s(w, main) + s(w, '#2a1030', 'opacity=".16"') + `<g transform="translate(-1.3 -.8)">${s(w * 0.66, main)}${s(w * 0.24, '#fff', 'opacity=".32" transform="translate(-1.2 -.6)"')}</g>`;
};
export function limb(d, w, col) { return `<g stroke-linecap="round">${strokes(d, w, col)}</g>`; }
export function sleeve(d, w, col, len, cuff) {
  const end = len || 90;
  return strokes(d, w, col, `stroke-dasharray="${end} 200"`) + (cuff ? [[w + 3.6, LINE, 11, 1], [w + 0.8, cuff, 9, 0]].map(([ww, c, l, k]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${ww}" pathLength="100" stroke-dasharray="0 ${end - 9 - k * 0.5} ${l} 200"/>`).join('') : '');
}

const PAD = '#eba79d';
const B = 'var(--belly)';
const hand = {
  fist: (x, y) => `<g transform="translate(${x} ${y})">${inked('M-8 0C-9-7-3-9 1-8C7-8 9-3 8 2C7 8 2 9-2 8.4C-6 8-8 5-8 0z', B, 1.6)}<path d="M-3.4 7.6Q-4.4 4.6-3 2.4M1.2 8Q.6 5 1.6 2.6" class="p-ink"/></g>`,
  palm: (x, y) => `<g transform="translate(${x} ${y})">${inked('M-7.6 3C-10-3-9.6-9-7-9.6C-5.2-10-4.6-7-4.4-5C-4.6-9-4.2-13-1.8-13C.2-13 .6-9 .4-5.4C1-9.4 2.2-12.4 4.4-11.8C6.6-11 5.8-7 5.2-4C7-6.4 9.4-7.4 10.4-5.8C11.4-4 9-1 7.8 2.6C6.6 7.6 3 9 0 9C-4 9-6.4 6.8-7.6 3z', B, 1.6)}<ellipse cx="0" cy="2.6" rx="3.6" ry="3" fill="${PAD}"/><circle cx="-6.6" cy="-6.4" r="1.3" fill="${PAD}"/><circle cx="-1.8" cy="-9.6" r="1.4" fill="${PAD}"/><circle cx="4" cy="-8.6" r="1.3" fill="${PAD}"/></g>`,
  peace: (x, y) => `<g transform="translate(${x} ${y})">${inked('M-7.6 2C-8.6-2-7.6-5-6.2-6.2C-8-12-9.6-18-6.6-19.6C-3.4-21-1.2-15-.2-9.4C1.2-14 4.2-19.6 7.4-18C10.4-16.4 7.6-10.6 5.6-6C8.6-4.6 9.2-1 8.2 2.6C7 8 3 9.4 0 9.4C-4 9.4-6.6 7-7.6 2z', B, 1.6)}<ellipse cx="-5.8" cy="-15.4" rx="1.7" ry="2.4" fill="${PAD}" transform="rotate(-14 -5.8 -15.4)"/><ellipse cx="5.8" cy="-14" rx="1.7" ry="2.4" fill="${PAD}" transform="rotate(24 5.8 -14)"/><path d="M-6.8 1.4Q-2.4-2.6 1 .2Q2.6 3-.6 4.6M8 .4Q4.4-2.6 1.8-.6M7.4 4.2Q4.6 1.8 1.6 3.6" class="p-ink"/></g>`,
};

const arm = (side, st, h, x, y) => `<g class="a${side.toLowerCase()} a${side.toLowerCase()}-${st}">${limb(ARM[side][st], 11.5, 'var(--fur)')}<g class="of-sl" data-arm="${side}:${st}"></g>${h ? hand[h](x, y) : ''}</g>`;

const EAR = 'M83 106C76 88 72 68 76 49C90 53 103 65 110 81z';
const EARIN = 'M86 94C81 82 79 69 80.5 59C89 64 96 72 101 82z';
const TUFT = 'M85.5 99L84 86L90 91L89.5 80L96 88L99 80L103 90z';
const HEAD = 'M88 92C92 83 100 78.5 106 78L102.5 72L111 74.5L109.5 66.5L118.5 74L126 71.5L123 77.5C131 79 138 84 142 92C146 100 148.5 108 149.5 116L158.5 119L152 123.5L158 130.5L149 131C145 145 131 153 115 153C99 153 85 145 81 131L72 130.5L78 123.5L71.5 119L80.5 116C81.5 108 84 100 88 92z';
const BLAZE = 'M111.5 93L113.5 89L115 91.5L117 88.5L118.5 94C120 104 121.5 112 128 117.5C141 119 146.5 128 142 138C136.5 148.5 126 153 115 153C104 153 93.5 148.5 88 138C83.5 128 89 119 102 117.5C108.5 112 110 104 111.5 93z';

const eye = (x) => `<g transform="translate(${x} 110)"><g class="p-blink"><ellipse rx="11" ry="12.4" fill="#fdfaf4" stroke="${LINE}" stroke-width="1.5"/><g clip-path="url(#c-eye)"><g class="lk-pupil"><circle r="9.5" class="p-iris"/><circle r="9.5" fill="url(#g-eye)"/><circle r="9.5" fill="none" stroke="#5a3208" stroke-width="1.1" opacity=".75"/><ellipse rx="5.6" ry="6.8" fill="#1a1312"/><circle cx="-3" cy="-4" r="2.7" fill="#fff"/><circle cx="3" cy="3.6" r="1.3" fill="#fff" opacity=".85"/></g><path d="M-12-13H12V-5Q0-10.5-12-5z" fill="#2a1030" opacity=".18"/><path d="M-13-15H13V-5.5Q0-11-13-5.5z" class="p-lids"/></g><path d="M-11-4C-8-14.6 8-14.6 11-4" fill="none" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round"/></g></g>`;

const SHOE_SLOT = '<g class="of-shoes"></g>';
export const CAT_BODY = `<g class="p-breath"><g class="p-model" transform="translate(115 211) scale(.74) translate(-115 -276)">
    <circle cx="115" cy="160" r="128" class="p-aura" fill="url(#g-glow)"/>
    <g class="p-low"><g transform="translate(142 212)"><g class="p-tail"><g stroke-linecap="round" fill="none"><path d="M0 0C20 15 42 10 43-10C43.5-17 41-22 37-25" stroke="${LINE}" stroke-width="15.5"/><path d="M0 0C20 15 42 10 43-10C43.5-17 41-22 37-25" class="p-tailfo"/><path d="M0 0C20 15 42 10 43-10C43.5-17 41-22 37-25" class="p-tailf"/><path d="M0 0C20 15 42 10 43-10C43.5-17 41-22 37-25" class="p-tailp"/><path d="M42-6Q44-17 37-25" stroke="var(--belly)" stroke-width="12.2"/><path d="M-1-3C18 10 36 6 38.5-8" class="p-tailh"/></g><path d="M35.8 2L38-6L40.5-2L43-7.5L45.5-2L48.6-5L47.6 2z" fill="var(--fur)"/></g></g></g>
    <g class="p-body"><g class="of-back"></g>
      <g class="p-low"><path d="${LEGS}" class="p-fur"/><path d="${LEGS}" fill="url(#g-cloth)"/><path d="${LEGS}" fill="none" stroke="${LINE}" stroke-width="1.7"/>
      <g class="p-feet">${pair(inked(FOOT, B) + '<path d="M84 275q-1-4 1-7M91 275.5q-1-4 .5-7" class="p-ink"/>')}</g>
      ${SHOE_SLOT}<g class="of-bottom"></g></g>
      <path d="${TORSO}" class="p-fur"/><path d="M100 151Q115 158 130 151C136 170 134 206 126 216Q115 218 104 216C96 206 94 170 100 151z" fill="var(--belly)"/><path d="${TORSO}" fill="url(#g-cloth)"/><path d="${TORSO}" fill="none" stroke="${LINE}" stroke-width="1.7"/>
      <g class="of-top"></g>
      <g class="arm-l">${arm('L', 'hip', 'fist', 92, 203)}${arm('L', 'down', 'fist', 75, 206)}${arm('L', 'up', 'palm', 54, 148)}${arm('L', 'heart', 'fist', 106, 187)}</g>
      <g class="arm-r">${arm('R', 'down', 'fist', 155, 206)}${arm('R', 'peace', 'peace', 177, 148)}<g class="ar ar-hold">${limb(ARM.R.hold, 11.5, 'var(--fur)')}<g class="of-sl" data-arm="R:hold"></g><g class="of-hand"></g>${hand.fist(HOLD[0], HOLD[1])}</g>${arm('R', 'heart', 'fist', 124, 187)}</g>
    </g>
    <ellipse cx="115" cy="156" rx="30" ry="10" fill="url(#g-chin)"/>
    <g class="of-neck"></g>
    <g class="p-bigheart"><path d="M115 198C92 182 97 165 109 167Q114 168 115 173Q116 168 121 167C133 165 138 182 115 198z" fill="#ff5c7a" stroke="${LINE}" stroke-width="1.5"/></g>
    <g class="p-head"><g transform="rotate(-4 115 150) translate(115 153) scale(1.13) translate(-115 -153)">
      <g class="lk-ears"><g class="p-ears"><g transform="rotate(-13 97 94)"><path d="${EAR}" class="p-fur"/><path d="${EAR}" fill="url(#g-cloth)"/><path d="${EARIN}" class="p-earin"/><path d="${EARIN}" fill="url(#g-ao)"/><path d="${TUFT}" class="p-fur"/><path d="${EAR}" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linejoin="round"/></g>
      ${mir(`<g transform="rotate(-13 97 94)"><path d="${EAR}" class="p-fur"/><path d="${EAR}" fill="url(#g-cloth)"/><path d="${EARIN}" class="p-earin"/><path d="${EARIN}" fill="url(#g-ao)"/><path d="${TUFT}" class="p-fur"/><path d="${EAR}" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linejoin="round"/></g>`)}</g>
      <g class="p-earfold">${[0, 1].map((k) => { const e = `<path d="M82 100C76 80 88 70 100 76C108 80 108 90 100 96C94 90 88 92 82 100z" class="p-fur"/><path d="M82 100C76 80 88 70 100 76C108 80 108 90 100 96C94 90 88 92 82 100z" fill="url(#g-cloth)" stroke="${LINE}" stroke-width="1.7"/>`; return k ? mir(e) : e; }).join('')}</g></g>
      <path d="${HEAD}" class="p-fur"/>
      <g class="lk-half"><g class="p-tabby"><path d="M107 82l2 10M115 79v9M123 82l-2 10" class="p-stripe"/><path d="M82 112l8 1.5M82 121l8-.5M148 112l-8 1.5M148 121l-8-.5" class="p-stripe p-stripe2"/></g></g>
      <g clip-path="url(#c-head)"><g class="lk-face"><path d="${BLAZE}" fill="var(--belly)"/></g></g>
      <path d="${HEAD}" fill="url(#g-face)"/><path d="${HEAD}" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="${HEAD}" class="p-ill"/>
      <g class="lk-face">
      <g class="p-brows"><path d="M86 93.5Q94 85.5 105 89.5" class="p-brow p-browl"/><path d="M144 93.5Q136 85.5 125 89.5" class="p-brow p-browr"/></g>
      <g class="p-eyes-open">${eye(98.5)}${eye(131.5)}</g>
      <g class="p-eyes-happy"><path d="M89 113Q98.5 102 108 113M122 113Q131.5 102 141 113" class="p-line"/></g>
      <g class="p-eyes-sleep"><path d="M89 110Q98.5 118 108 110M122 110Q131.5 118 141 110M90.5 112.5l-3 2.5M139.5 112.5l3 2.5" class="p-line"/></g>
      <ellipse cx="88" cy="127" rx="6.5" ry="3.8" class="p-blush"/><ellipse cx="142" cy="127" rx="6.5" ry="3.8" class="p-blush"/>
      <path d="M109.5 121.5C112 119.8 118 119.8 120.5 121.5C121.5 123.5 117.5 128 115 128C112.5 128 108.5 123.5 109.5 121.5z" class="p-nose" stroke="${LINE}" stroke-width="1.2"/><ellipse cx="112.8" cy="122.6" rx="1.9" ry="1" fill="#fff" opacity=".7"/>
      <path d="M98 132Q101 140 108.5 138.5Q114 137 115 131Q116 137 121.5 138.5Q129 140 132 132M115 128V131" class="p-line p-mouth-ok"/>
      <g class="p-mouth-joy"><path d="M100 133Q115 139 130 133Q129 148 115 148Q101 148 100 133z" fill="#7a2430" stroke="${LINE}" stroke-width="1.7" stroke-linejoin="round"/><path d="M106 144.5Q115 138 124 144.5Q120 148 115 148Q110 148 106 144.5z" fill="#ff8a94"/><path d="M115 128V135" class="p-line"/></g>
      <path d="M104 141Q115 132 126 141M115 128V132" class="p-line p-mouth-sad"/>
      <ellipse cx="115" cy="138" rx="7" ry="1" class="p-mouth-talk"/>
      <path d="M84 128L59 124M84 132L58 134M86 136L63 144M146 128L171 124M146 132L172 134M144 136L167 144" class="p-whisker"/>
      <g class="p-thermo"><path d="M121 138l24 10" stroke="${LINE}" stroke-width="6.5" stroke-linecap="round"/><path d="M121 138l24 10" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/><path d="M121 138l14 5.8" stroke="#e5484d" stroke-width="2.2" stroke-linecap="round"/></g></g>
      <g class="p-listen"><path d="M164 88q7 9 0 18M172 82q11 15 0 30M180 76q15 21 0 42"/></g>
      <g class="p-dirt"><circle cx="97" cy="92" r="3.4"/><circle cx="139" cy="128" r="3"/></g>
      <g class="lk-half"><g class="dec dec-bow" transform="translate(140 78)"><path d="M0 0l-13-9v18zM0 0l13-9v18z" fill="#ff6fa5" stroke="${LINE}" stroke-width="1.2"/><circle r="4" fill="#ff3d87" stroke="${LINE}" stroke-width="1.2"/></g>
      <g class="dec dec-flower" transform="translate(90 82)"><g fill="#fff" stroke="${LINE}" stroke-width=".8"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/></g><circle r="3.8" fill="#ffc83d"/></g>
      <g class="dec dec-party"><path d="M100 82l15-36 15 36z" fill="#7c5cff" stroke="${LINE}" stroke-width="1.4"/><path d="M109.5 69h11M106.6 76h16.8" stroke="#ffd166" stroke-width="3"/><circle cx="115" cy="46" r="5" fill="#ff6fa5" stroke="${LINE}" stroke-width="1.2"/></g>
      <g class="dec dec-crown"><path d="M94 82l-3-22 12 10 12-17 12 17 12-10-3 22z" fill="#ffc83d" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="115" cy="74" r="2.8" fill="#ff4d6d"/><circle cx="103" cy="77" r="2.2" fill="#4dabf7"/><circle cx="127" cy="77" r="2.2" fill="#4dabf7"/></g>
      <g class="of-hair"></g></g><g class="lk-face"><g class="of-acc"></g></g><g class="lk-half"><g class="of-hat"></g></g>
    </g></g>
    <g class="p-dirt"><circle cx="99" cy="176" r="4"/><circle cx="131" cy="190" r="3.4"/><circle cx="104" cy="236" r="3.6"/><circle cx="134" cy="244" r="3"/></g>
    <g class="p-stink"><path d="M58 190q-7-9 0-18t0-18M178 226q7-9 0-18t0-18" /></g>
    <g class="p-foam"><circle cx="92" cy="80" r="13"/><circle cx="113" cy="70" r="16"/><circle cx="136" cy="78" r="13"/><circle cx="78" cy="178" r="14"/><circle cx="152" cy="184" r="15"/><circle cx="104" cy="176" r="12"/><circle cx="128" cy="168" r="11"/></g>
  </g></g>`;

export const CAT_DEFS = `<clipPath id="c-eye"><ellipse rx="10.4" ry="11.8"/></clipPath><clipPath id="c-head"><path d="${HEAD}"/></clipPath>
  <linearGradient id="g-cloth" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#2a1030" stop-opacity=".05"/><stop offset="1" stop-color="#2a1030" stop-opacity=".36"/></linearGradient>
  <radialGradient id="g-face" cx=".4" cy=".22" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#2a1030" stop-opacity=".06"/><stop offset="1" stop-color="#2a1030" stop-opacity=".42"/></radialGradient>
  <linearGradient id="g-eye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2200" stop-opacity=".6"/><stop offset=".55" stop-color="#4a2200" stop-opacity="0"/><stop offset="1" stop-color="#fff2b0" stop-opacity=".75"/></linearGradient>`;
