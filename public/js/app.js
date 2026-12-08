// 12 Pubs front end. The server owns the game state; this file draws it and sends actions.
// Roles: "host" (the phone on the table, runs everything), "player" (optional: follows along
// and sees their own secret mission), "watcher" (joined, hasn't picked a name).
import { socket, call, host, loadSession, saveSession, clearSession, getJSON, canDownload, saveFile } from "./api.js";
import { buildSlides, buildRulesCard, titles, recapText, nightStats, duration, MODE_LABEL, displayName, pubColor, playerColor, comingsAndGoings } from "./recap.js";
import qrcode from "/vendor/qrcode.mjs";
import { getPhoto, setPhoto, removePhoto, prunePhotos, fileToAvatar } from "./photos.js";
import { icon } from "./icons.js";
import { sampleNight, SAMPLE_SLIDES } from "./sample.js";
import { AVATARS, isAvatar, avatarUrl } from "./avatars.js";
import { pubUrl, PUB_LOOK } from "./pubs.js";

// Change this before launch: shown on the terms & privacy page
const CONTACT_EMAIL = "hello@12pubs.ie";

/* ---------- constants & helpers ---------- */
const CATS = [["drinking", "beer", "Drinking"], ["talking", "talk", "Talking"], ["social", "users", "Social"], ["dares", "flame", "Dares"], ["physical", "dumbbell", "Physical"], ["brain", "brain", "Brain"], ["silly", "sparkles", "Silly"]];
const MODES = [["chill", "smile", "Chill", "mild & silly"], ["classic", "beer", "Classic", "proper rules"], ["hard", "flame", "Savage", "rules stack"]];
const SPECIAL = {
  water: { ic: "water", c: "var(--water)", tag: "Water stop", text: "Everyone has a water or soft drink before anything else." },
  food: { ic: "food", c: "var(--yellow)", tag: "Food stop", text: "Chips, a toastie, anything. Nobody skips." },
  finale: { ic: "finale", c: "var(--pink)", tag: "The finale", text: "All rules lifted. Toast whoever made it." },
};
const spTag = (type, size = 15) => `${icon(SPECIAL[type].ic, size)} ${SPECIAL[type].tag}`;
// The picture grid: every drawing with its label. `pressed` is the one picked now.
const avatarGrid = (pressed) => `<div class="avgrid">${AVATARS.map((a) => `<button data-e="${a.id}" aria-pressed="${a.id === pressed}"><img src="${avatarUrl(a.id)}" alt="" loading="lazy"><span>${esc(a.label)}</span></button>`).join("")}</div>`;
// The state-of-you drawing for pub i, as a little circle (with the pub number on it, unless big)
const pubFace = (i, type, cls = "") => `<span class="pubface ${cls}" style="background-image:url('${pubUrl(i, pubColor(i, type))}')" title="${esc(PUB_LOOK[i] || "")}">${cls.includes("big") ? "" : `<b>${i + 1}</b>`}</span>`;
const stopType = (i) => STOP_TAG[i] || "rule";
// Inline style for something showing a picture: a photo, a drawing, or nothing
const picStyle = (bg, url) => `background-color:${bg};${url ? `background-image:url('${url}')` : ""}`;
const STOP_TAG = { 3: "water", 7: "food", 11: "finale" };

const app = document.getElementById("app");
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const time = (t) => new Date(t || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
// How hard a challenge or forfeit is: three dots
const dots = (n) => `<span class="int" aria-label="${n} of 3">${[0, 1, 2].map((k) => `<i class="${k < n ? "on" : ""}"></i>`).join("")}</span>`;
const mapsSearch = (p) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.street ? `${p.name}, ${p.street}` : p.name);
function mapsDir(o, pts) {
  const ll = (p) => `${p.lat},${p.lng}`, dest = pts[pts.length - 1], way = pts.slice(0, -1).map(ll).join("|");
  return `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${ll(o)}&destination=${ll(dest)}` + (way ? `&waypoints=${encodeURIComponent(way)}` : "");
}
function toast(msg) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const d = document.createElement("div"); d.className = "toast"; d.textContent = msg;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
}
function vibrate() { try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch { /* not supported */ } }
async function copyText(txt, ok) {
  try { await navigator.clipboard.writeText(txt); toast(ok); } catch { toast("Couldn't copy. Long-press to select instead."); }
}
// Run a server call; show errors as a toast instead of throwing
async function act(promise) { try { return await promise; } catch (e) { toast(e.message); return null; } }
const H = (action, args) => act(host(action, args));

/* ---------- app state ---------- */
let S = null;               // public state from the server
let ME = loadSession();     // { code, role, hostToken?, playerId?, playerToken? }
let view = "home";          // local screens before you're in a room: home | setup
let D = null;               // setup draft
let META = null;            // labels from /api/meta
let hideNames = false, watchOnly = false, pending = false, logOpen = false;

const pIndex = (n) => S.players.findIndex((p) => p.n === n);
// Avatar: a photo if one was added on this phone, else their picture, else their initial.
// (Nights from before the drawings may still have an emoji; that still shows.)
const av = (n, small) => {
  const i = S ? pIndex(n) : -1, p = i >= 0 ? S.players[i] : null;
  const bg = i >= 0 ? playerColor(i) : "var(--yellow)", cls = `av ${small ? "s" : ""}`;
  const photo = p && getPhoto(S.code, p.id);
  if (photo) return `<span class="${cls} photo" style="${picStyle(bg, photo)}"></span>`;
  if (p && isAvatar(p.emoji)) return `<span class="${cls} photo drawn" style="${picStyle(bg, avatarUrl(p.emoji))}"></span>`;
  if (p && p.emoji) return `<span class="${cls} emoji" style="background:${bg}">${esc(p.emoji)}</span>`;
  return `<span class="${cls}" style="background:${bg}">${n ? esc(n[0].toUpperCase()) : "🍻"}</span>`;
};

/* ---------- picture picker: a drawing (shared with everyone) or a photo (stays on this phone) ---------- */
function pictureSheet({ title, emoji, photo, note, onEmoji, onPhoto, onRemove }) {
  const ov = openOverlay(`<div class="card">
    ${sheetHead(null, esc(title))}
    ${avatarGrid(emoji)}
    <label class="btn blue" style="margin:var(--s4) 0 var(--s3)">${icon("camera")} ${photo ? "Change photo" : "Add a photo"}<input type="file" accept="image/*" id="pfile" hidden></label>
    ${photo ? `<button class="btn" id="prm">Remove photo</button>` : ""}
    <p class="small muted" style="margin:0">${note}</p>
    <div class="sheet-acts"><button class="btn ghost" id="pclose">Done</button></div></div>`, true);
  ov.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { closeOverlay(); onEmoji(b.dataset.e === emoji ? null : b.dataset.e); }));
  ov.querySelector("#pfile").onchange = async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try { const url = await fileToAvatar(f); closeOverlay(); onPhoto(url); } catch (err) { toast(err.message); }
  };
  const rm = ov.querySelector("#prm"); if (rm) rm.onclick = () => { closeOverlay(); onRemove(); };
  ov.querySelector("#pclose").onclick = closeOverlay;
}
const PHOTO_NOTE_HOST = "Photos stay on this phone and are never uploaded. Mates who join see the drawing.";
const PHOTO_NOTE_ME = "Your photo stays on your phone and is never uploaded. Everyone else sees your drawing.";
function editPlayerPicture(p) { // host, after the room exists
  pictureSheet({ title: `${p.n}'s picture`, emoji: p.emoji, photo: getPhoto(S.code, p.id), note: PHOTO_NOTE_HOST,
    onEmoji: (e) => H("setEmoji", { playerId: p.id, emoji: e }),
    onPhoto: (url) => { setPhoto(S.code, p.id, url); render(); },
    onRemove: () => { removePhoto(S.code, p.id); render(); } });
}
function editMyPicture() { // a player on their own phone
  const me = S.players.find((x) => x.id === ME.playerId); if (!me) return;
  pictureSheet({ title: "Your picture", emoji: me.emoji, photo: getPhoto(S.code, me.id), note: PHOTO_NOTE_ME,
    onEmoji: (e) => act(call("player:emoji", { emoji: e })),
    onPhoto: (url) => { setPhoto(S.code, me.id, url); render(); },
    onRemove: () => { removePhoto(S.code, me.id); render(); } });
}
const isHost = () => ME && ME.role === "host";
// The top of every sheet: an icon, a title, and an optional line under it
const sheetHead = (ic, title, sub) => `<h3 class="sheet-title">${ic ? icon(ic, 22) : ""}${title}</h3>${sub ? `<p class="sheet-sub">${sub}</p>` : ""}`;
const bar = (html) => `<div class="bar"><div class="inner">${html}</div></div>`;

