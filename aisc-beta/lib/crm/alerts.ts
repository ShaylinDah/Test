import { allRolesOf, isAdmin, roleEnds, todayISO } from "./perm";
import { dmy, findDuplicates } from "./util";
import type { Issue, Member } from "./types";

export type Alert = { id: string; text: string; href?: string; tone: "red" | "gold" | "grey" };

const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const nice = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-NZ", { day: "numeric", month: "short" });
const name = (m: Member) => `${m.f.preferredName || m.f.firstName} ${m.f.lastName}`;

/** Roles that end in the next `days` days (and haven't ended yet). */
export function rolesEndingSoon(members: Member[], days = 14) {
  const t = todayISO(), until = addDays(t, days);
  return members.flatMap((m) => Object.entries(roleEnds(m))
    .filter(([r, d]) => allRolesOf(m).includes(r) && d > t && d <= until)
    .map(([role, date]) => ({ m, role, date })));
}

/** A check (police vet, first aid) that has run out or runs out within 60 days. */
function checkDue(date: string | undefined, years?: number) {
  const d = dmy(date);
  if (!d) return null;
  const due = years ? new Date(d.getFullYear() + years, d.getMonth(), d.getDate()) : d;
  const soon = new Date(); soon.setDate(soon.getDate() + 60);
  if (due > soon) return null;
  return { expired: due <= new Date(), when: due.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" }) };
}

/** What the bell and the dashboard's "Needs attention" panel show for this person. */
export function alertsFor(u: Member, members: Member[], _issues: Issue[], waiting = 0): Alert[] {
  const out: Alert[] = [];
  if (isAdmin(u)) {
    if (waiting) out.push({ id: "signups", text: `${waiting} new sign-up${waiting > 1 ? "s" : ""} from the Join form to approve`, href: "/crm/signups/", tone: "red" });
    for (const e of rolesEndingSoon(members)) out.push({ id: `end-${e.m.id}-${e.role}`, text: `${name(e.m)}'s ${e.role} role ends ${nice(e.date)}`, href: `/crm/member/?id=${encodeURIComponent(e.m.id)}`, tone: "gold" });
    const owing = members.filter((m) => m.f.feesPaid === "No").length;
    if (owing) out.push({ id: "fees", text: `${owing} members still owe 2027 fees`, href: "/crm/members/?fees=No", tone: "red" });
    const assocOwing = members.filter((m) => (m.f.loginRole === "Associate member" || (m.f.otherRoles ?? "").includes("Associate member")) && m.f.feesPaid !== "Yes").length;
    if (assocOwing) out.push({ id: "assoc", text: `${assocOwing} associate members haven't paid the $25 fee`, href: "/crm/fees/", tone: "gold" });
    const dups = findDuplicates(members).length;
    if (dups) out.push({ id: "dups", text: `${dups} possible duplicate records to check`, href: "/crm/duplicates/", tone: "red" });
    const paused = members.filter((m) => m.f.paused === "Yes").length;
    if (paused) out.push({ id: "paused", text: `${paused} accounts are paused`, href: "/crm/members/", tone: "grey" });
    const needKit = members.filter((m) => (m.f.tags || "").includes("Needs uniform")).length;
    if (needKit) out.push({ id: "kit", text: `${needKit} players need a uniform`, href: "/crm/uniforms/", tone: "grey" });
  }
  // The person's own roles ending soon (admins already see everyone's above).
  if (!isAdmin(u)) for (const e of rolesEndingSoon([u])) out.push({ id: `my-end-${e.role}`, text: `Your ${e.role} role ends ${nice(e.date)}`, tone: "gold" });
  if (u.f.feesPaid === "No") out.push({ id: "my-fees", text: "Your 2027 fees are still owing", href: "/crm/member/?id=me", tone: "red" });
  const vet = checkDue(u.f.policeVet, 3);
  if (vet) out.push({ id: "vet", text: `Your police vet ${vet.expired ? "ran out" : "runs out"} ${vet.when}`, href: "/crm/member/?id=me", tone: vet.expired ? "red" : "gold" });
  const fa = checkDue(u.f.firstAid);
  if (fa) out.push({ id: "fa", text: `Your first aid certificate ${fa.expired ? "ran out" : "runs out"} ${fa.when}`, href: "/crm/member/?id=me", tone: fa.expired ? "red" : "gold" });
  return out;
}
