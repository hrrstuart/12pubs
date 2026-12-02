// The state of you, pub by pub: the same person in a Christmas jumper, pristine at pub 1 and a wreck by pub 12.
// Shown wherever a pub is listed (the pub card, the plan, the recap route). Original drawings, full-bleed squares.
const INK = "#17171a", SKIN = "#f4c4a1", HAIR = "#6b4a2e", RED = "#e63b2e", GOLD = "#ffd23f";
const eye = (x, y, r = 4.5, dx = 0.8, dy = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + dy}" r="${(r * 0.5).toFixed(1)}" fill="${INK}" stroke="none"/>`;
const line2 = (d, c, w = 3) => `<path d="${d}" fill="none" stroke-width="${w + 2.5}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const word = (x, y, t, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="none">${t}</text>`;
const spark = (x, y, s = 1, c = "#fff") => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" fill="${c}" stroke-width="2"/>`;
const heart = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4 C-8 -2 -6 -9 0 -5 C6 -9 8 -2 0 4Z" fill="#ff7eb6" stroke-width="2"/>`;
const note = (x, y) => `<path d="M${x} ${y} v-11 l8 -2 v11" fill="none" stroke-width="2.5"/><ellipse cx="${x - 2.5}" cy="${y}" rx="3" ry="2.4" fill="${INK}" stroke="none"/><ellipse cx="${x + 5.5}" cy="${y - 2}" rx="3" ry="2.4" fill="${INK}" stroke="none"/>`;
const TINSEL = "M38 46 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5";

const EYES = {
  open: eye(51, 64) + eye(69, 64),
  happy: `<path d="M46 66 q5 -6 10 0 M64 66 q5 -6 10 0" fill="none" stroke-width="3"/>`,
  wink: eye(51, 64) + `<path d="M64 65 q5 3 10 0" fill="none" stroke-width="3"/>`,
  laugh: `<path d="M47 61 l7 3 l-7 3 M73 61 l-7 3 l7 3" fill="none" stroke-width="3"/>`,
  tired: eye(51, 65, 4.5, 0, 1) + eye(69, 65, 4.5, 0, 1) +
    `<path d="M46.5 65 a4.5 4.5 0 0 1 9 0z M64.5 65 a4.5 4.5 0 0 1 9 0z" fill="${SKIN}" stroke-width="2.5"/><path d="M47 72 q4 2 8 0 M65 72 q4 2 8 0" fill="none" stroke-width="2"/>`,
  gone: eye(51, 65, 4.5, 0, 1) + `<path d="M46.5 65 a4.5 4.5 0 0 1 9 0z" fill="${SKIN}" stroke-width="2.5"/><path d="M64 66 q5 3 10 0 M47 72 q4 2 8 0" fill="none" stroke-width="2.5"/>`,
  spiral: [51, 69].map((x) => `<circle cx="${x}" cy="64" r="5.5" fill="#fff"/><path d="M${x} 64 a1.4 1.4 0 1 1 1.4 1.4 a2.8 2.8 0 1 1 -2.8 -2.8 a4.2 4.2 0 1 1 4.2 4.2" fill="none" stroke-width="1.8"/>`).join(""),
};
const MOUTHS = {
  smile: `<path d="M52 76 q8 7 16 0" fill="none" stroke-width="3"/>`,
  grin: `<path d="M50 75 q10 10 20 0z" fill="${INK}"/><path d="M53 76 h14 v2.5 h-14z" fill="#fff" stroke="none"/>`,
  laugh: `<path d="M49 74 q11 15 22 0z" fill="${INK}"/><path d="M55 82 q5 -4 10 0 q-5 3 -10 0z" fill="#ff7eb6" stroke="none"/>`,
  sing: `<ellipse cx="60" cy="78" rx="4.5" ry="5.5" fill="${INK}"/>`,
  sip: `<circle cx="61" cy="78" r="2.5" fill="${INK}"/>`,
  chew: `<path d="M53 77 q7 4 14 0" fill="none" stroke-width="3"/>`,
  wavy: `<path d="M51 78 q3 -3 6 0 t6 0 t6 0" fill="none" stroke-width="3"/>`,
  wavyopen: `<path d="M51 76 q4 -3 9 0 q5 3 9 0 q-1 8 -9 8 q-8 0 -9 -8z" fill="${INK}"/>`,
  triumph: `<path d="M47 74 q13 15 26 0z" fill="${INK}"/><path d="M51 75 h7 v3 h-7z M62 75 h7 v3 h-7z" fill="#fff" stroke="none"/>`,
};
const TUFTS = [
  "",
  `<path d="M48 42 l-4 -10 l9 6z M68 40 l6 -9 l0 10z" fill="${HAIR}"/>`,
  `<path d="M40 50 l-10 -4 l8 9z M80 48 l11 -3 l-7 10z" fill="${HAIR}"/>`,
  `<path d="M57 39 l-1 -13 l7 11z M84 58 l11 2 l-9 6z M36 60 l-11 3 l9 5z M44 44 l-9 -9 l11 4z" fill="${HAIR}"/>`,
];