/* ---------- rendering ---------- */
// Don't redraw under someone's thumbs: wait until they leave the text box.
const MAX_PLAYERS = 50;
const canSelfJoin = () => ["plan", "missions", "live"].includes(S.phase) && S.players.length < MAX_PLAYERS && !S.locked;
const typing = () => { const a = document.activeElement; return a && app.contains(a) && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"); };
document.addEventListener("focusout", () => setTimeout(() => { if (pending && !typing()) render(); }, 0));

function render() {
  if (typing()) { pending = true; return; }
  pending = false;
  const log = app.querySelector("details.log"); if (log) logOpen = log.open;
  if (!ageOk()) return gateScreen();
  if (!S) return view === "setup" ? setupScreen() : view === "card" ? cardScreen() : homeScreen();
  if (isHost()) return ({ plan: planScreen, missions: missionsHost, live: liveHost, reveal: revealHost, recap: recapScreen })[S.phase]();
  if (ME.role === "watcher" && !watchOnly && !S.locked && (S.players.some((p) => !p.claimed) || canSelfJoin())) return claimScreen();
  ({ plan: waitScreen, missions: guestLive, live: guestLive, reveal: revealGuest, recap: recapScreen })[S.phase]();
  maybeLookAfter();
}

function leaveRoom() { clearSession(); ME = null; S = null; view = "home"; closeOverlay(); render(); window.scrollTo(0, 0); }

/* ---------- connection ---------- */
const banner = document.createElement("div");
banner.className = "conn"; banner.textContent = "Reconnecting…"; banner.hidden = true;
document.body.appendChild(banner);

socket.on("connect", () => { banner.hidden = true; if (ME && ME.code) rejoin(); });
socket.on("disconnect", () => { banner.hidden = false; });
socket.on("state", (st) => {
  if (!ME || st.code !== ME.code) return;
  const moved = S && st.pub !== S.pub;
  S = st; render();
  if (moved) window.scrollTo({ top: 0, behavior: "smooth" });
});
// Host handover: this phone becomes (or stops being) the one running the night
socket.on("promoted", ({ hostToken }) => {
  if (!ME) return;
  Object.assign(ME, { role: "host", hostToken }); saveSession(ME);
  closeOverlay(); vibrate(); toast("👑 You're running the night now"); render();
});
socket.on("demoted", () => {
  if (!ME) return;
  delete ME.hostToken; ME.role = ME.playerId ? "player" : "watcher"; watchOnly = false; saveSession(ME);
  closeOverlay(); toast("Handed over 👋 Pick your name if you're playing"); render();
});
// The host took this phone's name off the list
socket.on("kicked", () => {
  if (!ME) return;
  delete ME.playerId; delete ME.playerToken; ME.role = "watcher"; saveSession(ME);
  closeOverlay(); toast("The host took you off the list"); render();
});
socket.on("buzz", (b) => {
  if (b.kind === "drop") { vibrate(); toast("⚡ Surprise drop!"); }
  if (b.kind === "plant") { vibrate(); toast(`🎁 ${b.byName}'s surprise!`); }
  if (b.kind === "forfeit" && ME && b.playerId === ME.playerId) { vibrate(); toast("📣 You got caught!"); }
});

async function rejoin() {
  try {
    const r = await call("room:join", { code: ME.code, hostToken: ME.hostToken, playerId: ME.playerId, playerToken: ME.playerToken });
    ME.role = r.role; saveSession(ME); S = r.state; render();
  } catch (e) {
    if (/No room/.test(e.message)) { toast("That night has ended"); leaveRoom(); }
  }
}

async function joinRoom(code) {
  code = String(code || "").trim().toUpperCase();
  if (code.length !== 4) { toast("Room codes are 4 letters"); return; }
  const r = await act(call("room:join", { code }));
  if (!r) return;
  ME = { code: r.state.code, role: r.role }; saveSession(ME);
  prunePhotos(r.state.code);
  S = r.state; watchOnly = false; render();
}

/* ================= 18+ GATE & PLAY RESPONSIBLY ================= */
const AGE_KEY = "12pubs-18plus";
let ageMem = false, underage = false;
function ageOk() { if (ageMem) return true; try { return localStorage.getItem(AGE_KEY) === "yes"; } catch { return false; } }
function setAgeOk() { ageMem = true; try { localStorage.setItem(AGE_KEY, "yes"); } catch { /* remember for this visit only */ } }

/* ---------- "Look after each other": shown to everyone, in big writing, before the night starts ---------- */
const LOOK_AFTER = [
  ["stop", "If a mate's had too much, call it.", "Water, food, a taxi home. That's the move, not one more."],
  ["heart", "Nobody gets left behind.", "Nobody walks home alone. Nobody gets left in a pub."],
  ["soft", "Nobody has to drink.", "Soft drinks count. Skip anything, no questions asked."],
  ["sparkles", "This time of year is for fun, not A&E.", "The best nights are the ones everyone remembers."],
];
const pledgeKey = () => `12pubs-pledge-${S.code}`;
const pledged = () => { try { return localStorage.getItem(pledgeKey()) === "1"; } catch { return !!lookAfterSeen[S.code]; } };
const lookAfterSeen = {};
function markPledged() { lookAfterSeen[S.code] = true; try { localStorage.setItem(pledgeKey(), "1"); } catch { /* fine */ } }
function lookAfterScreen(onGo, label) {
  const ov = openOverlay(`<div class="card lookafter">
    <span class="sticker">Before you go</span>
    <h2>Look after each other</h2>
    ${LOOK_AFTER.map(([ic, big, small]) => `<div class="la"><span class="glyph">${icon(ic, 22)}</span><div><b>${big}</b><span>${small}</span></div></div>`).join("")}
    <div class="sos">${icon("call", 22)}<span><b>Emergency?</b> Call <a href="tel:112">112</a> or <a href="tel:999">999</a>. Free from any phone.</span></div>
    <button class="btn pink big" id="lago" style="margin:20px 0 0">${label}</button></div>`);
  ov.onclick = null; // has to be tapped through, not dismissed by accident
  ov.querySelector("#lago").onclick = () => { markPledged(); closeOverlay(); onGo && onGo(); };
}
// Everyone else sees it once, the moment the night starts on their phone
function maybeLookAfter() {
  if (!S || isHost() || ovEl || pledged() || !["missions", "live"].includes(S.phase)) return;
  lookAfterScreen(null, "Got it");
}

const PLAY_SAFE = [
  ["soft", "Nobody has to drink to play.", "Soft drinks and halves always count."],
  ["water", "Do the water and food stops.", "Pubs 4 and 8. Actually do them."],
  ["ticket", "Skip anything you're not up for.", "No questions asked."],
  ["heart", "Look after each other.", "Nobody walks home alone."],
  ["car", "Never drink and drive.", "Plan your way home before you start."],
  ["call", "Emergency? Call 112 or 999.", "Free from any phone in Ireland."],
];
const playSafeList = () => `<div class="safe">${PLAY_SAFE.map(([ic, b, t]) => `<div class="saferow">${icon(ic, 20)}<span><b>${b}</b> ${t}</span></div>`).join("")}</div>`;

function gateScreen() {
  if (underage) {
    app.innerHTML = `<div class="hero"><div class="logo"><span class="n">12</span><span class="w">PUBS</span></div></div>
      <div class="card center"><h2>Sorry, 12 Pubs is for over-18s only.</h2><p class="lead">Come back when you're 18.</p></div>
      <button class="btn" id="back">${icon("left")} Back</button>`;
    $("back").onclick = () => { underage = false; render(); };
    return;
  }
  app.innerHTML = `
  <div class="hero"><div class="logo"><span class="n">12</span><span class="w">PUBS</span></div></div>
  <div class="card hero center" style="background:var(--yellow)">
    <h2>Are you 18 or over?</h2>
    <p style="margin:var(--s2) 0 var(--s5)">12 Pubs is a game for adults out on a pub crawl.</p>
    <button class="btn pink big" id="yes">Yes, I'm 18+</button>
    <button class="btn ghost" id="no" style="margin:0">No</button>
  </div>
  <div class="card flat"><h3 style="margin-bottom:var(--s4)">Play it sound</h3>${playSafeList()}
    <p class="small muted" style="margin:var(--s4) 0 0">Advice and support: <a href="https://www.drinkaware.ie" target="_blank" rel="noopener">drinkaware.ie</a></p></div>
  <p class="foot">By continuing you agree to the <button class="linkbtn" id="terms">terms & privacy</button>.</p>
  <p class="foot seo-link" style="margin-top:var(--s2)"><a href="/rules">Just want the 12 Pubs rules list?</a></p>`;
  $("yes").onclick = () => { setAgeOk(); render(); window.scrollTo(0, 0); };
  $("no").onclick = () => { underage = true; render(); };
  $("terms").onclick = legalSheet;
}

/* ---------- What's what: on the home page, and in the ⋯ menu during a night ---------- */
// `on` = the night's settings, to leave out what's switched off. Without it, everything shows (home page).
function whatsWhat(on) {
  const all = !on, ch = all || on.challenges !== false, mi = all || on.missions;
  const opt = all ? ` <span class="badge">optional</span>` : "";
  const items = [
    ["rule", "The rule", "Every pub gets one daft rule, like no first names or no pointing. It lasts till you leave that pub." + (all || on.mode === "hard" ? " On Savage, each rule sticks around for 3 pubs, so they pile up." : "")],
    ["hand", "Getting caught", "Spot someone breaking the rule? Tap who got caught on any phone. They get a forfeit."],
    ["dice", "Forfeits", `Something daft the app picks for whoever got caught. You get one re-roll.${all || !on.drinkF ? " Forfeits never mean drinking more unless the host turns drinking forfeits on." : ""}`],
    ["ticket", "Skip tokens", all ? "The host gives everyone 0, 1 or 2. Spend one to dodge a forfeit or a challenge." : `Everyone has ${on.tokens}. Spend one to dodge a forfeit${ch ? " or a challenge" : ""}.`],
    ["water", "The stops", "Pub 4 is a water stop, pub 8 is a food stop, and pub 12 is the finale: all rules lifted."],
    ["gift", "Planted surprises", `Before the first pub, anyone can plant up to 2 secret rules${ch ? " or challenges" : ""}. Each lands on a random pub and pops up 5 to 15 minutes in. Every catch under your rule counts for you.`],
    ["quote", "Quote of the night", "Someone says something you'll never let them forget? Add it from the ⋯ menu, or on the recap at the end. One each, and your latest replaces your last. It goes on its own recap slide, and the host can bin any that cross a line."],
    ...(ch ? [["target", "Challenges" + opt, "A dare when you walk in, for one person or the whole group, and surprise ones dropped 10 to 20 minutes into some pubs. Do it, or spend a skip token."]] : []),
    ...(mi ? [["mask", "Secret missions" + opt, "Everyone gets a secret job for the night. Pull it off and you give anyone a forfeit. With 5 or more of you, everyone writes one for someone else, and the writer gets 2 guesses to bust whoever has it. Guess wrong and the forfeit's yours."]] : []),
  ];
  return `<div>${items.map(([ic, t, d]) => `<div class="mrow"><span class="ico">${icon(ic, 18)}</span><div><b>${t}</b><div class="small muted" style="margin-top:2px">${d}</div></div></div>`).join("")}</div>`;
}
function howSheet() {
  const p = S.plan[S.pub], rules = activeRules();
  const now = S.phase !== "live" || !p ? ""
    : p.type !== "rule" ? `<div class="rule" style="margin-bottom:var(--s5);background:var(--bg)"><div class="label">${spTag(p.type, 14)}</div><p style="margin-top:6px">${esc(SPECIAL[p.type].text)}</p></div>`
    : `<div class="rule" style="margin-bottom:var(--s5);background:var(--bg)"><div class="top"><span class="label">${icon("rule", 14)} ${rules.length > 1 ? "Rules right now" : "The rule right now"}</span></div>${rules.map((r) => `<p>${esc(r)}</p>`).join("")}</div>`;
  const mode = { chill: "Chill", classic: "Classic", hard: "Savage" }[S.settings.mode];
  const ov = openOverlay(`<div class="card">
    <h2 class="sheet-title" style="font-size:var(--t-2xl)">How it works</h2>
    <p class="sheet-sub">Tonight: ${mode} · challenges ${S.settings.challenges !== false ? "on" : "off"} · secret missions ${S.settings.missions ? "on" : "off"}</p>
    ${now}${whatsWhat(S.settings)}
    <div class="sheet-acts"><button class="btn" id="close">Back to the night</button></div></div>`, true);
  ov.querySelector("#close").onclick = closeOverlay;
}

function legalSheet() {
  const ov = openOverlay(`<div class="card legal">
    <h2>Terms & privacy</h2>
    <p class="small muted">Plain-English version. Last updated November 2026.</p>
    <h3>The game</h3>
    <ul>
      <li>12 Pubs is for people aged 18 and over.</li>
      <li>It's a game for fun. Every rule, challenge, forfeit and mission is a suggestion. You decide what you do, and you can always skip.</li>
      <li>Nobody has to drink alcohol to play. Soft drinks always count.</li>
      <li>You play at your own risk. Respect the pub, the staff and the people around you, and follow the law. Staff can refuse to serve anyone who's had too much.</li>
      <li>Don't use it to embarrass or pressure anyone who isn't up for it.</li>
    </ul>
    <h3>Your data</h3>
    <ul>
      <li>We store what you type for the night: player names, pub names and rules, plus the game's progress. That's needed to run the game.</li>
      <li>A night's data is deleted 24 hours after it ends (or 24 hours after it was last used, if it never finishes).</li>
      <li>No accounts, no ads, no tracking cookies, and we don't sell or share anything.</li>
      <li>We count how the app is used (like how many nights were played and how many pubs people reached). Just totals per day. Nothing that identifies you, and no IP addresses.</li>
      <li>Your phone keeps a small key in its storage so you can rejoin your night after a reload. Clearing your browser data removes it.</li>
      <li>Profile photos stay on the phone they were added on and are never uploaded. They're cleared when that phone starts or joins its next night.</li>
      <li>Questions, or want something removed sooner? Email <b>${esc(CONTACT_EMAIL)}</b>.</li>
    </ul>
    <h3>Play it sound</h3>${playSafeList()}
    <p class="small" style="margin:12px 0 16px">Advice and support: <a href="https://www.drinkaware.ie" target="_blank" rel="noopener">drinkaware.ie</a></p>
    <button class="btn ink" id="closelegal" style="margin:0">Close</button></div>`);
  ov.querySelector("#closelegal").onclick = closeOverlay;
}

/* ---------- QR invite ---------- */
function qrSvg(text) { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 1, scalable: true }); }
function inviteBlock(line) {
  return `<div class="qr">${qrSvg(joinLink())}</div>
    <b class="display">Scan to join</b>
    <p class="small">${line}</p>
    <div class="row"><span class="codechip big">${esc(S.code)}</span><button class="btn sm" data-copyinvite style="min-height:48px">${icon("copy")} Copy link</button></div>`;
}
const inviteLine = () => "Or go to 12pubs.ie and type the code.";
function wireCopyInvite(root = document) {
  root.querySelectorAll("[data-copyinvite]").forEach((b) => (b.onclick = () => copyText(`🍻 12 Pubs tonight. Join here: ${joinLink()} (code ${S.code})`, "Invite copied")));
}
function inviteSheet() {
  const ov = openOverlay(`<div class="card invite">${inviteBlock(inviteLine())}<button class="btn ghost" id="closeqr" style="margin:var(--s3) 0 0">Close</button></div>`);
  wireCopyInvite(ov); ov.querySelector("#closeqr").onclick = closeOverlay;
}

/* ================= HOME ================= */
function homeScreen() {
  app.innerHTML = `
  <div class="hero">
    <div class="logo"><span class="n">12</span><span class="w">PUBS</span></div>
    <p class="lead">The pub crawl game. One code and everyone's in.</p>
  </div>
  ${ME && ME.code ? `<button class="btn yellow" id="resume">Back to room ${esc(ME.code)} ${icon("right")}</button>` : ""}
  <button class="btn pink big" id="start">Start a night ${icon("right")}</button>
  <button class="btn" id="makecard">${icon("rule")} Just want the rules? Make a card</button>
  <div class="card tight" style="margin-top:var(--s2)">
    <label class="label" for="code" style="margin:2px 0 var(--s2)">Got a code from a mate?</label>
    <div class="joinbox"><input class="input code" id="code" maxlength="4" placeholder="K7Q2" autocomplete="off" autocapitalize="characters"><button class="btn ink" id="join">Join</button></div>
  </div>
  <h2 class="section-title">What you get at the end</h2>
  <p style="margin:0 0 var(--s4)">The phone keeps score all night, so at the end there's a recap ready to post: the route, every rule and who it got, the awards, and a card for each of you. Here's one from a made-up night.</p>
  <div class="slides sample" id="sample"><div class="slide loading">Pouring a sample…</div></div>
  <div class="sdots" id="sampledots"></div>
  <p class="slabel" id="samplelabel"></p>
  <div class="card">
    <h3 style="margin-bottom:var(--s2)">How it works</h3>
    <p class="small muted" style="margin:0 0 var(--s4)">12 pubs, one night, a daft rule in every pub. Break it and you get a forfeit.</p>
    <div class="steps">${[["One person starts a night", "Pick how savage you want it. Takes a couple of minutes."],
       ["Everyone else scans the code", "No app and no sign-up. Just type your name."],
       ["Go to the pub", "Every pub gets a new rule. Catch someone breaking it and they get a forfeit. Want more? Turn on challenges and secret missions."],
       ["Get your recap", "At the end, everyone gets a card to post. Stop whenever you like, it still counts."]]
      .map(([t, d], i) => `<div class="st"><span class="num">${i + 1}</span><div><b>${t}</b><p>${d}</p></div></div>`).join("")}</div>
    <p class="small muted" style="margin:var(--s4) 0 0">${icon("clock", 15)} Start it on the day, when you're all together. A room closes after 24 hours of nothing happening.</p>
  </div>
  <details class="log" style="margin-top:0"><summary>What's what</summary>${whatsWhat()}<div style="height:var(--s4)"></div></details>
  ${ME && ME.code ? `<p class="center"><button class="linkbtn" id="forget">Forget room ${esc(ME.code)}</button></p>` : ""}
  <p class="foot seo-link"><a href="/rules">Browse all 200+ rules, challenges & forfeits</a> · <a href="/rules-generator">12 Pubs rules generator</a></p>
  <p class="foot" style="margin-top:var(--s2)">18+ only · Play it sound · <button class="linkbtn" id="terms">Terms & privacy</button></p>`;
  $("terms").onclick = legalSheet;
  if ($("resume")) { $("resume").onclick = rejoin; $("forget").onclick = leaveRoom; }
  $("start").onclick = () => { view = "setup"; render(); window.scrollTo(0, 0); };
  $("makecard").onclick = () => { view = "card"; render(); window.scrollTo(0, 0); };
  $("join").onclick = () => joinRoom($("code").value);
  $("code").onkeydown = (e) => { if (e.key === "Enter") joinRoom($("code").value); };
  sampleStrip();
}

