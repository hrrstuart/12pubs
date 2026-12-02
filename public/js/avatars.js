// Profile pictures: Irish pop culture, drawn for 12 Pubs. Original art, no real faces, no logos.
// People are built from the shared kit in rig.js; things are drawn here in the same hand.
// Each one is a full-bleed square; the app and the recap clip it to a circle.
import { INK, shade, SKIN, HAIR, person } from "./rig.js";

const ns = 'stroke="none"';
const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, w = 2.6, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const word = (x, y, t, size, fill, rot = 0) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" ${ns}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}>${t}</text>`;
// One lighter disc behind the subject, placed differently each time, so the backgrounds have depth but aren't busy
const halo = (bg, x = 60, y = 56, r = 40) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${shade(bg, 0.28)}" ${ns}/>`;
// A soft shadow for things that sit on a surface
const ground = (x, y, rx, ry = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="0.14" ${ns}/>`;
// The same two-dot eyes the people have, for things with faces
const eyes = (x1, x2, y, r = 1) => [x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="${2.7 * r}" ry="${3.3 * r}" fill="${INK}" ${ns}/><circle cx="${x + 0.9 * r}" cy="${y - 1.2 * r}" r="${0.95 * r}" fill="#fff" ${ns}/>`).join("");

/* ---------------- the people ---------------- */
const PEOPLE = [
  { id: "culchie", label: "The Culchie", bg: "#4ade80", art: () =>
    p("M-4 98 C22 88 46 92 70 90 C92 88 110 84 126 88 V126 H-4Z", "#2fb85a", ns) + halo("#4ade80", 30, 40, 26) +
    person({ skin: SKIN.fair, outfit: ["wax", { c: "#6b6a3a" }], hair: ["short", HAIR.brown], hat: ["flatcap", "#8a6a4a"], eyes: "dot", brows: "up", mouth: "grin", cheeks: 0.55, stubble: true,
      front: line("M66.6 74 L86 81", 5) + line("M66.6 74 L86 81", 2.4, "#ecd25a") }) },

  { id: "southsider", label: "The Southsider", bg: "#6ea8ff", art: () => halo("#6ea8ff", 84, 34, 30) +
    person({ skin: SKIN.fair, outfit: ["quarterzip", { c: "#1f3b70", shirt: "#cfe3ff" }], hair: ["quiff", HAIR.chestnut], glasses: "shadesUp", eyes: "smug", brows: "one", mouth: "smirk",
      front: `<g transform="rotate(-8 96 104)">${p("M86 92 H106 L103 118 H89Z", "#fffdf8")}${p("M85 87.6 H107 V93.4 H85Z", "#c98a45")}${word(96, 108, "OAT", 7, INK)}</g>` }) },

  { id: "northsider", label: "The Northsider", bg: "#ff8a3d", art: () => halo("#ff8a3d", 30, 34, 26) +
    person({ skin: SKIN.fair, outfit: ["puffer", { c: "#1d1d22" }], eyes: "wink", brows: "flat", mouth: "smirk",
      behind: p("M30 96 C26 64 34 28 60 22 C86 28 94 64 90 96Z", shade("#a9aeb6", -0.2)),
      face: p("M45.6 73.6 C49 83.6 71 83.6 74.4 73.6 L76.6 86 C68 93 52 93 43.4 86Z", "#3a3a42") + line("M48 84 Q60 89 72 84", 1.4, "#55555e") +
        p("M39.6 44 C39.6 31 48.6 24.6 60 24.6 C71.4 24.6 80.4 31 80.4 44 Q60 38.6 39.6 44Z", "#26262c") + line("M60 25 V39", 1.6, "#3c3c44"),
      top: p("M28 100 C22 70 26 26 60 19 C94 26 98 70 92 100 L80.6 98 C83 78 83 54 79.4 43 C75.6 33 68 28.6 60 28.6 C52 28.6 44.4 33 40.6 43 C37 54 37 78 39.4 98Z", "#a9aeb6") +
        p("M41.4 42.6 Q60 37 78.6 42.6 Q77.6 47.6 60 45.6 Q42.4 47.6 41.4 42.6Z", INK) + line("M50 23 Q60 19.6 70 23", 2, shade("#a9aeb6", 0.35)),
      front: line("M30 98 L84 124", 4) + p("M74 108 H94 Q97 108 97 111 V121 Q97 124 94 124 H74 Q71 124 71 121 V111 Q71 108 74 108Z", "#2a2a30") + line("M74 113 H94", 1.6, "#55555e") }) },

  { id: "gaa", label: "The GAA Lad", bg: "#9be7ff", art: () => halo("#9be7ff", 30, 36, 26) +
    person({ skin: SKIN.pale, outfit: ["jersey", { c: "#7a1f3d", c2: "#fff" }], hair: ["moptop", HAIR.ginger], eyes: "dot", brows: "flat", mouth: "grin", freckles: true, cheeks: 0.4,
      face: `<ellipse cx="73" cy="70" rx="4.4" ry="2.4" fill="#7a5a3a" opacity="0.55" ${ns}/>`,
      behind: `<g transform="rotate(32 94 70)">${p("M90.6 18 H97.4 V86 H90.6Z", "#e8c48a")}${p("M88 84 C84 104 95 112 104 106 C110 101 106 90 97.4 84Z", "#e8c48a")}${p("M90.6 18 H97.4 V32 H90.6Z", "#e63b2e")}</g>` }) },

  { id: "rugby", label: "The Rugby Lad", bg: "#2dd4bf", art: () => halo("#2dd4bf", 88, 36, 26) +
    person({ skin: SKIN.olive, outfit: ["hoops", { c: "#e63b2e", c2: "#fff" }], hair: ["short", HAIR.black], eyes: "dot", brows: "flat", mouth: "grin",
      face: line("M36 53.6 q2.6 -0.4 3 2.2 q-2.6 0.6 -2 3.2 q2.6 0.2 2.4 2.8", 1.6, shade(SKIN.olive, -0.4)) }) },

  { id: "gymbro", label: "The Gym Bro", bg: "#ff7eb6", art: () => halo("#ff7eb6", 60, 50, 42) +
    person({ skin: SKIN.brown, outfit: ["tank", { c: "#fffdf8" }], hair: ["fade", HAIR.black], hat: ["capback", "#e63b2e"], eyes: "dot", brows: "up", mouth: "grin",
      face: p("M75 46 Q78.6 51 75 54 Q71.4 51 75 46Z", "#bfeaff", 'stroke-width="1.6"'),
      front: `<g transform="rotate(10 96 104)">${p("M88 90 H104 V120 H88Z", "#ffd23f")}${p("M87 84 H105 V91 H87Z", INK)}${word(96, 110, "WHEY", 5.6, INK)}</g>` }) },

  { id: "mammy", label: "The Mammy", bg: "#b794f6", art: () => halo("#b794f6", 84, 40, 28) +
    person({ skin: SKIN.fair, outfit: ["cardigan", { c: "#e58fae", top: "#fff" }], hair: ["curls", "#8a6648"], glasses: "round", eyes: "dot", brows: "one", mouth: "purse", cheeks: 0.35,
      neckwear: line("M46 60 Q42 80 50 93 M74 60 Q78 80 70 93", 1.4, "#c9a64a"),
      front: `<g transform="rotate(24 98 84)">${p("M95 74 H101 V122 H95Z", "#d9a066")}<ellipse cx="98" cy="66" rx="9" ry="12" fill="#d9a066"/>${p("M93 60 Q98 56 103 60", "none", `stroke="${shade("#d9a066", -0.3)}" stroke-width="1.8"`)}</g>` }) },

  { id: "erasmus", label: "Back from Erasmus", bg: "#ffd23f", art: () => halo("#ffd23f", 30, 32, 22) + `<circle cx="30" cy="32" r="12" fill="#ff8a3d"/>` +
    person({ skin: SKIN.tan, outfit: ["linen", { c: "#f4efe6" }], hair: ["curtains", HAIR.brown], glasses: "shades", mouth: "smile", brows: "up",
      neckwear: [50, 54, 58, 62, 66, 70].map((x, k) => `<circle cx="${x}" cy="${97 + Math.abs(k - 2.5) * -1.2 + 4}" r="1.9" fill="${["#ff7eb6", "#2dd4bf", "#ffd23f"][k % 3]}" stroke-width="1"/>`).join("") }) },

  { id: "oz", label: "Back from Sydney", bg: "#2dd4bf", art: () => halo("#2dd4bf", 86, 34, 26) +
    person({ skin: SKIN.tan, outfit: ["singlet", { c: "#ffd23f" }], hair: ["crop", HAIR.blond], back: ["mullet", HAIR.blond], tache: shade(HAIR.blond, -0.18), eyes: "dot", brows: "up", mouth: "grin",
      face: p("M57.6 60 Q60 59 62.6 60 L62 66.6 Q60 67.6 58 66.6Z", "#fffdf8", 'stroke-width="1.4"') + `<ellipse cx="60" cy="64" rx="5" ry="3" fill="#ff6b6b" opacity="0.25" ${ns}/>`,
      front: `<g transform="rotate(-14 26 104)">${p("M18 94 C14 104 16 116 24 120 C32 116 34 104 30 94Z", "#ff6b6b")}${line("M24 98 V104 M21 100 L24 104 L27 100", 1.8)}</g>` }) },

  { id: "influencer", label: "The Influencer", bg: "#ffb0d0", art: () =>
    `<circle cx="60" cy="54" r="38" fill="none" stroke="${INK}" stroke-width="11"/><circle cx="60" cy="54" r="38" fill="none" stroke="#fffdf8" stroke-width="6"/>` +
    person({ skin: SKIN.tan, outfit: ["crew", { c: "#f4efe6" }], back: ["long", "#3a2a1e"], hair: ["middle", "#3a2a1e"], eyes: "dot", brows: "up", mouth: "smile", cheeks: 0.4,
      face: `<circle cx="40.4" cy="66" r="3.2" fill="none" stroke="#e8c46a" stroke-width="1.8"/><circle cx="79.6" cy="66" r="3.2" fill="none" stroke="#e8c46a" stroke-width="1.8"/>` + line("M48.2 54.4 l-1.8 -1.6 M71.8 54.4 l1.8 -1.6", 1.6),
      front: `<g transform="rotate(-10 92 100)">${p("M82 82 Q82 79 85 79 H99 Q102 79 102 82 V116 Q102 119 99 119 H85 Q82 119 82 116Z", INK)}${p("M85 83 H99 V113 H85Z", "#9be7ff", ns)}<circle cx="92" cy="98" r="5" fill="#ff7eb6" ${ns}/></g>` }) },

  { id: "da", label: "The Da", bg: "#6ea8ff", art: () => halo("#6ea8ff", 32, 38, 24) +
    person({ skin: SKIN.fair, outfit: ["fleece", { c: "#2f4a3a" }], hair: ["bald", HAIR.grey], tache: HAIR.grey, glasses: "round", eyes: "dot", brows: "cross", mouth: "flat",
      front: `<g transform="rotate(-6 92 104)">${p("M82 90 H100 Q102 90 102 92 V116 Q102 120 98 120 H84 Q80 120 80 116 V92 Q80 90 82 90Z", "#fffdf8")}${p("M102 96 Q110 96 110 104 Q110 112 102 112", "none", 'stroke-width="3.4"')}${word(91, 109, "DAD", 7.4, "#e63b2e")}</g>` }) },

  { id: "nana", label: "The Nana", bg: "#ffd23f", art: () => halo("#ffd23f", 86, 40, 26) +
    person({ skin: SKIN.pale, outfit: ["cardigan", { c: "#a98fd6", top: "#fffdf8" }], hair: ["curls", HAIR.white], eyes: "happy", brows: "up", mouth: "smile", cheeks: 0.55,
      neckwear: [48, 52, 56, 60, 64, 68, 72].map((x) => `<circle cx="${x}" cy="${94 + ((x - 60) ** 2) / 70}" r="2.1" fill="#fffdf8" stroke-width="1.2"/>`).join(""),
      front: `${p("M80 104 H104 Q103 118 92 118 Q81 118 80 104Z", "#fffdf8")}${p("M104 107 Q110 107 109 112 Q108 116 102 115", "none", 'stroke-width="2.6"')}${p("M76 118 H108", "none", 'stroke-width="2.6"')}${line("M88 98 q2 -3 0 -6 M94 98 q2 -3 0 -6", 1.8, "#fff")}` }) },

  { id: "dd", label: "The Designated Driver", bg: "#4ade80", art: () => halo("#4ade80", 32, 34, 24) +
    `<ellipse cx="60" cy="18" rx="16" ry="4.6" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="60" cy="18" rx="16" ry="4.6" fill="none" stroke="#ffd23f" stroke-width="2.6"/>` +
    person({ skin: SKIN.deep, outfit: ["polo", { c: "#6ea8ff" }], hair: ["short", HAIR.black], eyes: "happy", brows: "up", mouth: "smile",
      front: `${p("M84 94 H102 L100 120 H86Z", "#e9f8ff")}${p("M85.4 102 H100.6 L99.6 118 H86.6Z", "#c8f0d0", ns)}${line("M96 90 L92 112", 2.2, "#ff6b6b")}<path d="M94.4 96 A4.6 4.6 0 0 1 103.6 96Z" fill="#8ee06a" stroke-width="2"/>` }) },

  { id: "yank", label: "The Returned Yank", bg: "#ff6b6b", art: () => halo("#ff6b6b", 86, 34, 26) +
    person({ skin: SKIN.fair, outfit: ["aran", {}], hair: ["short", HAIR.brown], hat: ["capback", "#1f3b70"], eyes: "dot", brows: "up", mouth: "laugh",
      front: `${line("M44 94 Q38 106 44 112 M76 94 Q82 106 76 112", 1.8)}${p("M42 108 H78 V122 H42Z", "#3a3a40")}<circle cx="60" cy="115" r="5.6" fill="#9be7ff" stroke-width="2.2"/>${p("M44 105 H52 V108 H44Z", "#3a3a40")}` }) },

  { id: "trad", label: "The Trad Head", bg: "#ff8a3d", art: () => halo("#ff8a3d", 30, 40, 26) +
    person({ skin: SKIN.fair, outfit: ["waistcoat", { c: "#4a3a5a", shirt: "#fffdf8" }], hair: ["crop", HAIR.auburn], beard: HAIR.auburn, eyes: "happy", brows: "up", mouth: "o",
      front: `<circle cx="96" cy="104" r="17" fill="#f2deb0"/><circle cx="96" cy="104" r="17" fill="none" stroke="#a0673a" stroke-width="2.4"/>${p("M84 92 L108 116", "none", `stroke="${shade("#f2deb0", -0.2)}" stroke-width="1.6"`)}` +
        `<g transform="rotate(-50 86 108)">${p("M84 90 H88 V122 H84Z", "#8a5a2b", 'stroke-width="2"')}<circle cx="86" cy="90" r="3.6" fill="#8a5a2b" stroke-width="2"/><circle cx="86" cy="122" r="3.6" fill="#8a5a2b" stroke-width="2"/></g>` }) },

  { id: "performative", label: "Performative Man", bg: "#b794f6", art: () => halo("#b794f6", 30, 36, 24) +
    person({ skin: SKIN.fair, outfit: ["cardigan", { c: "#8a6a4a", top: "#efe6d2" }], hair: ["middle", HAIR.brown], glasses: "round", eyes: "look", brows: "worried", mouth: "smile",
      face: p("M54.6 68.2 Q60 65.6 65.4 68.2 Q60 69.4 54.6 68.2Z", shade(HAIR.brown, -0.1), 'stroke-width="1.4"'),
      neckwear: line("M40 62 C38 76 46 88 56 100 M80 62 C82 76 74 88 64 100", 1.6, "#fffdf8") + line("M56 100 L60 108 L64 100", 1.6, "#fffdf8") + word(60, 118, "♡", 8, shade("#efe6d2", -0.4)),
      front: line("M26 92 L44 124", 4, "#d8cdb4") +
        `<g transform="rotate(8 26 112)">${p("M26 92 H38 V102 H26Z", "#e63b2e", 'stroke-width="2"')}${p("M14 100 H44 L42 126 H16Z", "#efe6d2")}</g>` +
        `<g transform="rotate(-6 96 104)">${p("M86 88 H106 L103 120 H89Z", "#e9f7e9")}${p("M87.4 96 H104.6 L102.4 118 H89.6Z", "#93c572", ns)}${line("M99 82 L95 110", 2.4, "#2bb24c")}${p("M85 86 H107 V90 H85Z", "#fff")}</g>` }) },

  { id: "seaswim", label: "The Sea Swimmer", bg: "#9be7ff", art: () => halo("#9be7ff", 60, 52, 40) +
    p("M-4 104 Q8 96 20 104 T44 104 T68 104 T92 104 T116 104 T140 104 V126 H-4Z", "#4a8fcc", 'stroke-width="3"') +
    person({ skin: SKIN.pale, outfit: ["robe", { c: "#1f3b70" }], hat: ["swimcap", "#ff8a3d"], eyes: "happy", brows: "up", mouth: "none", cheeks: 0.8,
      face: line("M54.5 71.2 Q60 75.8 65.5 71.2", 3, "#3b82c4") + line("M33 52 L29 50 M33 58 L28 58 M87 52 L91 50 M87 58 L92 58", 1.8),
      front: `<g transform="rotate(-8 28 106)">${p("M16 124 V112 H30 V124Z", "#1f3b70")}${p("M24 102 V88 Q24 84 27.6 84 Q31 84 31 88 V100 H36 Q40 100 40 104 V114 Q40 118 36 118 H22 Q18 118 18 114 V106 Q18 102 22 102Z", SKIN.pale)}${line("M24 106 H31 M24 110 H31 M24 114 H31", 1.6, shade(SKIN.pale, -0.3))}</g>` }) },
];

/* ---------------- the things ---------------- */
const THINGS = [
  { id: "stop", label: "Unnecessary Journey", bg: "#9be7ff", art: () => halo("#9be7ff", 44, 62, 34) +
    line("M8 36 Q22 30 36 35 M6 54 Q18 49 30 53 M10 78 Q20 74 28 77", 3.4, "#fff") +
    line("M88 12 L82 24 M104 28 L98 40 M24 96 L18 108 M100 86 L94 98 M78 100 L72 112", 2.6, "#4a8fcc") +
    p("M30 124 V96 L33.4 100 L35.6 95 L38.6 100 V124Z", "#c9ced6") +
    `<g transform="rotate(-22 66 50)">${p("M62 72 H70 V90 L67 86 L65 91 L62 86Z", "#c9ced6")}` +
    p("M88.6 59.4 L75.4 72.6 H56.6 L43.4 59.4 V40.6 L56.6 27.4 H75.4 L88.6 40.6Z", "#e63b2e", 'stroke-width="4"') +
    p("M84.4 57.6 L73.6 68.4 H58.4 L47.6 57.6 V42.4 L58.4 31.6 H73.6 L84.4 42.4Z", "none", 'stroke="#fff" stroke-width="2.4"') + word(66, 55.2, "STOP", 12, "#fff") + `</g>` +
    line("M94 40 H110 M96 52 H114 M92 64 H106", 3) },

  { id: "umbrella", label: "Inside-Out Umbrella", bg: "#6ea8ff", art: () => halo("#6ea8ff", 54, 46, 36) +
    line("M4 60 Q18 50 32 58 Q42 64 50 54 M68 104 Q82 96 98 102", 3.4, "#fff") +
    `<g transform="rotate(12 60 60)">${line("M60 66 V98 Q60 107 52 107 Q45 107 45 100", 4.6)}` +
    p("M24 28 L37 39 L48.6 26 L60 39 L71.4 26 L83 39 L96 28 Q92 61 60 67 Q28 61 24 28Z", "#ffd23f", 'stroke-width="4"') +
    p("M37 39 L60 67 L48.6 26Z M71.4 26 L60 67 L83 39Z", shade("#ffd23f", -0.12), ns) + line("M60 67 L37 39 M60 67 L48.6 26 M60 67 V39 M60 67 L71.4 26 M60 67 L83 39", 2.2) + `</g>` +
    `<g transform="rotate(-16 98 80)">${p("M83 84 Q83 71 98 71 Q110 71 113 79 Q120 80 121 84 Q102 88 83 84Z", "#8a6a4a")}${line("M88 79 L90 84 M96 74.6 L97 83.4 M104 75 L103 83", 1.6, "#5e4630")}</g>` },

  { id: "parrot", label: "Miracle of Budapest", bg: "#ffd23f", art: () => halo("#ffd23f", 62, 66, 38) + ground(58, 108, 26) +
    p("M44 86 L28 112 L40 107 L44 118 L54 92Z", "#e63b2e") + line("M52 101 V108 M48 108 H56 M63 101 V108 M59 108 H67", 2.6) +
    p("M38 76 C38 58 48 50 58 50 C70 50 78 60 77 78 C76 94 68 102 57 102 C46 102 38 94 38 76Z", "#2bb24c", 'stroke-width="4"') +
    p("M58 64 C66 64 70 72 69 84 C68 94 63 98 58 98 C54 96 52 88 53 78 C54 70 55 64 58 64Z", "#8fe3a2", ns) +
    p("M41 66 C32 80 36 96 46 100 C52 94 54 84 52 74 C50 68 46 66 41 66Z", "#178a3a") +
    p("M46 40 C46 28 54 22 63 22 C73 22 80 30 80 40 C80 50 72 56 63 56 C54 56 46 50 46 40Z", "#2bb24c", 'stroke-width="4"') +
    p("M58 18 Q56 9 63 6 M64 18 Q66 9 74 9", "none", 'stroke-width="3.4"') +
    `<ellipse cx="67" cy="38" rx="7" ry="8" fill="#fff" ${ns}/>` + `<ellipse cx="68.4" cy="38" rx="2.7" ry="3.3" fill="${INK}" ${ns}/><circle cx="69.3" cy="36.8" r="0.95" fill="#fff" ${ns}/>` +
    p("M77 34 C92 33 93 50 86 54 C83 48 80 47 76 48Z", "#ffb020") + line("M79 48 Q82 50 83 53", 1.8) +
    `<circle cx="92" cy="96" r="12.6" fill="#fff" stroke-width="3.4"/>${p("M92 90 L97.4 94 L95.4 100.4 H88.6 L86.6 94Z", INK, 'stroke-width="1"')}${line("M80.4 92 L86.6 94 M97.4 94 L104 91 M95.4 100.4 L99 106 M88.6 100.4 L85 106", 1.6)}` +
    `<g transform="rotate(-8 28 26)">${p("M10 16 H46 Q50 16 50 21 V31 Q50 36 46 36 H10 Q6 36 6 31 V21 Q6 16 10 16Z", INK)}${word(28, 31, "96'", 13, "#ffd23f")}</g>` },

  { id: "dog", label: "Misneach", bg: "#b794f6", art: () => halo("#b794f6", 60, 58, 42) +
    p("M30 40 C16 54 18 82 28 88 C38 90 44 78 42 60 C41 50 37 43 30 40Z", "#1f1f24") + p("M90 40 C104 54 102 82 92 88 C82 90 76 78 78 60 C79 50 83 43 90 40Z", "#1f1f24") +
    p("M14 124 C16 104 34 92 60 92 C86 92 104 104 106 124Z", "#1f1f24") + p("M44 124 C46 106 52 96 60 96 C68 96 74 106 76 124Z", "#fff", ns) +
    p("M32 58 C32 36 45 25 60 25 C75 25 88 36 88 58 C88 80 76 92 60 92 C44 92 32 80 32 58Z", "#1f1f24", 'stroke-width="4"') +
    p("M60 31 C56 40 55 50 55.6 56 C46 59 42 66 42 74 C42 84 50 90 60 90 C70 90 78 84 78 74 C78 66 74 59 64.4 56 C65 50 64 40 60 31Z", "#fff", ns) +
    `<ellipse cx="41" cy="73" rx="7" ry="6" fill="#c8793a" ${ns}/><ellipse cx="79" cy="73" rx="7" ry="6" fill="#c8793a" ${ns}/><ellipse cx="46" cy="47" rx="4.4" ry="3" fill="#c8793a" ${ns}/><ellipse cx="74" cy="47" rx="4.4" ry="3" fill="#c8793a" ${ns}/>` +
    `<circle cx="47" cy="56" r="5.4" fill="#5a3c26" ${ns}/><circle cx="73" cy="56" r="5.4" fill="#5a3c26" ${ns}/><circle cx="47" cy="56" r="3" fill="${INK}" ${ns}/><circle cx="73" cy="56" r="3" fill="${INK}" ${ns}/><circle cx="48.2" cy="54.6" r="1.2" fill="#fff" ${ns}/><circle cx="74.2" cy="54.6" r="1.2" fill="#fff" ${ns}/>` +
    p("M56 80 Q60 96 64 80Z", "#ff7eb6") + `<ellipse cx="60" cy="70" rx="6.6" ry="4.6" fill="${INK}"/>` + line("M60 74.6 V78 M52 80 Q56 83.6 60 78 Q64 83.6 68 80", 2.4) +
    `<g transform="translate(0 2)">${p("M47 98 L60 103 L73 98 V109 L60 104 L47 109Z", "#2bb24c")}<circle cx="60" cy="103.6" r="3.2" fill="#ffd23f" stroke-width="2"/></g>` },

  { id: "bread", label: "Storm Emma Bread", bg: "#ff6b6b", art: () => halo("#ff6b6b", 60, 62, 40) + ground(60, 108, 32) +
    [[16, 26, 1], [104, 22, 0.8], [106, 74, 0.9], [14, 84, 0.7]].map(([x, y, s]) => line(`M${x} ${y - 6 * s} V${y + 6 * s} M${x - 6 * s} ${y} H${x + 6 * s} M${x - 4 * s} ${y - 4 * s} L${x + 4 * s} ${y + 4 * s} M${x + 4 * s} ${y - 4 * s} L${x - 4 * s} ${y + 4 * s}`, 2.4, "#fff")).join("") +
    p("M27 58 C21 34 36 28 46 30 C52 22 68 22 74 30 C84 28 99 34 93 58 V100 Q93 107 86 107 H34 Q27 107 27 100Z", "#c98a45", 'stroke-width="4"') +
    p("M34 60 C30 42 42 38 49 39.6 C54 32.6 66 32.6 71 39.6 C78 38 90 42 86 60 V99 H34Z", "#fbe6bf", ns) +
    `<g ${ns} fill="#f0d29e">${[[42, 70], [76, 64], [50, 92], [80, 88], [66, 96]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.3"/>`).join("")}</g>` +
    `<circle cx="50" cy="62" r="7" fill="#fff"/><circle cx="70" cy="62" r="7" fill="#fff"/><circle cx="50" cy="63.4" r="3.2" fill="${INK}" ${ns}/><circle cx="70" cy="63.4" r="3.2" fill="${INK}" ${ns}/>` +
    line("M41.6 50.6 L53 46.6 M78.4 50.6 L67 46.6", 3) + `<ellipse cx="60" cy="83" rx="6.4" ry="8.4" fill="${INK}"/>` +
    p("M90 40 Q97 49 90 54 Q83 49 90 40Z", "#bfeaff", 'stroke-width="2"') +
    `<g transform="rotate(-4 60 101)">${p("M35 93 H85 Q89 93 89 97 V105 Q89 109 85 109 H35 Q31 109 31 105 V97 Q31 93 35 93Z", "#ffd23f")}${word(60, 104.6, "LAST ONE", 8.6, INK)}</g>` },

  { id: "dolphin", label: "Fungie", bg: "#2dd4bf", art: () => halo("#2dd4bf", 66, 46, 36) +
    p("M36 94 C24 92 18 98 20 104 C28 102 32 106 34 110 C36 102 38 98 36 94Z", "#8fa3b5") +
    p("M60 40 C64 26 74 26 76 28 C70 32 68 36 68 40Z", "#8fa3b5") +
    p("M34 96 C30 64 48 40 74 34 C84 32 92 36 96 42 L107 44 C103 49.6 95.6 49.6 90 48.4 C84 58 76 64 70 72 C62 84 48 94 34 96Z", "#8fa3b5", 'stroke-width="4"') +
    p("M44 88 C52 80 62 74 70 66 C64 76 56 84 46 90Z", "#c7d3de", ns) + p("M70 54 C75 64 70 71 66 72 C66 64 67 58 70 54Z", "#6f8496") +
    `<circle cx="86" cy="40" r="2.6" fill="${INK}" ${ns}/>` + line("M93 47 Q88 50.6 82.6 49", 2.2) +
    p("M-4 94 Q6 86 16 94 T36 94 T56 94 T76 94 T96 94 T116 94 T136 94 V126 H-4Z", "#139c8a", 'stroke-width="3.4"') +
    p("M-4 106 Q8 100 20 106 T44 106 T68 106 T92 106 T116 106 T140 106", "none", 'stroke="#5fe6d4" stroke-width="2.4"') +
    `<circle cx="22" cy="84" r="3" fill="#fff" stroke-width="2"/><circle cx="14" cy="76" r="2" fill="#fff" stroke-width="1.6"/><circle cx="44" cy="100" r="2.4" fill="#fff" stroke-width="1.6"/>` },

  { id: "goat", label: "King Puck", bg: "#ff8a3d", art: () => halo("#ff8a3d", 60, 62, 40) +
    p("M43 38 C30 22 16 28 18 38 C20 46 28 46 30 42 C30 38 34 36 38 40Z", "#d8cbb0") + p("M77 38 C90 22 104 28 102 38 C100 46 92 46 90 42 C90 38 86 36 82 40Z", "#d8cbb0") +
    line("M22 34 Q24 38 28 38 M98 34 Q96 38 92 38", 1.6, shade("#d8cbb0", -0.3)) +
    p("M37 52 C24 48 14 54 12 60 C24 64 32 62 39 58Z", "#f4efe6") + p("M83 52 C96 48 106 54 108 60 C96 64 88 62 81 58Z", "#f4efe6") +
    p("M53 90 C52 104 56 114 60 118 C64 114 68 104 67 90Z", "#f4efe6") +
    p("M40 50 C40 40 49 36 60 36 C71 36 80 40 80 50 C82 70 76 90 60 94 C44 90 38 70 40 50Z", "#f4efe6", 'stroke-width="4"') +
    p("M50 76 C50 70 70 70 70 76 C70 86 66 92 60 92 C54 92 50 86 50 76Z", "#e6dccb", ns) +
    `<circle cx="50" cy="60" r="5.4" fill="#fff"/><circle cx="70" cy="60" r="5.4" fill="#fff"/><circle cx="51" cy="61.4" r="2.6" fill="${INK}" ${ns}/><circle cx="71" cy="61.4" r="2.6" fill="${INK}" ${ns}/>` +
    p("M44.6 60 A5.4 5.4 0 0 1 55.4 60Z M64.6 60 A5.4 5.4 0 0 1 75.4 60Z", "#f4efe6", 'stroke-width="2.4"') +
    `<ellipse cx="55.6" cy="78" rx="1.8" ry="1.3" fill="${INK}" ${ns}/><ellipse cx="64.4" cy="78" rx="1.8" ry="1.3" fill="${INK}" ${ns}/>` + line("M55 84 Q60 87 65 84", 2.4) +
    p("M42 40 L44 16 L52 27 L60 10 L68 27 L76 16 L78 40Z", "#ffd23f", 'stroke-width="3.4"') + p("M44 34 H76 V40 H44Z", shade("#ffd23f", -0.15), ns) +
    `<circle cx="60" cy="30" r="3.2" fill="#e63b2e" stroke-width="2"/><circle cx="50" cy="33" r="2.4" fill="#6ea8ff" stroke-width="1.8"/><circle cx="70" cy="33" r="2.4" fill="#6ea8ff" stroke-width="1.8"/>` },

  { id: "spicebag", label: "Spice Bag", bg: "#ff7eb6", art: () => halo("#ff7eb6", 60, 44, 36) + ground(60, 110, 28) +
    line("M44 16 Q40 11 44 6 M60 13 Q56 8 60 3 M76 16 Q72 11 76 6", 2.6, "#fff") +
    [[38, 24, -16], [52, 18, -4], [67, 21, 10], [78, 28, 22]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="7.4" height="34" rx="2" fill="#ffd23f" transform="rotate(${r} ${x + 3.7} ${y + 17})"/>`).join("") +
    p("M42 42 C46 30 58 30 60 36 C62 44 54 48 48 47 C44 46.4 42 45 42 42Z", "#b86a2c") + p("M62 38 C70 30 80 34 80 40 C78 47 70 48 66 46 C62 44 61 41 62 38Z", "#b86a2c") +
    `<rect x="72" y="42" width="9" height="9" rx="2" fill="#2bb24c"/><rect x="48" y="44" width="9" height="9" rx="2" fill="#e63b2e"/>` +
    p("M26 50 L34 110 H86 L94 50Z", "#d9a066", 'stroke-width="4"') + p("M26 50 L33 44 L40 50 L47 44 L54 50 L61 44 L68 50 L75 44 L82 50 L89 44 L94 50Z", "#d9a066") +
    p("M30 64 H90 L89 72 H31Z", "#e63b2e", ns) + line("M30 64 H90 M31 72 H89", 2) + word(60, 70.6, "SPICE", 6.6, "#fff") +
    [[40, 82], [78, 86], [46, 100], [76, 100], [62, 104], [36, 92], [84, 94]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#b5422a" ${ns}/>`).join("") +
    eyes(52, 68, 84, 1) + p("M54 92 Q60 98 66 92Z", INK) },

  { id: "gull", label: "Chip Thief", bg: "#6ea8ff", art: () => halo("#6ea8ff", 66, 52, 36) +
    line("M4 70 H20 M6 82 H26 M8 58 H18", 3.4, "#fff") +
    p("M50 52 C46 30 34 20 18 18 C24 34 32 48 40 58Z", "#c9d3dc", 'stroke-width="3.4"') + p("M18 18 C21 24 24 28 28 31 L22 33Z", INK) +
    p("M34 66 L16 62 L28 76Z", "#c9d3dc") +
    p("M32 66 C38 50 54 46 70 48 C86 50 96 58 96 64 C88 76 72 80 56 78 C44 77 36 73 32 66Z", "#fff", 'stroke-width="4"') +
    p("M60 56 C68 30 82 20 96 18 C94 36 84 52 72 60Z", "#c9d3dc", 'stroke-width="3.4"') + p("M96 18 C94 24 92 28 89 32 L84 28Z", INK) +
    line("M56 78 L53 87 M64 78 L63 87", 2.6, "#f0a030") +
    `<rect x="100" y="54" width="18" height="8" rx="2" fill="#ffd23f" transform="rotate(22 104 58)"/>` +
    `<circle cx="92" cy="58" r="11.4" fill="#fff" stroke-width="3.4"/>` + p("M101 56 L116 59.6 L101 64.4Z", "#ffd23f") + `<circle cx="108.6" cy="61.6" r="1.7" fill="#e63b2e" ${ns}/>` +
    `<circle cx="93.6" cy="56" r="2.6" fill="${INK}" ${ns}/><circle cx="94.4" cy="55" r="0.9" fill="#fff" ${ns}/>` + line("M87 50.4 L98 53", 3.2) +
    `<rect x="66" y="96" width="14" height="5.6" rx="2" fill="#ffd23f" transform="rotate(-30 73 98)"/><rect x="84" y="104" width="14" height="5.6" rx="2" fill="#ffd23f" transform="rotate(40 91 106)"/>` },

  { id: "ghostbus", label: "Ghost Bus", bg: "#b794f6", art: () => halo("#b794f6", 60, 60, 42) +
    line("M12 46 Q8 52 12 58 M108 46 Q112 52 108 58 M10 72 Q6 77 10 82 M110 72 Q114 77 110 82", 2.6, "#fff") +
    p("M24 30 Q24 18 36 18 H84 Q96 18 96 30 V96 L88 104 L80 96 L72 104 L64 96 L56 104 L48 96 L40 104 L32 96 L24 104Z", "#fffdf8", 'stroke-width="4"') +
    p("M84 18 Q96 18 96 30 V96 L88 104 L86 102 L88 30 Q88 22 84 18Z", "#ece6f5", ns) +
    p("M33 24 H87 Q89 24 89 26 V37 Q89 39 87 39 H33 Q31 39 31 37 V26 Q31 24 33 24Z", INK) + word(60, 35.4, "DUE", 10.6, "#ffb020") +
    p("M30 45 H56 V58 H30Z M64 45 H90 V58 H64Z", "#bfeaff") + line("M24 64 H96", 2.4) +
    `<ellipse cx="45" cy="76" rx="8" ry="10" fill="${INK}"/><ellipse cx="75" cy="76" rx="8" ry="10" fill="${INK}"/><circle cx="47.4" cy="72" r="2.4" fill="#fff" ${ns}/><circle cx="77.4" cy="72" r="2.4" fill="#fff" ${ns}/>` +
    `<ellipse cx="60" cy="91" rx="4.6" ry="5.6" fill="${INK}"/>` },

  { id: "sheep", label: "Sheep on the Road", bg: "#4ade80", art: () => halo("#4ade80", 28, 36, 26) +
    p("M-4 84 H124 V124 H-4Z", "#6b6b73", 'stroke-width="3.4"') + line("M6 104 H22 M38 104 H54 M70 104 H86 M102 104 H118", 4, "#fff") +
    line("M44 82 V98 M54 84 V100 M68 84 V100 M78 82 V98", 5.4) +
    p("M34 66 C26 52 40 46 40 46 C44 34 58 38 58 38 C66 30 76 38 76 38 C90 34 92 48 92 48 C104 54 96 66 96 66 C100 78 86 80 86 80 C80 88 68 82 68 82 C58 88 50 80 50 80 C36 80 34 66 34 66Z", "#fffdf8", 'stroke-width="4"') +
    line("M44 60 a3 3 0 1 1 3 3 M60 52 a3 3 0 1 1 3 3 M74 64 a3 3 0 1 1 3 3 M54 70 a3 3 0 1 1 3 3", 1.6, "#d8d2c6") +
    p("M56 50 C64 44 72 50 72 52 C69 60 60 58 56 50Z", "#3b82f6", 'opacity="0.85" stroke="none"') +
    p("M82 50 L70 45 L76 54Z M101 50 L110 44 L106 54Z", "#1f1f24") +
    `<ellipse cx="92" cy="58" rx="11.4" ry="13.4" fill="#1f1f24" stroke-width="3.4"/>` +
    `<circle cx="88" cy="56" r="3.6" fill="#fff" ${ns}/><circle cx="97" cy="56" r="3.6" fill="#fff" ${ns}/><circle cx="88.4" cy="57.2" r="1.8" fill="${INK}" ${ns}/><circle cx="97.4" cy="57.2" r="1.8" fill="${INK}" ${ns}/>` +
    p("M84.4 56 A3.6 3.6 0 0 1 91.6 56Z M93.4 56 A3.6 3.6 0 0 1 100.6 56Z", "#1f1f24", ns) +
    line("M92 69 L99 76 M95 68 L97 78 M90 69 L89 78", 2.6, "#2bb24c") },

  { id: "statusred", label: "Status Red", bg: "#ff6b6b", art: () => halo("#ff6b6b", 52, 52, 40) +
    p("M34 70 L26 84 H34 L28 98 L44 78 H36 L41 70Z", "#ffd23f", 'stroke-width="3"') +
    p("M28 70 C14 70 13 56 22 50 C20 36 34 28 46 32 C52 22 70 20 78 30 C92 26 106 36 102 50 C112 56 108 70 96 70Z", "#5d6370", 'stroke-width="4"') +
    p("M30 64 C24 64 22 58 26 56 M96 64 C100 64 103 60 100 56", "none", `stroke="${shade("#5d6370", 0.25)}" stroke-width="2.4"`) +
    line("M42 46 L54 52 M80 46 L68 52", 3.6) + `<circle cx="49" cy="57" r="2.8" fill="${INK}" ${ns}/><circle cx="71" cy="57" r="2.8" fill="${INK}" ${ns}/>` +
    `<ellipse cx="62" cy="65" rx="4.6" ry="3.4" fill="${INK}"/>` +
    line("M68 68 Q88 74 112 70 M66 76 Q82 88 106 90", 3.8, "#fff") +
    `<g transform="rotate(-4 60 101)">${p("M37 93 H83 Q87 93 87 97 V105 Q87 109 83 109 H37 Q33 109 33 105 V97 Q33 93 37 93Z", INK)}${word(60, 104.4, "STATUS RED", 8, "#ff6b6b")}</g>` },

  { id: "candle", label: "Candle for the Leaving", bg: "#2dd4bf", art: () => halo("#2dd4bf", 60, 44, 36) + ground(60, 112, 30) +
    `<g transform="rotate(12 96 66)">${p("M82 46 H108 V82 H82Z", "#fff")}${line("M86.6 54 H103.4 M86.6 60 H103.4 M86.6 66 H98", 2)}${word(95, 78, "H1?", 9.6, "#e63b2e")}</g>` +
    p("M60 12 C73 27 65 40 60 40 C55 40 47 27 60 12Z", "#ffb020") + p("M60 23 C65 30 62 36 60 36 C58 36 55 30 60 23Z", "#ffd23f", ns) + line("M60 40 V46", 2.6) +
    p("M44 46 H76 V104 H44Z", "#fffdf8", 'stroke-width="4"') + p("M70 46 H76 V104 H70Z", "#efe7d8", ns) +
    p("M44 50 Q44 58 47 58 Q50 58 50 50 Q50 62 53 62 Q56 62 56 50", "#fffdf8", 'stroke-width="2.4"') +
    `<circle cx="54" cy="68" r="4.4" fill="#fff"/><circle cx="66" cy="68" r="4.4" fill="#fff"/><circle cx="54" cy="67" r="2.2" fill="${INK}" ${ns}/><circle cx="66" cy="67" r="2.2" fill="${INK}" ${ns}/>` +
    line("M48.6 61.6 L56 60 M71.4 61.6 L64 60", 2.4) + line("M51 80 q2 -2.4 4 0 t4 0 t4 0 t4 0", 2.4) +
    p("M77 54 Q82 61 77 65 Q72 61 77 54Z", "#bfeaff", 'stroke-width="2"') +
    p("M32 102 H88 Q88 114 60 114 Q32 114 32 102Z", "#ffd23f", 'stroke-width="3.4"') },

  { id: "pint", label: "Pint of Plain", bg: "#ff8a3d", art: () => halo("#ff8a3d", 60, 60, 42) + ground(60, 114, 22) +
    p("M37 20 H83 L77 108 Q77 113 72 113 H48 Q43 113 43 108Z", "#1f1f24", 'stroke-width="4"') +
    p("M37 20 H83 L81.6 40 H38.4Z", "#fff3d6") + p("M38.4 40 H81.6 L81.3 44 Q60 47 38.7 44Z", "#e6cf9e", ns) +
    line("M38.4 40 H81.6", 2.4) + `<g ${ns} fill="#2bb24c"><circle cx="57" cy="29" r="3"/><circle cx="63" cy="29" r="3"/><circle cx="60" cy="25" r="3"/></g>` + line("M60 30 Q61 34 63 36", 1.8, "#2bb24c") +
    p("M44 50 L46 104", "none", 'stroke="#fff" stroke-width="3" opacity="0.35"') +
    `<circle cx="52" cy="66" r="4" fill="#fff" ${ns}/><circle cx="68" cy="66" r="4" fill="#fff" ${ns}/><circle cx="52.6" cy="66.6" r="2" fill="${INK}" ${ns}/><circle cx="68.6" cy="66.6" r="2" fill="${INK}" ${ns}/>` +
    line("M51 78 Q60 86 69 78", 2.6, "#fff") },

  /* new ones */
  { id: "fillet", label: "Chicken Fillet Roll", bg: "#ffd23f", art: () => halo("#ffd23f", 60, 56, 42) + ground(60, 104, 42, 5) +
    `<g transform="rotate(-16 60 66)">` +
    p("M10 64 C10 50 20 44 34 44 H92 C104 44 112 52 112 62 C112 70 106 74 96 74 H24 C16 74 10 70 10 64Z", "#e3a85c", 'stroke-width="4"') +
    line("M30 50 L38 58 M48 49 L56 57 M66 49 L74 57 M84 49 L92 57", 2.4, shade("#e3a85c", -0.25)) +
    p("M16 52 C24 47 40 46 60 46", "none", `stroke="${shade("#e3a85c", 0.4)}" stroke-width="2.6"`) +
    p("M14 72 Q22 66 30 72 T46 72 T62 72 T78 72 T94 72 T112 70 L110 78 H16Z", "#8ed36a", 'stroke-width="2.6"') +
    p("M12 76 C24 72 50 71 84 72 C100 72 112 74 116 80 C110 86 96 86 84 85 C50 84 24 84 12 80Z", "#c8742c", 'stroke-width="3"') +
    line("M30 78 Q34 75 38 78 M52 78 Q56 75 60 78 M74 78 Q78 75 82 78 M96 79 Q100 76 104 79", 1.6, shade("#c8742c", -0.3)) +
    p("M12 82 C12 94 22 98 36 98 H92 C104 98 112 92 112 84 C100 88 60 88 12 82Z", "#e3a85c", 'stroke-width="3.4"') +
    p("M112 78 Q118 86 113 92", "none", 'stroke="#fff" stroke-width="3.4"') +
    p("M4 70 L58 66 L62 104 L8 108Z", "#fffdf8", 'stroke-width="3.4"') + line("M10 78 L58 74 M22 70 L26 106", 1.6, "#d8d2c6") + `</g>` },

  { id: "immersion", label: "The Immersion", bg: "#9be7ff", art: () => halo("#9be7ff", 60, 56, 40) +
    p("M30 22 H90 Q96 22 96 28 V92 Q96 98 90 98 H30 Q24 98 24 92 V28 Q24 22 30 22Z", "#fffdf8", 'stroke-width="4"') +
    p("M90 22 Q96 22 96 28 V92 Q96 98 90 98 H86 V22Z", "#ebe5da", ns) +
    p("M40 40 H80 Q84 40 84 44 V66 Q84 70 80 70 H40 Q36 70 36 66 V44 Q36 40 40 40Z", "#e8e2d6", 'stroke-width="3"') +
    p("M50 44 H70 Q72 44 72 46 V54 H48 V46 Q48 44 50 44Z", "#e63b2e", 'stroke-width="2.6"') + p("M48 54 H72 V64 Q72 66 70 66 H50 Q48 66 48 64Z", "#fff", 'stroke-width="2.6"') +
    word(60, 52, "ON", 7, "#fff") + `<circle cx="80" cy="30" r="3.4" fill="#ff3b30" stroke-width="2"/>` + `<circle cx="80" cy="30" r="7" fill="#ff3b30" opacity="0.25" ${ns}/>` +
    word(60, 86, "IMMERSION", 7.6, INK) +
    `<g transform="rotate(-10 26 104)">${p("M8 96 Q8 90 14 90 H40 Q46 90 46 96 V108 Q46 114 40 114 H22 L14 120 V114 Q8 114 8 108Z", "#fff")}${word(27, 106, "IS IT ON?", 6.4, "#e63b2e")}</g>` },

  { id: "biscuittin", label: "The Biscuit Tin", bg: "#ff7eb6", art: () => halo("#ff7eb6", 60, 56, 40) + ground(60, 104, 40, 5) +
    p("M18 66 H102 V92 Q102 102 92 102 H28 Q18 102 18 92Z", "#2e5fa6", 'stroke-width="4"') +
    line("M24 74 H96 M24 94 H96", 1.8, "#e8c46a") + `<g ${ns} fill="#e8c46a">${[32, 46, 60, 74, 88].map((x) => `<circle cx="${x}" cy="84" r="2.2"/>`).join("")}</g>` +
    p("M20 66 C28 58 40 56 52 60", "none", 'stroke-width="2"') +
    [[34, 60, "#e63b2e"], [48, 56, "#ffd23f"], [62, 58, "#4ade80"], [76, 56, "#b794f6"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="10" height="12" rx="2" fill="${c}" stroke-width="2.4"/>${line(`M${x} ${y + 4} H${x + 10} M${x} ${y + 8} H${x + 10}`, 1.4, shade(c, -0.3))}`).join("") +
    line("M88 62 L100 40", 2.2, "#9aa3ad") + `<circle cx="100" cy="40" r="1.6" fill="#9aa3ad" ${ns}/>` + line("M88 62 Q70 52 86 44 Q98 38 104 50", 1.6, "#e63b2e") +
    `<g transform="rotate(-14 40 36)">${p("M14 26 H66 Q72 26 72 32 V44 Q72 50 66 50 H14 Q8 50 8 44 V32 Q8 26 14 26Z", "#2e5fa6", 'stroke-width="4"')}${p("M16 32 H64 V44 H16Z", "#3d71bf", ns)}${word(40, 42, "SEWING", 8.6, "#e8c46a")}</g>` },

  { id: "feis", label: "The Feis Wig", bg: "#b794f6", art: () => halo("#b794f6", 60, 52, 40) + ground(60, 112, 26) +
    p("M50 96 L46 112 H74 L70 96Z", "#d9d2c4") +
    p("M42 60 C42 42 50 36 60 36 C70 36 78 42 78 60 C78 80 70 92 60 92 C50 92 42 80 42 60Z", "#efe7d6", 'stroke-width="3.4"') +
    (() => {
      const curls = [];
      for (let k = 0; k < 11; k++) { const a = Math.PI * (0.95 + k * 0.11), x = 60 + Math.cos(a) * 30, y = 52 + Math.sin(a) * 26; curls.push([x, y]); }
      const ringlet = (x, y, len) => p(`M${x - 5} ${y} Q${x - 7} ${y + len * 0.25} ${x - 4} ${y + len * 0.5} Q${x - 7} ${y + len * 0.75} ${x - 4} ${y + len} H${x + 4} Q${x + 7} ${y + len * 0.75} ${x + 4} ${y + len * 0.5} Q${x + 7} ${y + len * 0.25} ${x + 5} ${y}Z`, "#8a4a26", 'stroke-width="2.6"') +
        line(`M${x - 4.6} ${y + len * 0.25} H${x + 4.6} M${x - 4.6} ${y + len * 0.5} H${x + 4.6} M${x - 4.6} ${y + len * 0.75} H${x + 4.6}`, 1.4, shade("#8a4a26", 0.3));
      return [[30, 54, 40], [40, 60, 40], [80, 60, 40], [90, 54, 40], [22, 44, 34], [98, 44, 34]].map(([x, y, l]) => ringlet(x, y, l)).join("") +
        curls.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.4" fill="#8a4a26" stroke-width="2.6"/>`).join("") + curls.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.6" fill="#8a4a26" ${ns}/>`).join("") +
        curls.map(([x, y]) => line(`M${x - 2.4} ${y} a2.4 2.4 0 1 1 2.4 2.4`, 1.6, shade("#8a4a26", 0.3))).join("");
    })() +
    p("M44 28 Q60 18 76 28 L72 36 Q60 30 48 36Z", "#2dd4bf", 'stroke-width="2.6"') + `<circle cx="60" cy="27" r="3" fill="#fff" stroke-width="1.6"/>` },

  { id: "ninetynine", label: "Ninety-Nine", bg: "#9be7ff", art: () => halo("#9be7ff", 60, 46, 38) +
    p("M42 62 L60 116 L78 62Z", "#e8b46a", 'stroke-width="4"') + line("M48 70 L70 92 M54 66 L74 84 M66 64 L52 78 M74 70 L56 88 M60 108 L66 102", 1.6, shade("#e8b46a", -0.28)) +
    p("M36 62 C30 52 38 42 46 44 C46 30 60 26 66 34 C76 30 86 40 82 50 C90 52 88 64 80 64 Q60 70 36 62Z", "#fffbf0", 'stroke-width="4"') +
    p("M48 56 Q56 50 64 54", "none", 'stroke="#e9e0cc" stroke-width="2.4"') +
    `<g transform="rotate(18 72 38)">${p("M68 10 H78 V44 H68Z", "#6b3a1e", 'stroke-width="3"')}${line("M70 14 V40 M73 14 V40 M76 14 V40", 1, shade("#6b3a1e", 0.25))}</g>` +
    p("M80 64 Q84 72 80 76 Q76 72 80 64Z", "#fffbf0", 'stroke-width="2"') },

  { id: "hottie", label: "Hot Water Bottle", bg: "#ff6b6b", art: () => halo("#ff6b6b", 60, 58, 40) +
    p("M52 14 H68 V26 H52Z", "#c84030") + p("M48 10 H72 V16 H48Z", "#c84030") +
    p("M40 26 H80 Q92 26 94 40 L96 96 Q96 108 84 108 H36 Q24 108 24 96 L26 40 Q28 26 40 26Z", "#e8524a", 'stroke-width="4"') +
    [44, 54, 64, 74, 84, 94].map((y) => line(`M32 ${y} H88`, 1.6, shade("#e8524a", -0.2))).join("") +
    p("M34 44 H86 V100 H34Z", "#f4a6c4", 'stroke-width="3"') + `<g ${ns} fill="#fff" opacity="0.7">${[[42, 52], [58, 56], [74, 50], [50, 72], [68, 70], [42, 90], [62, 88], [78, 92]].map(([x, y]) => `<path d="M${x} ${y + 2} c-4 -3 -3 -6 0 -4 c3 -2 4 1 0 4z"/>`).join("")}</g>` +
    eyes(52, 68, 70, 1) + line("M54 80 Q60 84 66 80", 2.6) + `<ellipse cx="46" cy="76" rx="4" ry="2.4" fill="#ff7272" opacity="0.5" ${ns}/><ellipse cx="74" cy="76" rx="4" ry="2.4" fill="#ff7272" opacity="0.5" ${ns}/>` },

  { id: "tea", label: "Ah Go On", bg: "#4ade80", art: () => halo("#4ade80", 60, 58, 40) + ground(60, 106, 34) +
    p("M18 96 H102 Q102 106 60 106 Q18 106 18 96Z", "#fffdf8", 'stroke-width="3.4"') +
    p("M30 54 H90 V78 Q90 98 60 98 Q30 98 30 78Z", "#fffdf8", 'stroke-width="4"') + p("M80 54 H90 V78 Q90 94 74 97 Q84 90 82 78Z", "#ece6dc", ns) +
    p("M90 62 Q104 62 104 74 Q104 86 88 86", "none", 'stroke-width="4"') +
    p("M30 54 Q60 62 90 54 Q60 48 30 54Z", "#a8682e") + line("M36 70 H84", 2, "#e63b2e") + line("M36 76 H84", 2, "#6ea8ff") +
    line("M46 44 Q42 38 46 32 Q50 26 46 20 M60 44 Q56 38 60 32 Q64 26 60 20 M74 44 Q70 38 74 32 Q78 26 74 20", 2.6, "#fff") +
    `<g transform="rotate(-8 30 30)">${p("M8 18 H52 Q56 18 56 22 V32 Q56 36 52 36 H22 L14 42 V36 H8 Q4 36 4 32 V22 Q4 18 8 18Z", "#fff")}${word(30, 31, "GO ON...", 8, "#e63b2e")}</g>` },
];

const ALL = [...PEOPLE, ...THINGS];
export const AVATARS = ALL.map(({ id, label, bg }) => ({ id, label, bg }));
const BY_ID = Object.fromEntries(ALL.map((a) => [a.id, a]));
export const isAvatar = (id) => !!BY_ID[id];
export const avatarLabel = (id) => (BY_ID[id] ? BY_ID[id].label : "");
// The drawing as a standalone SVG document (square, full bleed)
export function avatarSvg(id) {
  const a = BY_ID[id]; if (!a) return "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><rect width="120" height="120" fill="${a.bg}"/><g stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${a.art()}</g></svg>`;
}
// As a data: URL, safe inside url('…') and HTML attributes. Built once per picture.
const URLS = {};
export const avatarUrl = (id) => URLS[id] || (URLS[id] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(avatarSvg(id)).replace(/'/g, "%27"));
