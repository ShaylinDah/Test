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
  { slug: "men-championship", name: "Men's Championship", code: "hockey", group: "Senior men", grade: "Championship Men", training: "Tue and Thu, 7:30 to 9:00 pm", coachEmail: "hockey@aisc.org.nz", blurb: "Our top men's side. Fast, structured hockey and a pathway for youth players stepping up." },
  { slug: "men-division-1", name: "Men's Division 1", code: "hockey", group: "Senior men", grade: "Saturday Division 1 Men", training: "Mon, 7:30 to 9:00 pm", coachEmail: "hockey@aisc.org.nz", blurb: "Competitive Saturday hockey with a strong club culture. New players welcome." },
  { slug: "men-masters", name: "Men's Masters", code: "hockey", group: "Masters", grade: "Masters Men O35", training: "Wed, 7:00 to 8:30 pm", coachEmail: "hockey@aisc.org.nz", blurb: "For players over 35 who still love the game, and the post-match catch-up." },
  { slug: "women-division-1", name: "Women's Division 1", code: "hockey", group: "Senior women", grade: "Saturday Division 1 Women", training: "Tue, 7:00 to 8:30 pm", coachEmail: "hockey@aisc.org.nz", blurb: "A growing women's programme with coaching for every level of experience." },
  { slug: "women-division-2", name: "Women's Division 2", code: "hockey", group: "Senior women", grade: "Saturday Division 2 Women", training: "Tue, 7:00 to 8:30 pm", coachEmail: "hockey@aisc.org.nz", blurb: "Social, friendly and competitive. A great first team for returning players." },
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
  { team: "juniors-year-1-4", opponent: "Harbour City", date: "2027-04-17", time: "9:00 am", venue: "Turf 2, Lloyd Elsmore Park", home: true },
  { team: "juniors-year-5-8", opponent: "Eastern Stars", date: "2027-04-17", time: "10:00 am", venue: "Turf 2, Lloyd Elsmore Park", home: true },
  { team: "women-division-2", opponent: "Westgate", date: "2027-04-17", time: "12:30 pm", venue: "Turf 1, Auckland Grammar", home: false },
  { team: "women-division-1", opponent: "Central United", date: "2027-04-17", time: "2:00 pm", venue: "Turf 1, Lloyd Elsmore Park", home: true },
  { team: "men-division-1", opponent: "North Shore Hawks", date: "2027-04-17", time: "3:30 pm", venue: "Turf 1, Lloyd Elsmore Park", home: true },
  { team: "men-championship", opponent: "Southern Districts", date: "2027-04-17", time: "5:00 pm", venue: "Turf 1, Lloyd Elsmore Park", home: true },
  { team: "youth-u18", opponent: "Harbour City", date: "2027-04-18", time: "11:00 am", venue: "Turf 2, Auckland Grammar", home: false },
  { team: "men-masters", opponent: "Eastern Stars", date: "2027-04-18", time: "1:00 pm", venue: "Turf 1, Lloyd Elsmore Park", home: true },
];

export type Result = { team: string; opponent: string; date: string; us: number; them: number };

export const results: Result[] = [
  { team: "men-championship", opponent: "Harbour City", date: "2027-04-10", us: 3, them: 1 },
  { team: "men-division-1", opponent: "Westgate", date: "2027-04-10", us: 2, them: 2 },
  { team: "women-division-1", opponent: "Eastern Stars", date: "2027-04-10", us: 4, them: 0 },
  { team: "women-division-2", opponent: "North Shore Hawks", date: "2027-04-10", us: 1, them: 3 },
  { team: "youth-u18", opponent: "Central United", date: "2027-04-11", us: 5, them: 2 },
  { team: "men-masters", opponent: "Southern Districts", date: "2027-04-11", us: 2, them: 1 },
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

export type Post = { slug: string; title: string; date: string; category: string; excerpt: string; body: string[] };

export const posts: Post[] = [
  {
    slug: "registrations-2027",
    title: "2027 winter registrations open soon",
    date: "2027-02-01",
    category: "Club news",
    excerpt: "Seniors, youth and juniors: here is everything you need to sign up for the 2027 hockey season through PlayHQ.",
    body: [
      "Registrations for the 2027 winter hockey season open through PlayHQ in February. Use the Join AISC page to find the right form for you in three quick questions.",
      "Early-bird pricing runs until mid-April. If cost is a barrier, talk to us confidentially. We never want fees to stop someone playing.",
      "New to hockey? Come along to a have-a-go session in March. Sticks are available to borrow.",
    ],
  },
  {
    slug: "agm-2026",
    title: "Special and Annual General Meeting 2026",
    date: "2026-11-10",
    category: "Governance",
    excerpt: "Notice of the club's Special and Annual General Meeting, with the agenda and papers for members.",
    body: [
      "All members are invited to the Special and Annual General Meeting. The agenda, annual report and financial statements are available in the Documents section.",
      "This is sample text for the beta preview. The real post is published by the club committee.",
    ],
  },
  {
    slug: "round-1-wrap",
    title: "Round 1 wrap: a winning start for the women",
    date: "2027-04-11",
    category: "Match report",
    excerpt: "Women's Division 1 opened with a 4-0 win, the Championship men won 3-1, and the youth side put five past Central.",
    body: [
      "A big opening weekend for AISC. Women's Division 1 set the tone with a 4-0 win, built on a strong press and two goals from penalty corners.",
      "The Championship men came from behind to win 3-1, while the U18 youth side scored five in a free-flowing game.",
      "Sample match report for the beta preview. In the full site, scores come straight from PlayHQ and volunteers add the story.",
    ],
  },
  {
    slug: "strategic-plan-2026",
    title: "Our Strategic Plan 2026",
    date: "2026-03-12",
    category: "Governance",
    excerpt: "Where AISC is heading: growing junior and women's hockey, better facilities and stronger community partnerships.",
    body: [
      "The committee has published the club's strategic plan. It sets out priorities for player growth, coaching, facilities and partnerships.",
      "Sample summary for the beta preview.",
    ],
  },
];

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

export const fees = [
  { group: "Senior (Championship, Division 1 and 2)", early: 520, standard: 560 },
  { group: "Masters", early: 380, standard: 420 },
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

export const PLAYHQ_URL = "https://www.playhq.com/";

export function teamBySlug(slug: string) {
  return teams.find((t) => t.slug === slug);
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-NZ", opts);
}
