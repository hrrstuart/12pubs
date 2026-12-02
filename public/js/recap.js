// Recap, Wrapped-style: stats, a title for everyone, and story-sized slides (1080×1920) drawn on canvas.
// Everything here comes from data the game already tracks, so nobody has to do anything extra on the night.
import { ICON_PATHS } from "./icons.js";
import { isAvatar, avatarUrl, avatarLabel } from "./avatars.js";
import { pubUrl } from "./pubs.js";
export const MODE_LABEL = { chill: "Chill", classic: "Classic", hard: "Savage" };

const PUB_COLORS = ["#ff8a3d", "#6ea8ff", "#ff7eb6", "#4ade80", "#b794f6", "#2dd4bf", "#ff6b6b", "#ffd23f"];
const STOP_COLORS = { water: "#9be7ff", food: "#ffd23f", finale: "#ff7eb6" };
const PLAYER_COLORS = ["#ff7eb6", "#6ea8ff", "#4ade80", "#ff8a3d", "#b794f6", "#ffd23f", "#2dd4bf", "#ff6b6b", "#9be7ff", "#f4a6ff", "#c4f25c", "#ffb38a"];
export const pubColor = (i, type) => STOP_COLORS[type] || PUB_COLORS[i % PUB_COLORS.length];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];

const time = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const day = (t) => new Date(t || Date.now()).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
const plural = (n, w) => `${n} ${n === 1 ? w : /(ch|sh|s|x)$/.test(w) ? w + "es" : w + "s"}`;
export function duration(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

// How many pubs someone was actually out for (late joiners and early exits count fairly)
export function attended(S, p) {
  const visited = S.plan.filter((x) => x.arrivedAt).length;
  const start = p.joinedPub || 0, end = p.leftPub != null ? Math.min(p.leftPub, visited - 1) : visited - 1;
  return Math.max(0, end - start + 1);
}
export function comingsAndGoings(S, p) {
  const bits = [];
  if (p.joinedPub) bits.push(`Joined at pub ${p.joinedPub + 1}`);
  if (p.leftPub != null) bits.push(`Headed home after pub ${p.leftPub + 1}`);
  return bits.join(" · ");
}

export function displayName(S, n, hide) {
  return hide ? "Player " + (S.players.findIndex((p) => p.n === n) + 1) : n;
}

/* ---------------- numbers ---------------- */
// Nights made before challenges became optional always had them
export const challengesOn = (S) => S.settings.challenges ?? true;
// A catch with no other reason is someone breaking the rule (missions and busts have a reason)
const ruleCatches = (S) => (S.catches || []).filter((c) => !c.why);
// Every pub you got to that had a rule: what it was, how often it got broken, and who it got most
export function ruleBreaks(S) {
  const cs = ruleCatches(S);
  return S.plan.map((p, i) => ({ ...p, i })).filter((p) => p.arrivedAt && p.type === "rule" && p.rule).map((p) => {
    const here = cs.filter((c) => c.pub === p.i), count = {};
    for (const c of here) count[c.playerId] = (count[c.playerId] || 0) + 1;
    const most = Math.max(0, ...Object.values(count)), ids = Object.keys(count).filter((id) => count[id] === most);
    return { i: p.i, name: p.name, text: p.rule.text, by: p.rule.by || null, n: here.length,
      // only worth naming if they were caught more than once and it's not a crowd
      downfall: most >= 2 && ids.length <= 2 ? { ids, n: most } : null };
  });
}
export function nightStats(S) {
  const visited = S.plan.map((p, i) => ({ ...p, i })).filter((p) => p.arrivedAt);
  const end = S.endAt || Date.now();
  const stays = visited.map((p, k) => ({ name: p.name, ms: (k + 1 < visited.length ? visited[k + 1].arrivedAt : end) - p.arrivedAt }));
  const longest = stays.length > 1 ? stays.reduce((a, b) => (b.ms > a.ms ? b : a)) : null;
  const quickest = stays.length > 1 ? stays.slice(0, -1).reduce((a, b) => (b.ms < a.ms ? b : a)) : null; // the finale doesn't count
  const rules = ruleBreaks(S);
  const worst = rules.reduce((a, b) => (b.n > (a ? a.n : 0) ? b : a), null);
  let challenges = 0;
  for (const p of visited) for (const c of [p.arrive, p.drop]) if (c && c.state === "done") challenges++;
  const plants = (S.plants || []).filter((x) => x.status === "approved");
  // Peak chaos: the 10 minutes with the most forfeits (needs at least 3 to count as chaos)
  let peak = null;
  const ts = (S.catches || []).filter((c) => c.at).slice().sort((a, b) => a.at - b.at);
  for (let i = 0, j = 0; j < ts.length; j++) {
    while (ts[j].at - ts[i].at > 10 * 60000) i++;
    const n = j - i + 1;
    if (n >= 3 && (!peak || n > peak.n)) peak = { n, at: ts[i].at, pub: S.plan[ts[i].pub] ? S.plan[ts[i].pub].name : null };
  }
  return {
    visited: visited.length,
    lastPub: visited.length ? visited[visited.length - 1].name : null,
    plants,
    out: S.startAt ? end - S.startAt : 0,
    forfeits: S.players.reduce((a, p) => a + p.forf, 0),
    skips: S.players.reduce((a, p) => a + p.skips, 0),
    // one drink each per pub you were actually there for (a water at the water stop counts too)
    drinks: S.players.reduce((a, p) => a + attended(S, p), 0),
    challenges, longest, quickest, peak,
    rulesBroken: rules.reduce((a, r) => a + r.n, 0),
    caught: new Set(ruleCatches(S).map((c) => c.playerId)).size,
    ruleThatGotYou: worst && worst.n ? { text: worst.text, pub: worst.name, n: worst.n } : null,
  };
}

// When people are level, say so rather than naming whoever's first in the list
function winners(names, total, val, unit) {
  const k = names.length, stat = plural(val, unit);
  if (k === 1) return { n: names[0], d: stat };
  if (k === 2) return { n: names.join(" & "), d: `${stat} each` };
  return { n: k === total ? "Everyone" : `${k}-way tie`, d: k === total ? `${stat} each` : `${stat} each: ${names.join(", ")}` };
}
export function awards(S, hide) {
  const ps = S.players, label = (n) => displayName(S, n, hide);
  const level = (list, k, v) => list.filter((p) => p[k] === v);
  const topForf = Math.max(...ps.map((p) => p.forf));
  // cleanest record only counts people who were there for at least half the night
  const visited = S.plan.filter((x) => x.arrivedAt).length;
  const stayers = ps.filter((p) => attended(S, p) >= Math.ceil(visited / 2));
  const pool = stayers.length ? stayers : ps, lowForf = Math.min(...pool.map((p) => p.forf));
  const topSkips = Math.max(...ps.map((p) => p.skips));
  const topPub = Math.max(...S.plan.map((p) => p.forf || 0)), messy = S.plan.filter((p) => (p.forf || 0) === topPub);
  const namesOf = (list) => list.map((p) => label(p.n));
  const worst = winners(namesOf(level(ps, "forf", topForf)), ps.length, topForf, "forfeit");
  const cleanest = winners(namesOf(level(pool, "forf", lowForf)), pool.length, lowForf, "forfeit");
  const pubs = winners(messy.map((p) => p.name), S.plan.length, topPub, "forfeit");
  const list = [
    { t: "Most forfeits", ...(topForf ? worst : { n: "Nobody", d: "A clean night?!" }) },
    { t: "Cleanest record", ...cleanest },
    { t: "Messiest pub", ...(topPub ? (messy.length === 1 ? { n: messy[0].name, d: plural(topPub, "forfeit") + " handed out" } : pubs) : { n: "None", d: "Saints, all of you" }) },
  ];
  if (S.settings.missions) {
    const done = ps.filter((p) => p.mission && p.mission.result === true).map((p) => label(p.n));
    list.push({ t: "Secret agents",
      n: done.length ? (done.length <= 2 ? done.join(" & ") : `${done.length} of ${ps.length}`) : "Nobody",
      d: done.length > 2 ? done.join(", ") : done.length ? `${done.length} of ${ps.length} missions done` : "Every mission failed" });
  } else {
    list.push({ t: "Escape artist", ...(topSkips ? winners(namesOf(level(ps, "skips", topSkips)), ps.length, topSkips, "skip token") : { n: "Nobody", d: "Nobody bottled it" }) });
  }
  return list;
}

/* ---------------- who did what to who ---------------- */
// Your nemesis caught you most; your victim is who you caught most. Needs 2+ so it means something.
export function rivals(S, p) {
  const top = (pairs) => {
    const count = {};
    for (const id of pairs) count[id] = (count[id] || 0) + 1;
    const best = Math.max(0, ...Object.values(count));
    const ids = Object.keys(count).filter((id) => count[id] === best);
    return best >= 2 && ids.length <= 2 ? { ids, n: best } : null;
  };
  const cs = (S.catches || []).filter((c) => c.byId && c.byId !== c.playerId && c.why !== "wrong");
  return { nemesis: top(cs.filter((c) => c.playerId === p.id).map((c) => c.byId)), victim: top(cs.filter((c) => c.byId === p.id).map((c) => c.playerId)) };
}
const nameOf = (S, id, hide) => { const p = S.players.find((x) => x.id === id); return p ? displayName(S, p.n, hide) : "?"; };
// The receipts: the most personal lines we can say about someone's night
export function receipts(S, p, hide) {
  const out = [], r = rivals(S, p), names = (x) => x.ids.map((id) => nameOf(S, id, hide)).join(" & ");
  if (r.nemesis) out.push(`😈 Nemesis: ${names(r.nemesis)}, caught you ${r.nemesis.n}×`);
  if (r.victim) out.push(`🎯 Favourite victim: ${names(r.victim)}, ${r.victim.n}×`);
  const m = p.mission;
  if (m && m.text) out.push(`🤫 “${m.text}” ${m.result === true ? "✅" : m.busted ? `🚨 busted by ${hide ? "someone" : m.bustedBy}` : m.result === false ? "❌" : "(never even tried)"}`);
  const planted = (S.plants || []).filter((x) => x.by === p.id && x.status === "approved" && x.revealed);
  if (planted.length) { const x = planted[0]; out.push(`🎁 Planted “${x.text}”${x.kind === "rule" && x.breaks ? `, ${plural(x.breaks, "catch")}` : ""}`); }
  const cg = comingsAndGoings(S, p); if (cg) out.push(cg);
  return out;
}

/* ---------------- a title for everyone ---------------- */
export const TITLES = {
  menace:  { em: "🚨", t: "Known to Gardaí", d: [
    "Caught more than anyone. Investigations are ongoing.",
    "{caught}. A tribunal will report back in 2041.",
    "{caught}. Still cost the taxpayer less than the bike shed.",
    "{caught}. Still more accountable than the Dáil.",
    "{caught}. Gardaí appealed for witnesses. Nobody came forward.",
  ] },
  escape:  { em: "🏝️", t: "The Tax Exile", d: [
    "Burned the most skip tokens. Contributed nothing.",
    "{skips} used. Effective forfeit rate: 12.5%.",
    "Has a letterbox in Luxembourg and no forfeits.",
    "Paid nothing, owes nothing, lives in Monaco now.",
    "Dodged more than a Revenue audit.",
  ] },
  game:    { em: "👍", t: "Yes Man", d: [
    "Did the most challenges. Couldn't say no.",
    "{chall}. Would've signed off the Children's Hospital budget too.",
    "{chall}. Says yes like a councillor at a planning meeting.",
    "{chall} done, unpaid. Should've joined a union.",
    "Never once said no. Someone check on this person.",
  ] },
  saint:   { em: "😇", t: "Airtight Alibi", d: [
    "Not caught once all night. Suspicious, honestly.",
    "Caught 0 times. Either a saint or has a very good PR firm.",
    "Caught 0 times. An internal review found no wrongdoing.",
    "Caught 0 times. Cleared by an inquiry they set up themselves.",
    "Caught 0 times. The files were lost in a flood.",
  ] },
  early:   { em: "🧳", t: "The Emigrant", d: [
    "Left after pub {pub}. Still talked about.",
    "Left after pub {pub}. Couldn't afford the rent here either.",
    "Left after pub {pub}. Living in Sydney now and won't shut up about it.",
    "Left after pub {pub}. Their mam is devastated.",
    "Gone after pub {pub}. Back at Christmas to complain about the prices.",
  ] },
  late:    { em: "✈️", t: "The Returned Yank", d: [
    "Turned up at pub {pub}, acting like they never left.",
    "Landed at pub {pub}. Asked where the leprechauns were.",
    "Turned up at pub {pub}. Great-grandmother was from here, apparently.",
    "Arrived at pub {pub}. Tried to tip the barman and caused an incident.",
  ] },
  mastermind: { em: "🌱", t: "Green Fingers", d: [
    "Planted the surprise that caught the most people.",
    "Planted the evidence. Nobody can prove it.",
    "Planted it, watered it, denied all knowledge.",
    "Planted a surprise. Planning permission pending since 2019.",
  ] },
  agent:   { em: "🕵️", t: "Keyser Söze", d: [
    "Pulled off the secret mission. And like that, gone.",
    "Pulled off the secret mission. Would make a great Special Adviser.",
    "Mission complete. No paper trail, no receipts, no comment.",
    "Mission complete. Has declined to come before the committee.",
  ] },
  chaos:   { em: "🕺", t: "Uncle at a Wedding", d: [
    "Caught more than most. Someone find them a chair.",
    "{caught}. Has opinions on the government and will share them.",
    "{caught}. Gave a speech nobody asked for.",
    "{caught}. Currently explaining the housing crisis to a stranger.",
  ] },
  steady:  { em: "🦺", t: "The Designated Adult", d: [
    "Kept the head. Mostly.",
    "Kept the head. In this economy.",
    "Kept the head. Somebody has to, the government won't.",
    "Knows where everyone's coat is. Deserves a State funeral.",
    "Minded everyone all night, unpaid, like a student nurse.",
  ] },
  wild:    { em: "🌦️", t: "Irish Weather", d: [
    "Four seasons in one night. Kept everyone guessing.",
    "Went Status Orange without warning.",
    "Forecast said dry. Forecast was wrong.",
    "Bright spells, scattered showers, one incident outside a chipper.",
    "Caused more cancellations than Dublin Bus.",
  ] },
  main:    { em: "🎩", t: "Mayor of the Smoking Area", d: [
    "Knew everyone out there by the end of the night.",
    "Knew everyone out there. Has promised them all a house.",
    "Elected by acclaim. Promised to fix the queue for the jacks. Didn't.",
    "Ran on a platform of 'lend us a lighter'.",
    "Not one of their promises will survive till morning.",
  ] },
  legend:  { em: "🦪", t: "Molly Malone", d: [
    "Made it the whole way. Alive, alive-oh.",
    "Made it the whole way, like a HSE waiting list.",
    "Made it the whole way. Faster than the Luas to Finglas.",
    "Survived all of it. The Children's Hospital still isn't finished.",
  ] },
};
// Same line on everyone's phone and every redraw, but different from night to night
export function titleLine(S, p, key) {
  const lines = TITLES[key].d;
  let h = 0;
  for (const c of `${S.code || ""}|${p.id}|${key}`) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return lines[h % lines.length]
    .replace("{caught}", `Caught ${plural(p.forf, "time")}`)
    .replace("{skips}", plural(p.skips, "skip token"))
    .replace("{chall}", plural(p.chall, "challenge"))
    .replace("{pub}", String((key === "early" ? p.leftPub : p.joinedPub) + 1));
}
// Everyone gets a title. Each person takes the first one that fits them and that nobody has yet,
// so a group of 5 usually gets 5 different titles.
export function titles(S) {
  const ps = S.players, used = new Set(), out = {};
  const uniqueMax = (k) => { const m = Math.max(...ps.map((p) => p[k])); const top = ps.filter((p) => p[k] === m); return m > 0 && top.length === 1 ? top[0].id : null; };
  const avg = ps.reduce((a, p) => a + p.forf, 0) / ps.length;
  const menace = uniqueMax("forf"), escape = uniqueMax("skips"), game = uniqueMax("chall");
  // whose planted surprises caught the most people (unique winner, at least one catch)
  const caughtBy = {};
  for (const x of S.plants || []) if (x.revealed && x.breaks) caughtBy[x.by] = (caughtBy[x.by] || 0) + x.breaks;
  const topCaught = Math.max(0, ...Object.values(caughtBy));
  const masterIds = Object.keys(caughtBy).filter((id) => caughtBy[id] === topCaught);
  const mastermind = topCaught > 0 && masterIds.length === 1 ? masterIds[0] : null;
  const fits = (p) => [
    menace === p.id && "menace", mastermind === p.id && "mastermind", p.leftPub != null && "early", p.joinedPub > 0 && "late",
    escape === p.id && "escape", game === p.id && "game",
    p.forf === 0 && "saint", p.mission && p.mission.result === true && "agent",
    p.forf > avg && "chaos", p.forf <= avg && "steady", "wild", "main", "legend",
  ].filter(Boolean);
  // people with a standout stat pick first
  const order = ps.slice().sort((a, b) => [menace, mastermind, escape, game].includes(b.id) - [menace, mastermind, escape, game].includes(a.id));
  for (const p of order) {
    const opts = fits(p), pick = opts.find((k) => !used.has(k)) || opts[0];
    used.add(pick);
    out[p.id] = { ...TITLES[pick], d: titleLine(S, p, pick) };
  }
  return out;
}

export function recapText(S, hide) {
  const st = nightStats(S), tt = titles(S);
  const lines = [`🍻 ${S.settings.crew ? S.settings.crew + " · " : ""}12 Pubs · ${MODE_LABEL[S.settings.mode]} · ${duration(st.out)} out`, ""];
  const rb = Object.fromEntries(ruleBreaks(S).map((r) => [r.i, r]));
  S.plan.forEach((p, i) => {
    lines.push(`${i + 1}. ${p.name}${p.arrivedAt ? ` (${time(p.arrivedAt)})` : ""}`);
    const r = rb[i];
    if (r) lines.push(`   📜 ${r.by ? `${displayName(S, r.by, hide)}'s rule: ` : ""}${r.text} · ${r.n ? `broken ${r.n}×` : "nobody broke it"}`);
  });
  lines.push("", ...awards(S, hide).map((a) => `🏆 ${a.t}: ${a.n} (${a.d})`));
  lines.push("", ...S.players.map((p) => `${tt[p.id].em} ${displayName(S, p.n, hide)}: ${tt[p.id].t}${comingsAndGoings(S, p) ? ` (${comingsAndGoings(S, p).toLowerCase()})` : ""}`));
  if (S.settings.missions) {
    lines.push("", "🤫 Secret missions");
    S.players.forEach((p) => { if (p.mission) lines.push(`${p.mission.result === true ? "✅" : p.mission.result === false ? "❌" : "–"} ${displayName(S, p.n, hide)}: ${p.mission.text}`); });
  }
  const planted = (S.plants || []).filter((x) => x.status === "approved");
  if (planted.length) {
    lines.push("", "🎁 Planted surprises");
    planted.forEach((x) => lines.push(`${displayName(S, x.byName, hide)}'s ${x.kind} (pub ${x.pub + 1}): ${x.text}${!x.revealed ? " (never got its moment)" : x.kind === "rule" ? ` · caught ${x.breaks}` : ""}`));
  }
  for (const q of S.quotes || []) lines.push("", `💬 “${q.text}”`);
  lines.push("", "Play yours at 12pubs.ie");
  return lines.join("\n");
}

/* ---------------- drawing ---------------- */
const BIG_GROUP = 12; // above this the recap only shows the extremes
const W = 1080, H = 1920, INK = "#17171a", CREAM = "#fff7e8", WHITE = "#ffffff";
const F = (w, s, fam = "Fredoka") => `${w} ${s}px ${fam}, "Arial Rounded MT Bold", system-ui, sans-serif`;
const B = (s, w = 700) => F(w, s, "Figtree"); // body text on the images
// The handwritten layer: one marker note per slide, like a mate scribbled on it
const M = (s) => `400 ${s}px "Permanent Marker", "Marker Felt", "Comic Sans MS", cursive`;
const MARK = "#e0262b";
// Same scribble and same wonk on every phone, different from night to night
const hsh = (str) => { let h = 0; for (const c of str) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const pick = (S, salt, list) => list[hsh(`${S.code || ""}|${salt}`) % list.length];
const jit = (S, salt, range) => ((hsh(`${S.code || ""}|${salt}`) % 1000) / 1000 * 2 - 1) * range;

export async function loadFonts() {
  try { await Promise.all(["700 60px Fredoka", "600 30px Fredoka", "700 30px Figtree", "600 30px Figtree", `400 40px "Permanent Marker"`].map((f) => document.fonts.load(f))); } catch { /* system fonts */ }
}

function canvas(bg) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const g = {
    c, x, rr,
    box(X, Y, w, h, r, fill, sh = 10) {
      if (sh) { x.fillStyle = INK; rr(X + sh, Y + sh, w, h, r); x.fill(); }
      x.fillStyle = fill; rr(X, Y, w, h, r); x.fill();
      x.lineWidth = 6; x.strokeStyle = INK; rr(X, Y, w, h, r); x.stroke();
    },
    text(t, X, Y, font, color = INK, align = "left") { x.font = font; x.fillStyle = color; x.textAlign = align; x.fillText(t, X, Y); x.textAlign = "left"; },
    fit(t, font, max) { x.font = font; if (x.measureText(t).width <= max) return t; while (t.length && x.measureText(t + "…").width > max) t = t.slice(0, -1); return t + "…"; },
    wrap(t, font, max, maxLines = 3) {
      x.font = font; const words = String(t).split(/\s+/); const lines = []; let line = "";
      for (const w of words) { const test = line ? line + " " + w : w; if (x.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test; }
      if (line) lines.push(line);
      if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = g.fit(lines[maxLines - 1] + "…", font, max); }
      return lines;
    },
    // A kicker pill, optionally with one of the app's icons in front of the words
    sticker(t, X, Y, fill = INK, color = WHITE, ic = null) {
      x.font = F(600, 30); const pad = ic ? 74 : 26, w = x.measureText(t).width + pad + 26;
      x.save(); x.translate(X, Y); x.rotate(-0.03);
      x.fillStyle = fill; rr(0, 0, w, 62, 31); x.fill();
      if (fill !== INK) { x.lineWidth = 5; x.strokeStyle = INK; rr(0, 0, w, 62, 31); x.stroke(); }
      if (ic) g.icon(ic, 26, 13, 34, color, 2.6);
      x.font = F(600, 30); x.fillStyle = color; x.fillText(t, pad, 42); x.restore();
    },
    // One of the interface icons (Lucide paths), drawn as an outline. lw is in icon units (the app uses 2.5).
    icon(name, X, Y, size, color = INK, lw = 2.5) {
      const els = ICON_SHAPES[name]; if (!els) return;
      x.save(); x.translate(X, Y); x.scale(size / 24, size / 24);
      x.strokeStyle = color; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round";
      for (const p of els) x.stroke(p);
      x.restore();
    },
    // The slide's one illustration: its icon, huge and cropped off the edge, quietly behind everything
    motif(name, { X = W - 470, Y = -70, size = 640, rot = -0.16, color = INK, alpha = 0.1, lw = 1.6 } = {}) {
      x.save(); x.globalAlpha = alpha; x.translate(X + size / 2, Y + size / 2); x.rotate(rot);
      g.icon(name, -size / 2, -size / 2, size, color, lw); x.restore();
    },
    // Background interest used to be confetti; it's now the motif. Kept so older calls still draw nothing odd.
    confetti() {},
    // Every image carries the address, so anyone who sees a story knows where to go: a folio strip along the bottom
    footer(t = "12pubs.ie", right = FOLIO) {
      x.fillStyle = INK; x.fillRect(0, H - 118, W, 118);
      x.font = F(700, 46); x.fillStyle = "#ffd23f"; x.textAlign = "left"; x.fillText(t, 80, H - 44);
      if (right) { x.font = F(600, 28); x.fillStyle = WHITE; x.textAlign = "right"; x.fillText(g.fit(right, F(600, 28), W - 160 - x.measureText(t).width - 60), W - 80, H - 48); x.textAlign = "left"; }
    },
    // A handwritten note. Shrinks to fit maxW rather than running off.
    note(t, X, Y, size = 50, rot = -0.06, color = MARK, align = "left", maxW = 900) {
      while (size > 36) { x.font = M(size); if (x.measureText(t).width <= maxW) break; size -= 2; }
      const lines = g.wrap(t, M(size), maxW, 2);
      x.save(); x.translate(X, Y); x.rotate(rot); x.font = M(size); x.fillStyle = color; x.textAlign = align;
      lines.forEach((l, k) => x.fillText(l, 0, k * size * 1.05)); x.restore();
    },
    // A hand-drawn arrow from one point to another, with a bit of a bend
    arrow(x1, y1, x2, y2, color = MARK, bend = 0.25) {
      const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
      x.save(); x.strokeStyle = color; x.lineWidth = 6; x.lineCap = "round"; x.lineJoin = "round";
      x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo(mx, my, x2, y2); x.stroke();
      const a = Math.atan2(y2 - my, x2 - mx);
      x.beginPath(); x.moveTo(x2 - 26 * Math.cos(a - 0.45), y2 - 26 * Math.sin(a - 0.45)); x.lineTo(x2, y2); x.lineTo(x2 - 26 * Math.cos(a + 0.45), y2 - 26 * Math.sin(a + 0.45)); x.stroke();
      x.restore();
    },
    // Where a pint sat on the page: a faint, uneven ring
    ring(X, Y, r) {
      x.save(); x.strokeStyle = "#7a4a1a"; x.lineCap = "round";
      for (let k = 0; k < 48; k++) {
        const a0 = (k / 48) * Math.PI * 2, a1 = ((k + 1.2) / 48) * Math.PI * 2;
        x.globalAlpha = 0.1 + 0.07 * Math.sin(k * 0.7); x.lineWidth = 7 + 5 * Math.sin(k * 0.45);
        x.beginPath(); x.arc(X, Y, r + 2 * Math.sin(k * 1.3), a0, a1); x.stroke();
      }
      x.globalAlpha = 0.07; x.lineWidth = 4; x.beginPath(); x.arc(X + 10, Y + 6, r * 0.96, 0.6, 3.6); x.stroke();
      x.restore();
    },
    logo(X, Y, s = 1) {
      x.save(); x.translate(X, Y); x.scale(s, s); x.rotate(-0.05);
      x.fillStyle = INK; x.beginPath(); x.arc(78, 78, 72, 0, 7); x.fill();
      x.fillStyle = "#ffd23f"; x.beginPath(); x.arc(70, 70, 72, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
      x.fillStyle = INK; x.font = F(700, 76); x.textAlign = "center"; x.fillText("12", 70, 96); x.textAlign = "left";
      g.box(160, 18, 250, 110, 22, "#ff7eb6", 8);
      x.fillStyle = INK; x.font = F(700, 78); x.fillText("PUBS", 180, 102);
      x.restore();
    },
    // face: { img } (a photo from this phone), { emoji } or { letter }
    avatar(X, Y, r, color, face) {
      x.fillStyle = INK; x.beginPath(); x.arc(X + r * 0.1, Y + r * 0.1, r, 0, 7); x.fill();
      x.fillStyle = color; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill();
      if (face.img) { x.save(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.clip(); x.drawImage(face.img, X - r, Y - r, r * 2, r * 2); x.restore(); }
      else if (face.emoji) g.text(face.emoji, X, Y + r * 0.38, F(400, r * 1.05, "system-ui"), INK, "center");
      else g.text(face.letter, X, Y + r * 0.36, F(700, r), INK, "center");
      x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.arc(X, Y, r, 0, 7); x.stroke();
    },
  };
  return g;
}

// The app's icons as canvas paths. Built on first use (Path2D only exists in the browser).
const ICON_SHAPES = new Proxy({}, { get(cache, name) {
  if (name in cache) return cache[name];
  const src = ICON_PATHS[name]; if (!src || typeof Path2D === "undefined") return (cache[name] = null);
  const num = (el, a) => parseFloat((el.match(new RegExp(`\\b${a}="([^"]+)"`)) || [])[1] || 0);
  const out = [];
  for (const el of src.match(/<[a-z]+[^>]*>/g) || []) {
    const tag = el.slice(1).split(/[\s/>]/)[0], p = new Path2D();
    if (tag === "path") p.addPath(new Path2D((el.match(/\bd="([^"]+)"/) || [])[1] || ""));
    else if (tag === "circle") p.arc(num(el, "cx"), num(el, "cy"), num(el, "r"), 0, Math.PI * 2);
    else if (tag === "ellipse") p.ellipse(num(el, "cx"), num(el, "cy"), num(el, "rx"), num(el, "ry"), 0, 0, Math.PI * 2);
    else if (tag === "rect") { const r = num(el, "rx"); r && p.roundRect ? p.roundRect(num(el, "x"), num(el, "y"), num(el, "width"), num(el, "height"), r) : p.rect(num(el, "x"), num(el, "y"), num(el, "width"), num(el, "height")); }
    else if (tag === "line") { p.moveTo(num(el, "x1"), num(el, "y1")); p.lineTo(num(el, "x2"), num(el, "y2")); }
    else if (tag === "polyline" || tag === "polygon") {
      const pts = ((el.match(/\bpoints="([^"]+)"/) || [])[1] || "").trim().split(/[\s,]+/).map(Number);
      for (let k = 0; k < pts.length; k += 2) k ? p.lineTo(pts[k], pts[k + 1]) : p.moveTo(pts[k], pts[k + 1]);
      if (tag === "polygon") p.closePath();
    } else continue;
    out.push(p);
  }
  return (cache[name] = out);
} });
// The right-hand side of the footer strip: crew and date. Set per night in buildSlides.
let FOLIO = "";

// What to draw in someone's circle. Hiding names hides faces too.
let FACES = {};
// The state-of-you drawing for each pub on the route slide (loaded in buildSlides)
let PUBFACES = [];
const loadImg = (url) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = url; });
const faceOf = (S, p, i, hide) => hide ? { letter: String(i + 1) } : FACES[p.id] ? { img: FACES[p.id] } : p.emoji ? { emoji: p.emoji } : { letter: p.n[0].toUpperCase() };

function slideCover(S, hide) {
  const st = nightStats(S), g = canvas("#ff7eb6");
  g.motif("finale", { X: W - 560, Y: 330, size: 760, rot: 0.12, alpha: 0.12 });
  g.logo(80, 90);
  const done = st.visited >= 12;
  const big = (t, y) => { let size = 150; while (size > 80) { g.x.font = F(700, size); if (g.x.measureText(t).width <= 920) break; size -= 6; } g.text(t, 80, y, F(700, size)); };
  const crew = (S.settings.crew || "").trim();
  if (crew) g.text(g.fit(crew, F(700, 64), 920), 82, done ? 590 : 570, F(700, 64), WHITE);
  if (done) { big("We made it!", 720); g.text(day(S.startAt), 82, 810, B(40)); }
  else {
    big(`We did ${st.visited} pubs!`, 700);
    g.text(g.fit(`Called it at ${st.lastPub || "the pub"}. Still counts.`, B(40), 920), 82, 780, B(40));
    g.text(day(S.startAt), 82, 840, B(36, 600));
  }
  // the gang
  const n = S.players.length, r = n > 8 ? 52 : n > 5 ? 64 : 80, gap = r * 2 + 26, perRow = Math.floor((W - 160) / gap);
  const faces = n > 14 ? 13 : n; // two rows is all that fits; the rest become "+36"
  S.players.slice(0, faces).forEach((p, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    const col_ = playerColor(i) === "#ff7eb6" ? WHITE : playerColor(i); // don't vanish into the pink cover
    g.avatar(80 + r + col * gap, 1040 + row * (gap + 10), r, col_, faceOf(S, p, i, hide));
  });
  if (faces < n) g.avatar(80 + r + (faces % perRow) * gap, 1040 + Math.floor(faces / perRow) * (gap + 10), r, WHITE, { letter: `+${n - faces}` });
  g.note(pick(S, "cover", done ? ["never again.", "never again (until next year)", "same time next year?", "legends, the lot of yous", "the mammy can never see this"] : ["still counts.", "we'll get the rest next year", "a strategic retreat"]), 990, 1424, 46, -0.05, INK, "right", 820);
  g.box(80, 1450, 920, 240, 32, WHITE);
  g.text(duration(st.out), 130, 1570, F(700, 96));
  g.text(`out · ${n} of you · ${MODE_LABEL[S.settings.mode]}`, 132, 1636, B(36, 600));
  g.footer();
  return g.c;
}

// The passport: a stamp for every pub you got to, crooked like real ones, with its rule
const STOP_LINE = { water: "Water stop. Actual water.", food: "Food stop. Soakage.", finale: "The finale. No rules." };
function slidePassport(S) {
  const g = canvas(CREAM), x = g.x;
  g.motif("pin", { alpha: 0.06 });
  g.sticker("THE PASSPORT", 80, 90, INK, WHITE, "pin");
  const reached = S.plan.filter((p) => p.arrivedAt).length;
  g.text(reached >= 12 ? "12 stamps." : `${reached} of 12 stamped.`, 80, 270, F(700, 104));
  const rb = Object.fromEntries(ruleBreaks(S).map((r) => [r.i, r]));
  const top = 336, cw = 306, ch = 352, sw = 270, sh = 316;
  const most = Math.max(0, ...S.plan.map((p) => p.forf || 0));
  const messy = most >= 3 && S.plan.filter((p) => (p.forf || 0) === most).length === 1 ? S.plan.findIndex((p) => (p.forf || 0) === most) : -1;
  const at = [];
  S.plan.forEach((p, i) => {
    const cx = 80 + cw * (i % 3) + cw / 2 + jit(S, `px${i}`, 10), cy = top + ch * Math.floor(i / 3) + ch / 2 + jit(S, `py${i}`, 8);
    at[i] = [cx, cy];
    x.save(); x.translate(cx, cy); x.rotate(jit(S, `pr${i}`, 0.08));
    if (!p.arrivedAt) {
      x.setLineDash([14, 12]); x.lineWidth = 4; x.strokeStyle = "#c2b59d"; g.rr(-sw / 2, -sh / 2, sw, sh, 26); x.stroke(); x.setLineDash([]);
      g.text(`Pub ${i + 1}`, 0, -6, F(700, 40), "#b3a68e", "center");
      g.note("didn't make it", 0, 50, 34, -0.05, "#b3a68e", "center");
      x.restore(); return;
    }
    g.box(-sw / 2, -sh / 2, sw, sh, 26, pubColor(i, p.type), 7);
    x.setLineDash([10, 9]); x.lineWidth = 3; x.strokeStyle = "rgba(255,255,255,0.9)"; g.rr(-sw / 2 + 12, -sh / 2 + 12, sw - 24, sh - 24, 18); x.stroke(); x.setLineDash([]);
    if (PUBFACES[i]) g.avatar(0, -sh / 2 + 76, 54, WHITE, { img: PUBFACES[i] });
    x.fillStyle = INK; x.beginPath(); x.arc(44, -sh / 2 + 114, 22, 0, 7); x.fill();
    g.text(String(i + 1), 44, -sh / 2 + 124, F(700, 26), WHITE, "center");
    let ns = 34; x.font = F(700, ns); while (ns > 24 && x.measureText(p.name).width > sw - 40) { ns -= 2; x.font = F(700, ns); }
    g.text(g.fit(p.name, F(700, ns), sw - 40), 0, -sh / 2 + 176, F(700, ns), INK, "center");
    const r = rb[i], when = new Date(p.arrivedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    g.text(g.fit([when, r ? (r.n ? `broken ${r.n}×` : "never broken") : null].filter(Boolean).join(" · "), B(23, 700), sw - 36), 0, -sh / 2 + 210, B(23, 700), INK, "center");
    const body = p.type === "rule" && p.rule ? `“${p.rule.text}”` : STOP_LINE[p.type] || "";
    g.wrap(body, B(22, 600), sw - 46, 3).forEach((l, k) => g.text(l, 0, -sh / 2 + 244 + k * 26, B(22, 600), INK, "center"));
    x.restore();
  });
  // evidence: a pint ring on one of the stamps, and a note on the messiest pub
  const ri = hsh(`${S.code || ""}|ring`) % Math.max(1, reached), [rx, ry] = at[ri] || [800, 1500];
  g.ring(rx + 70, ry + 90, 92);
  if (messy >= 0) { const [mx, my] = at[messy]; g.note(pick(S, "messy", ["carnage!", "what happened here", "don't ask", "the incident"]), mx, my - sh / 2 - 8, 40, -0.08, MARK, "center", 280); }
  g.footer();
  return g.c;
}

function slideRules(S, hide) {
  const list = ruleBreaks(S), total = list.reduce((a, r) => a + r.n, 0), most = Math.max(0, ...list.map((r) => r.n));
  const g = canvas("#4ade80");
  g.motif("rule");
  g.sticker("THE RULES", 80, 90, INK, WHITE, "rule");
  const head = total ? `${plural(total, "rule")} broken.` : "Not one rule broken.";
  let size = 96; g.x.font = F(700, size);
  while (size > 60 && g.x.measureText(head).width > 920) { size -= 4; g.x.font = F(700, size); }
  g.text(head, 80, 270, F(700, size));
  g.note(total >= 15 ? "shocking." : total >= 6 ? "not great, lads" : total ? "nearly saints" : "suspicious.", 1000, 186, 44, -0.08, MARK, "right", 420);
  // Rows fit their text; a long night falls back to equal rows so all nine fit
  const top = 340, gap = 18, avail = H - top - 170;
  const layout = (tall) => {
    const nameSize = tall ? 36 : 30, ruleSize = tall ? 32 : 26, lh = Math.round(ruleSize * 1.25), ruleF = B(ruleSize, 600);
    const nameAt = nameSize + (tall ? 20 : 16), ruleAt = nameAt + ruleSize + (tall ? 18 : 16); // baselines from the top of the row
    return list.map((r) => {
      const text = `${r.by ? `${displayName(S, r.by, hide)}'s: ` : ""}“${r.text}”`;
      const lines = g.wrap(text, ruleF, 720, tall ? 3 : 2);
      return { r, lines, nameSize, ruleF, lh, nameAt, ruleAt, h: ruleAt + (lines.length - 1) * lh + (tall ? 34 : 22) };
    });
  };
  const stack = (rows) => rows.reduce((a, x) => a + x.h, 0) + gap * (rows.length - 1);
  let rows = layout(true);
  if (stack(rows) > avail) rows = layout(false);
  if (stack(rows) > avail) { const h = (avail - gap * (rows.length - 1)) / rows.length; rows.forEach((x) => { x.h = h; x.lines = x.lines.slice(0, Math.max(1, Math.floor((h - x.ruleAt - 12) / x.lh) + 1)); }); }
  let y = top;
  for (const { r, lines, nameSize, ruleF, lh, nameAt, ruleAt, h } of rows) {
    const worst = r.n && r.n === most; // the one that got you is yellow, and lifted off the page
    g.box(80, y, 920, h, 26, worst ? "#ffd23f" : WHITE, worst ? 8 : 0);
    const who = r.downfall ? ` · ${r.downfall.ids.map((id) => nameOf(S, id, hide)).join(" & ")}'s downfall` : "";
    const nameF = F(700, nameSize);
    g.text(g.fit(`${r.i + 1} · ${r.name}${who}`, nameF, 740), 120, y + nameAt, nameF);
    lines.forEach((l, j) => g.text(l, 120, y + ruleAt + j * lh, ruleF));
    g.text(r.n ? `${r.n}×` : "0", 960, y + h / 2 + 22, F(700, nameSize > 30 ? 68 : 56), r.n ? INK : "#7a7a7a", "right");
    y += h + gap;
  }
  g.footer();
  return g.c;
}

function slideNumbers(S) {
  const st = nightStats(S), g = canvas("#6ea8ff");
  g.motif("dice");
  g.sticker("THE NUMBERS", 80, 90, INK, WHITE, "dice");
  g.ring(930, 250, 96);
  g.text("The damage.", 80, 280, F(700, 110));
  const tiles = [
    [duration(st.out), "out"],
    [String(st.rulesBroken), st.rulesBroken === 1 ? "rule broken" : "rules broken"],
    challengesOn(S) ? [String(st.challenges), "challenges done"] : [`${st.caught} of ${S.players.length}`, "got caught"],
    [String(st.drinks), "drinks, give or take"],
  ];
  tiles.forEach(([big, small], k) => {
    const X = 80 + (k % 2) * 470, Y = 360 + Math.floor(k / 2) * 290;
    g.box(X, Y, 440, 250, 30, WHITE, 0);
    g.text(g.fit(big, F(700, 96), 380), X + 34, Y + 140, F(700, 96));
    g.text(small, X + 36, Y + 200, B(32, 600));
    if (k === 3) g.note("(give)", X + 400, Y + 118, 44, -0.14, MARK, "right", 200);
  });
  let y = 960;
  const wide = (label, main, sub, maxLines = 2) => {
    // shrink long text before cutting it off, so the punchline survives
    let size = 50;
    while (size > 34 && g.wrap(main, F(700, size), 840, 99).length > maxLines) size -= 4;
    const font = F(700, size), lh = Math.round(size * 1.24);
    const lines = g.wrap(main, font, 840, maxLines), h = 120 + lines.length * lh + (sub ? 50 : 0);
    g.box(80, y, 920, h, 30, "#ffd23f", y === 960 ? 10 : 0); // the headline stat is the only one lifted
    g.text(label, 120, y + 66, F(600, 28));
    lines.forEach((l, i) => g.text(l, 120, y + 136 + i * lh, font));
    if (sub) g.text(sub, 120, y + 136 + lines.length * lh + 4, B(32, 600));
    y += h + 30;
  };
  if (st.ruleThatGotYou) wide("THE RULE THAT GOT YOU", `“${st.ruleThatGotYou.text}”`, `${plural(st.ruleThatGotYou.n, "catch")} at ${st.ruleThatGotYou.pub}`, 3);
  if (st.peak && y < 1450) wide("PEAK CHAOS", `${time(st.peak.at)}${st.peak.pub ? ` at ${st.peak.pub}` : ""}`, `${st.peak.n} forfeits in 10 minutes`);
  if (st.longest && y < 1450) wide("LONGEST STAY", st.longest.name, duration(st.longest.ms));
  if (st.quickest && y < 1450) wide("QUICKEST PINT", st.quickest.name, duration(st.quickest.ms));
  g.footer();
  return g.c;
}

function slideAwards(S, hide) {
  const g = canvas("#ffd23f");
  g.motif("trophy");
  g.sticker("THE AWARDS", 80, 90, INK, WHITE, "trophy");
  g.text("And the winners…", 80, 280, F(700, 96));
  const colors = ["#ff7eb6", "#4ade80", "#ff8a3d", "#6ea8ff"];
  awards(S, hide).forEach((w, k) => {
    const Y = 360 + k * 360;
    g.box(80, Y, 920, 320, 34, colors[k], k ? 6 : 10);
    g.text(w.t.toUpperCase(), 130, Y + 78, F(600, 30));
    // ties can be long ("The Long Hall & Kehoe's"): shrink before cutting off
    let ns = 100; g.x.font = F(700, ns); while (ns > 50 && g.x.measureText(w.n).width > 820) { ns -= 4; g.x.font = F(700, ns); }
    g.text(g.fit(w.n, F(700, ns), 820), 130, Y + 200, F(700, ns));
    g.text(g.fit(w.d, B(34, 600), 820), 130, Y + 262, B(34, 600));
    if (k === 0 && w.n !== "Nobody") g.note(pick(S, "award", ["no surprise", "a disgrace", "shocking behaviour", "deserved"]), 960, Y + 82, 42, -0.07, INK, "right", 420);
  });
  g.footer();
  return g.c;
}

function slideMissions(S, hide) {
  const g = canvas("#b794f6");
  g.motif("mask");
  g.sticker("SECRET MISSIONS", 80, 90, INK, WHITE, "mask");
  const done = S.players.filter((p) => p.mission && p.mission.result === true).length;
  g.text(`${done} of ${S.players.length} pulled it off.`, 80, 270, F(700, done >= 10 ? 76 : 86));
  // a big group only shows the ones who pulled it off
  const rows = S.players.length > BIG_GROUP ? S.players.filter((p) => p.mission && p.mission.result === true).slice(0, 8) : S.players;
  const n = rows.length, top = 340, avail = H - top - 160, gap = 18, rowH = Math.min(260, (avail - gap * (n - 1)) / n);
  const big = rowH > 170;
  rows.forEach((p, i) => {
    const y = top + i * (rowH + gap);
    const won = p.mission && p.mission.result === true;
    g.box(80, y, 920, rowH, 26, WHITE, 0);
    // result: a little badge with an icon, green for pulled it off, coral for busted or failed
    const res = won ? ["check", "#4ade80"] : p.mission && p.mission.busted ? ["siren", "#ff6b6b"] : p.mission && p.mission.result === false ? ["x", "#ff6b6b"] : null;
    if (res) {
      const r = big ? 38 : 28, cx = 940 - r, cy = y + (big ? 74 : rowH / 2);
      g.x.fillStyle = res[1]; g.x.beginPath(); g.x.arc(cx, cy, r, 0, 7); g.x.fill(); g.x.lineWidth = 4; g.x.strokeStyle = INK; g.x.stroke();
      g.icon(res[0], cx - r * 0.6, cy - r * 0.6, r * 1.2, INK, 3);
    }
    const setBy = p.mission && p.mission.byName && !hide ? ` · set by ${p.mission.byName}` : "";
    g.text(g.fit(displayName(S, p.n, hide) + setBy, F(700, big ? 44 : 34), 720), 120, y + (big ? 70 : rowH / 2 - 4), F(700, big ? 44 : 34));
    const font = B(big ? 32 : 26, 600);
    const lines = g.wrap(p.mission ? p.mission.text : "", font, big ? 780 : 760, big ? 3 : 1);
    lines.forEach((l, k) => g.text(l, 120, y + (big ? 124 : rowH / 2 + 32) + k * (big ? 42 : 30), font));
  });
  g.footer();
  return g.c;
}

function slideSurprises(S, hide) {
  const list = (S.plants || []).filter((x) => x.status === "approved"), g = canvas("#ff8a3d");
  g.motif("gift");
  g.sticker("PLANTED SURPRISES", 80, 90, INK, WHITE, "gift");
  const caught = list.reduce((a, x) => a + (x.breaks || 0), 0);
  g.text(caught ? `${plural(caught, "catch")}.` : "Sneaky.", 80, 270, F(700, 96));
  const rows = list.length > 5 ? list.slice().sort((a, b) => (b.breaks || 0) - (a.breaks || 0)).slice(0, 5) : list; // the five that did the most damage
  const n = rows.length, top = 330, gap = 22, rowH = Math.min(300, (H - top - 170 - gap * (n - 1)) / n);
  rows.forEach((x, k) => {
    const y = top + k * (rowH + gap);
    const who = hide ? "Player " + (S.players.findIndex((p) => p.id === x.by) + 1) : x.byName;
    const hit = x.kind === "rule" && x.breaks;
    g.box(80, y, 920, rowH, 28, WHITE, 0);
    g.text(g.fit(`${who}'s ${x.kind} · Pub ${x.pub + 1}`, F(700, 34), 820), 120, y + 58, F(700, 34));
    const qf = B(rowH > 220 ? 36 : 30, 600);
    const lines = g.wrap(`“${x.text}”`, qf, 840, rowH > 220 ? 3 : 2);
    lines.forEach((l, j) => g.text(l, 120, y + 108 + j * (rowH > 220 ? 46 : 38), qf));
    const res = !x.revealed ? "Never got its moment" : x.kind === "rule" ? (x.breaks ? plural(x.breaks, "catch") : "Nobody got caught") : x.state === "done" ? "Done" : "Dodged";
    // the result as a little pill: ink if it did damage, outlined if not
    g.x.font = F(600, 28); const pw = g.x.measureText(res).width + 40, py = y + rowH - 72;
    g.x.fillStyle = hit ? INK : WHITE; g.rr(120, py, pw, 48, 24); g.x.fill(); g.x.lineWidth = 4; g.x.strokeStyle = INK; g.rr(120, py, pw, 48, 24); g.x.stroke();
    g.text(res, 140, py + 34, F(600, 28), hit ? "#ffd23f" : INK);
  });
  g.footer();
  return g.c;
}

function slideQuotes(S, hide) {
  const qs = (S.quotes || []).slice(-3).reverse(), g = canvas("#2dd4bf");
  g.motif("quote");
  g.sticker("QUOTE OF THE NIGHT", 80, 90, INK, WHITE, "quote");
  g.text(qs.length > 1 ? "Overheard." : "Said out loud.", 80, 270, F(700, 96));
  const one = qs.length === 1, size = one ? 76 : 50, lh = Math.round(size * 1.2);
  let y = 340;
  qs.forEach((q) => {
    const lines = g.wrap(`“${q.text}”`, F(700, size), 820, one ? 6 : 3);
    const h = 90 + lines.length * lh + 40;
    g.box(80, y, 920, h, 32, WHITE, y === 340 ? 10 : 0);
    lines.forEach((l, k) => g.text(l, 130, y + 50 + lh + k * lh - 10, F(700, size)));
    g.text(hide ? "" : `added by ${q.byName}`, 130, y + h - 36, B(30, 600), "#555");
    y += h + 30;
  });
  g.footer();
  return g.c;
}

function slidePlayer(S, p, i, hide) {
  const tt = titles(S)[p.id], name = displayName(S, p.n, hide), g = canvas(playerColor(i));
  const rank = 1 + S.players.filter((x) => x.forf > p.forf).length; // ties share a rank
  g.logo(80, 80, 0.62);
  const tag = g.fit((S.settings.crew || "MY 12 PUBS").toUpperCase(), F(700, 30), 420);
  g.x.font = F(700, 30); g.sticker(tag, W - 80 - (g.x.measureText(tag).width + 44), 108, WHITE, INK);
  g.avatar(W / 2, 470, 150, WHITE, faceOf(S, p, i, hide));
  const mostF = Math.max(...S.players.map((x) => x.forf));
  g.note(p.forf === 0 ? "butter wouldn't melt" : p.forf === mostF ? "a menace" : pick(S, `card${p.id}`, ["a legend", "lovely person, terrible influence", "would go again", "never change", "a liability"]), 712, 372, 42, 0.1, INK, "left", 290);
  // a picked drawing gets its name as a badge across the bottom of the circle
  const badge = !hide && isAvatar(p.emoji) ? avatarLabel(p.emoji).toUpperCase() : "";
  if (badge) { g.x.font = F(600, 30); g.sticker(badge, W / 2 - (g.x.measureText(badge).width + 52) / 2, 590, INK, WHITE); }
  g.text(g.fit(name, F(700, 120), 920), W / 2, 760, F(700, 120), INK, "center");
  // the title
  g.box(80, 820, 920, 400, 36, WHITE);
  g.text(tt.em, W / 2, 960, F(700, 110), INK, "center");
  let titleSize = 84;
  g.x.font = F(700, titleSize);
  while (titleSize > 52 && g.x.measureText(tt.t).width > 840) { titleSize -= 4; g.x.font = F(700, titleSize); }
  g.text(g.fit(tt.t, F(700, titleSize), 840), W / 2, 1060, F(700, titleSize), INK, "center");
  g.wrap(tt.d, B(34, 600), 820, 2).forEach((l, k) => g.text(l, W / 2, 1120 + k * 46, B(34, 600), INK, "center"));
  // stats
  const mission = S.settings.missions && p.mission ? (p.mission.result === true ? "check" : p.mission.result === false ? "x" : "–") : null;
  const pubs = attended(S, p);
  const tiles = [[String(p.forf), p.forf === 1 ? "forfeit" : "forfeits"]];
  if (challengesOn(S)) tiles.push([String(p.chall), p.chall === 1 ? "challenge" : "challenges"]);
  tiles.push([String(pubs), pubs === 1 ? "pub" : "pubs"]);
  tiles.push(mission ? [mission, "mission"] : [String(p.skips), "skips used"]);
  const tw = (920 - 24 * (tiles.length - 1)) / tiles.length;
  tiles.forEach(([big, small], k) => {
    const X = 80 + k * (tw + 24);
    g.box(X, 1270, tw, 230, 28, "#fff7e8", 0);
    if (big === "check" || big === "x") g.icon(big, X + tw / 2 - 44, 1318, 88, INK, 3.4);
    else g.text(big, X + tw / 2, 1400, F(700, 96), INK, "center");
    g.text(small, X + tw / 2, 1462, B(30, 600), INK, "center");
  });
  const joint = S.players.filter((x) => x.forf === p.forf).length > 1;
  g.text(p.forf ? `${joint ? "Joint " : ""}#${rank} most caught of ${S.players.length}` : "Never caught. Not once.", W / 2, 1572, F(700, 44), INK, "center");
  const lines = receipts(S, p, hide).slice(0, 3);
  if (!lines.length) lines.push(day(S.startAt));
  lines.forEach((l, k) => g.text(g.fit(l, B(30, 600), 900), W / 2, 1630 + k * 42, B(30, 600), INK, "center"));
  g.footer("Get yours at 12pubs.ie");
  return g.c;
}

// The rules card: no game needed. 12 rows, one per pub, in the passport's colours, for the group chat or a story.
// rules[i] is the rule text for a rule pub, or null for the water / food / finale stops (3, 7, 11).
const CARD_STOP = { 3: ["water", "WATER STOP", "Water or a soft drink before anything else."], 7: ["food", "FOOD STOP", "Chips, a toastie, anything. Nobody skips."], 11: ["finale", "THE FINALE", "No rules. Toast whoever made it."] };
export async function buildRulesCard({ crew = "", rules = [], seed = "" }) {
  await loadFonts();
  const faces = await Promise.all(Array.from({ length: 12 }, (_, i) => loadImg(pubUrl(i, pubColor(i, CARD_STOP[i] ? CARD_STOP[i][0] : "rule")))));
  const S = { code: seed || crew || "card" }, g = canvas(CREAM), x = g.x;
  g.motif("rule", { alpha: 0.06 });
  g.sticker("THE RULES", 80, 84, INK, WHITE, "rule");
  const head = (crew || "").trim() || "The 12 Pubs.";
  let size = 92; x.font = F(700, size); while (size > 56 && x.measureText(head).width > 900) { size -= 4; x.font = F(700, size); }
  g.text(g.fit(head, F(700, size), 900), 80, 240, F(700, size));
  g.note(pick(S, "cardnote", ["break one, take a forfeit.", "no excuses.", "the rules are the rules.", "you were warned."]), 1000, 126, 40, -0.05, MARK, "right", 520);
  const top = 286, rowH = 112, gap = 9;
  for (let i = 0; i < 12; i++) {
    const y = top + i * (rowH + gap), stop = CARD_STOP[i];
    x.save(); x.translate(540, y + rowH / 2); x.rotate(jit(S, `card${i}`, 0.008)); x.translate(-540, -(y + rowH / 2));
    g.box(80, y, 920, rowH, 24, pubColor(i, stop ? stop[0] : "rule"), 6);
    if (faces[i]) g.avatar(140, y + rowH / 2, 38, WHITE, { img: faces[i] });
    x.fillStyle = INK; x.beginPath(); x.arc(170, y + rowH / 2 + 26, 16, 0, 7); x.fill();
    g.text(String(i + 1), 170, y + rowH / 2 + 34, F(700, 21), WHITE, "center");
    if (stop) {
      g.text(stop[1], 204, y + 48, F(700, 30));
      g.text(g.fit(stop[2], B(28, 600), 760), 204, y + 86, B(28, 600));
    } else {
      const text = (rules[i] || "").trim() || "Make up your own.";
      let fs = 32, lines = g.wrap(text, B(fs, 700), 770, 2);
      while (fs > 24 && g.wrap(text, B(fs, 700), 770, 9).length > 2) { fs -= 2; lines = g.wrap(text, B(fs, 700), 770, 2); }
      const lh = Math.round(fs * 1.22), y0 = y + rowH / 2 - ((lines.length - 1) * lh) / 2 + fs * 0.36;
      lines.forEach((l, k) => g.text(l, 204, y0 + k * lh, B(fs, 700)));
    }
    x.restore();
  }
  g.ring(910, 1640, 84);
  g.footer("12pubs.ie", "Make yours, or play it on the night");
  return g.c;
}

// Every slide, in order. Players see their own card first.
export async function buildSlides(S, hide, myId, photos = {}) {
  await loadFonts();
  const when = S.startAt ? new Date(S.startAt).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" }) : "";
  FOLIO = [(S.settings.crew || "").trim(), when].filter(Boolean).join(" · ");
  FACES = {};
  PUBFACES = await Promise.all(S.plan.map((p, i) => loadImg(pubUrl(i, pubColor(i, p.type)))));
  // a photo on this phone wins; otherwise their drawing
  const pics = { ...Object.fromEntries(S.players.filter((p) => isAvatar(p.emoji)).map((p) => [p.id, avatarUrl(p.emoji)])), ...photos };
  await Promise.all(Object.entries(pics).map(([id, url]) => new Promise((res) => {
    const im = new Image(); im.onload = () => { FACES[id] = im; res(); }; im.onerror = res; im.src = url;
  })));
  const group = [
    { key: "night", label: "The night", draw: () => slideCover(S, hide) },
    { key: "route", label: "The passport", draw: () => slidePassport(S) },
    ...(ruleBreaks(S).length ? [{ key: "rules", label: "The rules", draw: () => slideRules(S, hide) }] : []),
    { key: "numbers", label: "The numbers", draw: () => slideNumbers(S) },
    { key: "awards", label: "The awards", draw: () => slideAwards(S, hide) },
    ...(S.settings.missions ? [{ key: "missions", label: "Secret missions", draw: () => slideMissions(S, hide) }] : []),
    ...((S.plants || []).some((x) => x.status === "approved") ? [{ key: "surprises", label: "Planted surprises", draw: () => slideSurprises(S, hide) }] : []),
    ...((S.quotes || []).length ? [{ key: "quotes", label: "Quote of the night", draw: () => slideQuotes(S, hide) }] : []),
  ];
  const people = S.players.map((p, i) => ({
    key: hide ? `player-${i + 1}` : p.n.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    label: p.id === myId ? "Your card" : `${displayName(S, p.n, hide)}'s card`,
    draw: () => slidePlayer(S, p, i, hide),
    mine: p.id === myId,
  }));
  // A big group gets your own card plus the extremes, not 49 cards
  let shown = people;
  if (S.players.length > BIG_GROUP) {
    // a clear winner gets a card; a ten-way tie isn't an extreme
    const top = (k) => { const m = Math.max(...S.players.map((p) => p[k])), t = S.players.filter((p) => p[k] === m); return m > 0 && t.length <= 3 ? t.map((p) => p.id) : []; };
    const stars = new Set([...top("forf"), ...top("chall"), ...top("skips")]);
    shown = people.filter((x, i) => x.mine || stars.has(S.players[i].id));
  }
  const mine = shown.filter((x) => x.mine), rest = shown.filter((x) => !x.mine);
  return [...mine, ...group, ...rest];
}