// How you look at each pub (0 = pub 1)
const STAGES = [
  { hat: 0, hair: 0, eyes: "open", mouth: "smile", cheeks: 0, extra: "fresh" },
  { hat: 8, hair: 0, eyes: "open", mouth: "grin", cheeks: 0.35 },
  { hat: 16, hair: 1, eyes: "happy", mouth: "laugh", cheeks: 0.55 },
  { hat: 14, hair: 1, eyes: "open", mouth: "sip", cheeks: 0.45, prop: "water" },
  { hat: 26, hair: 1, eyes: "happy", mouth: "sing", cheeks: 0.75, tinsel: "scarf", extra: "notes" },
  { hat: 36, hair: 2, eyes: "wink", mouth: "grin", cheeks: 0.9, tinsel: "scarf", tilt: 4 },
  { hat: 48, hair: 2, eyes: "laugh", mouth: "laugh", cheeks: 1, tinsel: "scarf", tilt: -5, extra: "hearts" },
  { hat: 48, hair: 2, eyes: "happy", mouth: "chew", cheeks: 0.9, tinsel: "scarf", stains: 1, prop: "chips" },
  { hat: "droop", hair: 3, eyes: "tired", mouth: "wavy", cheeks: 1, tinsel: "scarf", stains: 2, tilt: 6 },
  { hat: null, hair: 3, eyes: "gone", mouth: "wavy", cheeks: 1, tinsel: "head", stains: 2, tilt: -7, extra: "hic" },
  { hat: null, hair: 3, eyes: "spiral", mouth: "wavyopen", cheeks: 1, stains: 2, tilt: 8, extra: "dizzy", inside: true },
  { hat: null, hair: 3, eyes: "laugh", mouth: "triumph", cheeks: 1, tinsel: "crown", stains: 2, tilt: -3, prop: "medal", extra: "confetti" },
];
export const PUB_LOOK = ["Fresh as a daisy", "Grand", "Giddy", "Hydrating", "Singing", "Loose", "Loves yous all", "Soakage", "Wobbling", "Hiccups", "Seeing stars", "Survived"];

function hat(h) {
  if (h === null) return "";
  const t = h === "droop" ? "translate(6 16) rotate(58 60 46)" : `rotate(${h} 60 46)`;
  return `<g transform="${t}"><path d="M40 44 Q46 16 70 14 Q86 14 90 30 L80 34 Q76 24 70 26 Q74 34 80 44 Z" fill="${RED}"/>` +
    `<circle cx="90" cy="32" r="6" fill="#fff"/><rect x="36" y="39" width="48" height="10" rx="5" fill="#fff"/></g>`;
}

