// Made-up members for the preview. None of these are real people.
// Their usernames use the numbers 901 and up so they never clash with rows from the member sheet.
import { makeUsername, TEAMS } from "./schema";
import type { Member, Session, Issue } from "./types";

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(1936);
const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pad = (n: number) => String(n).padStart(2, "0");
const date = (y: number, m: number, d: number) => `${pad(d)}/${pad(m)}/${y}`;

const menFirst = ["Aarav", "Rohan", "Kiran", "Nikhil", "Dev", "Arjun", "Sameer", "Vikram", "Jai", "Ravi", "Hemant", "Pranav", "Kunal", "Ishaan", "Manish", "Tane", "Liam", "Hamish", "Sanjiv", "Amit", "Jayesh", "Neel", "Kabir", "Ronak", "Mihir", "Yash", "Tevita", "Oliver", "Harish", "Bhavin"];
const womenFirst = ["Priya", "Anika", "Meera", "Sana", "Riya", "Kavya", "Asha", "Neha", "Tara", "Leela", "Diya", "Pooja", "Hana", "Mia", "Aroha", "Shreya", "Nisha", "Jasmine"];
const lastNames = ["Patel", "Bhana", "Lala", "Soma", "Prema", "Ranchhod", "Kesha", "Makan", "Govind", "Chhiba", "Dayal", "Naran", "Morar", "Jivan", "Ratan", "Bhula", "Desai", "Mistry", "Parshotam", "Vallabh", "Kumar", "Singh", "Thompson", "Walker", "Ngata"];
const suburbs = ["Avondale", "Mt Roskill", "Sandringham", "Blockhouse Bay", "New Lynn", "Mt Albert", "Papatoetoe", "Epsom", "Three Kings", "Hillsborough", "Kelston", "Te Atatu"];
const schools = ["Avondale College", "Mt Roskill Grammar", "Lynfield College", "Kelston Intermediate", "Mt Albert Primary", "Wesley Intermediate"];
const streets = ["Rosebank Road", "Great North Road", "Dominion Road", "Sandringham Road", "Blockhouse Bay Road", "Mt Albert Road", "Hillsborough Road", "New North Road"];

let n = 901;
const used = new Set<string>();
const members: Member[] = [];

type Opts = { dup?: boolean; team?: string; female?: boolean; age: [number, number]; role: string; type: string; tags?: string[]; first?: string; last?: string; extra?: Record<string, string> };

