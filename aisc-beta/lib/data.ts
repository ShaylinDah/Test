import newsFull from "./news-full.json";
// SAMPLE DATA for the beta preview.
// In the real build, teams/fees/news come from the CMS and fixtures,
// results and ladders come from the PlayHQ API.

export type Code = "hockey" | "cricket" | "netball";

export type Team = {
  slug: string;
  name: string;
  code: Code;
  group: "Senior men" | "Senior women" | "Youth" | "Juniors" | "Masters" | "Cricket" | "Netball";
  grade: string;
  training: string;
  coachEmail: string;
  blurb: string;
};

export const teams: Team[] = [
  { slug: "premier-intercity-men", name: "Premier Intercity Men", code: "hockey", group: "Senior men", grade: "Auckland Premier Intercity Men", training: "Tue, 6:00 pm, Avondale College", coachEmail: "hockey@aisc.org.nz", blurb: "Our top men's side. Fast, structured hockey and a pathway for younger players stepping up." },
  { slug: "premier-intercity-reserve-men", name: "Premier Intercity Reserve Men", code: "hockey", group: "Senior men", grade: "Auckland Premier Intercity Reserve Men", training: "Tue, 6:00 pm, Avondale College", coachEmail: "hockey@aisc.org.nz", blurb: "Competitive Saturday hockey with a strong club culture. New players welcome." },
  { slug: "division-1-men", name: "Division 1 Men", code: "hockey", group: "Senior men", grade: "Auckland Division 1 Men", training: "Tue, 7:00 pm, Avondale College", coachEmail: "hockey@aisc.org.nz", blurb: "Solid, competitive hockey for players building towards the Intercity grades." },
  { slug: "division-3-men-a", name: "Division 3 Men A", code: "hockey", group: "Senior men", grade: "Auckland Division 3 Men", training: "Tue, 7:00 pm, Avondale College", coachEmail: "hockey@aisc.org.nz", blurb: "Friendly, competitive Saturday hockey. A great place to start or come back to the game." },
  { slug: "division-3-men-b", name: "Division 3 Men B", code: "hockey", group: "Senior men", grade: "Auckland Division 3 Men", training: "Tue, 7:00 pm, Avondale College", coachEmail: "hockey@aisc.org.nz", blurb: "Our second Division 3 side, with plenty of game time for every player." },
  { slug: "premier-intercity-reserve-women", name: "Premier Intercity Reserve Women", code: "hockey", group: "Senior women", grade: "Auckland Premier Intercity Reserve Women", training: "Check with the team", coachEmail: "hockey@aisc.org.nz", blurb: "A joint team with Western Hockey Club. AISC players join Western's side in this grade." },
  { slug: "division-1-women", name: "Division 1 Women", code: "hockey", group: "Senior women", grade: "Auckland Division 1 Women", training: "Check with the team", coachEmail: "hockey@aisc.org.nz", blurb: "A joint team with Western Hockey Club. Get in touch if you'd like to play." },
  { slug: "youth-u18", name: "Youth U18", code: "hockey", group: "Youth", grade: "Youth U18 Mixed", training: "Thu, 6:00 to 7:30 pm", coachEmail: "hockey@aisc.org.nz", blurb: "Building the next generation of AISC seniors, with skills and game sense." },
  { slug: "juniors-year-5-8", name: "Juniors Year 5 to 8", code: "hockey", group: "Juniors", grade: "Junior Kiwi Sticks", training: "Sat mornings", coachEmail: "juniorhockey@aisc.org.nz", blurb: "Small-sided games, big smiles. Sticks and shin pads available to borrow." },
  { slug: "juniors-year-1-4", name: "Juniors Year 1 to 4", code: "hockey", group: "Juniors", grade: "Fun Sticks", training: "Sat mornings", coachEmail: "juniorhockey@aisc.org.nz", blurb: "First steps in hockey: fun drills and games for our youngest players." },
  { slug: "cricket-seniors", name: "Senior Cricket", code: "cricket", group: "Cricket", grade: "Senior Grades Summer", training: "Tue and Thu evenings", coachEmail: "info@aisc.org.nz", blurb: "Summer cricket for adults, from social to competitive grades." },
  { slug: "netball-seniors", name: "Netball", code: "netball", group: "Netball", grade: "Senior Netball", training: "Mon evenings", coachEmail: "info@aisc.org.nz", blurb: "AISC netball teams playing in Auckland winter competitions." },
];

