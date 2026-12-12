"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { teamsOf, wholeClub } from "@/lib/crm/perm";
import { TEAMS } from "@/lib/crm/schema";
import { attendance } from "@/lib/crm/util";
import { downloadTable } from "@/lib/crm/excel";
import type { Session } from "@/lib/crm/types";
import { Badge, Gate, H1, btn, btnLight, card, fmt, fullName, input, PreviewNote } from "@/components/crm/ui";

function Attendance() {
  const { user, members, sessions, saveSession } = useCrm();
  const sp = useSearchParams();
  const teams = wholeClub(user) ? [...TEAMS] : teamsOf(user);
  const [team, setTeam] = useState(sp.get("team") && teams.includes(sp.get("team")!) ? sp.get("team")! : teams[0] ?? "");
  const today = new Date().toISOString().slice(0, 10);
  const [edit, setEdit] = useState<Session | null>(sp.get("new") ? { id: `s${Date.now()}`, team, kind: "Training", date: today, present: [] } : null);

  const squad = useMemo(() => members.filter((m) => m.f.team === team && m.f.loginRole === "Player").sort((a, b) => a.f.firstName.localeCompare(b.f.firstName)), [members, team]);
  const list = sessions.filter((s) => s.team === team).sort((a, b) => b.date.localeCompare(a.date));

  if (!teams.length) return <div className={card}>You aren&apos;t set as the coach or manager of a team yet.</div>;

  if (edit) {
    const toggle = (id: string) => setEdit({ ...edit, present: edit.present.includes(id) ? edit.present.filter((x) => x !== id) : [...edit.present, id] });
    return (
      <>
        <H1 sub={`${edit.team} · tap each player who is here.`}>Roll call</H1>
        <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input type="date" className={input} value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} aria-label="Date" />
          <select className={input} value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value as Session["kind"] })} aria-label="Session type">
            <option>Training</option><option>Game</option><option>Event</option>
          </select>
          <button type="button" className={btnLight} onClick={() => setEdit({ ...edit, present: edit.present.length === squad.length ? [] : squad.map((m) => m.id) })}>
            {edit.present.length === squad.length ? "Clear all" : "Everyone's here"}
          </button>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {squad.map((m) => {
            const on = edit.present.includes(m.id);
            return (
              <li key={m.id}>
                <button type="button" onClick={() => toggle(m.id)} aria-pressed={on}
                  className={`flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left font-semibold transition ${on ? "border-club-700 bg-club-700 text-white" : "border-club-900/10 bg-white"}`}>
                  <span>{fullName(m)}{m.f.medical && <span className="ml-2 align-middle"><Badge tone="red">Medical</Badge></span>}</span>
                  <span aria-hidden="true">{on ? "✓" : ""}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="sticky bottom-3 mt-6 flex items-center justify-between gap-3 rounded-2xl bg-club-900 p-3 text-white">
          <span className="font-semibold">{edit.present.length} of {squad.length} here</span>
          <div className="flex gap-2">
            <button type="button" className="rounded-full px-4 py-2 text-sm font-semibold text-white/80" onClick={() => setEdit(null)}>Cancel</button>
            <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-club-900" onClick={() => { saveSession(edit); setEdit(null); }}>Save</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <H1 sub="Tick off who turns up and see who's training regularly.">Attendance</H1>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {teams.length > 1 && (
          <select className="rounded-lg border border-club-900/15 bg-white px-3 py-2 text-sm" value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Team">
            {teams.map((t) => <option key={t}>{t}</option>)}
          </select>
        )}
        <button type="button" className={btn} onClick={() => setEdit({ id: `s${Date.now()}`, team, kind: "Training", date: today, present: [] })}>Take attendance</button>
        <button type="button" className={btnLight} onClick={() => downloadTable("Attendance", ["Player", "Username", "Attended", "Sessions", "Rate %"], squad.map((m) => { const a = attendance(m, sessions); return [fullName(m), m.f.username, a.came, a.of, a.pct ?? ""]; }), `AISC-attendance-${team.replace(/\W+/g, "-")}`)}>
          Export to Excel
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <section className={card}>
          <h2 className="mb-3 font-bold">Players</h2>
          <ul className="divide-y divide-club-900/10 text-sm">
            {squad.map((m) => ({ m, a: attendance(m, sessions) })).sort((x, y) => (y.a.pct ?? 0) - (x.a.pct ?? 0)).map(({ m, a }) => (
              <li key={m.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1 truncate">{fullName(m)}</span>
                <span className="h-2 w-24 rounded-full bg-mist"><span className={`block h-2 rounded-full ${(a.pct ?? 0) < 60 ? "bg-accent-500" : "bg-club-700"}`} style={{ width: `${a.pct ?? 0}%` }} /></span>
                <span className="w-10 text-right font-semibold tabular-nums">{a.pct ?? "–"}%</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <h2 className="mb-3 font-bold">Sessions</h2>
          <ul className="divide-y divide-club-900/10 text-sm">
            {list.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">{fmt(s.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} <span className="text-club-900/50">· {s.kind}</span></span>
                <span className="tabular-nums">{s.present.length}/{squad.length}</span>
                <button type="button" className="text-xs font-semibold text-club-700 hover:underline" onClick={() => setEdit(structuredClone(s))}>Edit</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <PreviewNote>The 2026 sessions are made up. In the real system, coaches can take the roll on their phone at the turf, even without signal, and it syncs later.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="attendance"><Suspense><Attendance /></Suspense></Gate>;
}
