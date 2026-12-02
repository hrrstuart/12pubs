// The state of you, pub by pub: the same person in a Christmas jumper, pristine at pub 1 and a wreck by pub 12.
// Shown wherever a pub is listed (the pub card, the plan, the recap route). Original drawings, full-bleed squares.
import { INK, shade, SKIN, HAIR, HATS, person } from "./rig.js";
const RED = "#e63b2e", GOLD = "#ffd23f";
const line2 = (d, c, w = 3) => `<path d="${d}" fill="none" stroke-width="${w + 2.5}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const word = (x, y, t, size, fill) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="none">${t}</text>`;
const heart = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4 C-8 -2 -6 -9 0 -5 C6 -9 8 -2 0 4Z" fill="#ff7eb6" stroke-width="2"/>`;
const note = (x, y) => `<path d="M${x} ${y} v-11 l8 -2 v11" fill="none" stroke-width="2.4"/><ellipse cx="${x - 2.5}" cy="${y}" rx="3" ry="2.4" fill="${INK}" stroke="none"/><ellipse cx="${x + 5.5}" cy="${y - 2}" rx="3" ry="2.4" fill="${INK}" stroke="none"/>`;
const star = (x, y, s = 1, c = "#fff") => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" fill="${c}" stroke-width="2"/>`;
const TINSEL = "M38 36 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5";
const MESS = [ // hair coming loose as the night goes on
  "",
  `<path d="M49 27 l-3 -9 l8 6z M67 26 l5 -8 l0 9z" fill="${HAIR.brown}"/>`,
  `<path d="M40 40 l-9 -5 l9 1z M80 38 l10 -4 l-7 8z" fill="${HAIR.brown}"/>`,
  `<path d="M57 25 l-1 -11 l6 9z M83 50 l10 1 l-9 5z M37 50 l-10 2 l9 4z M43 31 l-9 -7 l11 3z" fill="${HAIR.brown}"/>`,
];

// How you look at each pub (0 = pub 1)
const STAGES = [
  { hat: 0, hair: 0, eyes: "dot", brows: "flat", mouth: "smile", cheeks: 0, extra: "fresh" },
  { hat: 5, hair: 0, eyes: "dot", brows: "up", mouth: "grin", cheeks: 0.3 },
  { hat: 10, hair: 1, eyes: "happy", brows: "up", mouth: "laugh", cheeks: 0.5 },
  { hat: 8, hair: 1, eyes: "dot", brows: "flat", mouth: "sip", cheeks: 0.4, prop: "water" },
  { hat: 14, hair: 1, eyes: "happy", brows: "up", mouth: "o", cheeks: 0.65, tinsel: "scarf", extra: "notes" },
  { hat: 18, hair: 2, eyes: "wink", brows: "one", mouth: "grin", cheeks: 0.8, tinsel: "scarf", tilt: 4 },
  { hat: 24, hair: 2, eyes: "laugh", brows: "up", mouth: "laugh", cheeks: 0.95, tinsel: "scarf", tilt: -5, extra: "hearts" },
  { hat: 24, hair: 2, eyes: "happy", brows: "up", mouth: "chew", cheeks: 0.85, tinsel: "scarf", stains: 1, prop: "chips" },
  { hat: "droop", hair: 3, eyes: "tired", brows: "worried", mouth: "wavy", cheeks: 1, tinsel: "scarf", stains: 2, tilt: 6 },
  { hat: null, hair: 3, eyes: "gone", brows: "worried", mouth: "wavy", cheeks: 1, tinsel: "head", stains: 2, tilt: -7, extra: "hic" },
  { hat: null, hair: 3, eyes: "spiral", brows: "worried", mouth: "wavyopen", cheeks: 1, stains: 2, tilt: 8, extra: "dizzy", inside: true },
  { hat: null, hair: 3, eyes: "laugh", brows: "up", mouth: "triumph", cheeks: 1, tinsel: "crown", stains: 2, tilt: -3, prop: "medal", extra: "confetti" },
];
export const PUB_LOOK = ["Fresh as a daisy", "Grand", "Giddy", "Hydrating", "Singing", "Loose", "Loves yous all", "Soakage", "Wobbling", "Hiccups", "Seeing stars", "Survived"];

