import { FIELDS, splitList, type Field, type Role } from "./schema";
import type { Member } from "./types";

// Role end dates are kept as "Role=YYYY-MM-DD" pairs in the "Role end dates" field.
// A role works up to (not including) its end date, then drops off by itself.
export const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export function roleEnds(m: Member): Record<string, string> {
  return Object.fromEntries(splitList(m.f.roleEnds).map((p) => p.split("=").map((s) => s.trim())).filter((p) => p.length === 2 && p[0] && p[1]));
}
export const roleEndsText = (ends: Record<string, string>) => Object.entries(ends).map(([r, d]) => `${r}=${d}`).join(", ");
/** Every role the person holds, including ended ones. */
export function allRolesOf(m: Member): string[] {
  return Array.from(new Set([m.f.loginRole, ...splitList(m.f.otherRoles)].filter(Boolean)));
}
/** The roles that are working today (ended roles left out). */
export function rolesOf(m: Member): string[] {
  const ends = roleEnds(m), t = todayISO();
  return allRolesOf(m).filter((r) => !ends[r] || ends[r] > t);
}
export const has = (u: Member | null, ...r: Role[]) => !!u && rolesOf(u).some((x) => (r as string[]).includes(x));
export const isAdmin = (u: Member | null) => has(u, "Admin");
export const isStaff = (u: Member | null) => has(u, "Admin", "Coach", "Manager");

// Teams a coach or manager looks after: their Team field.
export function teamsOf(u: Member | null): string[] {
  if (!u) return [];
  if (!has(u, "Coach", "Manager")) return [];
  // Coaches and managers can run several teams, which may differ from the team they play in.
  const staff = splitList(u.f.staffTeams);
  return staff.length ? staff : u.f.team ? [u.f.team] : [];
}
export function childrenOf(u: Member | null, all: Member[]): Member[] {
  if (!u) return [];
  const ids = splitList(u.f.children).map((s) => s.toLowerCase());
  return all.filter((m) => ids.includes(m.f.username.toLowerCase()));
}

type Rel = "admin" | "self" | "parent" | "staff" | "viewer" | "none";
export function relation(u: Member | null, m: Member, all: Member[]): Rel {
  if (!u) return "none";
  if (isAdmin(u)) return "admin";
  if (u.id === m.id) return "self";
  if (childrenOf(u, all).some((c) => c.id === m.id)) return "parent";
  if (teamsOf(u).includes(m.f.team)) return "staff";
  // Roles set to see the whole club (such as Executive) can look at anyone through the Members tool.
  if (wholeClub(u) && canUse(u, "members")) return "viewer";
  return "none";
}
export const canSeeMember = (u: Member | null, m: Member, all: Member[]) => relation(u, m, all) !== "none";

export function canSeeField(rel: Rel, f: Field) {
  if (rel === "admin") return true;
  if (rel === "none") return false;
  if (f.access === "admin") return false;
  if (f.access === "private") return rel === "self" || rel === "parent";
  return true; // "all" and "care"
}
export function canEditField(rel: Rel, f: Field) {
  if (f.key === "username") return false;
  if (rel === "admin") return true;
  if (rel === "self" || rel === "parent") return !!f.selfEdit;
  if (rel === "viewer") return false;
  if (rel === "staff") return f.key === "tags" || f.key === "shirtNumber" || f.key === "position";
  return false;
}
export const visibleFields = (rel: Rel) => FIELDS.filter((f) => canSeeField(rel, f));

export type Area = "dashboard" | "members" | "teams" | "attendance" | "uniforms" | "duplicates" | "reports" | "messages" | "data" | "card" | "profile" | "about" | "photos" | "files" | "news" | "fees" | "roles" | "lineup" | "signups";

// ---- Role access settings ----
// Each role has a list of tools it can open, plus what it can see across the club.
// Admins change these on the Roles and access page; a person gets everything each of their roles allows.
export type RoleAccess = { areas: Area[]; club: boolean; photos: boolean; docs: boolean; committee: boolean };
/** Tools every signed-in person has, whatever their role. */
export const ALWAYS: Area[] = ["dashboard", "card", "profile", "about"];
/** Tools an admin can switch on or off for a role, in the order the settings page lists them. */
export const SETTABLE: Area[] = ["lineup", "signups", "members", "messages", "news", "fees", "uniforms", "teams", "attendance", "photos", "files", "reports", "duplicates", "data", "roles"];
/** The Admin role always keeps these, so nobody can lock the club out of its own settings. */
export const ADMIN_LOCKED: Area[] = ["members", "roles"];
const own = (areas: Area[], extra: Partial<RoleAccess> = {}): RoleAccess => ({ areas, club: false, photos: false, docs: false, committee: false, ...extra });
export const DEFAULT_ACCESS: Record<Role, RoleAccess> = {
  Player: own(["photos", "files"]),
  "Youth player": own(["photos", "files"]),
  "Junior player": own(["photos", "files"]),
  Coach: own(["lineup", "members", "teams", "attendance", "messages", "reports", "photos", "files"]),
  Manager: own(["lineup", "members", "teams", "attendance", "messages", "reports", "uniforms", "photos", "files"]),
  "Life Member": own(["photos", "files"], { photos: true }),
  "Non-playing member (volunteer)": own(["photos", "files"], { photos: true, docs: true }),
  "Associate member": own(["photos", "files"], { photos: true, docs: true }),
  Admin: { areas: [...SETTABLE], club: true, photos: true, docs: true, committee: true },
  Parent: own(["photos", "files"]),
  Executive: own(["members", "messages", "reports", "fees", "photos", "files"], { club: true, photos: true, docs: true, committee: true }),
};
let ACCESS: Record<string, RoleAccess> = DEFAULT_ACCESS;
/** The member-area store calls this whenever the saved settings change. */
export function setRoleAccess(a: Record<string, RoleAccess> | undefined) { ACCESS = { ...DEFAULT_ACCESS, ...(a ?? {}) }; }
export const accessOf = (role: string): RoleAccess => ACCESS[role] ?? own([]);
const anyRole = (u: Member | null, f: (a: RoleAccess) => boolean) => !!u && rolesOf(u).some((r) => f(accessOf(r)));

/** Sees every team and member in the tools they can open, not just their own team. */
export const wholeClub = (u: Member | null) => isAdmin(u) || anyRole(u, (a) => a.club);
export const seesAllPhotos = (u: Member | null) => isAdmin(u) || anyRole(u, (a) => a.photos);
export const seesAllTeamDocs = (u: Member | null) => isAdmin(u) || anyRole(u, (a) => a.docs);
export const seesCommittee = (u: Member | null) => isAdmin(u) || anyRole(u, (a) => a.committee);

export function canUse(u: Member | null, a: Area): boolean {
  if (!u) return false;
  if (ALWAYS.includes(a)) return true;
  if (isAdmin(u) && ADMIN_LOCKED.includes(a)) return true;
  return anyRole(u, (x) => x.areas.includes(a));
}
