import { FIELDS, splitList, type Field, type Role } from "./schema";
import type { Member } from "./types";

export function rolesOf(m: Member): string[] {
  return Array.from(new Set([m.f.loginRole, ...splitList(m.f.otherRoles)].filter(Boolean)));
}
export const has = (u: Member | null, ...r: Role[]) => !!u && rolesOf(u).some((x) => (r as string[]).includes(x));
export const isAdmin = (u: Member | null) => has(u, "Admin");
export const isStaff = (u: Member | null) => has(u, "Admin", "Coach", "Manager");

// Teams a coach or manager looks after: their Team field.
export function teamsOf(u: Member | null): string[] {
  if (!u) return [];
  return has(u, "Coach", "Manager") && u.f.team ? [u.f.team] : [];
}
export function childrenOf(u: Member | null, all: Member[]): Member[] {
  if (!u) return [];
  const ids = splitList(u.f.children).map((s) => s.toLowerCase());
  return all.filter((m) => ids.includes(m.f.username.toLowerCase()));
}

type Rel = "admin" | "self" | "parent" | "staff" | "none";
export function relation(u: Member | null, m: Member, all: Member[]): Rel {
  if (!u) return "none";
  if (isAdmin(u)) return "admin";
  if (u.id === m.id) return "self";
  if (childrenOf(u, all).some((c) => c.id === m.id)) return "parent";
  if (teamsOf(u).includes(m.f.team)) return "staff";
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
  if (rel === "staff") return f.key === "tags" || f.key === "shirtNumber" || f.key === "position";
  return false;
}
export const visibleFields = (rel: Rel) => FIELDS.filter((f) => canSeeField(rel, f));

export type Area = "dashboard" | "members" | "teams" | "attendance" | "uniforms" | "duplicates" | "reports" | "messages" | "data" | "card" | "profile" | "about" | "photos" | "files" | "news";
export function canUse(u: Member | null, a: Area): boolean {
  if (!u) return false;
  switch (a) {
    case "dashboard": case "card": case "profile": case "about": case "photos": case "files": return true;
    case "members": case "teams": case "attendance": case "messages": case "reports": return isStaff(u);
    case "uniforms": return has(u, "Admin", "Manager");
    case "duplicates": case "data": case "news": return isAdmin(u);
  }
}