function person(o: Opts): Member {
  let first = o.first, last = o.last;
  first ??= pick(o.female ? womenFirst : menFirst);
  last ??= pick(lastNames);
  while (!o.dup && used.has(first + last)) {
    first = pick(o.female ? womenFirst : menFirst);
    if (!o.last) last = pick(lastNames);
  }
  used.add(first + last);
  const year = 2026 - int(o.age[0], o.age[1]);
  const since = Math.max(year + 6, 2026 - int(0, 14));
  const seasons = Array.from({ length: 2026 - since + 1 }, (_, i) => String(since + i)).slice(-5);
  const isPlayer = !!o.team;
  const paid = r() < 0.7;
  const tags = new Set(o.tags ?? []);
  if (isPlayer) tags.add(since === 2026 ? "New for 2027" : "Returning player");
  if (isPlayer) tags.add(paid ? "Fees paid" : "Fees owing");
  const email = `${first.toLowerCase()}.${last.toLowerCase()}${int(1, 99)}@example.com`;
  const f: Record<string, string> = {
    username: makeUsername(first, last, n++),
    firstName: first, lastName: last,
    loginRole: o.role,
    dob: date(year, int(1, 12), int(1, 28)),
    gender: o.female ? "Female" : "Male",
    email, mobile: `02${int(0, 2)} ${int(100, 999)} ${int(1000, 9999)}`,
    street: `${int(1, 240)} ${pick(streets)}`, suburb: pick(suburbs), city: "Auckland", postcode: String(int(600, 2110)).padStart(4, "0"),
    membershipType: o.type, status: "Active", memberSince: String(since), seasons: seasons.join(", "),
    team: o.team ?? "", position: isPlayer ? pick(["Defender", "Midfielder", "Striker", "Midfielder", "Defender"]) : "",
    shirtNumber: isPlayer ? String(int(2, 30)) : "",
    playhqId: isPlayer ? `PHQ-${int(100000, 999999)}` : "",
    emergencyName: `${pick([...womenFirst, ...menFirst])} ${last}`, emergencyMobile: `02${int(0, 2)} ${int(100, 999)} ${int(1000, 9999)}`, emergencyRelationship: pick(["Mother", "Father", "Partner", "Sibling"]),
    shirtSize: isPlayer ? pick(["S", "M", "L", "XL"]) : "", shortsSize: isPlayer ? pick(["S", "M", "L"]) : "",
    photoConsent: r() < 0.9 ? "Yes" : "No", emailConsent: "Yes", privacyDate: date(2026, 3, int(1, 28)),
    feesPaid: isPlayer ? (paid ? "Yes" : "No") : "", amountPaid: isPlayer && paid ? String(o.type.startsWith("Junior") ? 120 : 250) : "",
    paymentDate: isPlayer && paid ? date(2026, int(10, 11), int(1, 28)) : "", paymentMethod: isPlayer && paid ? pick(["Bank transfer", "Card", "PlayHQ"]) : "",
    ...o.extra,
  };
  if (f.photoConsent === "No") tags.add("No photos");
  f.tags = [...tags].join(", ");
  const m: Member = { id: f.username, f, history: [], source: "sample" };
  members.push(m);
  return m;
}

const sizes: [string, number, boolean, [number, number], string][] = [
  ["Premier Intercity Men", 12, false, [18, 30], "Playing member"],
  ["Premier Intercity Reserve Men", 10, false, [18, 34], "Playing member"],
  ["Division 1 Men", 8, false, [18, 45], "Playing member"],
  ["Division 3 Men A", 7, false, [18, 55], "Playing member"],
  ["Division 3 Men B", 7, false, [18, 55], "Playing member"],
  ["Premier Intercity Reserve Women", 4, true, [17, 32], "Playing member"],
  ["Division 1 Women", 4, true, [18, 45], "Playing member"],
  ["Youth U18", 7, false, [14, 17], "Junior playing member"],
  ["Juniors Year 5 to 8", 6, false, [9, 12], "Junior playing member"],
  ["Juniors Year 1 to 4", 5, false, [5, 8], "Junior playing member"],
];
const byTeam: Record<string, Member[]> = {};
for (const [team, count, female, age, type] of sizes) {
  byTeam[team] = [];
  for (let i = 0; i < count; i++) {
    const junior = type.startsWith("Junior");
    const youngFemale = junior && r() < 0.4;
    const tags = [team.startsWith("Juniors") ? "Junior" : team.startsWith("Youth") ? "Youth" : "Senior"];
    if (i === 0) tags.push("Team captain");
    const m = person({ team, female: female || youngFemale, age, role: team.startsWith("Juniors") ? "Junior player" : team.startsWith("Youth") ? "Youth player" : "Player", type, tags,
      extra: junior ? { school: pick(schools) } : {} });
    if (i === 1) { m.f.position = "Goalkeeper"; m.f.tags += ", Goalkeeper"; }
    if (r() < 0.12) { m.f.medical = pick(["Asthma, carries an inhaler", "Peanut allergy, EpiPen in bag", "Previous knee injury, strapping before games"]); m.f.tags += ", Medical alert"; }
    byTeam[team].push(m);
  }
}

