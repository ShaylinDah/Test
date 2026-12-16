"use client";
// Read-only view of a team's published game-day line-up, for dashboards.
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { BENCH_MAX, LINEUP_TEAMS, formationOf, lineupPng, lineupSvg, publishedFor, shareOrSave } from "@/lib/crm/lineup";
import Pitch, { shortName } from "@/components/crm/Pitch";
import { btnLight, fmt } from "@/components/crm/ui";

export default function LineupCard({ team, staff, highlight }: { team?: string; staff?: boolean; highlight?: string }) {
  const { lineups, members } = useCrm();
  const byId = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const [busy, setBusy] = useState(false);
  if (!team || !LINEUP_TEAMS.includes(team)) return null;
  const l = publishedFor(lineups, team);
  const when = l ? `${fmt(l.date, { weekday: "short", day: "numeric", month: "short" })}${l.time ? `, ${l.time}` : ""}` : "";
  const mySpot = l && highlight ? Object.entries(l.spots).find(([, id]) => id === highlight)?.[0] : undefined;
  const onBench = l && highlight ? l.bench.includes(highlight) : false;

  return (
    <section className="rounded-2xl border border-club-900/10 bg-white p-5 shadow-sm" data-lineup-card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-club-900/60">Game-day line-up</h2>
          {l ? <p className="mt-1 font-bold">{team} v {l.opponent}</p> : <p className="mt-1 font-bold">{team}</p>}
          {l && <p className="text-sm text-club-900/60">{when}{l.venue ? ` · ${l.venue}` : ""} · {formationOf(l.formation).name}</p>}
        </div>
        {staff && <Link href={`/crm/lineup/?team=${encodeURIComponent(team)}`} className={btnLight}>{l ? "Edit the line-up" : "Set the line-up"}</Link>}
      </div>
      {!l ? (
        <p className="text-sm text-club-900/60">{staff ? "No line-up shared yet. Set one up and press Publish to the team." : "Your coach hasn't shared the line-up for the next game yet."}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
          <div className="mx-auto w-full max-w-sm"><Pitch lineup={l} byId={byId} compact /></div>
          <div className="min-w-0 space-y-3 text-sm">
            {highlight && (
              <p className="rounded-xl bg-club-100 px-3 py-2 font-semibold text-club-900" data-my-place>
                {mySpot ? `You're starting at ${formationOf(l.formation).spots.find((s) => s.id === mySpot)?.label ?? mySpot}.` : onBench ? "You're on the bench." : "You're not in this line-up."}
              </p>
            )}
            <div>
              <p className="font-semibold">Bench ({l.bench.length} of {BENCH_MAX})</p>
              {l.bench.length ? <ol className="mt-1 list-inside list-decimal text-club-900/80">{l.bench.map((id) => <li key={id}>{shortName(byId.get(id))}</li>)}</ol> : <p className="text-club-900/60">No one on the bench.</p>}
            </div>
            <button
              className={btnLight}
              disabled={busy}
              onClick={async () => { setBusy(true); try { await shareOrSave(await lineupPng(lineupSvg(l, byId, when), `${team} line-up ${l.date}.png`)); } finally { setBusy(false); } }}
            >
              {busy ? "Making the picture…" : "Save as picture"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