/* ================= RULES CARD: just the rules, no game ================= */
// Roll 12 rules (9 rule pubs + the water, food and finale stops), change any of them, get an image for the group chat.
// Kept on this phone so it's still there when you come back; "Run it on the night" carries the rules into a real game.
const CARD_KEY = "12pubs-card";
const CARD_STOPS = { 3: "water", 7: "food", 11: "finale" };
let CARD = null, RULESET = null;
function loadCard() { try { return JSON.parse(localStorage.getItem(CARD_KEY)); } catch { return null; } }
function saveCard() { try { localStorage.setItem(CARD_KEY, JSON.stringify(CARD)); } catch { /* fine */ } }
function rollCardRule(i) {
  const w = RULESET.weights[CARD.mode] || RULESET.weights.classic, taken = new Set(CARD.rules.filter(Boolean));
  const pool = RULESET.rules.filter((r) => w[r.int] > 0 && !taken.has(r.text) && !(r.notFirst && i === 0));
  let t = Math.random() * pool.reduce((a, r) => a + w[r.int], 0);
  for (const r of pool) { t -= w[r.int]; if (t <= 0) return r.text; }
  return pool.length ? pool[0].text : "No swearing.";
}
function rollCard(all) { for (let i = 0; i < 12; i++) if (!CARD_STOPS[i] && (all || !CARD.rules[i])) { CARD.rules[i] = null; CARD.rules[i] = rollCardRule(i); } saveCard(); }
async function cardScreen() {
  if (!RULESET) {
    app.innerHTML = `<div class="slide loading" style="aspect-ratio:auto;padding:var(--s8)">Getting the rules…</div>`;
    try { RULESET = await getJSON("/api/rules"); } catch (e) { toast(e.message); view = "home"; render(); return; }
  }
  if (!CARD) { CARD = loadCard() || { crew: "", mode: "classic", rules: Array(12).fill(null) }; rollCard(false); }
  app.innerHTML = `
  <button class="back" id="back">${icon("left", 18)} Back</button>
  <h2 class="title">Make your rules</h2>
  <p class="sub">12 pubs, 12 rules. Roll them, change any you don't like, then send it to the group.</p>
  <div class="card tight"><label class="label" for="ccrew" style="margin:2px 0 var(--s2)">Your crew (optional)</label>
    <input class="input" id="ccrew" maxlength="28" placeholder="The Class of '26" value="${esc(CARD.crew)}"></div>
  <div class="tiles" style="margin-bottom:var(--s4)">${MODES.map(([k, ic, l, d]) => `<button class="tile" data-cm="${k}" aria-pressed="${CARD.mode === k}">${icon(ic)}${l}<small>${d}</small></button>`).join("")}</div>
  <button class="btn outline" id="rollall">${icon("dice")} Roll all of them again</button>
  <ul class="plan cardlist card">${CARD.rules.map((r, i) => CARD_STOPS[i]
    ? `<li>${pubFace(i, CARD_STOPS[i])}<div class="body"><b>Pub ${i + 1}</b><div class="r muted">${spTag(CARD_STOPS[i])}</div></div></li>`
    : `<li>${pubFace(i, "rule")}<div class="body"><b>Pub ${i + 1}</b><textarea class="input" data-cr="${i}" rows="2" maxlength="140">${esc(r || "")}</textarea></div><div class="acts"><button class="iconbtn flat" data-roll="${i}" aria-label="New rule for pub ${i + 1}">${icon("dice", 19)}</button></div></li>`).join("")}</ul>
  ${bar(`<button class="btn pink big" id="makeimg">${icon("images")} Make the image</button>`)}`;
  $("back").onclick = () => { view = "home"; render(); window.scrollTo(0, 0); };
  $("ccrew").oninput = (e) => { CARD.crew = e.target.value; saveCard(); };
  app.querySelectorAll("[data-cm]").forEach((b) => (b.onclick = () => { CARD.mode = b.dataset.cm; saveCard(); app.querySelectorAll("[data-cm]").forEach((x) => x.setAttribute("aria-pressed", x === b)); toast(`${b.textContent.trim().split(/\s/)[0]} it is. Roll again to use it.`); }));
  $("rollall").onclick = () => { rollCard(true); cardScreen(); };
  app.querySelectorAll("[data-roll]").forEach((b) => (b.onclick = () => { const i = +b.dataset.roll; CARD.rules[i] = null; CARD.rules[i] = rollCardRule(i); saveCard(); const t = app.querySelector(`[data-cr="${i}"]`); t.value = CARD.rules[i]; t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }));
  const fit = (t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }; // boxes grow to fit the rule
  app.querySelectorAll("[data-cr]").forEach((t) => { fit(t); t.oninput = () => { CARD.rules[+t.dataset.cr] = t.value; saveCard(); fit(t); }; });
  $("makeimg").onclick = makeCardImage;
}
async function makeCardImage() {
  const btn = $("makeimg"); btn.disabled = true;
  try {
    const canvas = await buildRulesCard({ crew: CARD.crew, rules: CARD.rules, seed: CARD.rules.join("|").slice(0, 60) });
    const url = canvas.toDataURL("image/png"), blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    const name = `12-pubs-rules${CARD.crew ? "-" + CARD.crew.toLowerCase().replace(/[^a-z0-9]+/g, "-") : ""}.png`;
    countEvent("card");
    const ov = openOverlay(`<div class="card">${sheetHead("rule", "Your rules")}
      <img src="${url}" alt="Your 12 Pubs rules card" class="recapimg" style="max-width:300px;margin:0 auto var(--s4)">
      <button class="btn pink" id="csave">${icon("download")} Download</button>
      ${navigator.share ? `<button class="btn" id="cshare">${icon("share")} Send to the group</button>` : ""}
      <button class="btn yellow" id="cplay">Run it on the night ${icon("right")}</button>
      <p class="small muted" style="margin:0 0 var(--s2)">On the night, the app keeps score, hands out forfeits and makes the recap. Your rules come with you.</p>
      <button class="btn ghost" id="cclose" style="margin:0">Close</button></div>`, true);
    ov.querySelector("#csave").onclick = async () => { try { if (await saveFile(name, blob)) toast("Saved 🎉"); } catch (e) { toast(e.message); } };
    if (ov.querySelector("#cshare")) ov.querySelector("#cshare").onclick = async () => {
      const file = new File([blob], name, { type: "image/png" });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: "Tonight's rules 🍻 12pubs.ie" });
        else await navigator.share({ text: CARD.rules.map((r, i) => `${i + 1}. ${CARD_STOPS[i] ? SPECIAL[CARD_STOPS[i]].tag : r}`).join("\n") + "\n\n12pubs.ie" });
      } catch (e) { if (e.name !== "AbortError") toast("Couldn't share. Use Download instead."); }
    };
    ov.querySelector("#cplay").onclick = () => {
      closeOverlay();
      view = "setup"; render();
      D.crew = D.crew || CARD.crew; D.mode = CARD.mode; D.cardRules = CARD.rules.slice(); setupScreen(); window.scrollTo(0, 0);
    };
    ov.querySelector("#cclose").onclick = closeOverlay;
  } catch (e) { toast("Couldn't make the image. Try again."); } finally { btn.disabled = false; }
}

/* The sample recap on the home page: a made-up night drawn by the real recap code.
   Drawn once, only when it's about to scroll into view, and shrunk so it's light on memory. */
let sampleImgs = null, sampleIdx = 0, sampleBusy = false;
const shrink = (c) => { const s = document.createElement("canvas"); s.width = 720; s.height = 1280; s.getContext("2d").drawImage(c, 0, 0, 720, 1280); return s.toDataURL("image/jpeg", 0.86); };
function sampleStrip() {
  if (!$("sample")) return;
  const show = () => {
    const box = $("sample"); if (!box || !sampleImgs) return;
    box.innerHTML = sampleImgs.map((sl, k) => `<div class="slide" data-k="${k}"><span class="sticker light samp">Sample night</span><img src="${sl.url}" alt="Sample recap: ${esc(sl.label)}" loading="lazy"></div>`).join("");
    $("sampledots").innerHTML = sampleImgs.map((_, k) => `<i class="${k === sampleIdx ? "on" : ""}"></i>`).join("");
    const setIdx = (k) => { sampleIdx = k; $("samplelabel").textContent = sampleImgs[k].label; $("sampledots").querySelectorAll("i").forEach((d, j) => d.classList.toggle("on", j === k)); };
    box.onscroll = () => {
      const mid = box.scrollLeft + box.clientWidth / 2;
      let best = 0, bd = Infinity;
      box.querySelectorAll(".slide").forEach((el, k) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
      if (best !== sampleIdx) setIdx(best);
    };
    const el = box.querySelector(`[data-k="${sampleIdx}"]`);
    if (el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
    setIdx(sampleIdx);
  };
  if (sampleImgs) return show();
  const draw = () => {
    if (sampleBusy || sampleImgs) return;
    sampleBusy = true;
    buildSlides(sampleNight(), false, null).then((list) => {
      sampleImgs = SAMPLE_SLIDES.map((k) => list.find((sl) => sl.key === k)).filter(Boolean).map((sl) => ({ label: sl.label, url: shrink(sl.draw()) }));
      show();
    }).catch(() => { const box = $("sample"); if (box) box.innerHTML = ""; }).finally(() => { sampleBusy = false; });
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); draw(); } }, { rootMargin: "400px 0px" });
    io.observe($("sample"));
  } else draw();
}

/* ================= SETUP (local until "create") ================= */
async function loadRoute() {
  try { D.route = await getJSON(`/api/dublin-route?mode=${D.mode}&start=${D.start}`); }
  catch (e) { toast(e.message); D.pubMode = "go"; }
  setupScreen();
}
function setupScreen() {
  D = D || { crew: "", players: [""], emojis: [], photos: [], mode: "classic", cats: CATS.map((c) => c[0]), missions: false, challenges: false, drinkF: false, tokens: 2, pubMode: "go", typed: Array(12).fill(""), start: "trinity", route: null };
  const d = D;
  const sw = (k) => `<button class="switch" data-sw="${k}" aria-pressed="${d[k]}" aria-label="${k}"></button>`;
  const step = (n, t) => `<div class="step"><span class="num">${n}</span><h3>${t}</h3></div>`;
  let pubs = "";
  if (d.pubMode === "go") pubs = `<p class="muted small" style="margin:var(--s4) 0 0">Pubs start as "Pub 1", "Pub 2"… Name each one as you walk in. Works anywhere.</p>`;
  if (d.pubMode === "type") pubs = `<div class="typed" style="margin-top:var(--s4)">${d.typed.map((v, i) => `<label>${pubFace(i, stopType(i), "sm")}<input class="input" data-ty="${i}" maxlength="60" value="${esc(v)}" placeholder="${i === 0 ? "The Crane Bar" : "Pub " + (i + 1)}">${STOP_TAG[i] ? `<span class="tag">${icon(SPECIAL[STOP_TAG[i]].ic, 13)} ${STOP_TAG[i]}</span>` : ""}</label>`).join("")}</div>`;
  if (d.pubMode === "dublin") {
    const starts = META ? META.starts : { trinity: "Trinity Front Gate" };
    if (!d.route) { pubs = `<p class="muted" style="margin-top:12px">Finding a route…</p>`; loadRoute(); }
    else pubs = `<select class="input" id="startsel" style="margin-top:var(--s4)">${Object.entries(starts).map(([k, v]) => `<option value="${k}" ${k === d.start ? "selected" : ""}>Start: ${esc(v)}</option>`).join("")}</select>
      <p class="small" style="margin:10px 0 0"><b>~${d.route.km} km</b> · about <b>${d.route.mins} min</b> walking</p>
      <ol class="routelist">${d.route.route.map((p, i) => `<li>${pubFace(i, stopType(i), "sm")}${esc(p.name)}<small>${esc(p.street)}</small></li>`).join("")}</ol>
      <div class="row" style="margin-top:var(--s4)"><button class="btn sm" id="reshuffle">${icon("shuffle")} New route</button><a class="btn sm" href="${mapsDir(d.route.start, d.route.route.slice(0, 6))}" target="_blank" rel="noopener">${icon("map")} 1–6</a><a class="btn sm" href="${mapsDir(d.route.route[5], d.route.route.slice(6))}" target="_blank" rel="noopener">${icon("map")} 7–12</a></div>`;
  }
  app.innerHTML = `
  <button class="back" id="back">${icon("left", 18)} Back</button>
  <h2 class="title" style="margin-bottom:var(--s5)">Right, set it up</h2>
  ${d.cardRules ? `<div class="note" style="background:var(--green)">${icon("rule", 22)}<div><b>Using your rules card</b><p>Your ${d.cardRules.filter(Boolean).length} rules go in when you open the doors. You can still change any of them after. <button class="linkbtn" id="dropcard">Use random rules instead</button></p></div></div>` : ""}

  <div class="card">${step(1, "Who's in charge? (God help us)")}
    <div class="namelist">${d.players.slice(0, 1).map((v, i) => `<div class="namerow"><button class="dot ${d.photos[i] || isAvatar(d.emojis[i]) ? "photo" : ""}" data-pic="${i}" aria-label="Pick a picture" style="${picStyle(playerColor(i), d.photos[i] || (isAvatar(d.emojis[i]) ? avatarUrl(d.emojis[i]) : ""))}">${d.photos[i] || isAvatar(d.emojis[i]) ? "" : esc((v.trim()[0] || "").toUpperCase()) || "+"}</button><input class="input" data-pl="${i}" maxlength="14" value="${esc(v)}" placeholder="${i === 0 ? "Your name" : "Name"}"></div>`).join("")}</div>
    <p class="small muted" style="margin:var(--s3) 0 0">Tap the circle to pick a picture or add a photo. Your mates join with a code on the next screen.</p>
    <label class="label field-label" for="crew">Name the crew <span class="muted">(optional)</span></label>
    <input class="input" id="crew" maxlength="30" value="${esc(d.crew || "")}" placeholder="Sinéad's 30th, The Accounts Lads…">
  </div>

  <div class="card">${step(2, "How bad do you want it?")}
    <div class="tiles">${MODES.map(([k, ic, l, sub]) => `<button class="tile" data-mode="${k}" aria-pressed="${d.mode === k}">${icon(ic, 26)}<span>${l}<small>${sub}</small></span></button>`).join("")}</div>
    <div class="label field-label">Rule types</div>
    <div class="chips">${CATS.map(([k, ic, l]) => `<button class="chip" data-cat="${k}" aria-pressed="${d.cats.includes(k)}">${icon(ic, 16)}${l}</button>`).join("")}</div>
  </div>

  <div class="card">${step(3, "Extras (optional)")}
    <p class="small muted" style="margin:-4px 0 var(--s4)">The proper 12 Pubs is a rule and a forfeit at every pub. That's the night. Turn these on if you want more going on.</p>
    <div>
    ${[["challenges", "target", "Challenges", "A dare when you walk in, and surprise ones dropped mid-pint"],
       ["missions", "mask", "Secret missions", "Everyone gets one, revealed at the end"],
       ["drinkF", "beer", "Drinking forfeits", "Off = forfeits never mean drinking more"]]
      .map(([k, ic, t, sub]) => `<div class="toggle"><span class="tx">${icon(ic, 22)}<span><b>${t}</b><small>${sub}</small></span></span>${sw(k)}</div>`).join("")}
    <div class="toggle"><span class="tx">${icon("ticket", 22)}<span><b>Skip tokens each</b><small>Dodge one forfeit or challenge</small></span></span><div class="stepper">${[0, 1, 2].map((n) => `<button data-tok="${n}" aria-pressed="${d.tokens === n}">${n}</button>`).join("")}</div></div>
    </div>
  </div>

  <div class="card">${step(4, "The pubs")}
    <div class="tiles">
      <button class="tile" data-pm="go" aria-pressed="${d.pubMode === "go"}">${icon("pin", 24)}As you go</button>
      <button class="tile" data-pm="type" aria-pressed="${d.pubMode === "type"}">${icon("pen", 24)}Type them</button>
      <button class="tile" data-pm="dublin" aria-pressed="${d.pubMode === "dublin"}">${icon("map", 24)}Dublin</button>
    </div>${pubs}
  </div>
  ${bar(`<button class="btn pink big" id="create">Open the doors ${icon("right")}</button>`)}`;

  $("back").onclick = () => { view = "home"; render(); };
  app.querySelectorAll("[data-pl]").forEach((i) => (i.oninput = () => {
    const k = +i.dataset.pl; d.players[k] = i.value;
    if (!d.photos[k] && !isAvatar(d.emojis[k])) i.previousElementSibling.textContent = (i.value.trim()[0] || "+").toUpperCase();
  }));
  $("crew").oninput = (e) => (d.crew = e.target.value);
  if ($("dropcard")) $("dropcard").onclick = () => { d.cardRules = null; setupScreen(); };
  app.querySelectorAll("[data-pic]").forEach((b) => (b.onclick = () => {
    const k = +b.dataset.pic;
    pictureSheet({ title: `${d.players[k].trim() || "Player " + (k + 1)}'s picture`, emoji: d.emojis[k], photo: d.photos[k], note: PHOTO_NOTE_HOST,
      onEmoji: (e) => { d.emojis[k] = e; setupScreen(); },
      onPhoto: (url) => { d.photos[k] = url; setupScreen(); },
      onRemove: () => { d.photos[k] = null; setupScreen(); } });
  }));
  app.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { d.mode = b.dataset.mode; d.route = null; setupScreen(); }));
  app.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => {
    const k = b.dataset.cat;
    if (d.cats.includes(k)) { if (d.cats.length > 1) d.cats = d.cats.filter((x) => x !== k); else toast("Keep at least one"); }
    else d.cats.push(k);
    setupScreen();
  }));
  app.querySelectorAll("[data-sw]").forEach((b) => (b.onclick = () => { d[b.dataset.sw] = !d[b.dataset.sw]; setupScreen(); }));
  app.querySelectorAll("[data-tok]").forEach((b) => (b.onclick = () => { d.tokens = +b.dataset.tok; setupScreen(); }));
  app.querySelectorAll("[data-pm]").forEach((b) => (b.onclick = () => { d.pubMode = b.dataset.pm; setupScreen(); }));
  app.querySelectorAll("[data-ty]").forEach((i) => (i.oninput = () => (d.typed[+i.dataset.ty] = i.value)));
  if ($("startsel")) $("startsel").onchange = (e) => { d.start = e.target.value; d.route = null; setupScreen(); };
  if ($("reshuffle")) $("reshuffle").onclick = () => { d.route = null; setupScreen(); };
  $("create").onclick = createNight;
}

