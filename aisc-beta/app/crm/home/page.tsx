"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { canUse, childrenOf, has, rolesOf, teamsOf } from "@/lib/crm/perm";
import { alertsFor } from "@/lib/crm/alerts";
import { attendance, dmy } from "@/lib/crm/util";
import { splitList, TEAMS, isPlayer, PLAYER_ROLES } from "@/lib/crm/schema";
import type { Member } from "@/lib/crm/types";
import { ASSOCIATE_FEE, events, keyDates, posts, results, teams, thisWeekend } from "@/lib/data";
import LineupCard from "@/components/crm/LineupCard";
import { Badge, Bars, MemberLink, btn, btnLight, card, fmt, fullName } from "@/components/crm/ui";

/* ---------- Role tabs ---------- */

const VIEWS: { role: string; slug: string; label: string }[] = [
  { role: "Admin", slug: "admin", label: "Admin" },
  { role: "Executive", slug: "executive", label: "Executive" },
  { role: "Manager", slug: "manager", label: "Manager" },
  { role: "Coach", slug: "coach", label: "Coach" },
  { role: "Non-playing member (volunteer)", slug: "volunteer", label: "Non-playing member" },
  { role: "Associate member", slug: "associate", label: "Associate member" },
  { role: "Life Member", slug: "life", label: "Life Member" },
  { role: "Parent", slug: "parent", label: "Parent" },
  { role: "Player", slug: "player", label: "Player" },
  { role: "Youth player", slug: "youth", label: "Youth player" },
  { role: "Junior player", slug: "junior", label: "Junior player" },
];
const storeKey = (id: string) => `aisc-crm-dash-${id}`;

