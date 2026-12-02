// The character kit: one head, one set of features, interchangeable hair, outfits, hats and props.
// Every person in the app is built from these parts, so they share a hand, not a template.
// Coordinates are a 120×120 square; the art is cropped to a circle of radius ~56 around (60,60).
export const INK = "#17171a";

// Lighten (f > 0) or darken (f < 0) a hex colour
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
  return "#" + ch.map((c) => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f).toString(16).padStart(2, "0")).join("");
}
export const SKIN = { pale: "#f6d5bd", fair: "#f0c3a0", tan: "#e0a679", olive: "#c98b5e", brown: "#9a633f", deep: "#6b4229" };
export const HAIR = { black: "#22201f", brown: "#5a3c26", chestnut: "#7a4a2a", auburn: "#a4492b", ginger: "#c9692d", blond: "#e3b65c", grey: "#b8b2aa", white: "#e9e6e0" };

const noStroke = 'stroke="none"';
const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, w = 2.6, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;

/* ---------- body ---------- */
const TORSO = "M12 124 C14 102 33 92 60 92 C87 92 106 102 108 124Z";
const TORSO_BIG = "M6 124 C6 100 30 89 60 89 C90 89 114 100 114 124Z";
const neck = (skin) => p("M52 72 H68 V97 H52Z", skin) + p("M52.5 76 H67.5 V82 Q60 87 52.5 82Z", shade(skin, -0.14), noStroke);
const ears = (skin) => p("M43 49 C30 46.5 30 68.5 44 66", skin) + p("M77 49 C90 46.5 90 68.5 76 66", skin) +
  line("M39.6 53.6 C35.8 55.6 36.2 60.6 40 62 M80.4 53.6 C84.2 55.6 83.8 60.6 80 62", 1.7, shade(skin, -0.32));
const HEAD = "M40 54 C40 38 49 29.5 60 29.5 C71 29.5 80 38 80 54 C80 71 71.5 82.5 60 82.5 C48.5 82.5 40 71 40 54Z";
const head = (skin) => p(HEAD, skin) + p("M73.5 70 C70 77 65 80.5 60 81 C66 82.5 74 78 77.5 68Z", shade(skin, -0.1), noStroke);