// Parents of juniors (each linked to one or two children)
const juniors = [...byTeam["Juniors Year 5 to 8"], ...byTeam["Juniors Year 1 to 4"], ...byTeam["Youth U18"]];
for (let i = 0; i < 6; i++) {
  const kid = juniors[i * 3];
  const sib = juniors[i * 3 + 1];
  const parent = person({ female: i % 2 === 0, age: [35, 50], role: "Parent", type: "Non-playing member", last: kid.f.lastName,
    first: pick(i % 2 === 0 ? womenFirst : menFirst), tags: ["Volunteer"] });
  const kids = [kid];
  if (i < 2) { sib.f.lastName = kid.f.lastName; kids.push(sib); sib.f.tags += ", Has siblings in club"; kid.f.tags += ", Has siblings in club"; }
  parent.f.children = kids.map((k) => k.f.username).join(", ");
  parent.f.volunteerRoles = pick(["Canteen", "Scorer", "Team photos", "Setup and pack down"]);
  for (const k of kids) {
    Object.assign(k.f, { guardianName: `${parent.f.firstName} ${parent.f.lastName}`, guardianEmail: parent.f.email, guardianMobile: parent.f.mobile, guardianRelationship: i % 2 === 0 ? "Mother" : "Father" });
  }
}

// Coaches and managers
const staff: [string, string, string][] = [["Premier Intercity Men", "Coach", "Hockey NZ Level 2 coach"], ["Division 1 Men", "Coach", "Hockey NZ Level 1 coach"], ["Juniors Year 5 to 8", "Coach", "Hockey NZ Community coach"], ["Premier Intercity Men", "Manager", ""], ["Youth U18", "Manager", ""]];
for (const [team, role, q] of staff) {
  person({ female: role === "Manager", age: [30, 55], role, type: "Non-playing member", tags: [role, "Police vetted"],
    extra: { team, qualification: q, policeVet: date(2026, int(1, 6), int(1, 28)), firstAid: date(2027, int(1, 12), int(1, 28)) } });
}

// Volunteers, life members, associates
for (let i = 0; i < 3; i++) person({ female: i !== 1, age: [25, 65], role: "Non-playing member (volunteer)", type: "Non-playing member", tags: ["Volunteer"],
  extra: { volunteerRoles: ["Canteen, Prizegiving", "Umpire", "Grounds and gear"][i], policeVet: i === 0 ? date(2025, 2, 12) : "", qualification: i === 1 ? "Hockey NZ umpire badge" : "" } });
for (let i = 0; i < 3; i++) person({ age: [65, 85], role: "Life Member", type: "Life Member", tags: ["Life Member", "Alumni"], extra: { lifeYear: String(1998 + i * 7), memberSince: String(1965 + i * 6), seasons: "" } });
for (let i = 0; i < 3; i++) person({ female: i === 2, age: [30, 60], role: "Associate member", type: i === 1 ? "Affiliate member" : "Associate member", tags: i === 0 ? ["Sponsor contact"] : ["Social member"],
  extra: i < 2 ? { feesPaid: "Yes", amountPaid: "25", paymentDate: date(2026, 11, 2 + i * 5), paymentMethod: "Bank transfer" } : { feesPaid: "No" } });

// Three deliberate duplicates, so the merge tool has something to find
const dupOf = (src: Member, first: string, change: Record<string, string>) => {
  const d = person({ team: src.f.team, age: [20, 30], role: "Player", type: src.f.membershipType, first, last: src.f.lastName, dup: true, female: src.f.gender === "Female" });
  Object.assign(d.f, { dob: src.f.dob, gender: src.f.gender, tags: "Returning player", seasons: "2023", memberSince: "2023", feesPaid: "", amountPaid: "", paymentDate: "", paymentMethod: "", ...change });
  d.f.status = "Lapsed";
};
dupOf(byTeam["Premier Intercity Reserve Men"][3], byTeam["Premier Intercity Reserve Men"][3].f.firstName.slice(0, 3), { mobile: byTeam["Premier Intercity Reserve Men"][3].f.mobile });
dupOf(byTeam["Division 1 Women"][2], byTeam["Division 1 Women"][2].f.firstName, { email: byTeam["Division 1 Women"][2].f.email.toUpperCase() });
dupOf(byTeam["Division 3 Men A"][4], byTeam["Division 3 Men A"][4].f.firstName, {});

