import type { Member, Session } from "./types";

export function attendance(m: Member, sessions: Session[]) {
  const mine = sessions.filter((s) => s.team === m.f.team);
  const came = mine.filter((s) => s.present.includes(m.id)).length;
  return { came, of: mine.length, pct: mine.length ? Math.round((came / mine.length) * 100) : null };
}

const norm = (s = "") => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export type Dupe = { a: Member; b: Member; reasons: string[]; score: number };
export function findDuplicates(members: Member[]): Dupe[] {
  const out: Dupe[] = [];
  for (let i = 0; i < members.length; i++) for (let j = i + 1; j < members.length; j++) {
    const a = members[i], b = members[j];
    const reasons: string[] = [];
    let score = 0;
    const sameLast = norm(a.f.lastName) === norm(b.f.lastName);
    const fa = norm(a.f.firstName), fb = norm(b.f.firstName);
    const firstClose = fa === fb || (fa.length >= 3 && fb.length >= 3 && (fa.startsWith(fb) || fb.startsWith(fa))) || lev(fa, fb) <= 1;
    if (sameLast && firstClose) { reasons.push(fa === fb ? "Same name" : "Very similar name"); score += 2; }
    if (a.f.email && norm(a.f.email) === norm(b.f.email)) { reasons.push("Same email"); score += 2; }
    if (a.f.mobile && norm(a.f.mobile) === norm(b.f.mobile)) { reasons.push("Same mobile"); score += 2; }
    if (a.f.dob && a.f.dob === b.f.dob && sameLast) { reasons.push("Same date of birth"); score += 1; }
    if (score >= 3) out.push({ a, b, reasons, score });
  }
  return out.sort((x, y) => y.score - x.score);
}

export const dmy = (s?: string) => {
  // "DD/MM/YYYY" -> Date (or null)
  const m = s?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
};
export const ageOf = (m: Member) => {
  const d = dmy(m.f.dob);
  if (!d) return null;
  const now = new Date();
  return now.getFullYear() - d.getFullYear() - (now < new Date(now.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0);
};
