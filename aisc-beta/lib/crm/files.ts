// Photo and document folders for the member area preview.
// In the real build these live in Supabase Storage and the rules below run as database access rules.
import { gallery } from "@/lib/media";
import { TEAMS } from "./schema";
import { childrenOf, has, isAdmin } from "./perm";
import type { Member } from "./types";

export type FolderKind = "photos" | "docs";
export type Folder = {
  id: string;
  name: string;
  kind: FolderKind;
  area: "club" | "team" | "committee";
  team?: string;
  about: string;
  // Album details admins (and a team's coach and manager) can set and change.
  cover?: string; // id of a photo in the album
  from?: string; // ISO date
  to?: string; // ISO date, for a date range
  links?: AlbumLink[];
  custom?: boolean; // made in the member area rather than built in
  by?: string;
};
export type AlbumLink = { label: string; href: string };

export type ClubFile = {
  id: string;
  folder: string;
  name: string;
  kind: "photo" | "doc";
  src?: string; // photo URL or a small data URL for photos uploaded in the preview
  type?: string; // PDF, Word, Excel, PowerPoint
  size?: string;
  by: string;
  date: string; // ISO date
  placeholder?: boolean;
};

export type FileLog = { date: string; by: string; text: string };

export const teamSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const FOLDERS: Folder[] = [
  { id: "club-gallery", name: "Club gallery", kind: "photos", area: "club", about: "Prizegivings, club days, tournaments and celebrations, including every photo from the current website." },
  { id: "club-docs", name: "General documents", kind: "docs", area: "club", about: "The constitution, AGM papers, newsletters, the strategic plan and club policies." },
  ...TEAMS.flatMap((t): Folder[] => [
    { id: `team-${teamSlug(t)}-photos`, name: t, kind: "photos", area: "team", team: t, about: "Match days, team photos and tours." },
    { id: `team-${teamSlug(t)}-docs`, name: t, kind: "docs", area: "team", team: t, about: "Team sheets, training plans, the season draw, and travel or tournament details." },
  ]),
  { id: "committee-finance", name: "Finance", kind: "docs", area: "committee", about: "Budgets, accounts, grant and funding applications, and invoices." },
  { id: "committee-safeguarding", name: "Safeguarding", kind: "docs", area: "committee", about: "Police vetting records, incident reports and child-safety notes." },
  { id: "committee-governance", name: "Governance", kind: "docs", area: "committee", about: "Committee minutes, draft constitution changes, legal and insurance papers." },
  { id: "committee-sponsorship", name: "Sponsorship", kind: "docs", area: "committee", about: "Sponsor agreements, proposals and logos." },
  { id: "committee-working", name: "Committee working files", kind: "docs", area: "committee", about: "Event planning, rosters and anything still in draft." },
];
export const folderById = (id: string, extra: Folder[] = []) => extra.find((f) => f.id === id) ?? FOLDERS.find((f) => f.id === id);

// Built-in folders with any saved changes applied, plus albums made in the member area.
export function allFolders(custom: Folder[], meta: Record<string, Partial<Folder>>): Folder[] {
  return [...FOLDERS.map((f) => (meta[f.id] ? { ...f, ...meta[f.id] } : f)), ...custom];
}

// ---- Access rules (agreed with the club, 2 Dec 2026) ----
// All photos: Admin, Associate/Affiliate, Volunteer, Life Member.
// Team documents: Admin, Associate/Affiliate, Volunteer, and the team's own coach, manager, players and parents.
// Committee folders: Admin, plus anyone given one-off access.
const seesAllPhotos = (u: Member) => has(u, "Admin", "Associate/Affiliate Member", "Non-player (volunteer)", "Life Member");
const seesAllTeamDocs = (u: Member) => has(u, "Admin", "Associate/Affiliate Member", "Non-player (volunteer)");

export function myTeams(u: Member, all: Member[]): string[] {
  const t = new Set<string>();
  if (u.f.team && has(u, "Coach", "Manager", "Player")) t.add(u.f.team);
  for (const c of childrenOf(u, all)) if (c.f.team) t.add(c.f.team);
  return [...t];
}

export function canSeeFolder(u: Member | null, f: Folder, all: Member[], grants: string[]): boolean {
  if (!u) return false;
  if (grants.includes(f.id)) return true;
  if (f.area === "club") return true;
  if (f.area === "committee") return isAdmin(u);
  if (f.kind === "photos" && seesAllPhotos(u)) return true;
  if (f.kind === "docs" && seesAllTeamDocs(u)) return true;
  return myTeams(u, all).includes(f.team!);
}