export const sampleMembers = members;

// 2026 season training sessions, one a week from April to August
export const sampleSessions: Session[] = [];
for (const team of TEAMS) {
  const players = byTeam[team];
  const keen = new Map(players.map((p) => [p.id, 0.55 + r() * 0.42]));
  for (let w = 0; w < 14; w++) {
    const d = new Date(Date.UTC(2026, 3, 7 + w * 7));
    sampleSessions.push({
      id: `${team}-${w}`, team, kind: w % 5 === 4 ? "Game" : "Training",
      date: d.toISOString().slice(0, 10),
      present: players.filter((p) => r() < (keen.get(p.id) ?? 0.8)).map((p) => p.id),
    });
  }
}

export const sampleIssues: Issue[] = [];
let k = 1;
for (const team of TEAMS) for (const p of byTeam[team]) {
  if (r() < 0.2) { p.f.tags += ", Needs uniform"; continue; }
  const returned = r() < 0.15;
  for (const item of ["Playing shirt", "Socks"]) {
    sampleIssues.push({ id: `i${k++}`, memberId: p.id, item, size: item === "Socks" ? "One size" : p.f.shirtSize || "M", date: "2026-04-04", returned });
  }
  if (team.startsWith("Premier Intercity")) sampleIssues.push({ id: `i${k++}`, memberId: p.id, item: "Training top", size: p.f.shirtSize || "M", date: "2026-04-04", returned });
  p.f.tags += ", Uniform issued";
}

// New sign-ups for 2027 who haven't been put in a team yet (for Team Builder)
for (let i = 0; i < 4; i++) {
  const m = person({ female: i % 2 === 1, age: [17, 28], role: "Player", type: "Playing member", tags: ["New for 2027", "Needs uniform"] });
  Object.assign(m.f, { position: pick(["Defender", "Midfielder", "Striker"]), shirtSize: pick(["S", "M", "L"]), memberSince: "2027", seasons: "", feesPaid: i < 2 ? "Yes" : "No", amountPaid: i < 2 ? "250" : "", paymentDate: i < 2 ? date(2026, 11, 20 + i) : "", paymentMethod: i < 2 ? "PlayHQ" : "" });
  m.f.tags = `New for 2027, Needs uniform, ${i < 2 ? "Fees paid" : "Fees owing"}`;
}

// Fuller squads so every youth and senior men's team can fill a game-day line-up (11 on the pitch plus a bench).
// Added last so the sample people above stay the same.
const fullSquad: [string, number, [number, number], string][] = [
  ["Premier Intercity Men", 16, [18, 30], "Playing member"],
  ["Premier Intercity Reserve Men", 16, [18, 34], "Playing member"],
  ["Division 1 Men", 15, [18, 45], "Playing member"],
  ["Division 3 Men A", 14, [18, 55], "Playing member"],
  ["Division 3 Men B", 14, [18, 55], "Playing member"],
  ["Youth U18", 15, [14, 17], "Junior playing member"],
];
for (const [team, target, age, type] of fullSquad) {
  const youth = team.startsWith("Youth");
  for (let i = byTeam[team].length; i < target; i++) {
    const m = person({ team, female: false, age, role: youth ? "Youth player" : "Player", type, tags: [youth ? "Youth" : "Senior", "Uniform issued"], extra: youth ? { school: pick(schools) } : {} });
    if (i === target - 1) { m.f.position = "Goalkeeper"; m.f.tags += ", Goalkeeper"; }
    byTeam[team].push(m);
    for (const s of sampleSessions) if (s.team === team && r() < 0.75) s.present.push(m.id);
  }
}