export default function Home() {
  const { user } = useCrm();
  const [view, setView] = useState<string | null>(null);
  const mine = user ? VIEWS.filter((v) => rolesOf(user).includes(v.role)) : [];
  const ids = mine.map((v) => v.slug).join(",");

  // Opens on ?view=, else the last tab used, else the person's main role.
  useEffect(() => {
    if (!user) return;
    const ok = ids.split(",");
    let pick: string | null = new URLSearchParams(window.location.search).get("view");
    if (!pick || !ok.includes(pick)) { try { pick = localStorage.getItem(storeKey(user.id)); } catch { pick = null; } }
    if (!pick || !ok.includes(pick)) pick = VIEWS.find((v) => v.role === user.f.loginRole && ok.includes(v.slug))?.slug ?? ok[0] ?? null;
    setView(pick);
  }, [user, ids]);

  if (!user) return null;
  const choose = (slug: string) => { setView(slug); try { localStorage.setItem(storeKey(user.id), slug); } catch {} };
  const active = mine.find((v) => v.slug === view) ?? mine[0];
  const name = user.f.preferredName || user.f.firstName;
  const today = new Date().toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/50">{today}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl [font-family:var(--font-archivo)]">Kia ora {name}</h1>
          <p className="mt-1 text-club-900/60">{active ? blurb[active.slug] : "Your login doesn't have a role yet. Ask a club admin to add one."}</p>
        </div>
        {mine.length > 1 && (
          <div role="tablist" aria-label="Your dashboards" className="thin-scroll-light flex max-w-full gap-1 overflow-x-auto rounded-xl border border-club-900/10 bg-white p-1">
            {mine.map((v) => {
              const on = v.slug === active?.slug;
              return (
                <button key={v.slug} type="button" role="tab" aria-selected={on} onClick={() => choose(v.slug)}
                  className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${on ? "bg-club-900 text-white" : "text-club-900/70 hover:bg-mist hover:text-club-900"}`}>
                  {v.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div role={mine.length > 1 ? "tabpanel" : undefined} aria-label={active ? `${active.label} dashboard` : undefined}>
        {active?.slug === "admin" && <AdminDash />}
        {active?.slug === "executive" && <ExecDash u={user} />}
        {(active?.slug === "coach" || active?.slug === "manager") && <TeamDash u={user} manager={active.slug === "manager"} />}
        {(active?.slug === "player" || active?.slug === "youth" || active?.slug === "junior") && <PlayerDash m={user} />}
        {active?.slug === "parent" && <ParentDash u={user} />}
        {active?.slug === "volunteer" && <VolunteerDash u={user} />}
        {active?.slug === "life" && <LifeDash u={user} />}
        {active?.slug === "associate" && <AssociateDash u={user} />}
      </div>
    </>
  );
}

const blurb: Record<string, string> = {
  admin: "The whole club at a glance: members, fees, sign-ups and what needs a look.",
  executive: "The club at a glance for the committee: members, fees, events and committee papers.",
  coach: "Your team: the next game, training, who's turning up and who's available.",
  manager: "Your team: games, training, availability, and the kit that's out.",
  player: "Your games, training, fees and gear, plus news from the club.",
  youth: "Your games, training, fees and gear, plus news from the club.",
  junior: "Your games, training and gear, plus news from the club.",
  parent: "Each of your children: next games, training, attendance and fees.",
  volunteer: "Your jobs and what's coming up at the club.",
  life: "Club news and events, and your life membership card.",
  associate: "Club news and events, and your membership card.",
};

/* ---------- Building blocks ---------- */

const ICONS = {
  people: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
  money: "M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10v4m12-4v4",
  plus: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 11-5.7M19 14v6m-3-3h6",
  shirt: "M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z",
  calendar: "M8 3v3m8-3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  check: "M8 3v3m8-3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm4 9 2 2 4-4",
  alert: "M12 4 2.5 20h19L12 4zm0 6v4m0 3h.01",
  ball: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  heart: "M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z",
  shield: "M12 3 4 6v6c0 4.4 3.4 8 8 9 4.6-1 8-4.6 8-9V6l-8-3z",
};
type Tone = "green" | "red" | "gold" | "grey";
const tint: Record<Tone, string> = { green: "bg-club-100 text-club-800", red: "bg-red-50 text-accent-500", gold: "bg-amber-100 text-amber-700", grey: "bg-black/5 text-club-900/70" };
const noteTone: Record<Tone, string> = { green: "text-club-700", red: "text-accent-500", gold: "text-amber-700", grey: "text-club-900/50" };

function Svg({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

function StatCard({ icon, label, value, note, tone = "green", href }: { icon: string; label: string; value: React.ReactNode; note?: string; tone?: Tone; href?: string }) {
  const body = (
    <div className={`${card} h-full transition ${href ? "hover:border-club-700 hover:shadow-sm" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tint[tone]}`}><Svg d={icon} /></span>
        {note && <span className={`text-right text-xs font-semibold ${noteTone[tone]}`}>{note}</span>}
      </div>
      <p className="mt-4 text-3xl font-extrabold tabular-nums [font-family:var(--font-archivo)]">{value}</p>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-club-900/55">{label}</p>
    </div>
  );
  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}

function Panel({ title, action, children, className = "" }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`${card} min-w-0 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/70">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
const panelLink = "text-xs font-semibold text-club-700 hover:underline";

const DONUT = ["#0b4a2b", "#1a8a4c", "#c8102e", "#d99a00", "#7fb89a", "#8e0e16", "#5b6b62", "#b8d8c4"];
function Donut({ rows }: { rows: { label: string; value: number }[] }) {
  const total = rows.reduce((a, r) => a + r.value, 0) || 1;
  const R = 40, C = 2 * Math.PI * R;
  let off = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col 2xl:flex-row">
      <svg viewBox="0 0 100 100" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="Members by role">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#f2f7f3" strokeWidth="14" />
        {rows.map((r, i) => {
          const len = (r.value / total) * C;
          const el = <circle key={r.label} cx="50" cy="50" r={R} fill="none" stroke={DONUT[i % DONUT.length]} strokeWidth="14" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />;
          off += len;
          return el;
        })}
      </svg>
      <ul className="w-full min-w-0 space-y-1.5 text-sm">
        {rows.map((r, i) => (
          <li key={r.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: DONUT[i % DONUT.length] }} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-club-900/75">{r.label}</span>
            <span className="font-semibold tabular-nums">{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const teamOf = (name?: string) => teams.find((t) => t.name === name);
const gameFor = (name?: string) => { const t = teamOf(name); return t ? thisWeekend.find((g) => g.team === t.slug) : undefined; };
const resultFor = (name?: string) => { const t = teamOf(name); return t ? results.find((r) => r.team === t.slug) : undefined; };
const shortDate = (iso: string) => fmt(iso, { weekday: "short", day: "numeric", month: "short" });

function GameRow({ teamName, showTeam }: { teamName: string; showTeam?: boolean }) {
  const g = gameFor(teamName);
  if (!g) return null;
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="w-16 shrink-0 text-xs font-semibold tabular-nums text-club-900/60">{g.time}</span>
      <span className={`h-2 w-2 shrink-0 rounded-full ${g.home ? "bg-club-700" : "bg-accent-400"}`} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{showTeam ? teamName : `v ${g.opponent}`}</span>
        <span className="block truncate text-xs text-club-900/55">{showTeam && `v ${g.opponent} · `}{shortDate(g.date)} · {g.venue}</span>
      </span>
      <Badge tone={g.home ? "green" : "red"}>{g.home ? "HOME" : "AWAY"}</Badge>
    </li>
  );
}

function NextGame({ teamName }: { teamName?: string }) {
  const g = gameFor(teamName), r = resultFor(teamName), t = teamOf(teamName);
  if (!teamName) return <p className="text-sm text-club-900/60">Not in a team yet. An admin or coach will add you to one.</p>;
  return (
    <div className="space-y-4">
      {g ? (
        <div className="rounded-xl bg-mist p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/55">Next game</p>
            <Badge tone={g.home ? "green" : "red"}>{g.home ? "HOME" : "AWAY"}</Badge>
          </div>
          <p className="mt-2 text-lg font-bold">v {g.opponent}</p>
          <p className="text-sm text-club-900/70">{shortDate(g.date)}, {g.time}</p>
          <p className="text-sm text-club-900/70">{g.venue}</p>
        </div>
      ) : <p className="text-sm text-club-900/60">No game in the draw yet for {teamName}.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/55">Training</p>
          <p className="mt-1 text-sm font-semibold">{t?.training ?? "Check with the team"}</p>
        </div>
        {r && (
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/55">Last result</p>
            <p className="mt-1 text-sm font-semibold">
              {r.us > r.them ? "Won" : r.us < r.them ? "Lost" : "Drew"} {r.us}–{r.them} v {r.opponent}
            </p>
          </div>
        )}
      </div>
      {t && <Link href={`/teams/${t.slug}/`} className={panelLink}>Team page, draw and ladder →</Link>}
    </div>
  );
}

function News({ n = 3 }: { n?: number }) {
  const list = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
  return (
    <ul className="divide-y divide-club-900/10">
      {list.map((p) => (
        <li key={p.slug} className="py-2.5">
          <Link href={`/news/${p.slug}/`} className="block text-sm font-semibold hover:text-club-700 hover:underline">{p.title}</Link>
          <span className="text-xs text-club-900/55">{fmt(p.date)} · {p.category}</span>
        </li>
      ))}
    </ul>
  );
}

function Coming() {
  const up = events.filter((e) => e.upcoming);
  return (
    <ul className="divide-y divide-club-900/10">
      {keyDates.map((k) => (
        <li key={k.label} className="flex gap-3 py-2.5 text-sm">
          <span className="w-24 shrink-0 font-semibold tabular-nums text-club-900/65">{k.date}</span>
          <span>{k.label}</span>
        </li>
      ))}
      {up.map((e) => (
        <li key={e.title} className="flex gap-3 py-2.5 text-sm">
          <span className="w-24 shrink-0 font-semibold text-club-900/65">{fmt(e.date, { month: "short", year: "numeric" })}</span>
          <span><Link href="/events/" className="font-semibold hover:underline">{e.title}</Link><span className="block text-xs text-club-900/55">{e.when}</span></span>
        </li>
      ))}
    </ul>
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
  return <div className="flex items-center justify-between gap-3 py-2.5"><span className="text-sm font-semibold">{label}</span><Badge tone={state.tone}>{state.text}</Badge></div>;
}

function Alerts({ u }: { u: Member }) {
  const { members, issues, signups } = useCrm();
  const list = alertsFor(u, members, issues, signups.filter((x) => x.status === "new").length);
  const dot = { red: "bg-accent-400", gold: "bg-amber-500", grey: "bg-club-900/30" };
  if (!list.length) return <p className="text-sm text-club-900/60">Nothing needs you right now.</p>;
  return (
    <ul className="divide-y divide-club-900/10">
      {list.map((a) => {
        const body = <><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot[a.tone]}`} aria-hidden="true" /><span>{a.text}</span></>;
        return <li key={a.id}>{a.href ? <Link href={a.href} className="flex gap-3 py-2.5 text-sm hover:text-club-700">{body}</Link> : <p className="flex gap-3 py-2.5 text-sm">{body}</p>}</li>;
      })}
    </ul>
  );
}

const feesText = (m: Member) => (m.f.feesPaid === "Yes" ? "Paid" : m.f.feesPaid === "No" ? "Owing" : "Not recorded");
const feesTone = (m: Member): Tone => (m.f.feesPaid === "Yes" ? "green" : m.f.feesPaid === "No" ? "red" : "grey");

/* ---------- Admin ---------- */

function AdminDash() {
  const { user, members, issues, outbox, sessions } = useCrm();
  if (!user) return null;
  const active = members.filter((m) => m.f.status === "Active");
  const isNew = (m: Member) => splitList(m.f.tags).includes("New for 2027");
  const fresh = members.filter(isNew);
  const players = active.filter((m) => rolesOf(m).some((r) => PLAYER_ROLES.includes(r)));
  const paid = players.filter((m) => m.f.feesPaid === "Yes").length;
  const owing = members.filter((m) => m.f.feesPaid === "No").length;
  const roleRows = VIEWS.map((v) => ({ label: v.label, value: active.filter((m) => rolesOf(m).includes(v.role)).length })).filter((r) => r.value > 0);
  const activity = [
    ...members.flatMap((m) => m.history.filter((h) => h.by).map((h) => ({ date: h.date, node: <><MemberLink m={m} />: {h.text}</>, by: h.by }))),
    ...outbox.map((o) => ({ date: o.date.slice(0, 10), node: <>Message to {o.to}: {o.subject}</>, by: o.from })),
    ...[...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((s) => ({ date: s.date, node: <>{s.kind} register for {s.team}: {s.present.length} there</>, by: "Team staff" })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={ICONS.people} label="Active members" value={active.length} note={`+${fresh.length} new for 2027`} href="/crm/members/" />
        <StatCard icon={ICONS.money} label="Players paid 2027" value={`${paid} of ${players.length}`} note={players.length ? `${Math.round((paid / players.length) * 100)}% paid` : undefined} href="/crm/members/?fees=Yes" />
        <StatCard icon={ICONS.alert} label="Fees owing" value={owing} note="Send a reminder" tone="red" href="/crm/members/?fees=No" />
        <StatCard icon={ICONS.plus} label="New sign-ups" value={fresh.length} note={`${fresh.filter((m) => !m.f.team).length} not in a team`} tone="gold" href="/crm/members/?tag=New%20for%202027" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Players per team" className="lg:col-span-2" action={<Link href="/crm/teams/" className={panelLink}>Team Builder →</Link>}>
          <Bars rows={TEAMS.map((t) => ({ label: t, value: members.filter((m) => m.f.team === t && isPlayer(m)).length }))} />
        </Panel>
        <Panel title="Members by role"><Donut rows={roleRows} /></Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Round 1 games" action={<Link href="/draw/" className={panelLink}>Full draw →</Link>}>
          <ul className="divide-y divide-club-900/10">{teams.filter((t) => gameFor(t.name)).map((t) => <GameRow key={t.slug} teamName={t.name} showTeam />)}</ul>
        </Panel>
        <Panel title="Recent activity">
          {activity.length === 0 ? <p className="text-sm text-club-900/60">Changes people make (edits, merges, team moves, messages) show up here.</p> : (
            <ul className="divide-y divide-club-900/10">
              {activity.map((a, i) => <li key={i} className="py-2.5 text-sm">{a.node}<span className="block text-xs text-club-900/50">{a.by}, {fmt(a.date)}</span></li>)}
            </ul>
          )}
        </Panel>
        <Panel title="Needs attention"><Alerts u={user} /></Panel>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={ICONS.shirt} label="Kit out on loan" value={issues.filter((i) => !i.returned).length} href="/crm/uniforms/" tone="grey" />
        <StatCard icon={ICONS.people} label="Coaches" value={active.filter((m) => has(m, "Coach")).length} tone="grey" href="/crm/members/?role=Coach" />
        <StatCard icon={ICONS.shield} label="Non-playing members" value={active.filter((m) => has(m, "Non-playing member (volunteer)")).length} tone="grey" href="/crm/members/?role=Non-playing%20member%20(volunteer)" />
        <StatCard icon={ICONS.star} label="Life members" value={members.filter((m) => has(m, "Life Member")).length} tone="gold" href="/crm/members/?role=Life%20Member" />
      </div>
    </div>
  );
}

/* ---------- Executive ---------- */

function ExecDash({ u }: { u: Member }) {
  const { members } = useCrm();
  const active = members.filter((m) => m.f.status === "Active");
  const fresh = members.filter((m) => splitList(m.f.tags).includes("New for 2027"));
  const assoc = members.filter((m) => rolesOf(m).includes("Associate member") || /associate|affiliate/i.test(m.f.membershipType ?? ""));
  const assocPaid = assoc.filter((m) => m.f.feesPaid === "Yes");
  const owing = members.filter((m) => m.f.feesPaid === "No").length;
  const roleRows = VIEWS.map((v) => ({ label: v.label, value: active.filter((m) => rolesOf(m).includes(v.role)).length })).filter((r) => r.value > 0);
  const can = (a: Parameters<typeof canUse>[1]) => canUse(u, a);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={ICONS.people} label="Active members" value={active.length} note={`+${fresh.length} new for 2027`} href={can("members") ? "/crm/members/" : undefined} />
        <StatCard icon={ICONS.money} label="Associate fees paid" value={`${assocPaid.length} of ${assoc.length}`} note={`$${assocPaid.length * ASSOCIATE_FEE} collected`} href={can("fees") ? "/crm/fees/" : undefined} />
        <StatCard icon={ICONS.alert} label="Fees owing (all members)" value={owing} tone="red" href={can("members") ? "/crm/members/?fees=No" : undefined} />
        <StatCard icon={ICONS.plus} label="New sign-ups" value={fresh.length} tone="gold" href={can("members") ? "/crm/members/?tag=New%20for%202027" : undefined} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Members by role"><Donut rows={roleRows} /></Panel>
        <Panel title="Coming up"><Coming /></Panel>
        <Panel title="Committee tools">
          <ul className="space-y-3 text-sm">
            {can("files") && <li><Link href="/crm/files/" className="font-semibold hover:underline">Committee folders</Link><span className="block text-xs text-club-900/55">Minutes, finances and committee papers</span></li>}
            {can("fees") && <li><Link href="/crm/fees/" className="font-semibold hover:underline">Membership fees</Link><span className="block text-xs text-club-900/55">Record associate fee payments</span></li>}
            {can("reports") && <li><Link href="/crm/reports/" className="font-semibold hover:underline">Reports</Link><span className="block text-xs text-club-900/55">The club in numbers</span></li>}
            {can("messages") && <li><Link href="/crm/messages/" className="font-semibold hover:underline">Messages</Link><span className="block text-xs text-club-900/55">Write to the members</span></li>}
            {can("members") && <li><Link href="/crm/members/" className="font-semibold hover:underline">Members</Link><span className="block text-xs text-club-900/55">Look up anyone in the club</span></li>}
          </ul>
        </Panel>
      </div>
      <Panel title="Club news" action={<Link href="/news/" className={panelLink}>All news →</Link>}><News n={4} /></Panel>
    </div>
  );
}

/* ---------- Coach and Manager ---------- */

function TeamDash({ u, manager }: { u: Member; manager: boolean }) {
  const mine = teamsOf(u);
  const [pick, setPick] = useState("");
  const t = mine.includes(pick) ? pick : mine[0];
  return (
    <div className="space-y-4">
      {mine.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Your teams" data-team-tabs>
          <span className="mr-1 text-sm font-semibold">Your teams</span>
          {mine.map((x) => (
            <button key={x} type="button" aria-pressed={x === t} onClick={() => setPick(x)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold ${x === t ? "border-club-900 bg-club-900 text-white" : "border-club-900/15 bg-white hover:border-club-700"}`}>{x}</button>
          ))}
        </div>
      )}
      <OneTeam key={t} t={t} manager={manager} />
    </div>
  );
}

function OneTeam({ t, manager }: { t?: string; manager: boolean }) {
  const { members, sessions, issues, outbox } = useCrm();
  if (!t) return <div className={card}><p className="font-bold">No team yet</p><p className="mt-1 text-sm text-club-900/70">An admin needs to put you on a team before your team dashboard fills in.</p></div>;
  const squad = members.filter((m) => m.f.team === t && isPlayer(m));
  const mine = sessions.filter((s) => s.team === t).sort((a, b) => b.date.localeCompare(a.date));
  const last = mine[0];
  const avg = mine.length ? Math.round(mine.reduce((a, s) => a + s.present.length, 0) / mine.length / Math.max(1, squad.length) * 100) : null;
  const missed = last ? squad.filter((m) => !last.present.includes(m.id)) : [];
  const gear = issues.filter((i) => !i.returned && squad.some((m) => m.id === i.memberId));
  const needKit = squad.filter((m) => splitList(m.f.tags).includes("Needs uniform"));
  const medical = squad.filter((m) => m.f.medical);
  const enc = encodeURIComponent(t);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Link href={`/crm/attendance/?team=${enc}&new=1`} className={btn}>Take attendance</Link>
        <Link href={`/crm/messages/?team=${enc}`} className={btnLight}>Message the team</Link>
        <Link href="/crm/teams/" className={btnLight}>Team Builder</Link>
        {manager && <Link href="/crm/uniforms/" className={btnLight}>Uniforms and gear</Link>}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={ICONS.people} label={`${t} squad`} value={squad.length} note={medical.length ? `${medical.length} medical alert${medical.length > 1 ? "s" : ""}` : undefined} tone={medical.length ? "red" : "green"} href={`/crm/members/?team=${enc}`} />
        <StatCard icon={ICONS.check} label="Last session" value={last ? `${last.present.length} of ${squad.length}` : "–"} note={last ? fmt(last.date, { day: "numeric", month: "short" }) : undefined} tone="green" href={`/crm/attendance/?team=${enc}`} />
        <StatCard icon={ICONS.calendar} label="Season attendance" value={avg === null ? "–" : `${avg}%`} note={`${mine.length} sessions`} tone="grey" />
        {manager
          ? <StatCard icon={ICONS.shirt} label="Gear out" value={gear.length} note={needKit.length ? `${needKit.length} need a uniform` : "Everyone has kit"} tone={needKit.length ? "gold" : "green"} href="/crm/uniforms/" />
          : <StatCard icon={ICONS.alert} label="Missed last session" value={missed.length} note={missed.length ? "Check in with them" : "Full house"} tone={missed.length ? "red" : "green"} />}
      </div>

      <LineupCard team={t} staff />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Games and training"><NextGame teamName={t} /></Panel>
        <Panel title="Squad availability" className="lg:col-span-2">
          <div className="thin-scroll-light -mx-5 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="text-left text-[11px] uppercase tracking-[0.12em] text-club-900/55"><tr><th className="px-5 py-2">Player</th><th className="px-5 py-2">Position</th><th className="px-5 py-2">Attendance</th><th className="px-5 py-2">Status</th></tr></thead>
              <tbody className="divide-y divide-club-900/10">
                {squad.map((m) => {
                  const a = attendance(m, sessions);
                  const away = last && !last.present.includes(m.id);
                  return (
                    <tr key={m.id}>
                      <td className="px-5 py-2"><MemberLink m={m} /></td>
                      <td className="px-5 py-2">{m.f.position}{m.f.shirtNumber && ` #${m.f.shirtNumber}`}</td>
                      <td className="px-5 py-2 tabular-nums">{a.pct === null ? "–" : `${a.pct}%`}</td>
                      <td className="space-x-1 px-5 py-2">
                        {m.f.medical && <Badge tone="red">Medical alert</Badge>}
                        {m.f.photoConsent === "No" ? <Badge tone="gold">No photos</Badge> : !m.f.photoConsent && <Badge tone="grey">Photo consent not answered</Badge>}
                        {away ? <Badge tone="grey">Missed last session</Badge> : <Badge tone="green">Available</Badge>}
                        {manager && splitList(m.f.tags).includes("Needs uniform") && <Badge tone="gold">Needs uniform</Badge>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {outbox.filter((o) => o.to === t).length > 0 && <p className="mt-3 text-sm text-club-900/60">You&apos;ve drafted {outbox.filter((o) => o.to === t).length} message(s) to this team.</p>}
        </Panel>
      </div>

      {manager && (
        <Panel title="Kit on loan to the squad" action={<Link href="/crm/uniforms/" className={panelLink}>Uniforms and gear →</Link>}>
          {gear.length === 0 ? <p className="text-sm text-club-900/60">No kit out right now.</p> : (
            <Bars rows={Object.entries(gear.reduce<Record<string, number>>((a, i) => { a[i.item] = (a[i.item] ?? 0) + 1; return a; }, {})).map(([label, value]) => ({ label, value }))} />
          )}
        </Panel>
      )}
    </div>
  );
}

/* ---------- Player ---------- */

function PlayerCards({ m, compact }: { m: Member; compact?: boolean }) {
  const { sessions, issues } = useCrm();
  const a = attendance(m, sessions);
  const gear = issues.filter((i) => i.memberId === m.id && !i.returned);
  const g = gameFor(m.f.team);
  return (
    <div className={`grid grid-cols-2 gap-3 ${compact ? "sm:grid-cols-3" : "lg:grid-cols-4"}`}>
      {!compact && <StatCard icon={ICONS.ball} label="Next game" value={g ? shortDate(g.date) : "–"} note={g ? `${g.time}, ${g.home ? "home" : "away"}` : undefined} tone="green" />}
      <StatCard icon={ICONS.check} label="Training attendance" value={a.pct === null || a.came === 0 ? "–" : `${a.pct}%`} note={a.came ? `${a.came} of ${a.of} in 2026` : "None recorded yet"} tone="grey" />
      <StatCard icon={ICONS.money} label="2027 fees" value={feesText(m)} tone={feesTone(m)} note={m.f.feesPaid === "No" ? "Please pay soon" : undefined} />
      <StatCard icon={ICONS.shirt} label="Gear on loan" value={gear.length} note={gear.length ? gear.map((x) => x.item).join(", ") : undefined} tone="grey" />
    </div>
  );
}

function PlayerDash({ m }: { m: Member }) {
  const { members } = useCrm();
  const mates = members.filter((x) => x.f.team === m.f.team && x.id !== m.id && isPlayer(x));
  return (
    <div className="space-y-4">
      <PlayerCards m={m} />
      <LineupCard team={m.f.team} highlight={m.id} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={m.f.team || "My team"}>
          {m.f.position && <p className="-mt-2 mb-3 text-sm text-club-900/60">{m.f.position}{m.f.shirtNumber && ` · #${m.f.shirtNumber}`}</p>}
          <NextGame teamName={m.f.team} />
        </Panel>
        <Panel title="Club news" action={<Link href="/news/" className={panelLink}>All news →</Link>}><News /></Panel>
        <Panel title="Coming up"><Coming /></Panel>
      </div>
      {mates.length > 0 && (
        <Panel title="Teammates">
          <ul className="flex flex-wrap gap-2">{mates.map((x) => <li key={x.id} className="rounded-full bg-mist px-3 py-1 text-sm">{fullName(x)}</li>)}</ul>
        </Panel>
      )}
    </div>
  );
}

/* ---------- Parent ---------- */

function ParentDash({ u }: { u: Member }) {
  const { members } = useCrm();
  const kids = childrenOf(u, members);
  if (!kids.length) return <div className={card}><p className="font-bold">No children linked yet</p><p className="mt-1 text-sm text-club-900/70">Ask a club admin to link your children to your login. Their games, training and fees then show here.</p></div>;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        {kids.map((k) => (
          <section key={k.id} className={`${card} min-w-0`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-lg font-bold">{fullName(k)}</p>
                <p className="text-sm text-club-900/60">{k.f.team || "Not in a team yet"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/crm/member/?id=${k.id}`} className={btnLight}>Profile and medical</Link>
                <Link href={`/crm/member/?id=${k.id}&tab=card`} className={btnLight}>Member card</Link>
              </div>
            </div>
            <PlayerCards m={k} compact />
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-mist px-4 py-3 text-sm" data-child-consent>
              <span className="font-semibold">Photo consent:</span>
              {k.f.photoConsent === "Yes" ? <Badge>Yes</Badge> : k.f.photoConsent === "No" ? <Badge tone="red">No photos</Badge> : <Badge tone="grey">Not answered</Badge>}
              <Link href={`/crm/member/?id=${k.id}`} className="ml-auto font-semibold text-club-700 hover:underline">Change</Link>
            </div>
            <div className="mt-4 rounded-xl border border-club-900/10 p-4"><NextGame teamName={k.f.team} /></div>
            <div className="mt-4"><LineupCard team={k.f.team} highlight={k.id} /></div>
          </section>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Club news" action={<Link href="/news/" className={panelLink}>All news →</Link>}><News /></Panel>
        <Panel title="Coming up"><Coming /></Panel>
      </div>
    </div>
  );
}

/* ---------- Volunteer ---------- */

function VolunteerDash({ u }: { u: Member }) {
  const jobs = splitList(u.f.volunteerRoles);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="My jobs">
          {jobs.length ? <ul className="flex flex-wrap gap-2">{jobs.map((j) => <li key={j}><Badge>{j}</Badge></li>)}</ul> : <p className="text-sm text-club-900/60">No jobs recorded yet. Tell a committee member what you&apos;d like to help with.</p>}
          <div className="mt-4 divide-y divide-club-900/10 border-t border-club-900/10">
            <Check label="Police vet" date={u.f.policeVet} years={3} />
            <Check label="First aid" date={u.f.firstAid} expiry />
          </div>
        </Panel>
        <Panel title="Coming up" className="lg:col-span-2"><Coming /></Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Club news" action={<Link href="/news/" className={panelLink}>All news →</Link>}><News /></Panel>
        <Panel title="Needs attention"><Alerts u={u} /></Panel>
      </div>
    </div>
  );
}

/* ---------- Life Member and Associate ---------- */

function MembershipCard({ u, life }: { u: Member; life?: boolean }) {
  return (
    <section className={`${card} ${life ? "border-amber-300 bg-amber-50" : ""}`}>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${life ? tint.gold : tint.green}`}><Svg d={life ? ICONS.star : ICONS.heart} /></span>
      {life ? (
        <>
          <p className="mt-4 text-lg font-bold">Life Member{u.f.lifeYear && ` since ${u.f.lifeYear}`}</p>
          <p className="mt-1 text-sm text-club-900/70">Thank you for everything you&apos;ve given AISC{u.f.memberSince && ` since ${u.f.memberSince}`}. Your member card shows your life membership at every club event.</p>
        </>
      ) : (
        <>
          <p className="mt-4 text-lg font-bold">{u.f.membershipType || "Associate member"}</p>
          <p className="mt-1 text-sm text-club-900/70">Associate membership is NZ${ASSOCIATE_FEE} a year and keeps you connected to club news, events and the AGM. The AGM notice is emailed to members before the meeting.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-mist p-3 text-sm" data-assoc-fee>
            <span className="font-semibold">2027 fee:</span>
            {u.f.feesPaid === "Yes"
              ? <Badge>{u.f.paymentMethod === "Waived" ? "Waived" : `Paid $${u.f.amountPaid || ASSOCIATE_FEE}`}</Badge>
              : <><Badge tone="red">Owing ${ASSOCIATE_FEE}</Badge><span className="text-club-900/60">The treasurer will send payment details.</span></>}
          </div>
        </>
      )}
      <Link href="/crm/member/?id=me&tab=card" className={`${btn} mt-4`}>Open my member card</Link>
    </section>
  );
}

function LifeDash({ u }: { u: Member }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <MembershipCard u={u} life />
      <Panel title="Club news" action={<Link href="/news/" className={panelLink}>All news →</Link>}><News n={4} /></Panel>
      <Panel title="Coming up"><Coming /></Panel>
    </div>
  );
}

function AssociateDash({ u }: { u: Member }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <MembershipCard u={u} />
      <Panel title="Club news" action={<Link href="/news/" className={panelLink}>All news →</Link>}><News n={4} /></Panel>
      <Panel title="Coming up"><Coming /></Panel>
    </div>
  );
}