export type Fixture = {
  team: string; // team slug
  opponent: string;
  date: string; // ISO
  time: string;
  venue: string;
  home: boolean;
};

// Sample round. Opponents and venues are placeholders.
export const thisWeekend: Fixture[] = [
  { team: "juniors-year-1-4", opponent: "Harbour City", date: "2027-04-17", time: "9:00 am", venue: "Turf 2, Avondale College", home: true },
  { team: "juniors-year-5-8", opponent: "Eastern Stars", date: "2027-04-17", time: "10:00 am", venue: "Turf 2, Avondale College", home: true },
  { team: "premier-intercity-reserve-women", opponent: "Westgate", date: "2027-04-17", time: "12:30 pm", venue: "Turf 1, Auckland Grammar", home: false },
  { team: "division-1-women", opponent: "Central United", date: "2027-04-17", time: "2:00 pm", venue: "Turf 1, Avondale College", home: true },
  { team: "premier-intercity-reserve-men", opponent: "North Shore Hawks", date: "2027-04-17", time: "3:30 pm", venue: "Turf 1, Avondale College", home: true },
  { team: "premier-intercity-men", opponent: "Southern Districts", date: "2027-04-17", time: "5:00 pm", venue: "Turf 1, Avondale College", home: true },
  { team: "youth-u18", opponent: "Harbour City", date: "2027-04-18", time: "11:00 am", venue: "Turf 2, Auckland Grammar", home: false },
  { team: "division-3-men-a", opponent: "Eastern Stars", date: "2027-04-18", time: "1:00 pm", venue: "Turf 1, Avondale College", home: true },
];

export type Result = { team: string; opponent: string; date: string; us: number; them: number };

export const results: Result[] = [
  { team: "premier-intercity-men", opponent: "Harbour City", date: "2027-04-10", us: 3, them: 1 },
  { team: "premier-intercity-reserve-men", opponent: "Westgate", date: "2027-04-10", us: 2, them: 2 },
  { team: "division-1-women", opponent: "Eastern Stars", date: "2027-04-10", us: 4, them: 0 },
  { team: "premier-intercity-reserve-women", opponent: "North Shore Hawks", date: "2027-04-10", us: 1, them: 3 },
  { team: "youth-u18", opponent: "Central United", date: "2027-04-11", us: 5, them: 2 },
  { team: "division-3-men-a", opponent: "Southern Districts", date: "2027-04-11", us: 2, them: 1 },
];

export type LadderRow = { team: string; p: number; w: number; d: number; l: number; gd: number; pts: number; us?: boolean };

export function ladderFor(slug: string): LadderRow[] {
  const t = teams.find((x) => x.slug === slug);
  const name = t ? `AISC ${t.name}` : "AISC";
  const r = results.find((x) => x.team === slug);
  const our: LadderRow = r
    ? { team: name, p: 1, w: r.us > r.them ? 1 : 0, d: r.us === r.them ? 1 : 0, l: r.us < r.them ? 1 : 0, gd: r.us - r.them, pts: r.us > r.them ? 3 : r.us === r.them ? 1 : 0, us: true }
    : { team: name, p: 0, w: 0, d: 0, l: 0, gd: 0, pts: 0, us: true };
  const others: LadderRow[] = [
    { team: "Harbour City", p: 1, w: 1, d: 0, l: 0, gd: 2, pts: 3 },
    { team: "Central United", p: 1, w: 1, d: 0, l: 0, gd: 1, pts: 3 },
    { team: "Westgate", p: 1, w: 0, d: 1, l: 0, gd: 0, pts: 1 },
    { team: "North Shore Hawks", p: 1, w: 0, d: 1, l: 0, gd: 0, pts: 1 },
    { team: "Eastern Stars", p: 1, w: 0, d: 0, l: 1, gd: -1, pts: 0 },
    { team: "Southern Districts", p: 1, w: 0, d: 0, l: 1, gd: -2, pts: 0 },
  ];
  return [our, ...others].sort((a, b) => b.pts - a.pts || b.gd - a.gd || a.team.localeCompare(b.team));
}

export type Post = { slug: string; title: string; date: string; category: string; excerpt: string; body: string[]; source?: string; image?: string };