async function createNight() {
  const d = D;
  const people = d.players.map((s, i) => ({ n: s.trim(), emoji: d.emojis[i] || null, photo: d.photos[i] || null })).filter((p) => p.n);
  if (people.length < 1) { toast("Put in your name"); return; }
  const players = people.map(({ n, emoji }) => ({ n, emoji })); // photos never leave this phone
  const pubs = d.pubMode === "dublin" && d.route ? d.route.route
    : d.pubMode === "type" ? d.typed.map((name) => ({ name: name.trim() })) : [];
  const btn = $("create"); btn.disabled = true;
  const r = await act(call("room:create", { settings: { mode: d.mode, cats: d.cats, missions: d.missions, challenges: d.challenges, drinkF: d.drinkF, tokens: d.tokens, crew: (d.crew || "").trim() }, players, pubs }));
  btn.disabled = false;
  if (!r) return;
  ME = { code: r.code, role: "host", hostToken: r.hostToken, playerId: r.playerId, playerToken: r.playerToken }; saveSession(ME);
  prunePhotos(r.code);
  people.forEach((p, k) => { if (p.photo && r.state.players[k]) setPhoto(r.code, r.state.players[k].id, p.photo); });
  D.photos = []; // keep names and emoji for next time, not photos
  S = r.state; render(); window.scrollTo(0, 0);
  if (d.cardRules) { // the rules from their card replace the rolled ones, pub by pub
    const rules = d.cardRules; D.cardRules = null;
    for (let i = 0; i < 12; i++) if (rules[i] && rules[i].trim() && S.plan[i] && S.plan[i].type === "rule") await H("editRule", { i, text: rules[i].trim() });
    toast("Your rules are in 🍻");
  }
}

/* ================= shared pieces ================= */
function topBar(menu = true) {
  return `<div class="topbar"><div class="minilogo"><span>12</span>PUBS</div><span class="codechip">${esc(S.code)}</span>${menu ? `<button class="iconbtn" id="menu" aria-label="Menu">${icon("more", 22)}</button>` : ""}</div>`;
}
const joinLink = () => `${location.origin}/#join-${S.code}`;

