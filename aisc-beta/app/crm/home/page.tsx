"use client";
import Link from "next/link";
import { useCrm } from "@/lib/crm/store";
import { childrenOf, has, isAdmin, teamsOf } from "@/lib/crm/perm";
import { attendance, dmy, findDuplicates } from "@/lib/crm/util";
import { splitList, TEAMS } from "@/lib/crm/schema";
import type { Member } from "@/lib/crm/types";
import { ToolsButton } from "@/components/crm/Tools";
import { Badge, Bars, MemberLink, btn, btnLight, card, fmt, fullName } from "@/components/crm/ui";

function Stat({ label, value, href, tone }: { label: string; value: React.ReactNode; href?: string; tone?: "red" }) {
  const body = (
    <div className={`${card} h-full transition ${href ? "hover:border-club-700" : ""}`}>
      <p className="text-sm text-club-900/60">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold tabular-nums [font-family:var(--font-archivo)] ${tone === "red" ? "text-accent-600" : ""}`}>{value}</p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function MyHockey({ m }: { m: Member }) {
  const { sessions, issues, members } = useCrm();
  const a = attendance(m, sessions);
  const gear = issues.filter((i) => i.memberId === m.id && !i.returned);
  const mates = members.filter((x) => x.f.team === m.f.team && x.id !== m.id && x.f.loginRole === "Player");
  return (
    <div className="grid gap-4 md:grid-cols-3 [&>*]:min-w-0">
      <div className={card}>
        <p className="text-sm text-club-900/60">Team</p>
        <p className="mt-1 text-lg font-bold">{m.f.team || "Not in a team yet"}</p>
        {m.f.position && <p className="text-sm text-club-900/60">{m.f.position}{m.f.shirtNumber && ` · #${m.f.shirtNumber}`}</p>}
      </div>
      <div className={card}>
        <p className="text-sm text-club-900/60">2026 training attendance</p>
        <p className="mt-1 text-lg font-bold">{a.pct === null ? "No sessions yet" : `${a.pct}% (${a.came} of ${a.of})`}</p>
      </div>
      <div className={card}>
        <p className="text-sm text-club-900/60">2027 fees</p>
        <p className="mt-1 text-lg font-bold">{m.f.feesPaid === "Yes" ? <span className="text-club-700">Paid</span> : m.f.feesPaid === "No" ? <span className="text-accent-600">Owing</span> : "Not recorded"}</p>
        {gear.length > 0 && <p className="mt-1 text-sm text-club-900/60">Gear on loan: {gear.map((g) => g.item).join(", ")}</p>}
      </div>
      {mates.length > 0 && (
        <div className={`${card} md:col-span-3`}>
          <p className="mb-2 font-bold">Teammates</p>
          <p className="text-sm text-club-900/70">{mates.map((x) => fullName(x)).join(" · ")}</p>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-10"><h2 className="mb-4 text-lg font-bold">{title}</h2>{children}</section>;
}

export default function Home() {
  const { user, members, sessions, issues, outbox } = useCrm();
  if (!user) return null;
  const admin = isAdmin(user);
  const myTeams = teamsOf(user);
  const kids = childrenOf(user, members);
  const active = members.filter((m) => m.f.status === "Active");

  const recent = members.flatMap((m) => m.history.filter((h) => h.by).map((h) => ({ ...h, m }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return (
    <>
      {/* Same columns as the stat tiles below, so the Tools button is exactly one tile wide. */}
      <div className="mb-8 grid grid-cols-2 items-center gap-3 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-4">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl [font-family:var(--font-archivo)]">Dashboard</h1>
          <p className="mt-1 hidden text-club-900/60 lg:block">Kia ora {user.f.preferredName || user.f.firstName}. Here&apos;s what matters for you today.</p>
        </div>
        <ToolsButton big />
        <p className="col-span-2 text-club-900/60 lg:hidden">Kia ora {user.f.preferredName || user.f.firstName}. Here&apos;s what matters for you today.</p>
      </div>

      {admin && (
        <Section title="Club at a glance">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Stat label="Active members" value={active.length} href="/crm/members/" />
            <Stat label="New for 2027" value={members.filter((m) => splitList(m.f.tags).includes("New for 2027")).length} href="/crm/members/?tag=New%20for%202027" />
            <Stat label="Fees owing" value={members.filter((m) => m.f.feesPaid === "No").length} href="/crm/members/?fees=No" tone="red" />
            <Stat label="Kit out on loan" value={issues.filter((i) => !i.returned).length} href="/crm/uniforms/" />
            <Stat label="Possible duplicates" value={findDuplicates(members).length} href="/crm/duplicates/" tone="red" />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <div className={card}>
              <p className="mb-3 font-bold">Players per team</p>
              <Bars rows={TEAMS.map((t) => ({ label: t, value: members.filter((m) => m.f.team === t && m.f.loginRole === "Player").length }))} />
            </div>
            <div className={card}>
              <p className="mb-3 font-bold">Recent changes</p>
              {recent.length === 0 ? <p className="text-sm text-club-900/60">Changes you make (edits, merges, team moves) show up here.</p> : (
                <ul className="divide-y divide-club-900/10 text-sm">
                  {recent.map((h, i) => <li key={i} className="py-2"><MemberLink m={h.m} />: {h.text} <span className="text-club-900/50">· {h.by}, {fmt(h.date)}</span></li>)}
                </ul>
              )}
            </div>
          </div>
        </Section>
      )}

      {myTeams.map((t) => {
        const squad = members.filter((m) => m.f.team === t && m.f.loginRole === "Player");
        const last = sessions.filter((s) => s.team === t).sort((a, b) => b.date.localeCompare(a.date))[0];
        return (
          <Section key={t} title={`${t}: your squad`}>
            <div className="mb-4 flex flex-wrap gap-2">
              <Link href={`/crm/attendance/?team=${encodeURIComponent(t)}&new=1`} className={btn}>Take attendance</Link>
              <Link href={`/crm/messages/?team=${encodeURIComponent(t)}`} className={btnLight}>Message the team</Link>
              <Link href="/crm/teams/" className={btnLight}>Team Builder</Link>
              {has(user, "Manager") && <Link href="/crm/uniforms/" className={btnLight}>Uniforms</Link>}
            </div>
            <div className="overflow-x-auto rounded-2xl border border-club-900/10 bg-white">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-mist text-left text-xs uppercase tracking-wide text-club-900/60"><tr><th className="px-4 py-2">Player</th><th className="px-4 py-2">Position</th><th className="px-4 py-2">Attendance</th><th className="px-4 py-2">Notes</th></tr></thead>
                <tbody className="divide-y divide-club-900/10">
                  {squad.map((m) => {
                    const a = attendance(m, sessions);
                    return (
                      <tr key={m.id}>
                        <td className="px-4 py-2"><MemberLink m={m} /></td>
                        <td className="px-4 py-2">{m.f.position}{m.f.shirtNumber && ` #${m.f.shirtNumber}`}</td>
                        <td className="px-4 py-2 tabular-nums">{a.pct === null ? "–" : `${a.pct}%`}</td>
                        <td className="px-4 py-2 space-x-1">
                          {m.f.medical && <Badge tone="red">Medical alert</Badge>}
                          {last && !last.present.includes(m.id) && <Badge tone="grey">Missed last session</Badge>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {outbox.filter((o) => o.to === t).length > 0 && <p className="mt-3 text-sm text-club-900/60">You&apos;ve drafted {outbox.filter((o) => o.to === t).length} message(s) to this team.</p>}
          </Section>
        );
      })}

      {has(user, "Player") && <Section title="My hockey"><MyHockey m={user} /></Section>}

      {kids.length > 0 && (
        <Section title="My children">
          {kids.map((k) => (
            <div key={k.id} className="mb-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">{fullName(k)}</p>
                <div className="flex gap-2">
                  <Link href={`/crm/member/?id=${k.id}`} className={btnLight}>Profile and medical</Link>
                  <Link href={`/crm/member/?id=${k.id}&tab=card`} className={btnLight}>Member card</Link>
                </div>
              </div>
              <MyHockey m={k} />
            </div>
          ))}
        </Section>
      )}

      {has(user, "Non-player (volunteer)", "Coach", "Manager") && (
        <Section title="Volunteer checks">
          <div className="grid gap-4 sm:grid-cols-3 [&>*]:min-w-0">
            <div className={card}><p className="text-sm text-club-900/60">Volunteer roles</p><p className="mt-1 font-bold">{user.f.volunteerRoles || (myTeams.length ? `${user.f.loginRole}, ${myTeams[0]}` : "None recorded")}</p></div>
            <Check label="Police vet" date={user.f.policeVet} years={3} />
            <Check label="First aid" date={user.f.firstAid} expiry />
          </div>
        </Section>
      )}

      {has(user, "Life Member") && (
        <Section title="Life membership">
          <div className={`${card} border-amber-300 bg-amber-50`}>
            <p className="text-lg font-bold">Life Member{user.f.lifeYear && ` since ${user.f.lifeYear}`}</p>
            <p className="mt-1 text-sm text-club-900/70">Thank you for everything you&apos;ve given AISC{user.f.memberSince && ` since ${user.f.memberSince}`}. Your member card shows your life membership at every club event.</p>
            <Link href="/crm/member/?id=me&tab=card" className={`${btn} mt-4`}>Open my member card</Link>
          </div>
        </Section>
      )}

      {has(user, "Associate/Affiliate Member") && (
        <Section title="Your membership">
          <div className={card}>
            <p className="font-bold">{user.f.membershipType || "Associate member"}</p>
            <p className="mt-1 text-sm text-club-900/70">Associate membership is NZ$25 a year and keeps you connected to club news, events and the AGM.</p>
            <Link href="/crm/member/?id=me&tab=card" className={`${btn} mt-4`}>Open my member card</Link>
          </div>
        </Section>
      )}

      <div className="flex flex-wrap gap-2">
        <Link href="/crm/photos/" className={btnLight}>Photos</Link>
        <Link href="/crm/files/" className={btnLight}>Documents</Link>
        <Link href="/crm/member/?id=me" className={btnLight}>Update my details</Link>
        <Link href="/crm/member/?id=me&tab=card" className={btnLight}>My member card</Link>
      </div>
    </>
  );
}

function Check({ label, date, years, expiry }: { label: string; date?: string; years?: number; expiry?: boolean }) {
  const d = dmy(date);
  let state: { text: string; tone: "green" | "red" | "grey" } = { text: "Not recorded", tone: "grey" };
  if (d) {
    const due = expiry ? d : new Date(d.getFullYear() + (years ?? 3), d.getMonth(), d.getDate());
    const ok = due > new Date();
    state = { text: `${ok ? "Valid until" : "Expired"} ${due.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" })}`, tone: ok ? "green" : "red" };
  }
  return <div className={card}><p className="text-sm text-club-900/60">{label}</p><p className="mt-1"><Badge tone={state.tone}>{state.text}</Badge></p></div>;
}