export const posts: Post[] = [
  {
    slug: "sgm-agm-2026",
    title: "Special and Annual General Meeting 2026",
    date: "2026-11-10",
    category: "Governance",
    excerpt: "Members are called to the SGM and AGM on Sunday 29 November 2026 at Michaels Avenue Community Centre, Ellerslie.",
    body: [
      "The Special General Meeting runs from 2:00 to 2:30 pm, followed by the Annual General Meeting from 2:30 to 5:00 pm, on Sunday 29 November 2026.",
      "Venue: Michaels Avenue Community Centre, 12 Elwood Place, Ellerslie. The meetings are in person only, and a quorum of 20 eligible members is needed.",
      "The SGM will vote on ratifying Revision 6 of the club constitution. The AGM covers membership eligibility and presidential nominations.",
      "Associate or affiliate membership costs $25. Apply in writing to the secretary, pay the fee and sign the AISC Code of Conduct.",
    ],
    source: "https://www.aisc.org.nz/news-feed/special-amp-annual-general-meeting-2026",
  },
  {
    slug: "constitution-update-2026",
    title: "Ratified constitution: communication update",
    date: "2026-06-05",
    category: "Governance",
    excerpt: "The outcome of the 17 May 2026 SGM, lodging of the ratified constitution, and an 8-week feedback period for members.",
    body: [
      "Members ratified the club constitution at the Special General Meeting on 17 May 2026, and it has been lodged.",
      "A feedback period of eight weeks opened on 20 May 2026. Feedback goes to the club secretary.",
    ],
    source: "https://www.aisc.org.nz/news-feed/aiscnbspratified-constitution-communication-update",
  },
  {
    slug: "may-newsletter-2026",
    title: "May Newsletter 2026",
    date: "2026-06-05",
    category: "Newsletter",
    excerpt: "The President on the King's Birthday NZISA tournament in Palmerston North, team reports, and the 2026 club calendar.",
    body: [
      "The President's message covers the King's Birthday weekend NZISA hockey tournament in Palmerston North, with team reports and results.",
      "The newsletter also sets out the 2026 calendar, including the mid-season social, club photos day and the Prize Giving and 90-Year Celebration.",
      "AISC will host the King's Birthday Weekend Tournament in 2027.",
    ],
    source: "https://www.aisc.org.nz/news-feed/may-newsletter-2026",
    image: "https://static1.squarespace.com/static/5e4cc75eaf3715758ae2e16a/t/6a2202d6e87a261d8f8fcd25/1780613852214/8af2c022-7beb-f8a9-7da1-b54c948ff1b9.png?format=1000w",
  },
  {
    slug: "strategic-plan-2026",
    title: "Strategic Plan 2026",
    date: "2026-03-12",
    category: "Governance",
    excerpt: "The committee's plan for the club's next chapter.",
    body: ["The committee has published the club's Strategic Plan 2026. Read the full plan on the club's news feed."],
    source: "https://www.aisc.org.nz/news-feed/strategic-plan-2026",
  },
  {
    slug: "prizegiving-2024",
    title: "Prizegiving and Life Members Awards Evening 2024",
    date: "2024-08-20",
    category: "Club news",
    excerpt: "Celebrating the season's award winners and honouring the club's life members.",
    body: ["The club celebrated its 2024 prizegiving and life members awards evening. See the full post for photos and winners."],
    source: "https://www.aisc.org.nz/news-feed/prizegiving-and-life-members-awards-evening-2024",
    image: "https://images.squarespace-cdn.com/content/v1/5e4cc75eaf3715758ae2e16a/1724146600215-DA2UT1J7YTVUOP3D6KUM/WhatsApp+Image+2024-08-20+at+9.33.42+PM.jpeg?format=1000w",
  },
  {
    slug: "remembering-arvind-kesry",
    title: "Remembering Arvind Kesry",
    date: "2024-05-30",
    category: "Club news",
    excerpt: "The club remembers life member Arvind Kesry.",
    body: ["The club remembers life member Arvind Kesry. Read the full tribute on the club's news feed."],
    source: "https://www.aisc.org.nz/news-feed/remebering-arvind-kesry",
    image: "https://images.squarespace-cdn.com/content/v1/5e4cc75eaf3715758ae2e16a/1717059184629-3BFAZN5TQ610CLG6646U/20240530_165306.jpg?format=1000w",
  },
  {
    slug: "nz-indian-hockey-championship-2024",
    title: "New Zealand Indian Hockey Championship",
    date: "2024-05-30",
    category: "Hockey",
    excerpt: "The draw for the 2024 NZISA New Zealand Indian Hockey Championship.",
    body: ["The 2024 NZISA New Zealand Indian Hockey Championship draw has been released. See the full post for the draw."],
    source: "https://www.aisc.org.nz/news-feed/new-zealand-indian-hockey-championship",
    image: "https://images.squarespace-cdn.com/content/v1/5e4cc75eaf3715758ae2e16a/1717026633879-PT575RMHABOP7NKAM24V/2024%2BNZISA%2BNZIHC%2BDraw%2BV1%2B-%2BSocial%2BMedia.jpg?format=1000w",
  },
];