function ruleList(editable) {
  return `<ul class="plan">${S.plan.map((p, i) => {
    const sp = p.type !== "rule";
    const gifts = (S.plants || []).filter((x) => x.pub === i).map((x) => `<span class="gift">${icon("gift", 12)} ${esc(x.byName)}'s ${x.kind}${x.status === "pending" ? " · needs OK" : ""}</span>`).join("");
    return `<li>${pubFace(i, p.type)}<div class="body"><b>${esc(p.name)}</b><div class="r" id="pr${i}">${sp ? `<span class="muted">${spTag(p.type)}</span>` : esc(p.rule.text)}</div>${gifts}</div>
      ${editable && !sp ? `<div class="acts"><button class="iconbtn flat" data-rr="${i}" aria-label="New rule">${icon("dice", 19)}</button><button class="iconbtn flat" data-ed="${i}" aria-label="Edit">${icon("pencil", 18)}</button></div>` : ""}</li>`;
  }).join("")}</ul>`;
}
function wireRuleList() {
  app.querySelectorAll("[data-rr]").forEach((b) => (b.onclick = () => H("reroll", { i: +b.dataset.rr })));
  app.querySelectorAll("[data-ed]").forEach((b) => (b.onclick = () => editRuleInline(+b.dataset.ed, $("pr" + b.dataset.ed))));
}
function editRuleInline(i, box) {
  box.innerHTML = `<div class="editbox"><input class="input" id="ei" maxlength="140" value="${esc(S.plan[i].rule.text)}"><div class="row"><button class="btn sm green" id="es">${icon("check")} Save</button><button class="btn sm" id="ec">Cancel</button></div></div>`;
  const inp = $("ei"); inp.focus();
  const done = () => { inp.blur(); render(); };
  const save = async () => { const v = inp.value.trim(); if (v && v !== S.plan[i].rule.text) await H("editRule", { i, text: v }); done(); };
  $("es").onclick = save; $("ec").onclick = done;
  inp.onkeydown = (e) => { if (e.key === "Enter") save(); if (e.key === "Escape") done(); };
}

function activeRules() {
  const i = S.pub, p = S.plan[i];
  if (!p || p.type !== "rule") return [];
  const out = [p.rule.text];
  if (S.settings.mode === "hard") for (let j = i - 1; j >= Math.max(0, i - 2); j--) if (S.plan[j].type === "rule") out.push(S.plan[j].rule.text);
  return out;
}

function pubCard(editable) {
  const i = S.pub, p = S.plan[i], sp = p.type !== "rule";
  let inner;
  if (sp) inner = `<div class="rule special"><span class="glyph" style="--c:${SPECIAL[p.type].c}">${icon(SPECIAL[p.type].ic, 32)}</span><div class="label" style="margin-top:var(--s3);display:flex;justify-content:center">${SPECIAL[p.type].tag}</div><p>${esc(SPECIAL[p.type].text)}</p></div>`;
  else {
    const stack = activeRules().slice(1);
    inner = `<div class="rule ${p.rule.plantId ? "planted" : ""}"><div class="top"><span class="label">${p.rule.plantId ? `${icon("gift", 14)} ${esc(p.rule.by)}'s surprise rule` : `${icon("rule", 14)} The rule${p.rule.cat === "custom" ? " · edited" : ""}`}</span>${editable ? `<button class="linkbtn" id="editrule">${icon("pencil", 14)} Edit</button>` : ""}</div>
      <div id="rulebody"><p>${esc(p.rule.text)}</p></div>${p.picked ? `<div class="picked">${esc(p.rule.pick)}: <b>${esc(p.picked)}</b></div>` : ""}</div>
      ${stack.length ? `<div class="stack"><b>Still on from before:</b> ${stack.map(esc).join(" · ")}</div>` : ""}`;
  }
  return `<section class="pub" style="--c:${pubColor(i, p.type)}">
    <div class="pubtop"><span class="sticker">Pub ${i + 1} of 12 · ${esc(PUB_LOOK[i] || "")}</span><span class="t">${p.arrivedAt ? `${icon("clock", 15)} ${time(p.arrivedAt)}` : ""}</span></div>
    <div class="pubname" id="pn">${pubFace(i, p.type, "big")}<h1>${esc(p.name)}</h1>${editable ? `<button class="iconbtn flat" id="rename" aria-label="Rename">${icon("pencil", 18)}</button>` : ""}</div>
    ${p.generic ? "" : `<a class="maplink" href="${mapsSearch(p)}" target="_blank" rel="noopener">${icon("pin", 15)} ${esc(p.street || "Open in Maps")}</a>`}
    <div class="dots">${S.plan.map((_, j) => `<i class="${j < i ? "on" : j === i ? "now" : ""}"></i>`).join("")}</div>
    ${inner}
    ${(() => { const n = surprisesToCome(); return n ? `<div class="coming">${icon("gift", 15)} ${n} planted surpris${n === 1 ? "e" : "es"} still to come</div>` : ""; })()}
  </section>`;
}
const surprisesToCome = () => (S.plants || []).filter((x) => x.status === "approved" && !x.revealed && x.pub >= S.pub).length;

// Planted challenges that have popped up at this pub
function plantedCards(editable) {
  return (S.plants || []).filter((x) => x.kind === "challenge" && x.revealed && x.pub === S.pub).map((x) => `
    <div class="chal drop ${x.state !== "open" ? "done" : ""}">
      <div class="top"><span class="sticker">${icon("gift")} ${esc(x.byName)}'s surprise</span></div>
      <p>${esc(x.text)}</p>
      <div class="who">${icon("users")} Whole group${x.state === "done" ? ` · ${icon("check")} Done` : ""}</div>
      ${editable && x.state === "open" ? `<div class="acts"><button class="btn sm green" data-pch="${x.id}">${icon("check")} Done</button></div>` : ""}
    </div>`).join("");
}
function pendingLine(p, editable) {
  const n = (p.dropPending ? 1 : 0) + (p.plantPending || 0);
  if (!n) return "";
  return editable
    ? `<button class="pending" id="dropnow">${icon("zap")} ${n === 1 ? "A surprise is" : n + " surprises are"} coming at this pub · <u>drop one now</u></button>`
    : `<div class="pending">${icon("zap")} A surprise could drop any minute…</div>`;
}

function challengeCard(c, kind, editable) {
  const v = c.group ? null : S.players.find((x) => x.n === c.victim);
  const isMe = ME.playerId && v && v.id === ME.playerId;
  const status = c.state === "done" ? `${icon("check")} Done` : c.state === "skipped" ? `${icon("ticket")} Skipped` : "";
  return `<div class="chal ${kind === "drop" ? "drop" : ""} ${c.state !== "open" ? "done" : ""}">
    <div class="top"><span class="sticker ${kind === "drop" ? "" : "light"}">${kind === "drop" ? `${icon("zap")} Surprise!` : `${icon("target")} Challenge`}</span>${dots(c.int)}</div>
    <p>${esc(c.text)}</p>
    <div class="who">${c.group ? `${icon("users")} Whole group` : `${av(c.victim, true)} <b>${esc(c.victim)}</b>${isMe ? " (that's you!)" : ""}`}${status ? ` · ${status}` : ""}</div>
    ${editable && c.state === "open" ? `<div class="acts"><button class="btn sm green" data-ch="${kind}" data-a="done">${icon("check")} Done</button>${v && v.tokens > 0 ? `<button class="btn sm" data-ch="${kind}" data-a="skip">${icon("ticket")} Skip</button>` : ""}${v ? `<button class="btn sm dice" data-ch="${kind}" data-a="new" aria-label="Pick someone else">${icon("dice")}</button>` : ""}</div>` : ""}
  </div>`;
}

function forfeitCards(editable) {
  // in a big group, your phone only shows your own; the host still sees them all
  const list = !editable && S.players.length > 12 ? S.forfeits.filter((f) => f.playerId === ME.playerId) : S.forfeits;
  return list.map((f) => {
    const pl = S.players.find((p) => p.id === f.playerId);
    const mine = ME.playerId === f.playerId;
    return `<div class="chal forfeit ${mine ? "mine" : ""}">
      <div class="top"><span class="sticker">${icon("megaphone")} ${f.by && f.by !== f.n ? `${esc(f.by)} caught ${mine ? "you" : esc(f.n)}` : mine ? "You got caught" : esc(f.n) + " got caught"}</span>${dots(f.int)}</div>
      <p>${esc(f.text)}</p>
      ${editable || mine ? `<div class="acts"><button class="btn sm" data-f="done" data-id="${f.id}">${icon("check")} Done</button>${pl.tokens > 0 ? `<button class="btn sm" data-f="skip" data-id="${f.id}">${icon("ticket")} Skip · ${pl.tokens}</button>` : ""}${!f.rerolled ? `<button class="btn sm" data-f="reroll" data-id="${f.id}">${icon("dice")} Re-roll</button>` : ""}</div>` : f.rerolled ? `<div class="small">Re-rolled. No more changes.</div>` : ""}
    </div>`;
  }).join("");
}

// Who's out tonight right now: late joiners count from their first pub, people who headed home don't
const isHere = (p) => (p.joinedPub || 0) <= Math.max(S.pub, 0) && p.leftPub == null;
const here = () => S.players.filter(isHere);
function scores() {
  const sorted = S.players.slice().sort((a, b) => b.forf - a.forf);
  const big = sorted.length > 12, top = big ? sorted.filter((p, i) => i < 10 || p.id === ME.playerId) : sorted;
  return `<div class="scores">${top.map((p) =>
    `<span class="score ${ME.playerId === p.id ? "mine" : ""} ${p.leftPub != null ? "gone" : ""}">${av(p.n, true)}${esc(p.n)}${p.leftPub != null ? `<span class="tk" title="headed home">${icon("bed", 14)}</span>` : p.tokens ? `<span class="tk" title="${p.tokens} skip token${p.tokens === 1 ? "" : "s"}">${icon("ticket", 13)}${p.tokens}</span>` : ""}<span class="n" title="forfeits">${p.forf}</span></span>`).join("")}${big ? `<span class="score">+${sorted.length - top.length} more</span>` : ""}</div>`;
}

/* ---------- who got caught (host or anyone with their own phone) ---------- */
function caughtBlock() {
  const list = here();
  return `<h3 class="h" style="margin-top:var(--s2)">Caught someone?</h3>
  ${list.length > 12 ? `<button class="btn pink" id="pickcaught" style="margin-bottom:var(--s6)">${icon("hand")} Someone got caught</button>`
    : `<div class="faces" style="margin-bottom:var(--s6)">${list.map((x) => `<button class="face" data-caught="${x.id}">${av(x.n)}${esc(x.n)}</button>`).join("")}</div>`}`;
}
function wireCaught(report) {
  app.querySelectorAll("[data-caught]").forEach((b) => (b.onclick = () => report(b.dataset.caught)));
  if ($("pickcaught")) $("pickcaught").onclick = () => pickPerson("Who got caught?", here(), report);
}
function removeCatchSheet() {
  const ov = openOverlay(`<div class="card">${sheetHead("undo", "Take back a forfeit", "Wrong person, or someone messing? It comes off their total.")}
    ${S.catches.length ? `<div>${S.catches.map((c) => `<div class="mrow" style="align-items:center">${av(c.n, true)}<span class="grow" style="flex:1;min-width:0"><b>${esc(c.n)}</b><br><small class="muted">Pub ${c.pub + 1}${c.by ? ` · reported by ${esc(c.by)}` : ""}</small></span><button class="btn sm" data-rm="${c.id}" style="flex:0 0 auto;width:auto">Remove</button></div>`).join("")}</div>` : `<p class="muted">Nobody's been caught yet. Suspicious.</p>`}
    <div class="sheet-acts"><button class="btn ghost" id="rmx">Close</button></div></div>`, true);
  ov.querySelector("#rmx").onclick = closeOverlay;
  ov.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = async () => { if (await H("removeCatch", { id: +b.dataset.rm })) { closeOverlay(); toast("Taken back ↩️"); } }));
}

/* ---------- comings and goings (host) ---------- */
function addPlayerSheet() {
  let emoji = null;
  const ov = openOverlay(`<div class="card">${sheetHead("userplus", "Who's joining?")}
    <input class="input" id="np" maxlength="14" placeholder="Their name" style="margin-top:var(--s2)">
    ${avatarGrid(null)}
    <p class="small muted" style="margin:var(--s3) 0 var(--s4)">${S.pub >= 0 ? `They'll get ${S.settings.tokens} skip token${S.settings.tokens === 1 ? "" : "s"}${S.settings.missions ? " and a secret mission" : ""}, and can join on their own phone with code ${esc(S.code)}.` : "Add them now and they're in from the start."}</p>
    <button class="btn green" id="npadd">${icon("plus")} Add them</button><button class="btn ghost" id="npx" style="margin:0">Cancel</button></div>`, true);
  ov.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { emoji = b.dataset.e === emoji ? null : b.dataset.e; ov.querySelectorAll("[data-e]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.e === emoji)); }));
  ov.querySelector("#npx").onclick = closeOverlay;
  ov.querySelector("#npadd").onclick = async () => {
    const n = ov.querySelector("#np").value.trim(); if (!n) { toast("Give them a name"); return; }
    if (await H("addPlayer", { n, emoji })) { closeOverlay(); toast(`${n} is in 👋`); }
  };
  ov.querySelector("#np").focus();
}
function leaveSheet() {
  const gone = S.players.filter((p) => p.leftPub != null);
  const ov = openOverlay(`<div class="card">${sheetHead("bed", "Who's heading home?", "They'll drop out of catches and challenges. Their card will say when they left.")}
    <div class="faces">${here().map((p) => `<button class="face" data-go="${p.id}">${av(p.n)}${esc(p.n)}</button>`).join("")}</div>
    ${gone.length ? `<div class="label field-label">Came back?</div><div class="chips">${gone.map((p) => `<button class="chip" data-back="${p.id}" aria-pressed="false">${icon("undo", 15)} ${esc(p.n)}</button>`).join("")}</div>` : ""}
    <div class="sheet-acts"><button class="btn ghost" id="lx">Close</button></div></div>`, true);
  ov.querySelector("#lx").onclick = closeOverlay;
  ov.querySelectorAll("[data-go]").forEach((b) => (b.onclick = async () => {
    const p = S.players.find((x) => x.id === b.dataset.go);
    if (await H("leave", { playerId: p.id })) { closeOverlay(); toast(`Night night, ${p.n} 🛌`); }
  }));
  ov.querySelectorAll("[data-back]").forEach((b) => (b.onclick = async () => { if (await H("back", { playerId: b.dataset.back })) closeOverlay(); }));
}
/* ---------- gatecrashers: lock the room, take someone off the list ---------- */
// In the lobby, right under who's in: once your crew's all here, lock it
const doorsRow = () => `<div class="doors">
  <button class="chip" id="lock" aria-pressed="${!!S.locked}">${icon(S.locked ? "lock" : "unlock", 15)} ${S.locked ? "Locked: nobody new can join" : "Lock the room once everyone's in"}</button>
  ${S.players.length > 1 ? `<button class="linkbtn" id="kick">Remove someone</button>` : ""}</div>`;
function wireDoors() {
  if ($("lock")) $("lock").onclick = toggleLock;
  if ($("kick")) $("kick").onclick = removeSheet;
}
async function toggleLock() {
  const on = !S.locked;
  if (await H("lock", { on })) toast(on ? "🔒 Locked. Nobody new can add themselves." : "🔓 Unlocked. Anyone with the code can join.");
}
function removeSheet() {
  const list = S.players.filter((p) => p.id !== ME.playerId);
  const ov = openOverlay(`<div class="card">${sheetHead("userx", "Remove someone", "For gatecrashers and names added by mistake. Everything they did tonight goes too. Heading home is in the menu.")}
    <div class="menu">${list.map((p) => `<button class="mi" data-kick="${p.id}"><span class="ib">${av(p.n, true)}</span><span class="lbl">${esc(p.n)}</span></button>`).join("")}</div>
    ${S.locked ? "" : `<p class="small muted" style="margin:var(--s3) 0 0">Tip: lock the room too, or they can join again with the code.</p>`}
    <div class="sheet-acts"><button class="btn ghost" id="kx">Close</button></div></div>`, true);
  ov.querySelector("#kx").onclick = closeOverlay;
  ov.querySelectorAll("[data-kick]").forEach((b) => (b.onclick = async () => {
    const p = S.players.find((x) => x.id === b.dataset.kick);
    if (!p || !armRow(b, `Tap again to remove ${p.n}`)) return;
    if (await H("kick", { playerId: p.id })) { closeOverlay(); toast(`${p.n} is off the list`); }
  }));
}
function handoverSheet() {
  const onPhones = here().filter((p) => p.claimed);
  const ov = openOverlay(`<div class="card">${sheetHead("crown", "Hand over hosting", "Their phone runs the night from now on. Yours goes back to being a normal phone.")}
    ${onPhones.length ? `<div class="faces">${onPhones.map((p) => `<button class="face" data-to="${p.id}">${av(p.n)}${esc(p.n)}<small>${icon("phone")} on their phone</small></button>`).join("")}</div>` : `<p class="small" style="margin:0 0 4px">Nobody's in on their own phone yet.</p>`}
    <button class="btn blue" id="hqr" style="margin-top:var(--s4)">${icon("qr")} Or let them scan to take over</button>
    <button class="btn ghost" id="hx" style="margin:0">Cancel</button></div>`, true);
  ov.querySelector("#hx").onclick = closeOverlay;
  ov.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => {
    const p = S.players.find((x) => x.id === b.dataset.to);
    if (b.dataset.armed) { act(call("host:handover", { playerId: p.id })); return; }
    b.dataset.armed = "1"; b.querySelector("small").textContent = "tap again to hand over";
  }));
  ov.querySelector("#hqr").onclick = async () => {
    const r = await act(call("host:takeover-code"));
    if (!r) return;
    const link = `${location.origin}/#takeover-${S.code}-${r.token}`;
    const q = openOverlay(`<div class="card invite"><div class="qr" data-link="${esc(link)}">${qrSvg(link)}</div><b class="display">Scan to take over</b>
      <p class="small">Works once, for 15 minutes. Whoever opens it runs the night.</p>
      <button class="btn sm" id="qcopy" style="margin-bottom:var(--s2)">${icon("copy")} Copy link instead</button>
      <button class="btn ghost" id="qx" style="margin:0">Close</button></div>`);
    q.querySelector("#qcopy").onclick = () => copyText(link, "Link copied. Send it to them.");
    q.querySelector("#qx").onclick = closeOverlay;
  };
}
function feedLog() {
  return `<details class="log" ${logOpen ? "open" : ""}><summary>Tonight so far</summary><ul class="feed">${S.feed.slice(0, 30).map((f) =>
    `<li>${av(f.who, true)}<span>${f.who ? `<b>${esc(f.who)}</b> ` : ""}${esc(f.text)}</span><span class="tm">${time(f.t)}</span></li>`).join("")}</ul></details>`;
}

/* ---------- overlays (outside #app so server updates don't close them) ---------- */
let ovEl = null;
function openOverlay(html, sheet) {
  closeOverlay();
  ovEl = document.createElement("div"); ovEl.className = "overlay" + (sheet ? " sheet" : ""); ovEl.innerHTML = html;
  ovEl.onclick = (e) => { if (e.target === ovEl) closeOverlay(); };
  document.body.appendChild(ovEl);
  return ovEl;
}
function closeOverlay() { if (ovEl) { ovEl.remove(); ovEl = null; } }

function missionCard(title, mission, swapped, onSwap) {
  const ov = openOverlay(`<div class="card" style="background:var(--purple)"><span class="sticker">${icon("mask")} ${esc(title)}</span>
    <div class="bigmission">${esc(mission)}</div>
    <p class="small" style="margin:0 0 16px">Pull it off before the finale. If someone guesses it first, it fails.</p>
    <button class="btn ink" id="hide">Got it, hide it</button>
    ${!swapped ? `<button class="btn ghost" id="swap" style="margin:0">Impossible? Swap it (once)</button>` : ""}</div>`);
  ov.querySelector("#hide").onclick = closeOverlay;
  const sw = ov.querySelector("#swap");
  if (sw) sw.onclick = async () => { const r = await act(onSwap()); if (r) missionCard(title, r.mission, true, onSwap); };
}

let endArmed = false;
// The ⋯ menu: a plain list, grouped. Items: { ic, label, fn, c?: colour for the icon tile, danger?, group? }
function menuSheet(items) {
  let last = null;
  const rows = items.map((it, k) => {
    const head = it.group && it.group !== last ? `<div class="grp label">${it.group}</div>` : "";
    last = it.group || last;
    return `${head}<button class="mi ${it.danger ? "danger" : ""}" data-k="${k}"><span class="ib" style="${it.c ? `--c:var(--${it.c})` : ""}">${icon(it.ic, 19)}</span><span class="lbl">${it.label}</span></button>`;
  }).join("");
  const ov = openOverlay(`<div class="card"><div class="menu">${rows}</div><div class="sheet-acts"><button class="btn ghost" id="close">Close</button></div></div>`, true);
  ov.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => items[+b.dataset.k].fn(b)));
  ov.querySelector("#close").onclick = closeOverlay;
}
// Ask twice for anything you can't undo: the row turns pink and says so
function armRow(b, text) {
  if (b.dataset.armed) return true;
  b.dataset.armed = "1"; b.classList.add("armed"); b.querySelector(".lbl").textContent = text;
  return false;
}

