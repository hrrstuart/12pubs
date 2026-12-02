// A made-up night, shaped exactly like the state the server sends at the recap.
// The home page draws it with the real recap code, so the sample always matches what people get.
// Numbers line up: every player's and pub's forfeit count comes from the catches below.

const PUBS = [
  ["Kennedy's", "No first names. Surnames or nicknames only."],
  ["Lincoln's Inn", "Wrong hand. Drink with the hand you don't write with."],
  ["The Ginger Man", "Nobody says 'grand'. Harder than it sounds."],
  ["O'Donoghue's", null, "water"],
  ["Doheny & Nesbitt", "Chatbot pub. Every sentence costs water. Take a big sip before you say anything. Anything."],
  ["Toners", "No pointing. Elbows only."],
  ["Neary's", "Irish mammy pub. Ask if people have eaten, if they're warm enough and who's driving. Every sentence."],
  ["Davy Byrnes", null, "food"],
  ["The Bailey", "Inflation pub. Every number you say has to be doubled."],
  ["Kehoe's", "Small print. Every sentence ends with 'terms and conditions apply'."],
  ["McDaid's", "Eye contact on every cheers. Look away and it's seven years' bad luck, and you're caught."],
  ["The Long Hall", null, "finale"],
];
// Minutes after 15:10 that the group walked into each pub, and when they called it
const ARRIVE = [0, 28, 55, 81, 102, 134, 165, 190, 232, 265, 294, 330], END = 380;

const PEOPLE = [
  // id, name, picture, skips, challenges, joined at pub, left after pub, mission
  ["p0", "Harry", "southsider", 1, 9, 0, null, ["Get a stranger to call you 'boss'.", true, "Aoife"]],
  ["p1", "Aoife", "gull", 0, 9, 0, null, ["Get the whole table singing a carol.", true, "Cian"]],
  ["p2", "Cian", "goat", 0, 8, 0, null, ["Get someone to buy you crisps without asking.", false, "Niamh", "Niamh"]],
  ["p3", "Niamh", "mammy", 0, 10, 0, null, ["Start a row about whether a hot dog is a sandwich.", true, "Seán"]],
  ["p4", "Seán", "candle", 0, 9, 0, null, ["Get everyone to raise a glass to your nan.", false, "Harry"]],
  ["p5", "Orla", "erasmus", 1, 6, 0, 8, ["Swap hats with a stranger.", false, "Dara"]],
  ["p6", "Dara", "gaa", 2, 7, 2, null, ["Convince someone you've been to the North Pole.", true, "Orla"]],
];

// pub, who got caught, who caught them, minutes after arriving
const CATCHES = [
  [0, "p2", "p1", 4], [0, "p0", "p3", 9], [0, "p2", "p1", 15],
  [1, "p3", "p0", 3], [1, "p2", "p4", 10], [1, "p5", "p2", 18],
  [2, "p0", "p6", 2], [2, "p2", "p1", 3], [2, "p3", "p0", 5], [2, "p1", "p5", 8], [2, "p6", "p3", 20],
  [4, "p2", "p0", 6], [4, "p1", "p2", 12], [4, "p6", "p1", 19],
  [5, "p0", "p1", 7], [5, "p3", "p0", 14],
  [6, "p2", "p1", 5], [6, "p5", "p3", 11],
  [8, "p2", "p6", 8], [8, "p1", "p0", 19],
  [9, "p6", "p3", 4], [9, "p0", "p2", 16],
  [10, "p2", "p3", 3],
];

const ARRIVALS = [
  "Rock paper scissors tournament. Loser buys the crisps.",
  "Two truths and a lie, round the table.",
  "Group chat archaeology. Everyone scrolls to their first ever message in the group chat and reads it out.",
  null,
  "Never have I ever, five rounds. Sip if you have.",
  "Everyone does an impression of the person on their right.",
  "Rank the pubs so far. Everyone has to agree.",
  null,
  "Name all 32 counties as a group in two minutes.",
  "Draw this pub on a beer mat in 60 seconds. Best one gets a free pass.",
  "Raise a glass to someone who isn't here tonight.",
  null,
];
const DROPS = { 2: "Camera roll roulette. Everyone shows the 7th most recent photo on their phone. No skipping.", 5: "30-second wall sit. Everyone. Now.", 9: "Penguin waddle to the next pub. Everyone." };

export function sampleNight() {
  const t0 = new Date(2025, 11, 13, 15, 10).getTime(), at = (min) => t0 + min * 60000;
  const plan = PUBS.map(([name, rule, type], i) => ({
    name, type: type || "rule", rule: rule ? { text: rule } : null, arrivedAt: at(ARRIVE[i]), forf: 0,
    arrive: ARRIVALS[i] ? { text: ARRIVALS[i], group: true, state: "done" } : null,
    drop: DROPS[i] ? { text: DROPS[i], group: true, state: "done" } : null,
  }));
  const players = PEOPLE.map(([id, n, emoji, skips, chall, joinedPub, leftPub, [text, result, byName, bustedBy]]) => ({
    id, n, emoji, forf: 0, skips, chall, joinedPub, leftPub, tokens: 0,
    mission: { text, result, byName, busted: !!bustedBy, bustedBy: bustedBy || null },
  }));
  const byId = Object.fromEntries(players.map((p) => [p.id, p]));
  const catches = CATCHES.map(([pub, playerId, by, min], k) => {
    byId[playerId].forf++; plan[pub].forf++;
    return { id: k + 1, playerId, n: byId[playerId].n, byId: by, by: byId[by].n, pub, at: at(ARRIVE[pub] + min), why: null };
  });
  return {
    code: "DEMO", phase: "recap", pub: 11, startAt: at(0), endAt: at(END), expiresAt: null,
    settings: { crew: "The Class of '26", mode: "classic", challenges: true, missions: true, tokens: 1, drinkF: false },
    plan, players, catches,
    plants: [
      { id: 101, by: "p4", byName: "Seán", kind: "rule", pub: 9, status: "approved", revealed: true, text: "Nobody says 'like'. Not even once.", breaks: 2, state: "open" },
      { id: 102, by: "p3", byName: "Niamh", kind: "challenge", pub: 5, status: "approved", revealed: true, text: "Everyone does their best Harry impression. Harry judges.", breaks: 0, state: "done" },
    ],
    quotes: [
      { id: 201, by: "p1", byName: "Aoife", text: "I've never said 'grand' in my life." },
      { id: 202, by: "p5", byName: "Orla", text: "Who's driving? Nobody? Grand so." },
    ],
    feed: [], forfeits: [],
  };
}

// Which slides the home page shows, in order (keys from buildSlides; a player's key is their name
// lowercased with anything else turned into "-", so Seán is "se-n")
export const SAMPLE_SLIDES = ["night", "route", "cian", "rules", "awards", "numbers", "missions", "se-n"];
