"use client";
import { useState } from "react";
import Link from "next/link";
import { useCrm } from "@/lib/crm/store";
import { isAdmin, teamsOf, wholeClub } from "@/lib/crm/perm";
import { TEAMS, NO_TEAM } from "@/lib/crm/schema";
import type { Member } from "@/lib/crm/types";
import { Badge, Gate, H1, fullName, PreviewNote } from "@/components/crm/ui";

function Builder() {
  const { user, members, setTeam } = useCrm();
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const admin = isAdmin(user);
  const cols = wholeClub(user) ? [NO_TEAM, ...TEAMS] : [...teamsOf(user), NO_TEAM];
  const players = members.filter((m) => m.f.loginRole === "Player" && m.f.status !== "Deceased");
  const inCol = (c: string) => players.filter((m) => (c === NO_TEAM ? !m.f.team || m.f.team === NO_TEAM : m.f.team === c));

  const move = (id: string, to: string) => setTeam([id], to === NO_TEAM ? "" : to);

  const Card = ({ m, col }: { m: Member; col: string }) => (
    <li
      draggable
      onDragStart={(e) => { setDrag(m.id); e.dataTransfer.setData("text/plain", m.id); }}
      onDragEnd={() => { setDrag(null); setOver(null); }}
      className={`relative cursor-grab rounded-xl border border-club-900/10 bg-white p-2.5 text-sm shadow-sm active:cursor-grabbing ${drag === m.id ? "opacity-40" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-semibold">{fullName(m)}</span>
        {m.f.position && <Badge tone={m.f.position === "Goalkeeper" ? "red" : "grey"}>{m.f.position === "Goalkeeper" ? "GK" : m.f.position.slice(0, 3)}</Badge>}
      </div>
      <label className="mt-1.5 flex items-center gap-1 text-xs text-club-900/60">
        <span className="sr-only sm:not-sr-only">Move to</span>
        <select className="min-w-0 flex-1 rounded border border-club-900/10 bg-mist px-1 py-0.5" value={col} onChange={(e) => move(m.id, e.target.value)} aria-label={`Move ${m.f.firstName} to`}>
          {cols.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
    </li>
  );

  return (
    <>
      <H1 sub={admin ? "Drag players between teams, or use the Move menu on a phone. Every move is saved to the player's history." : "Drag players into or out of your team. Only the committee can move players between other teams."}>Team Builder</H1>
      <div className="thin-scroll-light flex gap-3 overflow-x-auto pb-4">
        {cols.map((c) => {
          const list = inCol(c);
          const gks = list.filter((m) => m.f.position === "Goalkeeper").length;
          return (
            <section
              key={c}
              onDragOver={(e) => { e.preventDefault(); setOver(c); }}
              onDragLeave={() => setOver((o) => (o === c ? null : o))}
              onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || drag; if (id) move(id, c); setOver(null); }}
              className={`flex w-64 shrink-0 flex-col rounded-2xl border-2 p-3 transition ${over === c ? "border-club-700 bg-club-100" : "border-transparent bg-white/70"}`}
              aria-label={c}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold leading-tight">{c === NO_TEAM ? "Not in a team" : c}</h2>
                  <p className="text-xs text-club-900/60">{list.length} players{c !== NO_TEAM && ` · ${gks} goalkeeper${gks === 1 ? "" : "s"}`}</p>
                </div>
                {c !== NO_TEAM && <Link href={`/crm/messages/?team=${encodeURIComponent(c)}`} className="text-xs font-semibold text-club-700 hover:underline">Message</Link>}
              </div>
              {c !== NO_TEAM && list.length > 0 && gks === 0 && <p className="mb-2 rounded-lg bg-red-50 px-2 py-1 text-xs font-medium text-accent-600">No goalkeeper yet</p>}
              <ul className="flex min-h-24 flex-1 flex-col gap-2">
                {list.map((m) => <Card key={m.id} m={m} col={c} />)}
                {list.length === 0 && <li className="grid flex-1 place-items-center rounded-xl border border-dashed border-club-900/20 p-4 text-center text-xs text-club-900/50">Drop players here</li>}
              </ul>
            </section>
          );
        })}
      </div>
      <PreviewNote>Moves are saved in this browser only. In the real system a move updates the player&apos;s record for everyone, and coaches get a notification.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="teams"><Builder /></Gate>;
}