/* ---------- Plant a surprise ---------- */
function plantForm(who, onSubmit) {
  let kind = "rule";
  const both = S.settings.challenges !== false; // with challenges off you can only plant a rule
  const ov = openOverlay(`<div class="card" style="background:var(--orange)">
    <span class="sticker">${icon("gift")} Plant a ${both ? "surprise" : "secret rule"}${who ? ` · ${esc(who)}` : ""}</span>
    ${both ? `<div class="tiles" style="grid-template-columns:1fr 1fr;margin:var(--s4) 0 var(--s3)">
      <button class="tile" data-k="rule" aria-pressed="true">${icon("rule", 24)}A rule</button>
      <button class="tile" data-k="challenge" aria-pressed="false">${icon("target", 24)}A challenge</button>
    </div>` : `<div style="height:var(--s4)"></div>`}
    <textarea class="input" id="ptext" rows="3" maxlength="140" placeholder="e.g. Everyone has to call Cian 'Your Majesty'"></textarea>
    <p class="small" style="margin:var(--s3) 0 var(--s4)">It lands on a random pub and pops up mid-pint. The host OKs it without seeing it. Keep it fun, not mean.</p>
    <button class="btn ink" id="psend">${icon("gift")} Plant it</button>
    <button class="btn ghost" id="pcancel" style="margin:0">Cancel</button></div>`);
  const ph = { rule: "e.g. Everyone has to call Cian 'Your Majesty'", challenge: "e.g. Get the whole pub to sing happy birthday to Niamh" };
  ov.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
    kind = b.dataset.k; ov.querySelectorAll("[data-k]").forEach((x) => x.setAttribute("aria-pressed", x === b)); ov.querySelector("#ptext").placeholder = ph[kind];
  }));
  ov.querySelector("#pcancel").onclick = closeOverlay;
  ov.querySelector("#psend").onclick = async () => {
    const text = ov.querySelector("#ptext").value.trim();
    if (text.length < 3) { toast("Write your surprise first"); return; }
    const r = await onSubmit(kind, text);
    if (r) { closeOverlay(); toast("Planted 🎁 Nobody knows where."); }
  };
  ov.querySelector("#ptext").focus();
}
// Host phone: hand it to someone to plant theirs in secret
function hostPlant() {
  const ov = openOverlay(`<div class="card">${sheetHead("gift", "Who's planting?")}
    <div class="faces" style="margin-top:var(--s3)">${S.players.map((p) => `<button class="face" data-who="${p.id}">${av(p.n)}${esc(p.n)}</button>`).join("")}</div>
    <div class="sheet-acts"><button class="btn ghost" id="wclose">Cancel</button></div></div>`, true);
  ov.querySelector("#wclose").onclick = closeOverlay;
  ov.querySelectorAll("[data-who]").forEach((b) => (b.onclick = () => {
    const p = S.players.find((x) => x.id === b.dataset.who);
    const cov = openOverlay(`<div class="card center" style="background:var(--yellow)">${av(p.n)}
      <h2 style="margin:var(--s3) 0 6px">Only ${esc(p.n)} looks</h2>
      <p class="small" style="margin:0 0 var(--s5)">Host, hand the phone over and look away.</p>
      <button class="btn ink" id="go2">I'm ${esc(p.n)}, let me plant</button>
      <button class="btn ghost" id="no2" style="margin:0">Cancel</button></div>`);
    cov.querySelector("#no2").onclick = closeOverlay;
    cov.querySelector("#go2").onclick = () => plantForm(p.n, (kind, text) => H("plantAdd", { playerId: p.id, kind, text }));
  }));
}
function peekPlant(x) {
  const ov = openOverlay(`<div class="card center"><span class="glyph-lg">${icon("eye", 30)}</span><h2 style="margin:var(--s3) 0 6px">Peek at ${esc(x.byName)}'s ${x.kind}?</h2>
    <p style="margin:0 0 var(--s5)">It won't be a surprise for you anymore.</p>
    <button class="btn pink" id="pk">${icon("eye")} Show me</button><button class="btn ghost" id="pkno" style="margin:0">Keep the surprise</button></div>`);
  ov.querySelector("#pkno").onclick = closeOverlay;
  ov.querySelector("#pk").onclick = async () => {
    const r = await H("plantPeek", { id: x.id });
    if (r) openOverlay(`<div class="card" style="background:var(--orange)"><span class="sticker">${icon("gift")} ${esc(x.byName)}'s ${x.kind} · Pub ${x.pub + 1}</span><div class="bigmission">${esc(r.text)}</div><button class="btn ink" id="pkok" style="margin:0">Close</button></div>`).querySelector("#pkok").onclick = closeOverlay;
  };
}
function surprisesCard() {
  const list = S.plants || [], waiting = list.filter((x) => x.status === "pending").length;
  return `<div class="card" style="background:var(--orange)">
    <h3 class="sheet-title">${icon("gift", 22)} Planted surprises</h3>
    <p class="small" style="margin:0">Mates plant secret rules and challenges that pop up mid-pint. You OK them without seeing them. ${waiting ? `<b>${waiting} waiting for your OK.</b>` : ""}</p>
    ${list.length ? `<div class="panel" style="margin-top:var(--s4)">${list.map((x) => `<div class="mrow" style="align-items:center">${av(x.byName, true)}<div style="flex:1;min-width:0"><b>${esc(x.byName)}'s ${x.kind}</b><div class="small muted">Pub ${x.pub + 1}${x.status === "approved" ? " · OK'd" : " · needs your OK"}</div></div>
      <div class="plantacts">${x.status === "pending" ? `<button class="iconbtn flat" data-ok="${x.id}" aria-label="OK" style="background:var(--green)">${icon("check", 18)}</button><button class="iconbtn flat" data-no="${x.id}" aria-label="Bin it">${icon("x", 18)}</button>` : ""}<button class="iconbtn flat" data-peek="${x.id}" aria-label="Peek">${icon("eye", 18)}</button></div></div>`).join("")}</div>` : ""}
    <button class="btn sm" id="plantit" style="margin-top:var(--s4)">${icon("plus")} Plant one on this phone</button>
  </div>`;
}
function wireSurprises() {
  if ($("plantit")) $("plantit").onclick = hostPlant;
  app.querySelectorAll("[data-ok]").forEach((b) => (b.onclick = () => H("plantDecide", { id: +b.dataset.ok, ok: true })));
  app.querySelectorAll("[data-no]").forEach((b) => (b.onclick = () => H("plantDecide", { id: +b.dataset.no, ok: false })));
  app.querySelectorAll("[data-peek]").forEach((b) => (b.onclick = () => peekPlant(S.plants.find((x) => x.id === +b.dataset.peek))));
}
// Guests: plant from your own phone, before the night
function myPlantsBlock() {
  if (ME.role !== "player" || S.pub >= 0) return "";
  const mine = (S.plants || []).filter((x) => x.by === ME.playerId);
  return `<div class="card" style="background:var(--orange)"><h3 class="sheet-title">${icon("gift", 22)} Plant a surprise</h3>
    <p class="small" style="margin:0 0 var(--s4)">A secret ${S.settings.challenges !== false ? "rule or challenge" : "rule"} that pops up at a random pub. Up to 2.</p>
    ${mine.length ? `<div class="panel" style="margin-bottom:var(--s4)">${mine.map((x) => `<div class="mrow" style="align-items:center"><div style="flex:1"><b>Your ${x.kind}</b><div class="small muted">Pub ${x.pub + 1} · ${x.status === "approved" ? "OK'd" : "waiting for the host"}</div></div><button class="linkbtn" data-unplant="${x.id}">Remove</button></div>`).join("")}</div>` : ""}
    ${mine.length < 2 ? `<button class="btn ink sm" id="myplant">${icon("gift")} Plant one</button>` : ""}</div>`;
}
function wireMyPlants() {
  if ($("myplant")) $("myplant").onclick = () => plantForm(null, (kind, text) => act(call("plant:add", { kind, text })));
  app.querySelectorAll("[data-unplant]").forEach((b) => (b.onclick = () => act(call("plant:remove", { id: +b.dataset.unplant }))));
}

/* ================= HOST: PLAN ================= */
function planScreen() {
  app.innerHTML = `
  <button class="back" id="cancel">${icon("left", 18)} Cancel</button>
  <div class="card hero invite">${inviteBlock(inviteLine())}</div>
  <h3 class="h">${S.players.length} in so far</h3>
  <div class="pics">${S.players.map((p) => `<button class="pic" data-pp="${p.id}">${av(p.n)}<small>${esc(p.n)}</small></button>`).join("")}${S.players.length < MAX_PLAYERS ? `<button class="pic" id="addlate"><span class="av add">${icon("plus", 22)}</span><small>No phone?</small></button>` : ""}</div>
  ${doorsRow()}
  ${writeMissionBlock()}
  <h2 class="section-title" style="margin-top:var(--s8)">Tonight's rules</h2>
  <p class="sub">${MODE_LABEL[S.settings.mode]}${S.settings.mode === "hard" ? " · each rule lasts 3 pubs" : ""}. Don't like one? Re-roll it. Nobody will know.</p>
  <div class="card">${ruleList(true)}</div>
  ${surprisesCard()}
  ${bar(S.players.length < 2 ? `<button class="btn big" disabled>Waiting on your mates…</button>` : `<button class="btn pink big" id="go">Start the night with ${S.players.length} ${icon("right")}</button>`)}`;
  wireRuleList();
  $("cancel").onclick = leaveRoom;
  wireCopyInvite(app);
  app.querySelectorAll("[data-pp]").forEach((b) => (b.onclick = () => editPlayerPicture(S.players.find((p) => p.id === b.dataset.pp))));
  if ($("addlate")) $("addlate").onclick = addPlayerSheet;
  wireDoors();
  wireSurprises();
  wireWriteMission();
  if ($("go")) $("go").onclick = () => lookAfterScreen(() => H("start"), "We're sound. Let's go");
}

/* ================= HOST: MISSIONS (pass the phone) ================= */
function missionsHost() {
  const pre = S.pub < 0, left = S.players.filter((p) => !p.missionSeen).length;
  app.innerHTML = `
  <h2 class="title" style="display:flex;align-items:center;gap:10px">${icon("mask", 28)} Secret missions</h2>
  <p class="sub">Everyone's mission is on their own phone. ${S.players.length - left} of ${S.players.length} have looked. Tap your name to see yours.</p>
  <button class="btn sm" id="scan" style="margin-bottom:var(--s5);width:auto">${icon("qr")} Show the code again</button>
  <div class="faces">${S.players.filter((p) => !p.claimed || p.id === ME.playerId).map((p) => `<button class="face" data-id="${p.id}">${av(p.n)}${esc(p.n)}<small>${p.id === ME.playerId ? "that's you" : p.missionSeen ? `${icon("check")} seen` : "no phone, tap me"}</small></button>`).join("")}</div>
  ${pre ? `<div style="height:var(--s5)"></div>${surprisesCard()}` : ""}
  ${bar(`<button class="btn ${pre ? "pink" : "yellow"} big" id="done">${pre ? (left ? `Start the night (${left} still to look)` : `Everyone's seen theirs. Go ${icon("right")}`) : `${icon("left")} Back to the pub`}</button>`)}`;
  app.querySelectorAll("[data-id]").forEach((b) => (b.onclick = () => passPhone(b.dataset.id)));
  wireSurprises();
  $("scan").onclick = inviteSheet;
  $("done").onclick = () => H("missionsDone");
}
function passPhone(id) {
  const p = S.players.find((x) => x.id === id);
  const ov = openOverlay(`<div class="card center" style="background:var(--yellow)">${av(p.n)}
    <h2 style="margin:var(--s3) 0 6px">Only ${esc(p.n)} looks</h2>
    <p class="small" style="margin:0 0 var(--s5)">Everyone else, eyes off the phone.</p>
    <button class="btn ink" id="show">${icon("eye")} Show my mission</button>
    <button class="btn ghost" id="notme" style="margin:0">Not me</button></div>`);
  ov.querySelector("#notme").onclick = closeOverlay;
  ov.querySelector("#show").onclick = async () => {
    const r = await H("peek", { playerId: id });
    if (r) missionCard(`${p.n}'s mission`, r.mission, r.swapped, () => host("swap", { playerId: id }));
  };
}

/* ================= HOST: LIVE ================= */
function liveHost() {
  const p = S.plan[S.pub], last = S.pub >= 11, isRule = p.type === "rule";
  app.innerHTML = `${topBar()}
  ${myMissionButton()}
  ${pubCard(true)}
  ${forfeitCards(true)}
  ${isRule ? caughtBlock() : ""}
  ${p.arrive ? challengeCard(p.arrive, "arrive", true) : ""}
  ${p.drop ? challengeCard(p.drop, "drop", true) : ""}
  ${plantedCards(true)}
  ${pendingLine(p, true)}
  <h3 class="h">The hall of shame</h3>
  ${scores()}
  ${feedLog()}
  ${last ? "" : `<button class="btn outline ${endArmed ? "pink" : ""}" id="endhere" style="margin-top:var(--s5)">${icon("flag")} ${endArmed ? `Tap again to end at ${esc(p.name)}` : "Calling it? End the night here"}</button>`}
  ${bar(`<button class="btn yellow big" id="next">${last ? `Finish the night ${icon("finale")}` : `Next pub ${icon("right")}`}</button>`)}`;

  if ($("rename")) $("rename").onclick = () => {
    $("pn").innerHTML = `<input class="input" id="rn" maxlength="60" value="${p.generic ? "" : esc(p.name)}" placeholder="Pub name"><button class="btn sm ink" id="rns" style="flex:0 0 auto;width:auto;min-height:50px">Save</button>`;
    const inp = $("rn"); inp.focus();
    const save = async () => { const v = inp.value.trim(); inp.blur(); if (v) await H("rename", { i: S.pub, name: v }); render(); };
    $("rns").onclick = save; inp.onkeydown = (e) => { if (e.key === "Enter") save(); };
  };
  if ($("editrule")) $("editrule").onclick = () => editRuleInline(S.pub, $("rulebody"));
  if ($("dropnow")) $("dropnow").onclick = () => H("dropNow");
  app.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => H("challenge", { kind: b.dataset.ch, action: b.dataset.a })));
  app.querySelectorAll("[data-pch]").forEach((b) => (b.onclick = () => H("challenge", { kind: "plant", id: +b.dataset.pch, action: "done" })));
  if ($("endhere")) $("endhere").onclick = () => {
    if (endArmed) { endArmed = false; H("finish"); return; }
    endArmed = true; render(); setTimeout(() => { if (endArmed) { endArmed = false; if (S && S.phase === "live") render(); } }, 3500);
  };
  app.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => H("forfeit", { id: +b.dataset.id, action: b.dataset.f })));
  wireCaught(async (playerId) => {
    if (await H("caught", { playerId })) { vibrate(); window.scrollTo({ top: app.querySelector(".forfeit")?.offsetTop - 12 || 0, behavior: "smooth" }); }
  });
  $("next").onclick = () => H(last ? "finish" : "next");
  wireMyMission();
  $("menu").onclick = () => menuSheet([
    { group: "The night", ic: "phone", c: "blue", label: `Invite mates · ${esc(S.code)}`, fn: inviteSheet },
    ...(ME.playerId ? [{ group: "The night", ic: "quote", c: "yellow", label: "Quote of the night", fn: () => { closeOverlay(); quoteSheet(); } }] : []),
    { group: "The night", ic: "undo", label: "Take back a forfeit", fn: () => { closeOverlay(); removeCatchSheet(); } },
    ...(S.settings.missions ? [{ group: "The night", ic: "mask", c: "purple", label: "Peek at a secret mission", fn: () => { closeOverlay(); H("peekMissions"); } }] : []),
    ...(S.players.length < MAX_PLAYERS ? [{ group: "People", ic: "userplus", c: "green", label: "Someone's joined", fn: addPlayerSheet }] : []),
    { group: "People", ic: "bed", label: "Someone's heading home", fn: leaveSheet },
    { group: "People", ic: S.locked ? "unlock" : "lock", c: S.locked ? "yellow" : "", label: S.locked ? "Unlock the room" : "Lock the room", fn: () => { closeOverlay(); toggleLock(); } },
    { group: "People", ic: "userx", label: "Remove someone", fn: () => { closeOverlay(); removeSheet(); } },
    { group: "People", ic: "crown", c: "yellow", label: "Hand over hosting", fn: handoverSheet },
    { group: "Help", ic: "book", label: "How it works", fn: howSheet },
    { group: "Help", ic: "heart", label: "Look after each other", fn: () => lookAfterScreen(null, "Back to the night") },
    { group: "Help", ic: "doc", label: "Terms & privacy", fn: legalSheet },
    { group: "Help", ic: "flag", danger: true, label: "End the night early", fn: (b) => {
      if (endArmed) { endArmed = false; closeOverlay(); H("finish"); return; }
      endArmed = true; armRow(b, "Tap again to end it");
      setTimeout(() => { endArmed = false; }, 3000);
    } },
  ]);
}