// Full text of each post, copied from the current club site (lib/news-raw.json, turned into
// paragraphs by scripts/news-to-body.py). Paragraph format: "## Heading", "- item", "![](picture)", [text](link).
const fullText = newsFull as Record<string, { title: string; date: string; body: string[] }>;
const sourceSlug = (url?: string) => url?.replace(/\/$/, "").split("/").pop() ?? "";
for (const p of posts) {
  const full = fullText[sourceSlug(p.source)];
  if (full?.body.length) p.body = full.body;
}

export const olderNews = [
  { title: "Special General Meeting 2026", date: "2026-02-10", url: "https://www.aisc.org.nz/news-feed/special-general-meeting-2026" },
  { title: "2025 Annual General Meeting Notice", date: "2025-11-20", url: "https://www.aisc.org.nz/news-feed/2025-annual-general-meeting-notice" },
  { title: "September Newsletter", date: "2025-10-03", url: "https://www.aisc.org.nz/news-feed/september-newsletter" },
  { title: "August Newsletter", date: "2025-08-31", url: "https://www.aisc.org.nz/news-feed/august-newsletter" },
  { title: "July Newsletter 2025", date: "2025-07-25", url: "https://www.aisc.org.nz/news-feed/july-newsletter" },
  { title: "June 2025 Newsletter", date: "2025-06-25", url: "https://www.aisc.org.nz/news-feed/9h2hgnnk90g819iunvv7kn0lz2tfeg" },
  { title: "May Newsletter 2025", date: "2025-05-28", url: "https://www.aisc.org.nz/news-feed/may-newsletter-2025" },
  { title: "Newsletter February 2025", date: "2025-02-14", url: "https://www.aisc.org.nz/news-feed/newsletter-february-2025" },
  { title: "Presidents Report Jan 2025", date: "2025-01-23", url: "https://www.aisc.org.nz/news-feed/presidents-report-jan-2025" },
  { title: "AISC SGM/AGM Update", date: "2024-12-20", url: "https://www.aisc.org.nz/news-feed/aisc-sgmagm-update" },
  { title: "AISC Executive 2025", date: "2024-12-10", url: "https://www.aisc.org.nz/news-feed/aisc-executive-2025" },
  { title: "Annual General Meeting (AGM)", date: "2024-11-09", url: "https://www.aisc.org.nz/news-feed/annual-general-meeting-agm" },
  { title: "Junior Prizegiving 2024", date: "2024-09-06", url: "https://www.aisc.org.nz/news-feed/junior-prizegiving-2024" },
];

// Older posts get pages of their own on this site, with the full text.
const cleanSlug: Record<string, string> = { "9h2hgnnk90g819iunvv7kn0lz2tfeg": "june-2025-newsletter" };
const firstText = (body: string[]) => {
  const t = body.find((b) => !b.startsWith("## ") && !b.startsWith("![") && !b.startsWith("- ") && b.length > 40) ?? "";
  const plain = t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();
  return plain.length > 170 ? plain.slice(0, plain.lastIndexOf(" ", 165)) + "…" : plain;
};
export const olderPosts: Post[] = olderNews.map((n) => {
  const key = sourceSlug(n.url);
  const body = fullText[key]?.body ?? [];
  return {
    slug: cleanSlug[key] ?? key,
    title: n.title,
    date: n.date,
    category: /newsletter|report/i.test(n.title) ? "Newsletter" : "Notice",
    excerpt: firstText(body),
    body: body.length ? body : ["The full post is on the current club site."],
    source: n.url,
  };
});

export type ClubEvent = { title: string; date: string; when: string; venue: string; note?: string; upcoming?: boolean };

