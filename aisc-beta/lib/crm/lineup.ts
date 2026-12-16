// Game-day line-ups for youth and senior hockey teams (juniors don't set a starting line-up).
import { TEAMS } from "./schema";
import type { Lineup, Member } from "./types";

export type Spot = { id: string; code: string; label: string; x: number; y: number };
export type Formation = { key: string; name: string; about: string; spots: Spot[] };

// x and y are percentages across and down the pitch, attacking towards the top.
export const FORMATIONS: Formation[] = [
  {
    key: "3-2-3-2-1",
    name: "3-2-3-2-1",
    about: "Forwards, inside forwards, halves, backs, goalkeeper",
    spots: [
      { id: "LW", code: "LW", label: "Left wing", x: 16, y: 13 },
      { id: "CF", code: "CF", label: "Centre forward", x: 50, y: 10 },
      { id: "RW", code: "RW", label: "Right wing", x: 84, y: 13 },
      { id: "LI", code: "LI", label: "Left inside", x: 33, y: 29 },
      { id: "RI", code: "RI", label: "Right inside", x: 67, y: 29 },
      { id: "LH", code: "LH", label: "Left half", x: 17, y: 47 },
      { id: "CH", code: "CH", label: "Centre half", x: 50, y: 47 },
      { id: "RH", code: "RH", label: "Right half", x: 83, y: 47 },
      { id: "LB", code: "LB", label: "Left back", x: 33, y: 68 },
      { id: "RB", code: "RB", label: "Right back", x: 67, y: 68 },
      { id: "GK", code: "GK", label: "Goalkeeper", x: 50, y: 88 },
    ],
  },
  {
    key: "3-4-3-1",
    name: "3-4-3-1",
    about: "Forwards, midfield with a CAM and CDM, backs, goalkeeper",
    spots: [
      { id: "LF", code: "LF", label: "Left forward", x: 17, y: 13 },
      { id: "CF", code: "CF", label: "Centre forward", x: 50, y: 10 },
      { id: "RF", code: "RF", label: "Right forward", x: 83, y: 13 },
      { id: "CAM", code: "CAM", label: "Attacking midfield (CAM)", x: 50, y: 29 },
      { id: "LM", code: "LM", label: "Left midfield", x: 15, y: 40 },
      { id: "RM", code: "RM", label: "Right midfield", x: 85, y: 40 },
      { id: "CDM", code: "CDM", label: "Defensive midfield (CDM)", x: 50, y: 51 },
      { id: "LB", code: "LB", label: "Left back", x: 20, y: 69 },
      { id: "CB", code: "CB", label: "Centre back", x: 50, y: 71 },
      { id: "RB", code: "RB", label: "Right back", x: 80, y: 69 },
      { id: "GK", code: "GK", label: "Goalkeeper", x: 50, y: 88 },
    ],
  },
];
export const BENCH_MAX = 7;
export const formationOf = (key: string) => FORMATIONS.find((f) => f.key === key) ?? FORMATIONS[0];

/** Youth and senior hockey teams. Juniors don't use a starting line-up. */
export const LINEUP_TEAMS: string[] = TEAMS.filter((t) => !t.startsWith("Juniors"));
export const lineupId = (team: string, date: string) => `${team}|${date}`;

/** The newest published line-up for a team (what players and parents see). */
export function publishedFor(lineups: Lineup[], team?: string) {
  if (!team) return undefined;
  return lineups.filter((l) => l.team === team && l.published).sort((a, b) => b.date.localeCompare(a.date))[0];
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const short = (m?: Member) => (m ? `${(m.f.preferredName || m.f.firstName)} ${m.f.lastName[0] ?? ""}.` : "");

/** The line-up drawn as an SVG picture (1080 x 1500), for sharing in WhatsApp or saving to Photos. */
export function lineupSvg(l: Lineup, byId: Map<string, Member>, when: string) {
  const f = formationOf(l.formation);
  const W = 1080, top = 230, PH = 980, PW = 940, px = 70;
  const spot = (s: Spot) => {
    const cx = px + (s.x / 100) * PW, cy = top + (s.y / 100) * PH;
    const m = byId.get(l.spots[s.id] ?? "");
    return `<g><circle cx="${cx}" cy="${cy}" r="46" fill="${m ? "#ffffff" : "rgba(255,255,255,0.18)"}" stroke="#ffffff" stroke-width="4"/>
      <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="${m ? "#0b4a2b" : "#ffffff"}">${esc(s.code)}</text>
      <rect x="${cx - 110}" y="${cy + 54}" width="220" height="44" rx="22" fill="rgba(4,48,27,0.85)"/>
      <text x="${cx}" y="${cy + 84}" text-anchor="middle" font-size="26" font-weight="700" fill="#ffffff">${esc(short(m) || "Open")}</text></g>`;
  };
  const bench = l.bench.map((id) => byId.get(id)).filter(Boolean) as Member[];
  const benchText = bench.length ? bench.map((m) => short(m)).join("  ·  ") : "No bench players";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="1500" viewBox="0 0 ${W} 1500" font-family="Helvetica, Arial, sans-serif">
  <rect width="${W}" height="1500" fill="#04301b"/>
  <rect x="0" y="0" width="${W}" height="10" fill="#c8102e"/>
  <text x="70" y="88" font-size="30" font-weight="700" fill="#ffffff" opacity="0.7" letter-spacing="3">AISC GAME DAY</text>
  <text x="70" y="146" font-size="50" font-weight="800" fill="#ffffff">${esc(l.team)}</text>
  <text x="70" y="196" font-size="32" fill="#ffffff" opacity="0.85">v ${esc(l.opponent)}  ·  ${esc(when)}  ·  ${esc(f.name)}</text>
  <rect x="${px}" y="${top}" width="${PW}" height="${PH}" rx="18" fill="#1a8a4c"/>
  <g stroke="#ffffff" stroke-opacity="0.55" stroke-width="4" fill="none">
    <rect x="${px + 20}" y="${top + 20}" width="${PW - 40}" height="${PH - 40}"/>
    <line x1="${px + 20}" y1="${top + PH / 2}" x2="${px + PW - 20}" y2="${top + PH / 2}"/>
    <path d="M ${px + PW / 2 - 260} ${top + 20} A 260 260 0 0 0 ${px + PW / 2 + 260} ${top + 20}"/>
    <path d="M ${px + PW / 2 - 260} ${top + PH - 20} A 260 260 0 0 1 ${px + PW / 2 + 260} ${top + PH - 20}"/>
  </g>
  ${f.spots.map(spot).join("\n")}
  <text x="70" y="${top + PH + 70}" font-size="30" font-weight="800" fill="#ffffff" letter-spacing="2">BENCH</text>
  <text x="70" y="${top + PH + 118}" font-size="30" fill="#ffffff" opacity="0.9">${esc(benchText)}</text>
  <text x="70" y="1470" font-size="24" fill="#ffffff" opacity="0.5">Auckland Indian Sports Club</text>
</svg>`;
}

/** Turns the SVG into a PNG file. */
export async function lineupPng(svg: string, name: string): Promise<File> {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 1080; c.height = 1500;
  c.getContext("2d")!.drawImage(img, 0, 0);
  const blob: Blob = await new Promise((ok) => c.toBlob((b) => ok(b!), "image/png"));
  return new File([blob], name, { type: "image/png" });
}

/** Phones: the share sheet (Save Image puts it in Photos, or send straight to WhatsApp). Computers: a download. */
export async function shareOrSave(file: File) {
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: file.name }); return "shared"; } catch { return "cancelled"; }
  }
  const a = document.createElement("a");
  const url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}