/* ================= HOST: REVEAL ================= */
function revealHost() {
  app.innerHTML = `
  <h2 class="title" style="display:flex;align-items:center;gap:10px">${icon("mask", 28)} The reveal</h2>
  <p class="sub">Results came in during the night. Read them out, fix any that are wrong, then on to the recap.</p>
  ${S.players.map((p, i) => `<div class="card reveal-card" style="background:${playerColor(i)}">
    <div class="row" style="justify-content:flex-start;gap:var(--s3)"><span style="flex:0">${av(p.n)}</span><b class="display" style="font-size:var(--t-xl)">${esc(p.n)}</b></div>
    <p class="mission">${esc(p.mission ? p.mission.text : "")}</p>${missionBy(p)}
    <div class="verdict"><button class="btn sm yes" data-id="${p.id}" data-r="1" aria-pressed="${p.mission && p.mission.result === true}">${icon("check")} Nailed it</button><button class="btn sm no" data-id="${p.id}" data-r="0" aria-pressed="${p.mission && p.mission.result === false}">${icon("x")} Failed</button></div></div>`).join("")}
  ${bar(`<button class="btn pink big" id="torecap">See the recap ${icon("right")}</button>`)}`;
  app.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => H("missionResult", { playerId: b.dataset.id, result: b.dataset.r === "1" })));
  $("torecap").onclick = () => H("revealDone");
}

const missionBy = (p) => p.mission && (p.mission.byName || p.mission.busted) ? `<p class="small" style="margin:6px 0 0">${p.mission.byName ? `Set by ${esc(p.mission.byName)}` : ""}${p.mission.busted ? `${p.mission.byName ? " · " : ""}${icon("siren", 14)} busted by ${esc(p.mission.bustedBy)}` : ""}</p>` : "";

/* ================= GUESTS ================= */
function claimScreen() {
  const names = S.phase === "recap" ? S.players : S.players.filter((p) => !p.claimed);
  app.innerHTML = `
  <button class="back" id="leave">${icon("left", 18)} Leave</button>
  <h2 class="title">${S.phase === "recap" ? "Which one are you?" : "What's your name?"}</h2>
  ${S.phase === "recap" ? `<p class="sub">Room ${esc(S.code)}. The night's over. Pick your name to see your card first.</p>` : `<p class="sub" style="margin-bottom:var(--s4)">Room ${esc(S.code)}. Type your name and you're in.</p>`}
  ${selfJoinBlock()}
  ${names.length ? `${S.phase === "recap" ? "" : `<h3 class="h">Or did the host add you?</h3>`}
  <div class="faces">${names.map((p) => `<button class="face" data-id="${p.id}" ${p.claimed ? "disabled" : ""}>${av(p.n)}${esc(p.n)}<small>${p.claimed ? "taken" : ""}</small></button>`).join("")}</div>` : ""}
  <p class="center" style="margin-top:var(--s6)"><button class="linkbtn" id="watch">${S.phase === "recap" ? "Just show me the recap" : "Just here to watch"}</button></p>`;
  $("leave").onclick = leaveRoom;
  $("watch").onclick = () => { watchOnly = true; render(); };
  if ($("selfgo")) {
    const go = async () => {
      const name = $("selfname").value.trim(); if (!name) { toast("Type your name"); return; }
      const r = await act(call("player:selfJoin", { name }));
      if (!r) return;
      if (document.activeElement) document.activeElement.blur(); // the screen may already have redrawn
      Object.assign(ME, { role: "player", playerId: r.playerId, playerToken: r.playerToken }); saveSession(ME); render();
    };
    $("selfgo").onclick = go;
    $("selfname").onkeydown = (e) => { if (e.key === "Enter") go(); };
  }
  app.querySelectorAll("[data-id]:not([disabled])").forEach((b) => (b.onclick = async () => {
    const r = await act(call("player:claim", { playerId: b.dataset.id }));
    if (!r) return;
    Object.assign(ME, { role: "player", playerId: r.playerId, playerToken: r.playerToken }); saveSession(ME); render();
  }));
}

function selfJoinBlock() {
  if (!canSelfJoin()) return "";
  return `<div class="card hero" style="background:var(--green)"><div class="joinbox"><input class="input" id="selfname" maxlength="14" placeholder="Your name" autocomplete="off"><button class="btn ink" id="selfgo">I'm in</button></div></div>`;
}

function myMissionButton(big) {
  if (!S.settings.missions || !ME.playerId) return "";
  const me = S.players.find((p) => p.id === ME.playerId);
  const label = me && me.missionDone === true ? `${icon("check")} Mission done. Legend.` : me && me.missionDone === false ? `${icon("siren")} Busted. Tragic.` : `${icon("mask")} My secret mission`;
  return `<button class="btn purple ${big ? "big" : "slim"}" id="mymission" style="${big ? "" : "margin-bottom:var(--s4)"}">${label}</button>`;
}
function wireMyMission() {
  const b = $("mymission");
  if (b) b.onclick = async () => { const r = await act(call("mission:mine")); if (r) missionSheet(r); };
}
// Your mission, plus the one you wrote for someone else
function missionSheet(m) {
  const live = S.phase === "live";
  const status = m.result === true ? `<p style="margin:0 0 var(--s4)"><b>${icon("check")} Done.</b> You handed out a forfeit. Unreal.</p>`
    : m.result === false ? `<p style="margin:0 0 var(--s4)"><b>${icon("siren")} Busted.</b> Should've been sneakier.</p>` : "";
  const wrote = !m.wrote ? "" : `<div class="panel" style="margin-top:var(--s5)">
    <div class="label" style="margin-bottom:6px">${icon("pen", 13)} The one you wrote</div><b>${esc(m.wrote)}</b>
    <p class="small" style="margin:8px 0 0">${m.wroteLive ? `Someone's got it. Catch them at it and they get a forfeit. Wrong guess and you get one. ${m.bustsLeft} guess${m.bustsLeft === 1 ? "" : "es"} left.`
      : m.wroteDone === true ? "They pulled it off. You've been played." : m.wroteDone === false ? "Busted. Justice." : "It got swapped out. Coward."}</p>
    ${live && m.wroteLive && m.bustsLeft > 0 ? `<button class="btn pink sm" id="bust" style="margin:var(--s3) 0 0">${icon("siren")} Caught someone doing mine</button>` : ""}</div>`;
  const ov = openOverlay(`<div class="card" style="background:var(--purple)"><span class="sticker">${icon("mask")} Your mission</span>
    <div class="bigmission">${esc(m.mission || "")}</div>
    ${m.written ? `<p class="small" style="margin:0 0 var(--s2)">${icon("eye", 15)} Written by someone here. They're watching.</p>` : ""}
    ${status || `<p class="small" style="margin:0 0 var(--s4)">Pull it off and you hand someone a forfeit. Get caught by whoever wrote it and you take one.</p>`}
    ${live && m.result === null ? `<button class="btn yellow" id="did">${icon("finale")} I pulled it off</button>` : ""}
    <button class="btn ink" id="hide">Hide it</button>
    ${!m.swapped && m.result === null ? `<button class="btn ghost" id="swap" style="margin:0">Impossible? Swap it (once)</button>` : ""}
    ${wrote}</div>`);
  ov.querySelector("#hide").onclick = closeOverlay;
  const sw = ov.querySelector("#swap");
  if (sw) sw.onclick = async () => { const r = await act(call("mission:swap")); if (r) missionSheet(r); };
  const did = ov.querySelector("#did");
  if (did) did.onclick = () => pickPerson("Who gets your forfeit?", here().filter((p) => p.id !== ME.playerId), async (id) => {
    if (await act(call("mission:done", { giveTo: id }))) { vibrate(); toast("Mission done 🎉"); }
  });
  const bust = ov.querySelector("#bust");
  if (bust) bust.onclick = () => pickPerson("Who was doing your mission?", here().filter((p) => p.id !== ME.playerId), async (id) => {
    const r = await act(call("mission:bust", { playerId: id }));
    if (r) { vibrate(); toast(r.right ? "Busted them 🚨" : "Wrong. Forfeit for you 🙈"); }
  });
}
// Before the night: write a mission for someone else
function writeMissionBlock() {
  if (!S.settings.missions || !ME.playerId || S.phase !== "plan") return "";
  const me = S.players.find((p) => p.id === ME.playerId), n = S.players.length, w = S.writers || 0;
  const small = n < 5;
  return `<div class="card" style="background:var(--purple)"><h3 class="sheet-title">${icon("mask", 22)} Write a secret mission</h3>
    <p class="small" style="margin:0 0 var(--s4)">${small ? "Once there's 5 of you, the missions you write get shuffled round the group. Nobody gets their own." : "They get shuffled round the group. Nobody gets their own, and you can bust whoever gets yours."} ${w} of ${n} written.</p>
    ${me && me.wrote && !writingAgain ? `<div class="panel row" style="gap:var(--s3)"><span class="grow" style="display:flex;gap:8px;align-items:center;font-weight:700">${icon("check")} Yours is in. Someone's in trouble.</span><button class="btn sm fit" id="rewrite">Rewrite</button></div>`
      : `<textarea class="input" id="wm" maxlength="140" rows="2" placeholder="Get the barman to call you 'boss'"></textarea><button class="btn ink sm" id="wmsave" style="margin-top:var(--s3)">Save it</button>`}</div>`;
}
let writingAgain = false;
function wireWriteMission() {
  if ($("rewrite")) $("rewrite").onclick = () => { writingAgain = true; render(); };
  if ($("wmsave")) $("wmsave").onclick = async () => {
    const text = $("wm").value.trim(); if (!text) { toast("Write something first"); return; }
    const r = await act(call("mission:write", { text }));
    if (r) { writingAgain = false; if (document.activeElement) document.activeElement.blur(); toast("Mission saved 🤫"); render(); }
  };
}
// Pick someone from a list (searchable when there's loads of you)
function pickPerson(title, list, onPick) {
  const ov = openOverlay(`<div class="card">${sheetHead(null, title)}
    ${list.length > 12 ? `<input class="input" id="ppq" maxlength="14" placeholder="Search names" autocomplete="off" style="margin:var(--s2) 0 var(--s3)">` : ""}
    <div class="faces" style="margin-top:var(--s3)">${list.map((x) => `<button class="face" data-pp="${x.id}" data-name="${esc(x.n.toLowerCase())}">${av(x.n)}${esc(x.n)}</button>`).join("")}</div>
    <div class="sheet-acts"><button class="btn ghost" id="ppx">Cancel</button></div></div>`, true);
  ov.querySelector("#ppx").onclick = closeOverlay;
  const q = ov.querySelector("#ppq");
  if (q) q.oninput = (e) => { const v = e.target.value.trim().toLowerCase(); ov.querySelectorAll("[data-pp]").forEach((b) => { b.style.display = b.dataset.name.includes(v) ? "" : "none"; }); };
  ov.querySelectorAll("[data-pp]").forEach((b) => (b.onclick = () => { closeOverlay(); onPick(b.dataset.pp); }));
}
// Quote of the night: anyone can add one, the host can bin the messers
function quoteSheet() {
  const qs = S.quotes || [];
  const ov = openOverlay(`<div class="card">${sheetHead("quote", "Quote of the night", "Someone said something they'll regret? Get it on the recap.")}
    <input class="input" id="qt" maxlength="120" placeholder="I'm not even drunk, I'm just Irish">
    <button class="btn yellow" id="qsave" style="margin-top:var(--s3)">Put it on the recap</button>
    ${qs.length ? `<div class="label field-label" style="margin-top:var(--s2)">On the recap so far</div><div>${qs.map((q) => `<div class="mrow" style="align-items:center"><span style="flex:1;min-width:0"><b style="font-family:var(--body);font-size:16px">“${esc(q.text)}”</b><br><small class="muted">added by ${esc(q.byName)}</small></span>${isHost() ? `<button class="btn sm" data-rq="${q.id}" style="flex:0 0 auto;width:auto">Bin it</button>` : ""}</div>`).join("")}</div>` : ""}
    <div class="sheet-acts"><button class="btn ghost" id="qx">Close</button></div></div>`, true);
  ov.querySelector("#qx").onclick = closeOverlay;
  ov.querySelector("#qsave").onclick = async () => {
    const text = ov.querySelector("#qt").value.trim(); if (!text) { toast("Type what they said"); return; }
    if (await act(call("quote:add", { text }))) { closeOverlay(); toast("On the recap 💬"); }
  };
  ov.querySelectorAll("[data-rq]").forEach((b) => (b.onclick = async () => { if (await H("quoteRemove", { id: +b.dataset.rq })) closeOverlay(); }));
}
function wireGuest() {
  wireMyMission();
  const m = $("menu");
  if (m) m.onclick = () => menuSheet([
    ...(ME.role === "watcher" && !S.locked && (S.players.some((p) => !p.claimed) || canSelfJoin()) ? [{ group: "You", ic: "userplus", c: "yellow", label: "Join in", fn: () => { closeOverlay(); watchOnly = false; render(); } }] : []),
    ...(ME.role === "player" ? [{ group: "You", ic: "image", c: "green", label: "Change my picture", fn: () => { closeOverlay(); editMyPicture(); } }] : []),
    ...(S.phase === "live" && ME.playerId ? [{ group: "You", ic: "quote", c: "yellow", label: "Quote of the night", fn: () => { closeOverlay(); quoteSheet(); } }] : []),
    ...(ME.role === "player" && S.phase === "live" ? (() => {
      const me = S.players.find((p) => p.id === ME.playerId);
      if (!me) return [];
      if (me.leftPub != null) return [{ group: "You", ic: "finale", c: "yellow", label: "I'm back!", fn: () => { closeOverlay(); act(call("player:back")); } }];
      return [{ group: "You", ic: "bed", label: "I'm heading home", fn: (b) => {
        if (!armRow(b, "Tap again: I'm heading home")) return;
        closeOverlay(); act(call("player:leave")).then((r) => r && toast("Get home safe 🛌"));
      } }];
    })() : []),
    ...(S.phase !== "recap" ? [{ group: "Help", ic: "book", label: "How it works", fn: howSheet }] : []),
    ...(S.phase === "live" ? [{ group: "Help", ic: "heart", label: "Look after each other", fn: () => lookAfterScreen(null, "Back to the night") }] : []),
    { group: "Help", ic: "doc", label: "Terms & privacy", fn: legalSheet },
    { group: "Help", ic: "leave", label: "Leave room", fn: leaveRoom },
  ]);
}

function waitScreen() {
  const me = ME.playerId && S.players.find((p) => p.id === ME.playerId);
  app.innerHTML = `${topBar()}
  <div class="card hero center" style="background:var(--green)">
    <span class="glyph-lg">${icon("check", 32)}</span>
    <h2 style="margin:var(--s3) 0 6px">${me ? `You're in, ${esc(me.n)}!` : "You're in!"}</h2>
    <p style="margin:0">The host is picking tonight's rules. Get a round in, this updates by itself.</p>
  </div>
  ${me ? `<button class="btn" id="mypic">${av(me.n, true)} Pick your picture or photo</button>` : ""}
  ${writeMissionBlock()}
  ${myPlantsBlock()}
  <h3 class="h">${S.players.length} in so far</h3>
  <div class="faces">${S.players.map((p) => `<div class="face">${av(p.n)}${esc(p.n)}<small>${p.claimed ? `${icon("phone")} here` : ""}</small></div>`).join("")}</div>`;
  if ($("mypic")) $("mypic").onclick = editMyPicture;
  wireWriteMission();
  wireMyPlants();
  wireGuest();
}

function guestLive() {
  if (S.pub < 0) {
    app.innerHTML = `${topBar()}<div class="card hero center" style="background:var(--purple)"><span class="glyph-lg">${icon("mask", 32)}</span><h2 style="margin:var(--s3) 0 6px">Missions time</h2><p style="margin:0 0 var(--s5)">The night starts once everyone's seen theirs.</p>${myMissionButton(true)}</div>${myPlantsBlock()}`;
    wireMyPlants(); wireGuest(); return;
  }
  const p = S.plan[S.pub];
  const meGone = ME.playerId && S.players.find((x) => x.id === ME.playerId && x.leftPub != null);
  app.innerHTML = `${topBar()}
  ${meGone ? `<div class="card" style="background:var(--blue)"><h3 class="sheet-title">${icon("bed", 22)} You headed home after pub ${meGone.leftPub + 1}</h3><p class="small" style="margin:0 0 var(--s4)">Get home safe. You can still follow along, and you're on the recap.</p><button class="btn sm" id="imback">Actually, I'm back</button></div>` : ""}
  ${myMissionButton()}
  ${pubCard(false)}
  ${forfeitCards(false)}
  ${p.type === "rule" && ME.role === "player" && !meGone ? caughtBlock() : ""}
  ${p.arrive ? challengeCard(p.arrive, "arrive", false) : ""}
  ${p.drop ? challengeCard(p.drop, "drop", false) : ""}
  ${plantedCards(false)}
  ${pendingLine(p, false)}
  <h3 class="h">The hall of shame</h3>
  ${scores()}
  ${feedLog()}`;
  if ($("imback")) $("imback").onclick = () => act(call("player:back"));
  app.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => act(call("player:forfeit", { id: +b.dataset.id, action: b.dataset.f }))));
  wireCaught(async (playerId) => { if (await act(call("player:caught", { playerId }))) { vibrate(); toast("Reported"); } });
  wireGuest();
}

