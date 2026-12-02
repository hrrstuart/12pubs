// Profile pictures: little drawings of Irish pop culture. Original art, no real faces, no logos.
// Each one is a full-bleed square; the app and the recap clip it to a circle.
const INK = "#17171a";
const eye = (x, y, r = 5.5, dx = 1, dy = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + dy}" r="${(r * 0.48).toFixed(1)}" fill="${INK}" stroke="none"/>`;
const word = (x, y, t, size, fill, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="none">${t}</text>`;
const flake = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 V6 M-6 0 H6 M-4 -4 L4 4 M4 -4 L-4 4" fill="none" stroke="#fff" stroke-width="2.5"/>`;
const spark = (x, y, s = 1, c = "#fff") => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" fill="${c}" stroke-width="2"/>`;
// People: shoulders, then a neck, ears and a head in their skin tone
const shoulders = (fill) => `<path d="M14 124 q4 -32 46 -32 q42 0 46 32z" fill="${fill}"/>`;
const head = (sk, cy = 62, rx = 22, ry = 24, ears = true) => `<rect x="52" y="${cy + ry - 8}" width="16" height="16" fill="${sk}"/>` +
  (ears ? `<circle cx="${60 - rx}" cy="${cy + 2}" r="6" fill="${sk}"/><circle cx="${60 + rx}" cy="${cy + 2}" r="6" fill="${sk}"/>` : "") +
  `<ellipse cx="60" cy="${cy}" rx="${rx}" ry="${ry}" fill="${sk}"/>`;
const blush = (y, c = "#ff8f8f") => `<ellipse cx="44" cy="${y}" rx="5" ry="3.2" fill="${c}" stroke="none"/><ellipse cx="76" cy="${y}" rx="5" ry="3.2" fill="${c}" stroke="none"/>`;
const line2 = (d, c, w = 3) => `<path d="${d}" fill="none" stroke-width="${w + 2.5}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`; // a coloured line with an ink edge

export const AVATARS = [
  { id: "stop", label: "Unnecessary Journey", bg: "#9be7ff", art: `
    <path d="M8 34 q14 -8 30 -2 M12 52 q12 -6 24 -1 M4 72 q10 -5 20 0" fill="none" stroke="#fff" stroke-width="4"/>
    <path d="M92 10 l-6 12 M106 24 l-6 12 M18 90 l-6 12 M100 82 l-6 12 M80 98 l-6 12" stroke="#3b82c4" stroke-width="3"/>
    <path d="M98 42 h14 M100 54 h16 M96 66 h12" stroke-width="3"/>
    <path d="M30 122 v-24 l3 4 l2 -5 l3 5 v20" fill="#c9ced6"/>
    <g transform="rotate(-24 66 50)">
      <path d="M62 72 h8 v18 l-3 -4 l-2 5 l-3 -5 z" fill="#c9ced6"/>
      <polygon points="90,60 76,74 56,74 42,60 42,40 56,26 76,26 90,40" fill="#e63b2e"/>
      <polygon points="85,58 74,69 58,69 47,58 47,42 58,31 74,31 85,42" fill="none" stroke="#fff" stroke-width="2.5"/>
      ${word(66, 55.5, "STOP", 12.5, "#fff")}
    </g>` },

  { id: "umbrella", label: "Inside-Out Umbrella", bg: "#6ea8ff", art: `
    <path d="M4 58 q14 -10 28 -2 q10 6 18 -4 M66 100 q14 -8 30 -2" fill="none" stroke="#fff" stroke-width="4"/>
    <g transform="rotate(14 60 60)">
      <path d="M60 66 V98 q0 9 -8 9 q-7 0 -7 -7" fill="none" stroke-width="4.5"/>
      <path d="M26 28 L38 38 L49 26 L60 38 L71 26 L82 38 L94 28 Q90 60 60 66 Q30 60 26 28Z" fill="#ffd23f"/>
      <path d="M60 66 L38 38 M60 66 L49 26 M60 66 L60 38 M60 66 L71 26 M60 66 L82 38" fill="none" stroke-width="2.5"/>
    </g>
    <g transform="rotate(-18 96 82)"><path d="M80 86 q0 -14 16 -14 q12 0 15 9 q7 1 8 5 q-20 4 -39 0z" fill="#8a6a4a"/><path d="M86 80 l2 6 M94 75 l1 9 M102 76 l-1 8" fill="none" stroke="#5e4630" stroke-width="2"/></g>
    <path d="M102 66 q4 -4 8 -2 M106 92 q4 2 6 6" fill="none" stroke-width="2.5"/>` },

  { id: "parrot", label: "Miracle of Budapest", bg: "#ffd23f", art: `
    <path d="M44 86 L30 114 L42 108 L46 118 L54 92Z" fill="#e63b2e"/>
    <path d="M52 101 v7 m-4 0 h8 M62 101 v7 m-4 0 h8" fill="none"/>
    <ellipse cx="56" cy="76" rx="20" ry="26" fill="#2bb24c"/>
    <ellipse cx="61" cy="82" rx="10" ry="15" fill="#86e39a" stroke="none"/>
    <path d="M42 64 q-12 18 2 36 q10 -6 12 -20 q-2 -10 -14 -16z" fill="#178a3a"/>
    <path d="M56 28 q-2 -10 6 -14 M62 27 q2 -10 10 -10" fill="none" stroke-width="4"/>
    <circle cx="62" cy="44" r="17" fill="#2bb24c"/>
    <ellipse cx="68" cy="44" rx="7" ry="8" fill="#fff" stroke="none"/>
    ${eye(68, 42, 5, 1.5)}
    <path d="M76 39 q15 0 12 17 q-5 -7 -12 -4 z" fill="#ffb020"/>
    <circle cx="90" cy="95" r="13" fill="#fff"/><polygon points="90,89 95,93 93,99 87,99 85,93" fill="${INK}" stroke-width="1"/>
    <path d="M100 80 l6 -6 M104 88 l8 -2" fill="none" stroke-width="3"/>
    <g transform="rotate(-8 30 30)"><rect x="10" y="20" width="40" height="22" rx="11" fill="${INK}"/>${word(30, 36, "96'", 14, "#ffd23f")}</g>` },

  { id: "dog", label: "Misneach", bg: "#b794f6", art: `
    <path d="M30 40 q-14 20 -6 46 q10 4 16 -8 q2 -20 -10 -38z" fill="#1f1f24"/>
    <path d="M90 40 q14 20 6 46 q-10 4 -16 -8 q-2 -20 10 -38z" fill="#1f1f24"/>
    <path d="M30 58 q0 -34 30 -34 q30 0 30 34 q0 30 -30 34 q-30 -4 -30 -34z" fill="#1f1f24"/>
    <path d="M60 30 q-5 14 -5 26 q-14 4 -14 18 q0 14 19 16 q19 -2 19 -16 q0 -14 -14 -18 q0 -12 -5 -26z" fill="#fff" stroke="none"/>
    <ellipse cx="40" cy="72" rx="7" ry="6" fill="#c8793a" stroke="none"/><ellipse cx="80" cy="72" rx="7" ry="6" fill="#c8793a" stroke="none"/>
    <ellipse cx="45" cy="46" rx="4.5" ry="3" fill="#c8793a" stroke="none"/><ellipse cx="75" cy="46" rx="4.5" ry="3" fill="#c8793a" stroke="none"/>
    ${eye(46, 55, 5.5, 0.5, 0.5)}${eye(74, 55, 5.5, -0.5, 0.5)}
    <path d="M56 82 q4 16 9 0" fill="#ff7eb6"/>
    <ellipse cx="60" cy="70" rx="7" ry="5" fill="${INK}"/>
    <path d="M60 75 v4 M51 80 q9 6 18 0" fill="none" stroke-width="3"/>
    <path d="M48 98 l12 5 l12 -5 v11 l-12 -5 l-12 5z" fill="#2bb24c"/><circle cx="60" cy="103.5" r="3" fill="#ffd23f" stroke-width="2"/>` },

  { id: "bread", label: "Storm Emma Bread", bg: "#ff6b6b", art: `
    ${flake(16, 26)}${flake(104, 20, 0.8)}${flake(104, 70, 0.9)}${flake(14, 84, 0.7)}
    <path d="M26 58 q-6 -26 20 -28 q14 -10 28 0 q26 2 20 28 v40 q0 7 -7 7 h-54 q-7 0 -7 -7z" fill="#c98a45"/>
    <path d="M33 60 q-4 -19 15 -21 q12 -9 24 0 q19 2 15 21 v36 h-54z" fill="#fbe6bf" stroke="none"/>
    <path d="M41 50 l12 -5 M79 50 l-12 -5" fill="none"/>
    ${eye(49, 62, 7, 0, -2.5)}${eye(71, 62, 7, 0, -2.5)}
    <ellipse cx="60" cy="83" rx="7" ry="9" fill="${INK}"/>
    <path d="M90 42 q7 9 0 14 q-7 -5 0 -14z" fill="#9be7ff"/>
    <g transform="rotate(-4 60 101)"><rect x="35" y="93" width="50" height="16" rx="8" fill="#ffd23f"/>${word(60, 104.5, "LAST ONE", 8.5, INK)}</g>` },

  { id: "dolphin", label: "Fungie", bg: "#2dd4bf", art: `
    ${spark(24, 28)}${spark(100, 18, 0.7)}
    <path d="M36 94 q-14 -2 -18 6 q10 0 14 6 q2 -8 4 -12z" fill="#8fa3b5"/>
    <path d="M60 41 q4 -15 15 -13 q-6 6 -6 11z" fill="#8fa3b5"/>
    <path d="M34 96 C30 64 48 40 74 34 C84 32 92 36 96 42 L106 44 C102 49 95 49 90 48 C84 58 76 64 70 72 C62 84 48 94 34 96 Z" fill="#8fa3b5"/>
    <path d="M46 84 C54 76 64 70 72 62" fill="none" stroke="#c7d3de" stroke-width="5"/>
    <path d="M70 54 q5 10 -2 17 q-4 -9 2 -17z" fill="#6f8496"/>
    <circle cx="86" cy="40" r="2.8" fill="${INK}" stroke="none"/>
    <path d="M93 47 q-5 4 -11 2" fill="none" stroke-width="2.5"/>
    <path d="M0 94 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V122 H0z" fill="#139c8a"/>
    <circle cx="22" cy="84" r="3" fill="#fff" stroke-width="2"/><circle cx="14" cy="76" r="2" fill="#fff" stroke-width="1.5"/><circle cx="46" cy="104" r="2.5" fill="#fff" stroke-width="1.5"/>` },

  { id: "goat", label: "King Puck", bg: "#ff8a3d", art: `
    <path d="M44 36 q-14 -14 -24 -4 q-4 10 8 12 q-2 -6 4 -6 q6 0 12 4z" fill="#d8cbb0"/>
    <path d="M76 36 q14 -14 24 -4 q4 10 -8 12 q2 -6 -4 -6 q-6 0 -12 4z" fill="#d8cbb0"/>
    <path d="M38 52 q-16 -2 -24 8 q12 6 26 0z" fill="#f4efe6"/><path d="M82 52 q16 -2 24 8 q-12 6 -26 0z" fill="#f4efe6"/>
    <path d="M52 90 q8 26 16 0" fill="#f4efe6"/>
    <path d="M40 46 q20 -14 40 0 q4 30 -6 46 q-14 12 -28 0 q-10 -16 -6 -46z" fill="#f4efe6"/>
    ${eye(50, 62, 5.5)}${eye(70, 62, 5.5)}
    <path d="M44.5 62 a5.5 5.5 0 0 1 11 0z M64.5 62 a5.5 5.5 0 0 1 11 0z" fill="#f4efe6" stroke-width="2.5"/>
    <path d="M55 80 q5 4 10 0" fill="none" stroke-width="3"/><circle cx="55" cy="74" r="1.6" fill="${INK}" stroke="none"/><circle cx="65" cy="74" r="1.6" fill="${INK}" stroke="none"/>
    <path d="M42 40 L44 18 L52 28 L60 12 L68 28 L76 18 L78 40 Z" fill="#ffd23f"/>
    <circle cx="60" cy="31" r="3.2" fill="#e63b2e" stroke-width="2"/><circle cx="50" cy="34" r="2.5" fill="#6ea8ff" stroke-width="2"/><circle cx="70" cy="34" r="2.5" fill="#6ea8ff" stroke-width="2"/>
    ${spark(100, 22, 0.8)}${spark(22, 86, 0.6)}` },

  { id: "spicebag", label: "Spice Bag", bg: "#ff7eb6", art: `
    <path d="M42 14 q-5 -6 0 -10 M60 10 q-5 -6 0 -10 M78 14 q5 -6 0 -10" fill="none" stroke="#fff" stroke-width="3"/>
    <rect x="38" y="24" width="7" height="34" rx="2" fill="#ffd23f" transform="rotate(-16 41 41)"/>
    <rect x="52" y="17" width="7" height="38" rx="2" fill="#ffd23f" transform="rotate(-4 55 36)"/>
    <rect x="67" y="20" width="7" height="36" rx="2" fill="#ffd23f" transform="rotate(10 70 38)"/>
    <rect x="78" y="28" width="7" height="30" rx="2" fill="#ffd23f" transform="rotate(22 81 43)"/>
    <path d="M42 40 q6 -12 16 -6 q4 8 -6 12 q-8 2 -10 -6z" fill="#b86a2c"/>
    <path d="M62 36 q10 -8 16 2 q-4 8 -12 6 q-6 -2 -4 -8z" fill="#b86a2c"/>
    <rect x="72" y="42" width="9" height="9" rx="2" fill="#2bb24c"/><rect x="48" y="44" width="9" height="9" rx="2" fill="#e63b2e"/>
    <path d="M28 50 L36 108 H84 L92 50 Z" fill="#d9a066"/>
    <path d="M28 50 l7 -6 l7 6 l7 -6 l7 6 l7 -6 l7 6 l7 -6 l7 6 l7 -6 l7 6" fill="#d9a066"/>
    ${[[40, 64], [78, 70], [46, 96], [76, 98], [62, 102], [36, 80], [84, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#e63b2e" stroke="none"/>`).join("")}
    ${eye(51, 72, 5.5, 0, 1)}${eye(69, 72, 5.5, 0, 1)}
    <path d="M48 84 q12 12 24 0 z" fill="${INK}"/><path d="M56 88 q4 6 8 0" fill="#ff7eb6" stroke="none"/>` },

  { id: "gull", label: "Chip Thief", bg: "#6ea8ff", art: `
    <path d="M4 72 h16 M6 84 h20 M8 60 h10" stroke="#fff" stroke-width="3.5"/>
    <path d="M52 54 q-6 -28 -32 -32 q10 20 20 36z" fill="#c9d3dc"/><path d="M20 22 q4 6 8 10 l-7 2 z" fill="${INK}"/>
    <path d="M34 66 l-16 -2 l12 10z" fill="#c9d3dc"/>
    <path d="M34 66 q8 -18 32 -16 q20 2 26 12 q-10 14 -30 14 q-18 0 -28 -10z" fill="#fff"/>
    <path d="M60 56 q10 -26 32 -34 q-4 24 -18 38z" fill="#c9d3dc"/><path d="M92 22 q-1 6 -4 11 l-5 -4z" fill="${INK}"/>
    <path d="M58 76 l-3 8 M66 76 l-1 8" fill="none" stroke-width="3"/>
    <rect x="101" y="54" width="15" height="8" rx="2" fill="#ffd23f" transform="rotate(24 104 58)"/>
    <circle cx="92" cy="60" r="11" fill="#fff"/>
    <path d="M101 58 l14 3 l-14 4 z" fill="#ffd23f"/><circle cx="108" cy="62" r="1.8" fill="#e63b2e" stroke="none"/>
    ${eye(93, 57, 4, 0.8)}<path d="M86 51 l11 3" fill="none" stroke-width="3.5"/>
    <rect x="66" y="94" width="14" height="5" rx="2" fill="#ffd23f" transform="rotate(-30 73 96)"/><rect x="86" y="104" width="14" height="5" rx="2" fill="#ffd23f" transform="rotate(40 93 106)"/>` },

  { id: "ghostbus", label: "Ghost Bus", bg: "#b794f6", art: `
    <path d="M14 46 q-5 6 0 12 M106 46 q5 6 0 12 M10 70 q-4 5 0 10 M110 70 q4 5 0 10" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M24 30 q0 -12 12 -12 h48 q12 0 12 12 v66 l-8 8 l-8 -8 l-8 8 l-8 -8 l-8 8 l-8 -8 l-8 8 l-8 -8 l-8 8 l-8 -8z" fill="#fffdf8"/>
    <rect x="34" y="24" width="52" height="15" rx="3" fill="${INK}"/>${word(60, 36, "DUE", 11, "#ffb020")}
    <rect x="30" y="45" width="26" height="14" rx="4" fill="#9be7ff"/><rect x="64" y="45" width="26" height="14" rx="4" fill="#9be7ff"/>
    <path d="M24 64 h72" fill="none" stroke-width="2.5"/>
    <ellipse cx="45" cy="76" rx="8" ry="10" fill="${INK}"/><ellipse cx="75" cy="76" rx="8" ry="10" fill="${INK}"/>
    <circle cx="47" cy="72" r="2.4" fill="#fff" stroke="none"/><circle cx="77" cy="72" r="2.4" fill="#fff" stroke="none"/>
    <ellipse cx="60" cy="91" rx="5" ry="6" fill="${INK}"/>
    ${spark(16, 24, 0.7)}${spark(104, 100, 0.6)}` },

  { id: "sheep", label: "Sheep on the Road", bg: "#4ade80", art: `
    <path d="M-4 84 H124 V124 H-4z" fill="#6b6b73"/>
    <path d="M6 104 h16 M38 104 h16 M70 104 h16 M102 104 h16" stroke="#fff" stroke-width="4"/>
    <path d="M44 82 v16 M54 84 v16 M68 84 v16 M78 82 v16" stroke-width="5.5"/>
    <path d="M34 66 q-8 -14 6 -20 q4 -12 18 -8 q8 -8 18 0 q14 -4 16 10 q12 6 4 18 q4 12 -10 14 q-6 8 -18 2 q-10 6 -18 -2 q-14 0 -16 -14z" fill="#fffdf8"/>
    <path d="M56 50 q8 -7 16 1 q-3 9 -12 5z" fill="#3b82f6" stroke="none"/>
    <path d="M82 50 l-11 -4 l6 9z M101 50 l9 -6 l-4 10z" fill="#1f1f24"/>
    <ellipse cx="92" cy="58" rx="11" ry="13" fill="#1f1f24"/>
    ${eye(88, 55, 4, 0.5, 1)}${eye(97, 55, 4, 0.5, 1)}
    <path d="M83.6 55 a4.4 4.4 0 0 1 8.8 0z M92.6 55 a4.4 4.4 0 0 1 8.8 0z" fill="#1f1f24" stroke="none"/>
    <path d="M92 69 l7 7 M95 68 l2 10 M90 69 l-1 9" stroke="#2bb24c" stroke-width="3"/>` },

  { id: "statusred", label: "Status Red", bg: "#ff6b6b", art: `
    <path d="M34 70 l-8 14 h8 l-6 14 l16 -20 h-8 l5 -8z" fill="#ffd23f"/>
    <path d="M28 70 q-15 0 -15 -13 q0 -13 15 -13 q2 -16 20 -16 q10 -10 24 -4 q14 -6 22 8 q15 2 13 18 q-2 13 -17 13 z" fill="#5d6370"/>
    <path d="M40 46 l12 6 M80 46 l-12 6" fill="none" stroke-width="4"/>
    ${eye(48, 57, 5, 0, 1)}${eye(72, 57, 5, 0, 1)}
    <ellipse cx="62" cy="66" rx="4" ry="3.2" fill="${INK}"/>
    <path d="M66 70 q20 6 44 0 M64 77 q16 10 40 8" fill="none" stroke="#fff" stroke-width="4"/>
    <g transform="rotate(-4 60 101)"><rect x="33" y="93" width="54" height="16" rx="8" fill="${INK}"/>${word(60, 104.5, "STATUS RED", 8, "#ff6b6b")}</g>` },

  { id: "candle", label: "Candle for the Leaving", bg: "#2dd4bf", art: `
    <g transform="rotate(12 96 64)"><rect x="82" y="44" width="28" height="36" rx="2" fill="#fff"/><path d="M87 52 h18 M87 58 h18 M87 64 h12" fill="none" stroke-width="2"/>${word(96, 76, "H1?", 10, "#e63b2e")}</g>
    <path d="M60 14 q13 15 4 26 q-4 4 -8 0 q-9 -11 4 -26z" fill="#ffb020"/>
    <path d="M60 25 q5 7 1 11 q-3 2 -4 -1 q-2 -5 3 -10z" fill="#ffd23f" stroke="none"/>
    <path d="M60 40 v6" fill="none" stroke-width="3"/>
    <rect x="45" y="46" width="30" height="56" rx="4" fill="#fffdf8"/>
    <path d="M45 54 q3 9 6 0 q3 7 6 0" fill="none" stroke-width="2.5"/>
    ${eye(54, 66, 4.5, 0, -1)}${eye(66, 66, 4.5, 0, -1)}
    <path d="M52 80 q2 -2 4 0 t4 0 t4 0 t4 0" fill="none" stroke-width="2.5"/>
    <path d="M76 52 q5 7 0 11 q-5 -4 0 -11z" fill="#9be7ff" stroke-width="2"/>
    <path d="M34 100 h52 q0 12 -26 12 q-26 0 -26 -12z" fill="#ffd23f"/>
    ${spark(24, 30, 0.8)}` },

  { id: "rose", label: "Rose of Tralee", bg: "#ffd23f", art: `
    <path d="M60 74 q-5 24 2 48" fill="none" stroke-width="8"/><path d="M60 74 q-5 24 2 48" fill="none" stroke="#2bb24c" stroke-width="3.5"/>
    <path d="M59 96 q-20 -12 -28 2 q16 8 28 -2z" fill="#2bb24c"/><path d="M61 90 q18 -12 26 0 q-14 8 -26 0z" fill="#2bb24c"/>
    <circle cx="60" cy="52" r="25" fill="#e63b2e"/>
    <path d="M60 50 q8 -2 6 -8 q-6 -6 -14 0 q-8 8 2 16" fill="none" stroke-width="2.5"/>
    <path d="M38 44 q6 -16 22 -17 M82 46 q-4 -14 -18 -18" fill="none" stroke-width="2.5"/>
    ${eye(51, 60, 4.5, 0.5)}${eye(69, 60, 4.5, 0.5)}
    <ellipse cx="44" cy="68" rx="5" ry="3" fill="#ff9ccc" stroke="none"/><ellipse cx="76" cy="68" rx="5" ry="3" fill="#ff9ccc" stroke="none"/>
    <path d="M54 70 q6 5 12 0" fill="none" stroke-width="3"/>
    <path d="M44 30 l4 -12 l6 7 l6 -12 l6 12 l6 -7 l4 12z" fill="#e8e8f0"/><circle cx="60" cy="22" r="2.6" fill="#6ea8ff" stroke-width="1.5"/>
    ${spark(94, 24, 0.8)}${spark(22, 40, 0.6)}${spark(98, 80, 0.5)}` },

  { id: "pint", label: "Pint of Plain", bg: "#ff8a3d", art: `
    <path d="M38 22 h44 l-5 84 q0 6 -6 6 h-22 q-6 0 -6 -6z" fill="#1f1f24"/>
    <path d="M38 22 h44 l-1.4 18 h-41.2z" fill="#fff3d6"/>
    <g stroke="none" fill="#2bb24c"><circle cx="57" cy="29" r="3"/><circle cx="63" cy="29" r="3"/><circle cx="60" cy="25" r="3"/></g>
    <path d="M60 30 q1 5 3 7" fill="none" stroke="#2bb24c" stroke-width="2"/>
    <path d="M45 48 v42" stroke="#fff" stroke-width="3" opacity="0.35"/>
    ${eye(52, 62, 5.5, 0.5, -0.5)}${eye(68, 62, 5.5, 0.5, -0.5)}
    <path d="M50 75 q10 10 20 0" fill="none" stroke="#fff" stroke-width="3"/>
    ${spark(22, 30, 0.9)}${spark(100, 44, 0.7)}${spark(98, 96, 0.6)}${spark(20, 90, 0.5)}` },

  { id: "hurley", label: "The Hurley", bg: "#4ade80", art: `
        <g transform="rotate(-32 56 64)">
      <rect x="51" y="8" width="12" height="64" rx="5" fill="#e8c48a"/>
      <rect x="51" y="8" width="12" height="20" rx="5" fill="#e63b2e"/>
      <path d="M51 14 l12 4 M51 20 l12 4" fill="none" stroke-width="2"/>
      <path d="M47 70 q-6 30 10 38 q22 6 24 -14 q0 -16 -18 -24z" fill="#e8c48a"/>
      <path d="M50 92 q12 10 30 4" fill="none" stroke="#9aa3ad" stroke-width="4"/>
      <path d="M58 80 q2 10 0 18" fill="none" stroke="#c49a5c" stroke-width="2"/>
    </g>
    <circle cx="96" cy="28" r="11" fill="#fffdf8"/>
    <path d="M87 24 q9 6 18 0 M87 32 q9 -6 18 0" fill="none" stroke="#e63b2e" stroke-width="2"/>
    <path d="M80 38 l-10 4 M84 44 l-8 8 M90 46 l-2 10" fill="none" stroke-width="3"/>
    ${spark(28, 30, 0.8)}` },

  { id: "jumper", label: "Christmas Jumper", bg: "#9be7ff", art: `
    <path d="M30 34 l18 -10 q12 8 24 0 l18 10 l18 28 l-14 8 l-8 -12 v52 h-52 v-52 l-8 12 l-14 -8z" fill="#e63b2e"/>
    <path d="M48 24 q12 10 24 0" fill="none"/>
    <path d="M38 58 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="#fff" stroke-width="3.5"/>
    <path d="M38 100 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="#2bb24c" stroke-width="3.5"/>
    <path d="M52 66 l-6 -8 M48 62 l-5 2 M68 66 l6 -8 M72 62 l5 2" fill="none" stroke="#8a5a2b" stroke-width="3"/>
    <circle cx="60" cy="76" r="10" fill="#a0673a"/>
    <circle cx="56" cy="73" r="1.8" fill="${INK}" stroke="none"/><circle cx="64" cy="73" r="1.8" fill="${INK}" stroke="none"/>
    <path d="M60 90 m-12 0 l-4 0 M60 90 m12 0 l4 0 M51 83 l-3 -3 M69 83 l3 -3" stroke="#ffd23f" stroke-width="2.5"/>
    <circle cx="60" cy="82" r="4.5" fill="#ff2d2d"/>
    <path d="M30 16 l4 -4 l4 4 l4 -4 M78 16 l4 -4 l4 4 l4 -4" fill="none" stroke-width="2.5"/>${flake(20, 92, 0.8)}${flake(100, 92, 0.8)}` },

  { id: "softday", label: "A Soft Day", bg: "#b9c6d2", art: `
    <circle cx="90" cy="34" r="12" fill="#ffd23f"/>
    <path d="M24 68 q-14 0 -14 -14 q0 -14 16 -14 q4 -18 24 -18 q14 -10 28 0 q20 -2 22 18 q14 2 14 14 q0 14 -14 14z" fill="#fffdf8"/>
    <path d="M42 50 q5 5 10 0 M68 50 q5 5 10 0" fill="none" stroke-width="3"/>
    <ellipse cx="40" cy="58" rx="5" ry="3" fill="#ff9ccc" stroke="none"/><ellipse cx="80" cy="58" rx="5" ry="3" fill="#ff9ccc" stroke="none"/>
    <path d="M52 58 q8 6 16 0" fill="none" stroke-width="3"/>
    <path d="M30 80 l-3 8 M44 86 l-3 8 M58 80 l-3 8 M72 88 l-3 8 M86 80 l-3 8 M36 100 l-3 8 M64 104 l-3 8 M92 98 l-3 8" stroke="#3b82c4" stroke-width="3"/>` },
  /* ---- the characters ---- */
  { id: "culchie", label: "The Culchie", bg: "#4ade80", art: `
    <path d="M-4 86 q30 -12 64 -2 q34 8 68 -6 V124 H-4z" fill="#2bb24c"/>
    ${shoulders("#6b5a3a")}
    <path d="M47 94 l13 14 l13 -14z" fill="#e63b2e"/><path d="M51 98 l18 0 M55 102 l10 0" fill="none" stroke="#fff" stroke-width="1.5"/>
    ${head("#f4c4a1")}
    <path d="M35 55 q0 -27 27 -27 q24 0 26 20 q12 2 14 9 q-34 6 -67 -2z" fill="#8a6a4a"/>
    <path d="M45 40 l4 10 M56 34 l3 12 M69 34 l1 12 M79 39 l-1 9" fill="none" stroke="#5e4630" stroke-width="2"/>
    ${eye(51, 64, 4.5)}${eye(69, 64, 4.5)}${blush(73)}
    <path d="M49 77 q11 11 22 0z" fill="${INK}"/><rect x="55" y="77" width="4.5" height="4" fill="#fff" stroke="none"/>
    ${line2("M68 81 l24 9", "#ecd25a", 2.5)}` },

  { id: "southsider", label: "The Southsider", bg: "#6ea8ff", art: `
    ${shoulders("#fffdf8")}
    <path d="M14 124 q4 -30 32 -32 l4 32z M106 124 q-4 -30 -32 -32 l-4 32z" fill="#1e3a6e"/>
    <path d="M48 93 l12 9 l12 -9 l-3 -5 l-9 7 l-9 -7z" fill="#ff9ccc"/>
    ${head("#f1bf95")}
    <path d="M36 56 q-4 -32 25 -33 q27 -1 28 23 q-10 -9 -23 -7 q-16 2 -30 17z" fill="#c99a5a"/>
    <rect x="41" y="29" width="16" height="9" rx="4" fill="${INK}"/><rect x="63" y="29" width="16" height="9" rx="4" fill="${INK}"/><path d="M57 33 h6" fill="none" stroke-width="2.5"/>
    <path d="M44 55 q6 -2 11 0 M64 51 q6 -3 12 0" fill="none" stroke-width="3"/>
    ${eye(50, 62, 4.2, 1)}${eye(70, 62, 4.2, 1)}
    <path d="M51 75 q10 5 18 -4" fill="none" stroke-width="3"/>
    <g transform="rotate(-8 96 100)"><path d="M85 88 h22 l-3 26 h-16z" fill="#fff"/><rect x="84" y="83" width="24" height="7" rx="2" fill="#c98a45"/>${word(96, 105, "OAT", 7.5, INK)}</g>` },

  { id: "northsider", label: "The Northsider", bg: "#ff8a3d", art: `
    ${shoulders("#a8adb5")}
    <path d="M40 112 h40 l5 14 h-50z" fill="#969ba3"/>
    <path d="M29 74 q-6 -48 31 -50 q37 2 31 50 q-6 16 -31 19 q-25 -3 -31 -19z" fill="#a8adb5"/>
    <ellipse cx="60" cy="68" rx="19" ry="21" fill="#e3a983"/>
    <path d="M40 54 q20 -10 40 0 l3 5 q-23 -5 -46 0z" fill="${INK}"/>
    <path d="M38 76 q-3 -32 22 -34 q25 2 22 34" fill="none" stroke-width="2.5"/>
    ${eye(53, 67, 4.2, 0.8)}<path d="M63 67 q4 3 9 0" fill="none" stroke-width="3"/>
    <path d="M51 77 q9 8 18 0" fill="none" stroke-width="3"/>
    <path d="M50 90 v16 M70 90 v16" fill="none" stroke-width="3"/><circle cx="50" cy="108" r="2.5" fill="#fff" stroke-width="2"/><circle cx="70" cy="108" r="2.5" fill="#fff" stroke-width="2"/>` },

  { id: "gaa", label: "The GAA Lad", bg: "#9be7ff", art: `
    ${shoulders("#7a1f3d")}
    <path d="M14 124 q2 -10 6 -16 h80 q4 6 6 16z" fill="#fff"/>
    <path d="M46 92 l14 9 l14 -9 l-2 7 l-12 7 l-12 -7z" fill="#fff"/>
    ${head("#f6d2b3", 62, 22, 24, false)}
    <ellipse cx="74" cy="76" rx="5" ry="3" fill="#8a6a4a" stroke="none" opacity="0.7"/>
    <path d="M44 58 l11 3 M76 58 l-11 3" fill="none" stroke-width="3"/>
    ${eye(51, 66, 4.2)}${eye(69, 66, 4.2)}
    <path d="M50 78 q10 9 20 0z" fill="${INK}"/><path d="M53 80 q7 3 14 0" fill="none" stroke="#9be7ff" stroke-width="3"/>
    ${line2("M39 62 q21 -6 42 0 M39 73 q21 6 42 0 M42 84 q18 9 36 0 M50 58 v30 M60 57 v34 M70 58 v30", "#c9ced6", 2.2)}
    <path d="M34 62 q-2 -36 26 -36 q28 0 26 36 l-5 2 q0 -27 -21 -27 q-21 0 -21 27z" fill="#2b4c9b"/>
    <path d="M36 64 v14 l7 5 M84 64 v14 l-7 5" fill="none" stroke-width="3"/>` },

  { id: "rugby", label: "The Rugby Lad", bg: "#2dd4bf", art: `
    <defs><clipPath id="rbj"><path d="M6 124 q0 -38 54 -38 q54 0 54 38z"/></clipPath></defs>
    <path d="M6 124 q0 -38 54 -38 q54 0 54 38z" fill="#e63b2e"/>
    <g clip-path="url(#rbj)" stroke="none" fill="#fff"><rect x="0" y="100" width="120" height="7"/><rect x="0" y="114" width="120" height="7"/></g>
    <path d="M6 124 q0 -38 54 -38 q54 0 54 38z" fill="none"/>
    <path d="M40 90 q0 -18 6 -22 h28 q6 4 6 22z" fill="#c98a5e"/>
    <path d="M38 92 l-6 -14 l20 8z M82 92 l6 -14 l-20 8z" fill="#fff"/>
    <circle cx="39" cy="58" r="7.5" fill="#c98a5e"/><path d="M36 54 q4 2 1 6 M40 60 q3 1 1 4" fill="none" stroke-width="2"/>
    <circle cx="81" cy="58" r="5" fill="#c98a5e"/>
    <ellipse cx="60" cy="56" rx="20" ry="22" fill="#c98a5e"/>
    <path d="M41 50 q1 -17 19 -17 q18 0 19 17 q-19 -7 -38 0z" fill="#2a1d14"/>
    <path d="M47 52 l9 1 M73 52 l-9 1" fill="none" stroke-width="3.5"/>
    ${eye(53, 58, 3.6)}${eye(67, 58, 3.6)}
    <path d="M51 67 h18 q-2 8 -9 8 q-7 0 -9 -8z" fill="#fff"/><path d="M60 67 v7" fill="none" stroke-width="1.5"/>` },

  { id: "gymbro", label: "The Gym Bro", bg: "#ff7eb6", art: `
    <path d="M42 96 Q20 104 13 86 Q9 72 18 60 L15 48 Q24 38 33 47 L31 60 Q31 70 28 76 Q36 70 46 84 Z" fill="#8d5a3b"/>
    <path d="M78 96 Q100 104 107 86 Q111 72 102 60 L105 48 Q96 38 87 47 L89 60 Q89 70 92 76 Q84 70 74 84 Z" fill="#8d5a3b"/>
    <path d="M28 124 q0 -36 32 -38 q32 2 32 38z" fill="#8d5a3b"/>
    <path d="M40 124 v-26 q4 -9 9 -9 q11 10 22 0 q5 0 9 9 v26z" fill="#fffdf8"/>
    <path d="M52 92 h16 v-12 h-16z" fill="#8d5a3b" stroke="none"/>
    <ellipse cx="60" cy="64" rx="15" ry="17" fill="#8d5a3b"/>
    <path d="M45.5 58 q2 -14 14.5 -14 q12.5 0 14.5 14z" fill="${INK}"/>
    <rect x="44.5" y="56" width="31" height="6" rx="2" fill="#e63b2e"/>
    ${eye(55, 67, 3.2)}${eye(65, 67, 3.2)}
    <path d="M53 74 h14 q-2 5 -7 5 q-5 0 -7 -5z" fill="#fff"/>
    <path d="M30 70 q4 -4 8 0 M82 70 q4 -4 8 0" fill="none" stroke-width="2"/>
    <path d="M78 52 q4 6 0 9 q-4 -3 0 -9z" fill="#9be7ff" stroke-width="2"/>
    ${spark(16, 28, 0.8)}${spark(104, 28, 0.8)}` },

  { id: "mammy", label: "The Mammy", bg: "#b794f6", art: `
    ${shoulders("#e8a0b4")}
    <path d="M48 94 l12 16 l12 -16z" fill="#fff"/><circle cx="46" cy="108" r="2" fill="${INK}" stroke="none"/><circle cx="74" cy="108" r="2" fill="${INK}" stroke="none"/>
    ${head("#f4c4a1")}
    ${[[38, 50], [44, 40], [53, 34], [63, 32], [73, 36], [80, 44], [84, 54], [36, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="#9b7a5a"/>`).join("")}
    <path d="M42 50 q18 -12 36 0" fill="#9b7a5a" stroke="none"/>
    <circle cx="51" cy="64" r="7.5" fill="#fff"/><circle cx="69" cy="64" r="7.5" fill="#fff"/><path d="M58.5 64 h3" fill="none" stroke-width="2.5"/>
    <circle cx="52" cy="64" r="2.8" fill="${INK}" stroke="none"/><circle cx="70" cy="64" r="2.8" fill="${INK}" stroke="none"/>
    <path d="M44 52 l10 -3 M66 50 l10 2" fill="none" stroke-width="3"/>
    <path d="M55 79 q5 -3 10 0" fill="none" stroke-width="3"/>
    <g transform="rotate(28 98 72)"><rect x="95" y="64" width="6" height="46" rx="3" fill="#d9a066"/><ellipse cx="98" cy="56" rx="9" ry="12" fill="#d9a066"/></g>` },

  { id: "erasmus", label: "Back from Erasmus", bg: "#ffd23f", art: `
    <circle cx="28" cy="32" r="13" fill="#ff8a3d"/>
    <path d="M28 12 v-6 M10 22 l-5 -3 M8 40 h-6" fill="none" stroke-width="2.5"/>
    ${shoulders("#f4efe6")}
    <path d="M48 93 l12 22 l12 -22z" fill="#d9a07a"/>
    <path d="M40 98 q6 10 4 22 M80 98 q-6 10 -4 22" fill="none" stroke-width="2"/>
    ${head("#d9a07a")}
    <path d="M37 56 q-5 -26 22 -28 q26 -1 25 23 q-6 -7 -12 -5 q-6 -7 -14 -2 q-11 -4 -21 12z" fill="#3a2a1e"/>
    <path d="M39 58 h18 q0 11 -9 11 q-8 0 -9 -11z M63 58 h18 q-1 11 -9 11 q-9 0 -9 -11z" fill="${INK}"/>
    <path d="M57 60 h6" fill="none" stroke-width="2.5"/><path d="M43 61 l4 -2 M67 61 l4 -2" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M51 77 q9 7 18 0" fill="none" stroke-width="3"/>
    <path d="M84 100 q2 -6 8 -6 h6 q6 0 6 6 l-3 14 h-14z" fill="#e63b2e"/><path d="M88 94 l-2 -10 M96 94 l3 -12" fill="none" stroke-width="2.5"/>` },
];

const BY_ID = Object.fromEntries(AVATARS.map((a) => [a.id, a]));
export const isAvatar = (id) => !!BY_ID[id];
export const avatarLabel = (id) => (BY_ID[id] ? BY_ID[id].label : "");
// The drawing as a standalone SVG document (square, full bleed)
export function avatarSvg(id) {
  const a = BY_ID[id]; if (!a) return "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><rect width="120" height="120" fill="${a.bg}"/><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${a.art}</g></svg>`;
}
// As a data: URL, safe inside url('…') and HTML attributes. Built once per picture.
const URLS = {};
export const avatarUrl = (id) => URLS[id] || (URLS[id] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(avatarSvg(id)).replace(/'/g, "%27"));
