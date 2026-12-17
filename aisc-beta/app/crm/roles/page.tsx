"use client";
import { useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { ADMIN_LOCKED, ALWAYS, DEFAULT_ACCESS, SETTABLE, accessOf, rolesOf, type Area, type RoleAccess } from "@/lib/crm/perm";
import { ROLES } from "@/lib/crm/schema";
import { TOOLS } from "@/components/crm/Tools";
import { Badge, Gate, H1, btnLight, card, fmt, PreviewNote } from "@/components/crm/ui";

const SCOPE: { key: "club" | "photos" | "docs" | "committee"; label: string; about: string }[] = [
  { key: "club", label: "Whole club, not just their own team", about: "In the tools above, they see every team and member. Off: only their own team." },
  { key: "photos", label: "Every team's photos", about: "Off: club photos plus their own team's." },
  { key: "docs", label: "Every team's documents", about: "Off: club documents plus their own team's." },
  { key: "committee", label: "Committee folders", about: "Minutes, finances and other committee-only files." },
];
const toolLabel = (a: Area) => TOOLS.find((t) => t.area === a)?.label ?? a;
const toolAbout = (a: Area) => TOOLS.find((t) => t.area === a)?.about ?? "";
const same = (a: RoleAccess, b: RoleAccess) =>
  a.club === b.club && a.photos === b.photos && a.docs === b.docs && a.committee === b.committee &&
  [...a.areas].sort().join() === [...b.areas].sort().join();

function Roles() {
  const { members, saveRoleAccess, accessLog } = useCrm();
  const [role, setRole] = useState<string>("Executive");
  const acc = accessOf(role);
  const def = DEFAULT_ACCESS[role as keyof typeof DEFAULT_ACCESS];
  const admin = role === "Admin";
  const people = members.filter((m) => rolesOf(m).includes(role)).length;

  const toggleArea = (a: Area) => {
    const on = acc.areas.includes(a);
    const next = { ...acc, areas: on ? acc.areas.filter((x) => x !== a) : [...acc.areas, a] };
    saveRoleAccess(role, next, `${role}: ${toolLabel(a)} turned ${on ? "off" : "on"}`);
  };
  const toggleScope = (k: (typeof SCOPE)[number]["key"], label: string) => {
    saveRoleAccess(role, { ...acc, [k]: !acc[k] }, `${role}: ${label} turned ${acc[k] ? "off" : "on"}`);
  };

  return (
    <>
      <H1 sub="Choose what each role can open and see. A person with several roles gets everything each of their roles allows.">Roles and access</H1>

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Roles">
        {ROLES.map((r) => {
          const on = r === role;
          const changed = !same(accessOf(r), DEFAULT_ACCESS[r]);
          return (
            <button key={r} type="button" role="tab" aria-selected={on} onClick={() => setRole(r)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${on ? "border-club-900 bg-club-900 text-white" : "border-club-900/15 bg-white text-club-900 hover:border-club-700"}`}>
              {r}{changed && <span className={`ml-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${on ? "bg-white" : "bg-accent-400"}`} aria-label="changed from the default" />}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px] [&>*]:min-w-0" role="tabpanel" aria-label={`${role} access`} data-role-settings={role}>
        <div className="space-y-4">
          <section className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">{role}</h2>
              <span className="text-sm text-club-900/60">{people} {people === 1 ? "person has" : "people have"} this role</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/55">Tools they can open</p>
            <ul className="mt-2 divide-y divide-club-900/10">
              {SETTABLE.map((a) => {
                const locked = admin && ADMIN_LOCKED.includes(a);
                const on = locked || acc.areas.includes(a);
                return (
                  <li key={a}>
                    <label className={`flex items-start gap-3 py-2.5 ${locked ? "" : "cursor-pointer"}`}>
                      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-club-700" checked={on} disabled={locked} onChange={() => toggleArea(a)} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{toolLabel(a)}</span>
                        <span className="block text-xs text-club-900/60">{locked ? "Always on for admins, so the club can't be locked out of its own settings." : toolAbout(a)}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-club-900/60">Everyone can always open: {ALWAYS.filter((a) => a !== "about" && a !== "card").map((a) => (a === "dashboard" ? "Dashboard" : toolLabel(a))).join(", ")}, and their member card.</p>
          </section>

          <section className={card}>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/55">What they can see</p>
            <ul className="mt-2 divide-y divide-club-900/10">
              {SCOPE.map((s) => (
                <li key={s.key}>
                  <label className={`flex items-start gap-3 py-2.5 ${admin ? "" : "cursor-pointer"}`}>
                    <input type="checkbox" className="mt-0.5 h-4 w-4 accent-club-700" checked={admin || acc[s.key]} disabled={admin} onChange={() => toggleScope(s.key, s.label)} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{s.label}</span>
                      <span className="block text-xs text-club-900/60">{s.about}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            {admin && <p className="mt-2 text-xs text-club-900/60">Admins always see everything.</p>}
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={btnLight} disabled={same(acc, def)} onClick={() => saveRoleAccess(role, null, `${role}: back to the club's default settings`)}>
              Restore {role} defaults
            </button>
            {!same(acc, def) && <Badge tone="gold">Changed from the default</Badge>}
          </div>
        </div>

        <aside className="space-y-4">
          <section className={card}>
            <h2 className="font-bold">How it works</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-club-900/75">
              <li>Changes save straight away and apply to everyone with that role.</li>
              <li>Only admins can change people&apos;s records and roles. Other roles can look but not edit, apart from coaches and managers updating their own team.</li>
              <li>Set someone&apos;s roles, and when each one ends, on their profile under Account and access.</li>
            </ul>
          </section>
          <section className={card}>
            <h2 className="font-bold">Recent changes</h2>
            {(accessLog ?? []).length === 0 ? <p className="mt-2 text-sm text-club-900/60">No changes yet. Every change shows here with who made it.</p> : (
              <ul className="mt-2 divide-y divide-club-900/10 text-sm">
                {accessLog.slice(0, 8).map((l, i) => <li key={i} className="py-2">{l.text}<span className="block text-xs text-club-900/50">{l.by}, {fmt(l.date)}</span></li>)}
              </ul>
            )}
          </section>
        </aside>
      </div>
      <PreviewNote>These settings are saved in this browser only. In the real system they apply to every login straight away.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="roles"><Roles /></Gate>;
}