function art(i) {
  const s = STAGES[Math.max(0, Math.min(11, i))];
  let behind = "", top = "", front = "", neckwear = "";
  if (s.extra === "fresh") behind += star(24, 34) + star(98, 30, 0.8);
  if (s.extra === "confetti") behind += [[20, 30, "#ff7eb6", 20], [32, 18, "#6ea8ff", -30], [92, 20, "#4ade80", 40], [104, 40, "#fff", -10], [16, 56, GOLD, 60], [100, 64, "#b794f6", 15]].map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="7" height="4" rx="1" fill="${c}" stroke-width="1.5" transform="rotate(${r} ${x} ${y})"/>`).join("");
  if (s.stains >= 1) neckwear += `<path d="M72 104 q5 -4 8 1 q2 5 -4 6 q-6 0 -4 -7z" fill="#8a5a2b" stroke="none"/>`;
  if (s.stains >= 2) neckwear += `<path d="M40 106 q4 -3 7 1 q1 4 -3 5 q-5 0 -4 -6z M54 118 q3 -2 5 1 q0 3 -3 3 q-3 0 -2 -4z" fill="#8a5a2b" stroke="none"/>`;
  if (s.inside) neckwear += `<path d="M34 102 v22 M86 102 v22" fill="none" stroke-width="2" stroke-dasharray="3 3"/><rect x="63" y="92" width="9" height="8" fill="#fff" stroke-width="2"/>`;
  if (s.tinsel === "scarf") neckwear += line2("M38 95 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l5 4 l5 -4 l4 4", GOLD, 3.5);
  if (s.hat === null || s.hat === "droop") top += MESS.slice(1, s.hair + 1).join("");
  if (s.extra === "fresh") top += `<path d="M47 30 q6 -4 12 -3" fill="none" stroke="#fff" stroke-width="2.4"/>`;
  if (s.hat !== null) top += `<g transform="${s.hat === "droop" ? "translate(5 9) rotate(30 60 44)" : `rotate(${s.hat} 60 44)`}">${HATS.santa()}</g>`;
  if (s.tinsel === "head") top += line2(TINSEL, GOLD, 3.5);
  if (s.tinsel === "crown") top += line2(TINSEL, GOLD, 3.5) + star(60, 21, 1, GOLD);
  if (s.prop === "chips") top += `<rect x="61" y="69" width="5" height="16" rx="1.5" fill="${GOLD}" transform="rotate(-62 63 72)"/>`;
  if (s.prop === "water") front += line2("M84 80 L64 73", "#ff6b6b", 2.5) + `<path d="M75 82 h18 l-2 24 h-14z" fill="#d6f3ff"/><path d="M76.5 90 h15" fill="none" stroke="#6ea8ff" stroke-width="2"/>${word(84, 101, "H2O", 6, "#3b82c4")}<circle cx="84" cy="110" r="6" fill="${SKIN.fair}"/>`;
  if (s.prop === "chips") front += `<g transform="rotate(8 88 104)">${[78, 84, 90, 96].map((x, k) => `<rect x="${x}" y="${84 + (k % 2) * 4}" width="5" height="18" rx="1.5" fill="${GOLD}" transform="rotate(${(k - 1.5) * 8} ${x + 2} 100)"/>`).join("")}<path d="M74 96 h28 l-4 24 h-20z" fill="#fff"/><path d="M80 96 l2 24 M88 96 v24 M96 96 l-2 24" fill="none" stroke="${RED}" stroke-width="3"/><path d="M74 96 h28 l-4 24 h-20z" fill="none"/></g>`;
  if (s.prop === "medal") front += line2("M48 92 L60 106 L72 92", "#2bb24c", 4) + `<circle cx="60" cy="110" r="10" fill="${GOLD}"/>${word(60, 114, "12", 10, INK)}`;
  if (s.extra === "notes") front += note(94, 30) + note(20, 46);
  if (s.extra === "hearts") front += heart(96, 32, 1.3) + heart(22, 44) + heart(102, 56, 0.8);
  if (s.extra === "hic") front += `<circle cx="96" cy="30" r="11" fill="#fff"/>${word(96, 33.5, "hic", 9, INK)}<circle cx="86" cy="46" r="3" fill="#fff" stroke-width="2"/><circle cx="20" cy="44" r="7" fill="#fff" stroke-width="2.5"/>`;
  if (s.extra === "dizzy") front += `<ellipse cx="60" cy="24" rx="30" ry="7" fill="none" stroke-width="2" stroke-dasharray="4 5"/>` + star(32, 24, 0.9, GOLD) + star(60, 16, 0.9, GOLD) + star(88, 24, 0.9, GOLD);
  return person({ skin: SKIN.fair, hair: ["crop", HAIR.brown], outfit: ["jumper", { c: s.inside ? "#f2958c" : RED }], eyes: s.eyes, brows: s.brows, mouth: s.mouth,
    cheeks: s.cheeks, tilt: s.tilt, behind, top, front, neckwear });
}

// The drawing for pub i (0-11) on a background (the pub's colour), as a standalone SVG
export function pubSvg(i, bg = "#ff8a3d") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><rect width="120" height="120" fill="${bg}"/><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${art(i)}</g></svg>`;
}
const URLS = {};
export const pubUrl = (i, bg) => URLS[i + bg] || (URLS[i + bg] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pubSvg(i, bg)).replace(/'/g, "%27"));