function revealGuest() {
  app.innerHTML = `${topBar()}
  <h2 class="title" style="display:flex;align-items:center;gap:10px">${icon("mask", 28)} The reveal</h2><p class="sub">Who pulled it off, who got busted, who never even tried.</p>
  ${S.players.map((p, i) => `<div class="card reveal-card" style="background:${playerColor(i)}"><div class="row" style="justify-content:flex-start;gap:var(--s3)"><span style="flex:0">${av(p.n)}</span><b class="display grow" style="font-size:var(--t-xl)">${esc(p.n)}</b><span class="verdict-ic" style="flex:0">${p.mission && p.mission.result === true ? icon("check", 22) : p.mission && p.mission.result === false ? icon("x", 22) : icon("hourglass", 20)}</span></div>
    <p class="mission">${esc(p.mission ? p.mission.text : "")}</p>${missionBy(p)}</div>`).join("")}`;
  wireGuest();
}

/* ================= RECAP (everyone): Wrapped-style slides ================= */
// The recap stays up for 24 hours after the night ends, then the room is deleted
let expiryTimer = null;
function tickExpiry() {
  clearInterval(expiryTimer);
  const draw = () => {
    const el = $("expiry");
    if (!el || !S || !S.expiresAt) { clearInterval(expiryTimer); return; }
    const ms = S.expiresAt - Date.now();
    if (ms <= 0) { el.innerHTML = `${icon("clock", 16)} This recap has been deleted. Hope you saved your images!`; clearInterval(expiryTimer); return; }
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000);
    el.innerHTML = `${icon("clock", 16)} <span>Deleted in <b>${h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(sec).padStart(2, "0")}s`}</b> · mates can still join with code <b>${esc(S.code)}</b></span>`;
  };
  draw();
  expiryTimer = setInterval(draw, 1000);
}
let slides = [], slideIdx = 0, slidesKey = "";
function recapScreen() {
  const st = nightStats(S), tt = titles(S), myId = ME.playerId || null;
  const photos = Object.fromEntries(S.players.map((p) => [p.id, getPhoto(S.code, p.id)]).filter(([, u]) => u));
  const key = JSON.stringify([S.code, hideNames, S.players.map((p) => [p.forf, p.skips, p.chall, p.emoji, p.mission && p.mission.result, (photos[p.id] || "").length]), (S.plants || []).length, S.players.map((p) => [p.joinedPub, p.leftPub]), (S.quotes || []).map((q) => q.id), (S.catches || []).length, S.settings.crew]);
  app.innerHTML = `
  <div class="recap-head"><h2>${st.visited >= 12 ? `You made it! ${icon("trophy", 30)}` : `${st.visited} pubs!`}</h2>
    ${st.visited < 12 && st.lastPub ? `<p>Called it at ${esc(st.lastPub)}. Still counts.</p>` : ""}
    <p>${duration(st.out)} out · ${st.forfeits} forfeit${st.forfeits === 1 ? "" : "s"} · swipe through your night</p></div>
  ${S.expiresAt ? `<div class="expiry" id="expiry"></div>` : ""}
  <div class="slides" id="slides"><div class="slide loading">Making your recap…</div></div>
  <div class="sdots" id="sdots"></div>
  <p class="slabel" id="slabel"></p>
  <button class="btn pink big" id="download" hidden>${icon("download")} Download this one</button>
  <div class="row" id="morebtns">
    <button class="btn sm" id="downloadall" hidden>${icon("images")} Download all</button>
    ${navigator.share ? `<button class="btn sm" id="share">${icon("share")} Share</button>` : ""}
  </div>
  <h3 class="h">Everyone's title</h3>
  <div class="card">${S.players.map((p) => `<div class="mrow" style="align-items:center">${av(p.n)}<div style="min-width:0"><b>${esc(displayName(S, p.n, hideNames))}</b><div class="small muted">${tt[p.id].em} ${esc(tt[p.id].t)}${comingsAndGoings(S, p) ? ` · ${esc(comingsAndGoings(S, p))}` : ""}</div></div></div>`).join("")}</div>
  <div class="card flat tight"><div class="toggle"><span class="tx">${icon("eye", 22)}<span><b>Hide names</b><small>Shows Player 1, 2, 3… on the images</small></span></span><button class="switch" id="hide" aria-pressed="${hideNames}"></button></div></div>
  ${ME.playerId ? `<button class="btn yellow" id="addquote">${icon("quote")} ${(S.quotes || []).length ? "Add another quote" : "Add the quote of the night"}</button>` : ""}
  <button class="btn outline" id="copyr">${icon("copy")} Copy as text</button>
  ${bar(`<button class="btn yellow big" id="again">${isHost() ? "Start another night" : "Done 👋"}</button>`)}`;

  tickExpiry();
  $("hide").onclick = () => { hideNames = !hideNames; render(); };
  $("copyr").onclick = () => copyText(recapText(S, hideNames), "Recap copied");
  if ($("addquote")) $("addquote").onclick = quoteSheet;
  $("again").onclick = () => { const wasHost = isHost(); leaveRoom(); if (wasHost) { view = "setup"; render(); } };

  const date = new Date(S.startAt || Date.now()).toISOString().slice(0, 10);
  const fileOf = (sl) => `12-pubs-${date}-${sl.key}.png`;
  const blobOf = (sl) => new Promise((r) => sl.canvas.toBlob(r, "image/png"));

  const show = () => {
    const box = $("slides"); if (!box) return;
    box.innerHTML = slides.map((sl, k) => `<div class="slide" data-k="${k}"><img src="${sl.url}" alt="${esc(sl.label)}"></div>`).join("");
    $("sdots").innerHTML = slides.map((_, k) => `<i class="${k === slideIdx ? "on" : ""}"></i>`).join("");
    const setIdx = (k) => { slideIdx = k; $("slabel").textContent = slides[k].label; $("sdots").querySelectorAll("i").forEach((d, j) => d.classList.toggle("on", j === k)); };
    box.onscroll = () => {
      const mid = box.scrollLeft + box.clientWidth / 2;
      let best = 0, bd = Infinity;
      box.querySelectorAll(".slide").forEach((el, k) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
      if (best !== slideIdx) setIdx(best);
    };
    const el = box.querySelector(`[data-k="${slideIdx}"]`);
    if (el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
    setIdx(Math.min(slideIdx, slides.length - 1));
  };

  if (key === slidesKey && slides.length) show();
  else {
    slidesKey = key; slideIdx = 0;
    buildSlides(S, hideNames, myId, photos).then((list) => {
      if (slidesKey !== key) return;
      slides = list.map((sl) => { const canvas = sl.draw(); return { ...sl, canvas, url: canvas.toDataURL("image/png") }; });
      show();
    });
  }

  canDownload().then((ok) => { if (ok && $("download")) { $("download").hidden = false; $("downloadall").hidden = false; } });
  $("download").onclick = async () => {
    const sl = slides[slideIdx]; if (!sl) return;
    const btn = $("download"); btn.disabled = true;
    try { if (await saveFile(fileOf(sl), await blobOf(sl))) { toast("Saved 🎉"); countEvent("download"); } } catch (e) { toast(e.message); } finally { btn.disabled = false; }
  };
  $("downloadall").onclick = async () => {
    const btn = $("downloadall"); btn.disabled = true;
    try {
      let n = 0;
      for (const sl of slides) { if (await saveFile(fileOf(sl), await blobOf(sl))) { n++; countEvent("download"); } else break; }
      if (n) toast(`Saved ${n} image${n === 1 ? "" : "s"} 🎉`);
    } catch (e) { toast(e.message); } finally { btn.disabled = false; }
  };
  if ($("share")) $("share").onclick = async () => {
    const sl = slides[slideIdx]; if (!sl) return;
    const file = new File([await blobOf(sl)], fileOf(sl), { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: "12 Pubs 🍻" });
      else await navigator.share({ text: recapText(S, hideNames) });
      countEvent("share");
    } catch (e) { if (e.name !== "AbortError") toast("Couldn't share. Use Download instead."); }
  };
}
// Anonymous usage count (no names, nothing about you); silently does nothing in the preview
const countEvent = (type) => call("stats:event", { type }).catch(() => {});

/* ---------- boot ---------- */
getJSON("/api/meta").then((m) => { META = m; if (view === "setup" && !S) render(); }).catch(() => {});
// Join and take-over links (#join-K7Q2, #takeover-K7Q2-…). Also handled when the app is already open in this tab.
function handleHash() {
  if (location.hash === "#card") { history.replaceState(null, "", location.pathname); if (!S) { view = "card"; render(); window.scrollTo(0, 0); } return; }
  const join = (location.hash.match(/^#join-([A-Za-z0-9]{4})$/) || [])[1];
  const take = location.hash.match(/^#takeover-([A-Za-z0-9]{4})-([a-f0-9]{16})$/);
  if (!join && !take) return;
  history.replaceState(null, "", location.pathname);
  const whenConnected = (fn) => (socket.connected ? fn() : socket.once("connect", () => setTimeout(fn, 50)));
  if (take) whenConnected(async () => {
    const [, code, token] = take;
    const same = ME && ME.code === code.toUpperCase();
    const r = await act(call("room:takeover", { code, token, playerId: same ? ME.playerId : undefined, playerToken: same ? ME.playerToken : undefined }));
    if (!r) return;
    ME = { code: r.state.code, role: "host", hostToken: r.hostToken, ...(r.playerId ? { playerId: r.playerId, playerToken: ME && ME.playerToken } : {}) };
    saveSession(ME); S = r.state; closeOverlay(); toast("👑 You're running the night now"); render();
  });
  else if (!(ME && ME.code === join.toUpperCase())) whenConnected(() => joinRoom(join));
}
window.addEventListener("hashchange", handleHash);
render();
handleHash();