// From the club's May 2026 newsletter and the SGM/AGM notice.
export const events: ClubEvent[] = [
  { title: "King's Birthday Weekend Tournament, hosted by AISC", date: "2027-06-05", when: "King's Birthday weekend 2027 (dates TBC)", venue: "Auckland (venue TBC)", note: "AISC hosts the NZISA tournament in 2027.", upcoming: true },
  { title: "Special and Annual General Meeting", date: "2026-11-29", when: "Sun 29 Nov 2026, 2:00 to 5:00 pm", venue: "Michaels Avenue Community Centre, 12 Elwood Place, Ellerslie" },
  { title: "Prize Giving and 90-Year Celebration", date: "2026-09-12", when: "Sat 12 Sep 2026", venue: "The Mahatma Gandhi Centre" },
  { title: "Club Photos Day", date: "2026-08-06", when: "Thu 6 Aug 2026", venue: "The Mahatma Gandhi Centre" },
  { title: "Senior Mid-Season Social", date: "2026-07-04", when: "Sat 4 Jul 2026", venue: "Reign & Poor, Auckland CBD" },
  { title: "NZ Indian Hockey Championship (NZIHC)", date: "2026-05-30", when: "30 May to 1 Jun 2026", venue: "Palmerston North" },
];

export const committee = [
  { role: "President", name: "Raj Pancha" },
  { role: "Secretary", name: "Vinod Patel" },
  { role: "Hockey Director", name: "Sanjay Soma" },
  { role: "Cricket Director", name: "Dinesh Patel" },
  { role: "Governance Director", name: "Vijay Patel" },
  { role: "Marketing Director", name: "Nilesh Bhula" },
  { role: "Finance & Strategy Director", name: "Peter Prema" },
  { role: "Business Development & Growth Director", name: "Rupesh Patel" },
];

export const CRICKET_PLAYHQ = "https://www.playhq.com/new-zealand-cricket/org/auckland-indian-sports-club/58cc6ae7";
export const HOCKEY_SPORTSRUNNER = "https://drawsresults.sportsrunner.net/school/?org=AKH&club=AI&style=club";

export const sponsors = {
  funders: [
    "Aktive Auckland Sport & Recreation",
    "Auckland Council",
    "Foundation North",
    "Four Winds Foundation",
    "One Foundation",
    "Milestone Foundation",
    "NZ Community Trust",
    "Pub Charity Limited",
    "Rano Community Trust",
    "TAB",
    "The Lion Foundation",
    "The Trusts Community Foundation",
    "Trillian Trust",
  ],
};

export const ASSOCIATE_FEE = 25; // real, from the SGM/AGM 2026 notice

// Playing fees are NOT published on the current site: placeholders.
export const fees = [
  { group: "Senior men (Premier Intercity to Division 3)", early: 520, standard: 560 },
  { group: "Senior women (joint teams with Western)", early: 520, standard: 560 },
  { group: "Youth U18", early: 290, standard: 320 },
  { group: "Juniors Year 5 to 8", early: 220, standard: 240 },
  { group: "Juniors Year 1 to 4", early: 180, standard: 200 },
  { group: "Goalkeepers (any grade)", early: 110, standard: 110 },
];

export const keyDates = [
  { date: "1 Feb 2027", label: "Winter registrations open on PlayHQ" },
  { date: "7 Mar 2027", label: "Have-a-go day for juniors and youth" },
  { date: "14 Mar 2027", label: "Senior trials and pre-season training starts" },
  { date: "15 Apr 2027", label: "Early-bird fees close" },
  { date: "17 Apr 2027", label: "Senior competition round 1" },
];

/** Where Join AISC sign-ups are emailed. AISC chooses the final address; change it here and in Netlify's form notification. */
export const JOIN_EMAIL = "info@aisc.org.nz";

export const HOCKEY_PLAYHQ = "https://www.playhq.com/hockey-new-zealand/org/auckland-indian-sports-club/2a844264";
export const PLAYHQ_URL = HOCKEY_PLAYHQ;

/** The club's PlayHQ page for a code. Netball isn't on PlayHQ, so it returns null. */
export function playhqFor(code: Code | string | undefined): string | null {
  if (code === "cricket") return CRICKET_PLAYHQ;
  if (code === "netball") return null;
  return HOCKEY_PLAYHQ;
}

export function teamBySlug(slug: string) {
  return teams.find((t) => t.slug === slug);
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-NZ", opts);
}