function art(i) {
  const s = STAGES[Math.max(0, Math.min(11, i))];
  const jumper = s.inside ? "#f2958c" : RED;
  let out = "";
  // behind
  if (s.extra === "fresh") out += spark(24, 34) + spark(98, 30, 0.8) + spark(100, 76, 0.6);
  if (s.extra === "confetti") out += [[20, 30, "#ff7eb6", 20], [32, 18, "#6ea8ff", -30], [92, 20, "#4ade80", 40], [104, 40, "#fff", -10], [16, 56, GOLD, 60], [100, 64, "#b794f6", 15]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="7" height="4" rx="1" fill="${c}" stroke-width="1.5" transform="rotate(${r} ${x} ${y})"/>`).join("");
  // body
  out += `<path d="M14 124 q4 -32 46 -32 q42 0 46 32z" fill="${jumper}"/>`;
  out += `<path d="M22 113 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="#fff" stroke-width="3"/>`;
  if (s.inside) out += `<path d="M34 100 v24 M86 100 v24" fill="none" stroke-width="2" stroke-dasharray="3 3"/>`;
  if (s.stains >= 1) out += `<path d="M72 102 q5 -4 8 1 q2 5 -4 6 q-6 0 -4 -7z" fill="#8a5a2b" stroke="none"/>`;
  if (s.stains >= 2) out += `<path d="M40 104 q4 -3 7 1 q1 4 -3 5 q-5 0 -4 -6z M54 118 q3 -2 5 1 q0 3 -3 3 q-3 0 -2 -4z" fill="#8a5a2b" stroke="none"/>`;
  out += `<rect x="52" y="82" width="16" height="14" fill="${SKIN}"/>`;
  if (s.inside) out += `<rect x="63" y="91" width="9" height="8" fill="#fff" stroke-width="2"/>`;
  out += `<path d="M47 94 q13 9 26 0" fill="none"/>`;
  if (s.tinsel === "scarf") out += line2("M38 94 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l4 4", GOLD, 3.5);
  // head (wobbles more as the night goes on)
  let h = `<circle cx="38" cy="66" r="6" fill="${SKIN}"/><circle cx="82" cy="66" r="6" fill="${SKIN}"/>`;
  h += `<ellipse cx="60" cy="64" rx="22" ry="24" fill="${SKIN}"/>`;
  h += `<path d="M38 60 q-2 -24 22 -24 q24 0 22 24 q-6 -12 -22 -12 q-16 0 -22 12z" fill="${HAIR}"/>`;
  for (let k = 1; k <= s.hair; k++) h += TUFTS[k];
  if (s.extra === "fresh") h += `<path d="M46 42 q6 -4 12 -3" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  if (s.cheeks) h += `<g opacity="${s.cheeks}" stroke="none"><ellipse cx="43" cy="73" rx="5.5" ry="3.5" fill="#ff6b6b"/><ellipse cx="77" cy="73" rx="5.5" ry="3.5" fill="#ff6b6b"/></g>`;
  h += EYES[s.eyes] + MOUTHS[s.mouth];
  if (s.prop === "chips") h += `<rect x="60" y="74" width="5" height="16" rx="1.5" fill="${GOLD}" transform="rotate(-62 62 77)"/>`;
  h += hat(s.hat);
  if (s.tinsel === "head") h += line2(TINSEL, GOLD, 3.5);
  if (s.tinsel === "crown") h += line2(TINSEL, GOLD, 3.5) + spark(60, 30, 1, GOLD);
  out += s.tilt ? `<g transform="rotate(${s.tilt} 60 72)">${h}</g>` : h;
  // in front
  if (s.prop === "water") out += line2("M84 82 L65 78", "#ff6b6b", 2.5) + `<path d="M75 82 h18 l-2 24 h-14z" fill="#d6f3ff"/><path d="M76.5 90 h15" fill="none" stroke="#6ea8ff" stroke-width="2"/>${word(84, 101, "H2O", 6, "#3b82c4")}<circle cx="84" cy="110" r="6" fill="${SKIN}"/>`;
  if (s.prop === "chips") out += `<g transform="rotate(8 88 104)">${[78, 84, 90, 96].map((x, k) => `<rect x="${x}" y="${84 + (k % 2) * 4}" width="5" height="18" rx="1.5" fill="${GOLD}" transform="rotate(${(k - 1.5) * 8} ${x + 2} 100)"/>`).join("")}<path d="M74 96 h28 l-4 24 h-20z" fill="#fff"/><path d="M80 96 l2 24 M88 96 v24 M96 96 l-2 24" fill="none" stroke="${RED}" stroke-width="3"/><path d="M74 96 h28 l-4 24 h-20z" fill="none"/></g>`;
  if (s.prop === "medal") out += line2("M48 92 L60 106 L72 92", "#2bb24c", 4) + `<circle cx="60" cy="110" r="10" fill="${GOLD}"/>${word(60, 114, "12", 10, INK)}`;
  if (s.extra === "notes") out += note(92, 32) + note(20, 46);
  if (s.extra === "hearts") out += heart(96, 34, 1.3) + heart(22, 44) + heart(102, 56, 0.8);
  if (s.extra === "hic") out += `<circle cx="96" cy="34" r="11" fill="#fff"/>${word(96, 37.5, "hic", 9, INK)}<circle cx="86" cy="50" r="3" fill="#fff" stroke-width="2"/><circle cx="20" cy="44" r="7" fill="#fff" stroke-width="2.5"/>`;
  if (s.extra === "dizzy") out += `<ellipse cx="60" cy="34" rx="30" ry="7" fill="none" stroke-width="2" stroke-dasharray="4 5"/>` + spark(32, 34, 0.9, GOLD) + spark(60, 26, 0.9, GOLD) + spark(88, 34, 0.9, GOLD);
  return out;
}

// The drawing for pub i (0-11) on a background (the pub's colour), as a standalone SVG
export function pubSvg(i, bg = "#ff8a3d") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><rect width="120" height="120" fill="${bg}"/><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${art(i)}</g></svg>`;
}
const URLS = {};
export const pubUrl = (i, bg) => URLS[i + bg] || (URLS[i + bg] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pubSvg(i, bg)).replace(/'/g, "%27"));