// editGrants: folders an admin has said this person can upload to and edit.
export function canUpload(u: Member | null, f: Folder, editGrants: string[] = []): boolean {
  if (!u) return false;
  if (isAdmin(u) || editGrants.includes(f.id)) return true;
  return f.area === "team" && has(u, "Coach", "Manager") && u.f.team === f.team;
}
// Rename, re-date or delete a file, and change an album's details.
export const canEditFolder = canUpload;
export const canDelete = (u: Member | null, file: ClubFile, f?: Folder, editGrants: string[] = []) =>
  !!u && (file.by === u.f.username || (!!f && canEditFolder(u, f, editGrants)) || isAdmin(u));
// Admins make albums anywhere; coaches and managers make extra albums for their own team.
export const canMakeAlbum = (u: Member | null, area: "club" | "team", team?: string) =>
  !!u && (isAdmin(u) || (area === "team" && has(u, "Coach", "Manager") && u.f.team === team));

// ---- Sample content ----
const hockey = gallery.filter((g) => g.album === "Hockey").map((g) => g.src);
const history = gallery.filter((g) => g.album === "History").map((g) => g.src);
const doc = (folder: string, name: string, type: string, size: string, date: string): ClubFile => ({ id: `${folder}:${name}`, folder, name, kind: "doc", type, size, by: "AISC", date, placeholder: true });

export const sampleFiles: ClubFile[] = [
  ...gallery.map((g, i): ClubFile => ({ id: `gal-${i}`, folder: "club-gallery", name: g.caption, kind: "photo", src: g.src, by: "AISC website", date: "2026-11-01" })),
  doc("club-docs", "AISC Constitution 2026", "PDF", "420 KB", "2026-05-17"),
  doc("club-docs", "Strategic Plan 2026", "PDF", "1.2 MB", "2026-03-10"),
  doc("club-docs", "AGM 2026 notice and agenda", "PDF", "180 KB", "2026-11-05"),
  doc("club-docs", "May Newsletter 2026", "PDF", "2.4 MB", "2026-05-28"),
  doc("club-docs", "Code of conduct", "Word", "60 KB", "2026-02-01"),
  ...TEAMS.flatMap((t, ti): ClubFile[] => {
    const s = teamSlug(t);
    const pics = [hockey[ti % hockey.length], hockey[(ti + 1) % hockey.length], history[ti % history.length]];
    return [
      ...pics.map((src, i): ClubFile => ({ id: `team-${s}-p${i}`, folder: `team-${s}-photos`, name: `${t}: sample photo ${i + 1}`, kind: "photo", src, by: "AISC", date: "2026-06-20", placeholder: true })),
      doc(`team-${s}-docs`, "2026 season draw", "PDF", "150 KB", "2026-03-30"),
      doc(`team-${s}-docs`, "Team sheet and contacts", "Excel", "40 KB", "2026-04-02"),
      doc(`team-${s}-docs`, "Training plan", "Word", "85 KB", "2026-04-05"),
    ];
  }),
  doc("committee-finance", "Budget 2027 (draft)", "Excel", "75 KB", "2026-11-20"),
  doc("committee-finance", "Grant applications tracker", "Excel", "50 KB", "2026-10-02"),
  doc("committee-safeguarding", "Police vetting register", "Excel", "30 KB", "2026-09-14"),
  doc("committee-safeguarding", "Incident report template", "Word", "45 KB", "2026-02-10"),
  doc("committee-governance", "Committee minutes, November 2026", "Word", "70 KB", "2026-11-12"),
  doc("committee-governance", "Insurance certificate 2026", "PDF", "300 KB", "2026-01-15"),
  doc("committee-sponsorship", "Sponsor proposal 2027", "PowerPoint", "3.1 MB", "2026-10-20"),
  doc("committee-working", "Prizegiving 2027 run sheet", "Word", "55 KB", "2026-11-25"),
];

export const DOC_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "Word",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "application/vnd.ms-excel": "Excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Excel",
  "application/vnd.ms-powerpoint": "PowerPoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PowerPoint",
};

export const fmtSize = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

// Shrinks an uploaded photo to a web-sized JPEG so the preview can keep it in the browser.
export function shrinkPhoto(file: File, max = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That photo couldn't be read.")); };
    img.src = url;
  });
}

export function whoCanSee(f: Folder): string {
  if (f.area === "club") return "Every signed-in member";
  if (f.area === "committee") return "Admins, and anyone an admin gives access to";
  if (f.kind === "photos") return `Admins, associates, volunteers, life members, and the ${f.team} coach, manager, players and parents`;
  return `Admins, associates, volunteers, and the ${f.team} coach, manager, players and parents`;
}
export function whoCanUpload(f: Folder): string {
  return f.area === "team" ? `Admins, the ${f.team} coach and manager, and anyone an admin allows` : "Admins, and anyone an admin allows";
}

// Files uploaded during this visit, so they can be downloaded again before the page is closed.
export const sessionBlobs = new Map<string, string>();