/* ---------- face ---------- */
const dotEye = (x, y = 58) => `<ellipse cx="${x}" cy="${y}" rx="2.7" ry="3.3" fill="${INK}" ${noStroke}/><circle cx="${x + 0.9}" cy="${y - 1.2}" r="0.95" fill="#fff" ${noStroke}/>`;
export const EYES = {
  dot: () => dotEye(52) + dotEye(68),
  smug: (s) => dotEye(52, 58.6) + dotEye(68, 58.6) + `<rect x="48.6" y="54" width="7" height="4.2" fill="${s}" ${noStroke}/><rect x="64.6" y="54" width="7" height="4.2" fill="${s}" ${noStroke}/>` + line("M48.6 58.2 H55.6 M64.6 58.2 H71.6", 2.4),
  happy: () => line("M48.5 59.5 Q52 55 55.5 59.5 M64.5 59.5 Q68 55 71.5 59.5", 2.6),
  wink: () => dotEye(52) + line("M64.5 58.5 Q68 61.5 71.5 58.5", 2.6),
  look: () => dotEye(53.5) + dotEye(69.5),
  laugh: () => line("M48.6 55.4 L55 58.4 L48.6 61.4 M71.4 55.4 L65 58.4 L71.4 61.4", 2.6),
  tired: (s) => dotEye(52, 59) + dotEye(68, 59) + `<rect x="48.6" y="54.4" width="7" height="4.4" fill="${s}" ${noStroke}/><rect x="64.6" y="54.4" width="7" height="4.4" fill="${s}" ${noStroke}/>` +
    line("M48.6 58.6 H55.6 M64.6 58.6 H71.6", 2.4) + line("M49 64.6 Q52 66 55 64.6 M65 64.6 Q68 66 71 64.6", 1.6, shade(s, -0.3)),
  gone: (s) => dotEye(52, 59) + `<rect x="48.6" y="54.4" width="7" height="4.4" fill="${s}" ${noStroke}/>` + line("M48.6 58.6 H55.6", 2.4) + line("M64.5 58.5 Q68 61.5 71.5 58.5", 2.6),
  spiral: () => [52, 68].map((x) => `<circle cx="${x}" cy="58" r="4.6" fill="#fff" stroke-width="2"/>` + line(`M${x} 58 a1.2 1.2 0 1 1 1.2 1.2 a2.4 2.4 0 1 1 -2.4 -2.4 a3.4 3.4 0 1 1 3.4 3.4`, 1.4)).join(""),
};
export const BROWS = {
  flat: line("M48 51.5 L55.5 51 M64.5 51 L72 51.5", 2.8),
  up: line("M48 51 Q52 48.5 55.5 50 M64.5 50 Q68 48.5 72 51", 2.8),
  one: line("M48 51.5 L55.5 51 M64.5 48.6 Q68.5 46.2 72.2 48.6", 2.8),
  cross: line("M48 49.5 L55.5 52 M72 49.5 L64.5 52", 2.8),
  worried: line("M48 51 Q52 51 55.5 48.5 M64.5 48.5 Q68 51 72 51", 2.8),
};
const NOSE = line("M60.4 60.5 Q57.4 66 60.8 67", 2.4);
export const MOUTHS = {
  smile: line("M54.5 71.2 Q60 75.8 65.5 71.2", 2.7),
  grin: p("M53 69.8 H67 Q66 77.3 60 77.3 Q54 77.3 53 69.8Z", INK) + p("M54.6 70.3 H65.4 V72.6 H54.6Z", "#fff", noStroke),
  smirk: line("M55 72.4 Q61 73.8 65.5 69.8", 2.7),
  flat: line("M55.5 72.4 H64.5", 2.7),
  laugh: p("M53.4 69.6 Q60 81.5 66.6 69.6Z", INK) + p("M56.4 75.6 Q60 72.6 63.6 75.6 Q60 78.4 56.4 75.6Z", "#ff8aa8", noStroke),
  o: `<ellipse cx="60" cy="73" rx="3.4" ry="4.2" fill="${INK}"/>`,
  purse: line("M57 72.6 Q60 70.6 63 72.6", 2.7),
  sip: `<circle cx="61" cy="72.6" r="2.2" fill="${INK}"/>`,
  chew: line("M55 72 Q60 74.6 65 72", 2.7),
  wavy: line("M54 72.6 q2 -2.2 4 0 t4 0 t4 0", 2.6),
  wavyopen: p("M54 70.6 q3 -2.4 6 0 q3 2.4 6 0 q-0.6 6.4 -6 6.4 q-5.4 0 -6 -6.4Z", INK),
  none: "",
  triumph: p("M51.6 69 Q60 82.6 68.4 69Z", INK) + p("M54 69.6 H59 V72 H54Z M61 69.6 H66 V72 H61Z", "#fff", noStroke),
};
const cheeks = (o = 0.35) => `<g opacity="${o}" ${noStroke}><ellipse cx="46.6" cy="66.5" rx="4.2" ry="2.7" fill="#ff7272"/><ellipse cx="73.4" cy="66.5" rx="4.2" ry="2.7" fill="#ff7272"/></g>`;
const freckles = (s) => [[47, 63], [50, 65], [45, 66], [73, 63], [70, 65], [75, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.8" fill="${shade(s, -0.35)}" ${noStroke}/>`).join("");
const stubble = () => p("M43.5 64 C45.5 77 53 82.5 60 82.5 C67 82.5 74.5 77 76.5 64 C72.5 73 66.5 77.6 60 77.6 C53.5 77.6 47.5 73 43.5 64Z", INK, `opacity="0.13" ${noStroke}`);
const tache = (c) => p("M50.6 69.4 Q53 63.8 60 64.6 Q67 63.8 69.4 69.4 Q64.6 71.8 60 69.8 Q55.4 71.8 50.6 69.4Z", c, 'stroke-width="1.8"') + line("M56 66.6 Q58 66 59.4 67 M64 66.6 Q62 66 60.6 67", 1.2, shade(c, -0.3));
const beard = (c) => p("M40.5 56 C40 76 49 89 60 89 C71 89 80 76 79.5 56 C77.5 64 74 68 69 69.5 Q60 65.5 51 69.5 C46 68 42.5 64 40.5 56Z", c) +
  line("M50 80 Q52 83 55 84 M70 80 Q68 83 65 84", 1.8, shade(c, 0.25));

/* ---------- hair (front pieces sit on the skull and overlap its edge, so there's never a gap) ---------- */
const hl = (d, c) => line(d, 2.4, shade(c, 0.32)); // a highlight strand
export const HAIRS = {
  crop: (c) => p("M38.5 54 C36 34 46 24.5 60 24.5 C74 24.5 84 34 81.5 54 C80.5 47 78 42.5 74.5 40.5 C67 44 53 44 45.5 40.5 C42 42.5 39.5 47 38.5 54Z", c) + hl("M47 31 Q55 27 64 28", c),
  quiff: (c) => p("M38.5 55 C34.5 33 46 20.5 62 21 C77.5 21.5 87 32 81.5 54 C80.5 46.5 77 40.5 72 38.5 C63 42 51.5 41 44.8 44.2 C41.6 46.6 39.6 50.2 38.5 55Z", c) +
    p("M44 37 C47 26 58 19.5 70 21.5 C62 22.5 54 27 49.5 36Z", shade(c, 0.22), noStroke) + hl("M52 28 Q61 23.5 72 25.5", c),
  fade: (c) => p("M40.3 51 C40 36.5 49 28.6 60 28.6 C71 28.6 80 36.5 79.7 51 C78.6 45 75 40.5 69 39.4 C64 38.6 56 38.6 51 39.4 C45 40.5 41.4 45 40.3 51Z", c) +
    p("M40.4 51 C40.2 47 40.6 44 41.5 41.6 L44 45 C42.4 47 41.2 49 40.4 51Z M79.6 51 C79.8 47 79.4 44 78.5 41.6 L76 45 C77.6 47 78.8 49 79.6 51Z", shade(c, 0.45), noStroke),
  short: (c) => p("M39.4 51 C38.6 34 48 25.8 60 25.8 C72 25.8 81.4 34 80.6 51 C78.6 44.4 74.6 40.4 67 39.2 C62 38.4 58 38.4 53 39.2 C45.4 40.4 41.4 44.4 39.4 51Z", c) + hl("M50 30 Q58 27.4 66 29", c),
  curtains: (c) => p("M38.5 57 C35.5 34 46 23.6 60 23.6 C74 23.6 84.5 34 81.5 57 C80.5 48.5 76.5 42.4 70 40 C66 41 62 44 60 48 C58 44 54 41 50 40 C43.5 42.4 39.5 48.5 38.5 57Z", c) + line("M60 26 V46", 2, shade(c, -0.3)),
  spiky: (c) => p("M38 57 C35 33 46 23 60 23 C75 23 86 33 82 57 L78.6 46.5 L75.4 52 L72.6 42.4 L67.4 48 L64.4 41.4 L59.6 46.6 L56 41.4 L51.4 47 L48.2 42.4 L45 50 L42 45.4Z", c) + hl("M50 29 Q58 25.6 67 27.6", c),
  bald: (c) => p("M38.6 59 C37.2 49.5 39.6 43.6 44.6 40.6 C43.2 46.6 43.4 52.6 42.6 59Z", c) + p("M81.4 59 C82.8 49.5 80.4 43.6 75.4 40.6 C76.8 46.6 76.6 52.6 77.4 59Z", c) +
    line("M52.5 31.6 Q60 29.2 67.6 31.6", 2.2, c) + `<ellipse cx="53" cy="36" rx="4" ry="2" fill="#fff" opacity="0.5" ${noStroke}/>`,
  sidepart: (c) => p("M39.6 54 C37.6 34.5 48 26 60.5 26 C73 26 82.4 34.5 80.4 54 C78.6 45 73.4 39.2 64 37.4 C56 38.6 47 44 39.6 54Z", c) + hl("M56 30 Q65 28.4 73 32", c),
  curls: (c) => {
    const pts = [[38, 60], [37.5, 50], [41, 41], [47.6, 34], [55.6, 29.6], [64.4, 29.6], [72.4, 34], [79, 41], [82.5, 50], [82, 60], [50, 40], [60, 36.6], [70, 40]];
    return pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.6" fill="${c}"/>`).join("") + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.8" fill="${c}" ${noStroke}/>`).join("") +
      [[44, 46], [56, 35], [66, 35], [76, 46]].map(([x, y]) => line(`M${x - 2.4} ${y} a2.4 2.4 0 1 1 2.4 2.4`, 1.8, shade(c, -0.3))).join("");
  },
  long: (c) => p("M39.6 56 C37.6 35 47.6 26 60 26 C72.4 26 82.4 35 80.4 56 C78 46.6 72.6 40.4 64.6 38.6 C62.6 42.6 59.6 44.4 56.6 45 C51.6 46 44.6 49.6 39.6 56Z", c) + hl("M62 30 Q70 30 75 35", c),
  middle: (c) => p("M39.6 60 C37.6 36 47.6 26 60 26 C72.4 26 82.4 36 80.4 60 C79.4 49 74.4 41.6 66.6 39.6 C63.6 40.6 61.4 43 60 46.6 C58.6 43 56.4 40.6 53.4 39.6 C45.6 41.6 40.6 49 39.6 60Z", c) + hl("M64 30 Q71 31 75 36", c),
};
HAIRS.moptop = (c) => // the GAA fringe: a full mop on top, cut straight across the brow, tight sides
  p("M40.4 52 C40 47 40.6 44 41.6 41.6 L44.6 46 C42.8 48 41.4 50 40.4 52Z M79.6 52 C80 47 79.4 44 78.4 41.6 L75.4 46 C77.2 48 78.6 50 79.6 52Z", shade(c, 0.4), noStroke) +
  p("M39.6 47 C36.6 30 46.6 20.6 60 20.6 C73.4 20.6 83.4 30 80.4 47 C79 48.4 77.6 48.6 76.2 47.2 L73.4 49.6 L70.4 47 L67 49.8 L63.6 47.2 L60 50 L56.4 47.2 L53 49.8 L49.6 47 L46.6 49.6 L43.8 47.2 C42.4 48.6 41 48.4 39.6 47Z", c) +
  hl("M47 28 Q55 23.6 64 25", c) + line("M52 34 L50 46 M60 32 V48 M68 34 L70 46", 1.6, shade(c, -0.25));

// pieces that go behind the head
export const BACKHAIR = {
  long: (c) => p("M37.5 56 C35 34 46 25 60 25 C74 25 85 34 82.5 56 L86 94 C80 99.5 70 97.4 68.6 92 L51.4 92 C50 97.4 40 99.5 34 94Z", shade(c, -0.12)),
  mullet: (c) => p("M47 66 C47.4 80 44 89 37 95 C40.6 99.4 46 99.8 49.6 97.6 C50.4 100.4 53 100.6 53.6 98 C52.6 91 52.2 84 52.6 76 Z M73 66 C72.6 80 76 89 83 95 C79.4 99.4 74 99.8 70.4 97.6 C69.6 100.4 67 100.6 66.4 98 C67.4 91 67.8 84 67.4 76Z", c) +
    line("M42 95 Q46 93 48 89 M78 95 Q74 93 72 89", 1.4, shade(c, -0.25)),
  bun: (c) => `<circle cx="60" cy="21" r="8.6" fill="${c}"/>` + line("M55 18 Q60 15 65 18", 1.8, shade(c, 0.3)),
};

/* ---------- hats & glasses ---------- */
export const HATS = {
  flatcap: (c) => p("M37.6 48 C37 31.6 48 24 61 24 C74 24 84 31 83.6 44 C91.4 45 96.2 48 95.6 51.6 C80 55.4 51 55.4 37.6 50Z", c) +
    line("M45 33 L47 46 M54 27.6 L55 44.6 M64 26.6 L64.4 44 M73 29 L72.6 43.6", 1.8, shade(c, -0.28)) + line("M40 45 Q62 40 83.4 44", 2, shade(c, -0.28)),
  capback: (c) => p("M38.6 49 C38.6 32 48 24.6 60 24.6 C72 24.6 81.4 32 81.4 49 C71 44.6 49 44.6 38.6 49Z", c) +
    p("M53.6 45.6 C56 39.6 64 39.6 66.4 45.6Z", shade(c, -0.3)) + line("M60 25 V39", 1.8, shade(c, -0.3)),
  beanie: (c) => p("M38.4 50 C37.4 32 47.4 22.6 60 22.6 C72.6 22.6 82.6 32 81.6 50Z", c) + p("M37.6 44.6 H82.4 V52.4 H37.6Z", shade(c, -0.15)) +
    line("M44 45 V52 M50 45 V52 M56 45 V52 M62 45 V52 M68 45 V52 M74 45 V52", 1.6, shade(c, -0.35)) + `<circle cx="60" cy="20.6" r="5.4" fill="${shade(c, 0.4)}"/>`,
  swimcap: (c) => p("M38.6 50 C37.6 31 47.6 22.6 60 22.6 C72.4 22.6 82.4 31 81.4 50 C70 46.6 50 46.6 38.6 50Z", c) + p("M44 30 Q52 25.6 60 26", "none", `stroke="${shade(c, 0.45)}" stroke-width="2.6"`) +
    line("M38.8 43.6 Q60 38.6 81.2 43.6", 2.4) + `<ellipse cx="51" cy="41.4" rx="6" ry="4.4" fill="#9be7ff" stroke-width="2.4"/><ellipse cx="69" cy="41.4" rx="6" ry="4.4" fill="#9be7ff" stroke-width="2.4"/>` + line("M57 41.4 H63", 2.2),
  santa: () => p("M40 46 Q46 18 70 16 Q86 16 90 32 L80 36 Q76 26 70 28 Q74 36 80 46Z", "#e63b2e") + `<circle cx="90.4" cy="33.6" r="5.6" fill="#fff"/>` + p("M36.6 41.6 H83.4 Q85.4 41.6 85.4 46.4 Q85.4 51.2 83.4 51.2 H36.6 Q34.6 51.2 34.6 46.4 Q34.6 41.6 36.6 41.6Z", "#fff"),
};
export const GLASSES = {
  round: () => `<circle cx="52" cy="58.2" r="6" fill="#fff" fill-opacity="0.28" stroke-width="2.4"/><circle cx="68" cy="58.2" r="6" fill="#fff" fill-opacity="0.28" stroke-width="2.4"/>` + line("M58 57.6 Q60 56.2 62 57.6", 2.2),
  shades: () => p("M44.6 53.4 H58.6 Q58.6 63 51.6 63 Q44.6 63 44.6 53.4Z M61.4 53.4 H75.4 Q75.4 63 68.4 63 Q61.4 63 61.4 53.4Z", INK) + line("M58.6 55 H61.4", 2.4) +
    line("M47.6 56 L50.6 54.6 M64.4 56 L67.4 54.6", 1.8, "#fff"),
  shadesUp: () => line("M44.4 36 Q40.6 38.4 39.8 44 M75.6 36 Q79.4 38.4 80.2 44", 2.6) +
    p("M44.4 33.4 H57.4 Q57.4 41.4 50.9 41.4 Q44.4 41.4 44.4 33.4Z M62.6 33.4 H75.6 Q75.6 41.4 69.1 41.4 Q62.6 41.4 62.6 33.4Z", INK) + line("M57.4 34.6 H62.6", 2.4) + line("M47.2 35.6 L50.2 34.4 M65.4 35.6 L68.4 34.4", 1.6, "#fff"),
};

/* ---------- outfits: the torso, then the details on it ---------- */
const band = (y, c) => p(`M15 ${y + 7} C24 ${y} 40 ${y - 3} 60 ${y - 3} C80 ${y - 3} 96 ${y} 105 ${y + 7} L106.6 ${y + 13} C96 ${y + 6.6} 80 ${y + 3.6} 60 ${y + 3.6} C40 ${y + 3.6} 24 ${y + 6.6} 13.4 ${y + 13}Z`, c, noStroke);
export const OUTFITS = {
  crew: ({ c }) => p(TORSO, c) + line("M50 92.6 C53.4 99 66.6 99 70 92.6", 2.6),
  quarterzip: ({ c }) => p(TORSO, c) +
    p("M46.6 89.6 C50 98.4 70 98.4 73.4 89.6 L72.4 96.6 C66 102.6 54 102.6 47.6 96.6Z", c) + line("M60 100.6 V124", 2.2) + p("M58 102 H62 V108.6 H58Z", "#c9ced6", 'stroke-width="1.8"') +
    line("M30 104 Q34 112 32 124 M90 104 Q86 112 88 124", 1.8, shade(c, -0.3)),
  trackie: ({ c }) => p(TORSO, c) + p("M45.6 85.6 C49 97 71 97 74.4 85.6 L74.6 95 C68 101.6 52 101.6 45.4 95Z", c) + line("M60 99.6 V124", 2.4) +
    p("M57.8 99.6 H62.2 V107.4 H57.8Z", "#d6d9de", 'stroke-width="1.8"') + line("M22 108 Q25 116 24 124 M98 108 Q95 116 96 124", 1.8, shade(c, -0.25)),
  jersey: ({ c, c2 = "#fff" }) => p(TORSO, c) + band(106, c2) + p("M47.6 91.6 L60 100.6 L72.4 91.6 L74 97 L60 106.4 L46 97Z", "#fff") + line("M60 100.6 V106", 1.8),
  hoops: ({ c, c2 = "#fff" }) => p(TORSO_BIG, c) + band(103, c2) + band(116, c2) + p(TORSO_BIG, "none") +
    p("M45 90.6 L41 79.6 L58.6 95.6Z M75 90.6 L79 79.6 L61.4 95.6Z", "#fff"),
  tank: ({ c, skin }) => p(TORSO_BIG, skin) + line("M30 100 Q34 96 40 95 M90 100 Q86 96 80 95", 2, shade(skin, -0.25)) +
    p("M40 124 L41.6 99 C45 95.6 49 94.6 51.6 94.6 C55 101.6 65 101.6 68.4 94.6 C71 94.6 75 95.6 78.4 99 L80 124Z", c),
  cardigan: ({ c, top = "#fff" }) => p(TORSO, c) + p("M49.6 92.6 L60 113 L70.4 92.6Z", top) + line("M49.6 92.6 L55.6 124 M70.4 92.6 L64.4 124", 2.4) +
    [108, 117].map((y) => `<circle cx="57" cy="${y}" r="1.8" fill="${INK}" ${noStroke}/>`).join(""),
  wax: ({ c, shirt = "#c8342b" }) => p(TORSO, c) + p("M49 93 L60 103 L71 93Z", shirt) + line("M53 96.6 H67 M55.6 99.6 H64.4", 1.4, "#fff") +
    p("M44 92.6 L60 104 L76 92.6 L78.4 99 L60 110.6 L41.6 99Z", "#6b4a2e") + line("M60 110.6 V124", 2.2) + line("M28 108 H40 M80 108 H92", 1.8, shade(c, -0.3)),
  linen: ({ c, skin }) => p(TORSO, c) + p("M50 92.6 L60 114 L70 92.6Z", skin) + p("M50 92.6 L46 100 L55.6 104Z M70 92.6 L74 100 L64.4 104Z", shade(c, -0.06)) +
    line("M40 100 Q44 110 42 124 M80 100 Q76 110 78 124", 1.6, shade(c, -0.25)),
  singlet: ({ c, skin }) => p(TORSO, skin) + p("M38.6 124 L40 100.4 C44 97.4 48.6 96.4 51.6 96.4 C55 104.6 65 104.6 68.4 96.4 C71.4 96.4 76 97.4 80 100.4 L81.4 124Z", c),
  fleece: ({ c }) => p(TORSO, c) + p("M46 87.6 C49 97.6 71 97.6 74 87.6 L74.4 95.6 C68 101.6 52 101.6 45.6 95.6Z", c) + line("M60 99.6 V124", 2.2) +
    [[30, 110], [40, 118], [86, 112], [94, 120], [36, 102], [84, 102], [70, 116], [48, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${shade(c, 0.25)}" ${noStroke}/>`).join(""),
  aran: ({ c = "#efe6d2" }) => p(TORSO, c) + line("M50 92.6 C53.4 99 66.6 99 70 92.6", 2.6) +
    [30, 45, 75, 90].map((x) => line(`M${x} 104 c3 3 -3 6 0 9 c3 3 -3 6 0 9`, 1.8, shade(c, -0.3))).join("") + line("M60 102 L54 112 L60 122 L66 112Z", 1.8, shade(c, -0.3)),
  waistcoat: ({ c, shirt = "#fff" }) => p(TORSO, shirt) + p("M49.6 92.6 L60 104 L70.4 92.6Z", shirt) + p("M30 98 C38 94 44 93 49.6 92.6 L60 112 L60 124 L28 124Z M90 98 C82 94 76 93 70.4 92.6 L60 112 L60 124 L92 124Z", c) +
    [114, 120].map((y) => `<circle cx="62.6" cy="${y}" r="1.8" fill="#e8c46a" stroke-width="1.2"/>`).join(""),
  polo: ({ c }) => p(TORSO, c) + p("M48 91.6 L60 99.6 L72 91.6 L73.6 96.6 L60 104.6 L46.4 96.6Z", shade(c, -0.12)) + line("M60 99.6 V110", 2) +
    `<circle cx="60" cy="104.6" r="1.2" fill="${INK}" ${noStroke}/>`,
  puffer: ({ c = "#1d1d22" }) => p(TORSO_BIG, c) + [102, 113].map((y) => line(`M14 ${y + 8} C30 ${y} 46 ${y - 2} 60 ${y - 2} C74 ${y - 2} 90 ${y} 106 ${y + 8}`, 2, shade(c, 0.28))).join("") +
    p("M43 80 C45 96 75 96 77 80 L79 96 C70 105 50 105 41 96Z", c) + line("M60 98 V124", 2.2, "#c9ced6") +
    line("M24 104 Q28 100 34 99 M86 99 Q92 100 96 104 M20 116 Q26 111 32 110", 3, "rgba(255,255,255,0.55)"),
  robe: ({ c = "#1f3b70", lining = "#e9e2d4" }) => p(TORSO_BIG, c) + p("M38 92 C40 100 48 106 54 124 H66 C72 106 80 100 82 92 C74 96 66 98 60 98 C54 98 46 96 38 92Z", lining) +
    line("M54 124 C50 110 44 102 38 94 M66 124 C70 110 76 102 82 94", 2.4) + p("M36 86 C40 98 80 98 84 86 L86 94 C76 104 44 104 34 94Z", lining),
  jumper: ({ c = "#e63b2e" }) => p(TORSO, c) + line("M22 113 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6", 3, "#fff") + line("M50 92.6 C53.4 99 66.6 99 70 92.6", 2.6),
};

/* ---------- assembling a person ---------- */
// o: { skin, hair: [style, colour], back: [style, colour], outfit: [type, opts], eyes, brows, mouth,
//      cheeks, freckles, stubble, tache, beard, hat: [type, colour], glasses, behind, front, tilt }
export function person(o) {
  const s = o.skin;
  let out = o.behind || "";
  const overShoulders = o.back && o.back[0] === "mullet"; // a mullet lies on the shoulders, so it goes over the top
  if (o.back && !overShoulders) out += BACKHAIR[o.back[0]](o.back[1]);
  out += neck(s);
  out += OUTFITS[o.outfit[0]]({ skin: s, ...(o.outfit[1] || {}) });
  if (overShoulders) out += BACKHAIR.mullet(o.back[1]);
  if (o.neckwear) out += o.neckwear;
  let face = ears(s) + head(s);
  if (o.stubble) face += stubble();
  if (o.cheeks) face += cheeks(o.cheeks);
  if (o.freckles) face += freckles(s);
  face += (EYES[o.eyes || "dot"])(s) + BROWS[o.brows || "flat"] + NOSE;
  if (o.beard) face += beard(o.beard);
  if (o.tache) face += tache(o.tache);
  face += MOUTHS[o.mouth || "smile"];
  if (o.face) face += o.face;
  if (o.hair) face += HAIRS[o.hair[0]](o.hair[1]);
  if (o.glasses) face += GLASSES[o.glasses]();
  if (o.hat) face += HATS[o.hat[0]](o.hat[1]);
  if (o.top) face += o.top;
  out += o.tilt ? `<g transform="rotate(${o.tilt} 60 80)">${face}</g>` : face;
  out += o.front || "";
  return out;
}
