"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { teamsOf, wholeClub } from "@/lib/crm/perm";
import { isPlayer } from "@/lib/crm/schema";
import { BENCH_MAX, FORMATIONS, LINEUP_TEAMS, formationOf, lineupId, lineupPng, lineupSvg, shareOrSave } from "@/lib/crm/lineup";
import type { Lineup, Member } from "@/lib/crm/types";
import { teams, thisWeekend } from "@/lib/data";
import Pitch, { shortName } from "@/components/crm/Pitch";
import { Badge, Gate, H1, btn, btnLight, card, fmt, input, PreviewNote } from "@/components/crm/ui";

const nice = (iso: string) => fmt(iso, { weekday: "short", day: "numeric", month: "short" });
type Game = { date: string; time?: string; opponent: string; venue?: string };

function fixturesFor(team: string): Game[] {
  const slug = teams.find((t) => t.name === team)?.slug;
  return thisWeekend.filter((g) => g.team === slug).map((g) => ({ date: g.date, time: g.time, opponent: g.opponent, venue: g.venue }));
}

// Players are always listed attackers first, then midfield, backs and goalkeepers (top of the field to the bottom).
const GROUPS: [string, RegExp][] = [["Attackers", /strik|forward|attack|wing/i], ["Midfielders", /mid|half|inside/i], ["Backs", /defen|back/i], ["Goalkeepers", /goal|keeper/i]];
const groupOf = (m: Member) => { const i = GROUPS.findIndex(([, re]) => re.test(m.f.position ?? "")); return i < 0 ? GROUPS.length : i; };
const byField = (a: Member, b: Member) => groupOf(a) - groupOf(b) || (a.f.preferredName || a.f.firstName).localeCompare(b.f.preferredName || b.f.firstName);

// Moving between the two formations: same name where both have it, otherwise the closest match.
const SWITCH: Record<string, string> = { LW: "LF", RW: "RF", LI: "CAM", CH: "CDM", LH: "LM", RH: "RM", RI: "CB" };
const BACK: Record<string, string> = Object.fromEntries(Object.entries(SWITCH).map(([a, b]) => [b, a]));
const switchSpot = (spot: string, to: string) => (to === "3-4-3-1" ? SWITCH[spot] : BACK[spot]) ?? spot;

function LineupTool() {
  const { user, members, lineups, saveLineup } = useCrm();
  const myTeams = wholeClub(user) ? LINEUP_TEAMS : teamsOf(user).filter((t) => LINEUP_TEAMS.includes(t));
  const [team, setTeam] = useState(myTeams[0] ?? "");
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("team");
    if (t && myTeams.includes(t)) setTeam(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const saved = lineups.filter((l) => l.team === team);
  const games: Game[] = useMemo(() => {
    const list = [...fixturesFor(team), ...saved.map((l) => ({ date: l.date, time: l.time, opponent: l.opponent, venue: l.venue }))];
    return list.filter((g, i) => list.findIndex((x) => x.date === g.date) === i).sort((a, b) => a.date.localeCompare(b.date));
  }, [team, saved]);
  const [date, setDate] = useState<string>("");
  const [adding, setAdding] = useState(false);
  const [newGame, setNewGame] = useState({ date: "", opponent: "", time: "" });
  const [selSpot, setSelSpot] = useState<string | null>(null);
  const [selPlayer, setSelPlayer] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const pickRef = useRef<HTMLSelectElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  // Phones: skip past the site header and preview notes so the pickers and the field are in view.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const t = setTimeout(() => topRef.current?.scrollIntoView({ block: "start" }), 50);
    return () => clearTimeout(t);
  }, []);
  // Open the player list straight away after tapping a position (where the browser allows it).
  useEffect(() => { if (selSpot) try { (pickRef.current as (HTMLSelectElement & { showPicker?: () => void }) | null)?.showPicker?.(); } catch {} }, [selSpot]);

  if (!user) return null;
  if (!myTeams.length) return <div className={card}><p className="font-bold">No team to set a line-up for</p><p className="mt-1 text-sm text-club-900/70">Game day is for youth and senior teams. You need to be a coach or manager of one of them.</p></div>;

  const game = games.find((g) => g.date === date) ?? games[0];
  const squad = members.filter((m) => m.f.team === team && isPlayer(m) && m.f.status !== "Deceased").sort(byField);
  const byId = new Map(members.map((m) => [m.id, m]));
  const blank = (g: Game): Lineup => ({ id: lineupId(team, g.date), team, date: g.date, time: g.time, opponent: g.opponent, venue: g.venue, formation: FORMATIONS[0].key, spots: {}, bench: [], unavailable: [], published: false, updated: "" });
  const current: Lineup | undefined = game ? (lineups.find((l) => l.id === lineupId(team, game.date)) ?? blank(game)) : undefined;
  const f = current ? formationOf(current.formation) : FORMATIONS[0];
  const previous = current ? saved.filter((l) => l.date < current.date || (l.id !== current.id && l.updated)).sort((a, b) => b.date.localeCompare(a.date))[0] : undefined;

  const save = (next: Lineup, note = "Saved") => { saveLineup(next); setMsg(note); };
  const placeOf = (l: Lineup, id: string) => {
    const s = Object.entries(l.spots).find(([, v]) => v === id)?.[0];
    if (s) return formationOf(l.formation).spots.find((x) => x.id === s)?.code ?? s;
    if (l.bench.includes(id)) return "Bench";
    return "";
  };
  const without = (l: Lineup, id: string): Lineup => ({ ...l, spots: Object.fromEntries(Object.entries(l.spots).filter(([, v]) => v !== id)), bench: l.bench.filter((b) => b !== id) });

  // Put a player in a spot. If the spot had someone and the player came from another spot, they swap.
  const toSpot = (spotId: string, id: string) => {
    if (!current) return;
    const fromSpot = Object.entries(current.spots).find(([, v]) => v === id)?.[0];
    const there = current.spots[spotId];
    const next = without(current, id);
    next.spots = { ...next.spots, [spotId]: id };
    if (there && there !== id && fromSpot) next.spots[fromSpot] = there;
    next.unavailable = next.unavailable.filter((u) => u !== id);
    save(next); setSelSpot(null); setSelPlayer(null);
  };
  const toBench = (id: string) => {
    if (!current) return;
    if (!current.bench.includes(id) && current.bench.length >= BENCH_MAX) { setMsg(`The bench is full (${BENCH_MAX} players).`); return; }
    const next = without(current, id);
    next.bench = [...next.bench, id];
    next.unavailable = next.unavailable.filter((u) => u !== id);
    save(next); setSelSpot(null); setSelPlayer(null);
  };
  const clear = (id: string) => { if (current) save(without(current, id)); };
  const toggleOut = (id: string) => {
    if (!current) return;
    const out = current.unavailable.includes(id);
    const next = out ? current : without(current, id);
    save({ ...next, unavailable: out ? current.unavailable.filter((u) => u !== id) : [...current.unavailable, id] });
  };
  const setFormation = (key: string) => {
    if (!current) return;
    // Everyone stays on the pitch: each position moves to the nearest one in the new formation.
    const spots: Record<string, string> = {};
    for (const [from, id] of Object.entries(current.spots)) spots[switchSpot(from, key)] = id;
    save({ ...current, formation: key, spots }, `Changed to ${key}. Everyone kept a place, so check the moved positions.`);
  };
  const onSpot = (spotId: string) => {
    if (selPlayer) return toSpot(spotId, selPlayer);
    setSelSpot(selSpot === spotId ? null : spotId);
  };
  const onPlayer = (id: string) => {
    if (selSpot === "bench") return toBench(id);
    if (selSpot) return toSpot(selSpot, id);
    setSelPlayer(selPlayer === id ? null : id);
  };
  const dragProps = (id: string, from = "squad") => ({ draggable: true, onDragStart: (e: React.DragEvent) => e.dataTransfer.setData("text/plain", `${id}|${from}`) });
  const starters = current ? f.spots.filter((s) => current.spots[s.id]).length : 0;
  const free = squad.filter((m) => current && !current.unavailable.includes(m.id) && !placeOf(current, m.id));

  const saveImage = async () => {
    if (!current) return;
    const file = await lineupPng(lineupSvg(current, byId), `AISC ${team} v ${current.opponent} ${current.date}.png`);
    const r = await shareOrSave(file);
    setMsg(r === "downloaded" ? "Picture downloaded. Send it to the team's WhatsApp." : r === "shared" ? "Picture ready to save or send." : "");
  };

  const options = (keep?: string) => squad.filter((m) => !current!.unavailable.includes(m.id) || m.id === keep);
  // Phone lists: players not picked yet come first; picking someone already placed moves them.
  const optionList = (keep?: string) => {
    const all = options(keep);
    const freeNow = all.filter((m) => m.id === keep || !placeOf(current!, m.id));
    const placed = all.filter((m) => m.id !== keep && placeOf(current!, m.id));
    const groups = [...GROUPS.map(([g]) => g), "Other players"];
    return (
      <>
        {groups.map((g, i) => {
          const list = freeNow.filter((m) => groupOf(m) === i);
          return list.length ? <optgroup key={g} label={g}>{list.map((m) => <option key={m.id} value={m.id}>{label(m, keep)}</option>)}</optgroup> : null;
        })}
        {placed.length > 0 && <optgroup label="Already placed (moves them here)">{placed.map((m) => <option key={m.id} value={m.id}>{label(m)}</option>)}</optgroup>}
      </>
    );
  };
  const label = (m: Member, keep?: string) => { const p = m.id === keep ? "" : placeOf(current!, m.id); return `${m.f.preferredName || m.f.firstName} ${m.f.lastName}${m.f.position ? ` (${m.f.position})` : ""}${p ? ` · now ${p}` : ""}`; };

  // Tap a position (or "Add to bench"), then pick from the players still available.
  // Phones: a panel fixed to the bottom of the screen, in easy reach of a thumb. Computers: under the field.
  const spotPicker = () => {
    if (!current || !selSpot) return null;
    const bench = selSpot === "bench";
    const spot = f.spots.find((s) => s.id === selSpot);
    const there = bench ? undefined : current.spots[selSpot];
    const full = bench && current.bench.length >= BENCH_MAX;
    return (
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-club-900/10 bg-white p-3 shadow-[0_-8px_24px_rgba(4,48,27,0.15)] lg:static lg:mt-3 lg:rounded-xl lg:border lg:p-3 lg:shadow-none" data-spot-picker role="dialog" aria-label={bench ? "Add to the bench" : `Choose the ${spot?.label}`}>
        <div className="mx-auto max-w-xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-bold">{bench ? `Bench (${current.bench.length} of ${BENCH_MAX})` : <>{spot?.code} <span className="font-normal text-club-900/60">{spot?.label}</span></>}</p>
            <button type="button" className="grid h-9 w-9 place-items-center rounded-full text-lg hover:bg-club-900/5" aria-label="Close" onClick={() => setSelSpot(null)}>×</button>
          </div>
          {full ? <p className="text-sm text-club-900/70">The bench is full. Take someone off first.</p> : (
            <select ref={pickRef} className={`${input} !py-3 !text-base`} aria-label={bench ? "Player for the bench" : `Player for ${spot?.label}`} value={there ?? ""}
              onChange={(e) => { const id = e.target.value; if (!id) { if (there) clear(there); setSelSpot(null); return; } if (bench) toBench(id); else toSpot(selSpot, id); }}>
              <option value="">{there ? "Nobody (take them off)" : "Choose a player…"}</option>
              {optionList(there)}
            </select>
          )}
          {there && (
            <div className="mt-2 flex gap-2">
              <button type="button" className={`${btnLight} flex-1`} onClick={() => { clear(there); setSelSpot(null); }}>Take off</button>
              <button type="button" className={`${btnLight} flex-1`} onClick={() => toBench(there)}>Move to bench</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="hidden sm:block"><H1 sub={<span>Pick the game and formation, then put each player in a position or on the bench. Publish it so the team sees it, and save it as a picture for WhatsApp.</span>}>Game day</H1></div>

      <div className={`${card} mb-3 grid scroll-mt-[calc(var(--hdr,74px)+4.25rem)] grid-cols-2 gap-2 !p-3 sm:mt-0 sm:mb-4 sm:gap-3 sm:!p-5 lg:grid-cols-[1fr_1.4fr_auto]`} data-lineup-controls ref={topRef}>
        <label className="min-w-0 text-xs font-semibold sm:text-sm">Team
          <select className={`${input} mt-1 !py-2 !text-sm sm:!py-2.5`} value={team} onChange={(e) => { setTeam(e.target.value); setDate(""); setSelSpot(null); setSelPlayer(null); setMsg(""); }} disabled={myTeams.length === 1}>
            {myTeams.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-xs font-semibold sm:text-sm">Game
          <select className={`${input} mt-1 !py-2 !text-sm sm:!py-2.5`} value={game?.date ?? ""} onChange={(e) => { if (e.target.value === "__new") { setAdding(true); return; } setDate(e.target.value); setMsg(""); }}>
            {games.length === 0 && <option value="">No games in the draw yet</option>}
            {games.map((g) => <option key={g.date} value={g.date}>v {g.opponent}, {nice(g.date)}{g.time ? `, ${g.time}` : ""}</option>)}
            <option value="__new">Another game…</option>
          </select>
        </label>
        <div className="col-span-2 flex flex-wrap items-center gap-1.5 lg:col-span-1 lg:items-end">
          {current && FORMATIONS.map((x) => (
            <button key={x.key} type="button" aria-pressed={current.formation === x.key} onClick={() => setFormation(x.key)} title={x.about}
              className={`rounded-full border px-3 py-1 text-xs font-bold sm:px-4 sm:py-1.5 sm:text-sm ${current.formation === x.key ? "border-club-900 bg-club-900 text-white" : "border-club-900/15 bg-white hover:border-club-700"}`}>{x.name}</button>
          ))}
          <span className="ml-auto">{current?.published ? <Badge>Published</Badge> : <Badge tone="grey">Draft</Badge>}</span>
        </div>
        {adding && (
          <div className="grid gap-2 rounded-xl bg-mist p-3 sm:col-span-2 sm:grid-cols-[auto_1fr_auto_auto] lg:col-span-3">
            <input type="date" className={input} aria-label="Game date" value={newGame.date} onChange={(e) => setNewGame({ ...newGame, date: e.target.value })} />
            <input className={input} placeholder="Opponent" aria-label="Opponent" value={newGame.opponent} onChange={(e) => setNewGame({ ...newGame, opponent: e.target.value })} />
            <input className={input} placeholder="Time, e.g. 3:30 pm" aria-label="Time" value={newGame.time} onChange={(e) => setNewGame({ ...newGame, time: e.target.value })} />
            <div className="flex gap-2">
              <button type="button" className={btn} disabled={!newGame.date || !newGame.opponent} onClick={() => {
                save({ ...blank({ date: newGame.date, opponent: newGame.opponent.trim(), time: newGame.time.trim() || undefined }) }, "Game added");
                setDate(newGame.date); setAdding(false); setNewGame({ date: "", opponent: "", time: "" });
              }}>Add</button>
              <button type="button" className={btnLight} onClick={() => setAdding(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      {current && (
        <>
          <p className="mb-3 hidden text-xs text-club-900/60 sm:block">{f.name}: {f.about}. {current.published ? "Published: the team can see it." : "Draft: only coaches and managers see it until you publish."}</p>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
            <div className="space-y-4">
              <section className={`${card} !p-2 sm:!p-5`}>
                <div className="mx-auto max-w-[560px]">
                  <Pitch lineup={current} byId={byId} selected={selSpot} onSpot={onSpot} onDropSpot={(s, id) => toSpot(s, id)} />
                </div>
                <p className="mt-3 hidden text-center text-xs text-club-900/60 lg:block">Drag a player onto a position or the bench. Or click a position, then a player. Drag one position onto another to swap.</p>
                <p className="mt-2 text-center text-xs text-club-900/60 lg:hidden">Tap a position to choose a player.</p>
                {selSpot && spotPicker()}
              </section>

              <section className={card} data-bench onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const [id] = e.dataTransfer.getData("text/plain").split("|"); if (id) toBench(id); }}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/70">Bench ({current.bench.length} of {BENCH_MAX})</h2>
                  <button type="button" aria-pressed={selSpot === "bench"} onClick={() => setSelSpot(selSpot === "bench" ? null : "bench")} className={`text-xs font-semibold ${selSpot === "bench" ? "text-accent-600" : "text-club-700"} hover:underline`}>
                    {selPlayer ? "Put on bench" : selSpot === "bench" ? "Now tap a player" : "Add to bench"}
                  </button>
                </div>
                <ul className="flex min-h-12 flex-wrap gap-2 rounded-xl border-2 border-dashed border-club-900/15 p-2">
                  {current.bench.map((id) => (
                    <li key={id} {...dragProps(id, "bench")} className="inline-flex cursor-grab items-center gap-2 rounded-full bg-club-900 py-1 pl-3 pr-1 text-sm font-semibold text-white">
                      {shortName(byId.get(id))}
                      <button type="button" onClick={() => clear(id)} aria-label={`Take ${shortName(byId.get(id))} off the bench`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-white/20">×</button>
                    </li>
                  ))}
                  {current.bench.length === 0 && <li className="px-2 py-1.5 text-sm text-club-900/50">Drop up to {BENCH_MAX} players here</li>}
                  {selPlayer && current.bench.length < BENCH_MAX && <li><button type="button" className={btnLight} onClick={() => toBench(selPlayer)}>Put {shortName(byId.get(selPlayer))} here</button></li>}
                </ul>
              </section>

              {/* Phones and tablets: pick each position from a list instead of dragging. */}
              <section className={`${card} lg:hidden`} data-lists>
                <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-club-900/70">Positions</h2>
                <div className="space-y-2">
                  {f.spots.map((s) => (
                    <label key={s.id} className="grid grid-cols-[3.25rem_1fr] items-center gap-2 text-sm">
                      <span className="font-extrabold text-club-700">{s.code}</span>
                      <select className={input} aria-label={s.label} value={current.spots[s.id] ?? ""} onChange={(e) => e.target.value ? toSpot(s.id, e.target.value) : current.spots[s.id] && clear(current.spots[s.id])}>
                        <option value="">{s.label}: choose a player</option>
                        {optionList(current.spots[s.id])}
                      </select>
                    </label>
                  ))}
                </div>
                <h2 className="mb-2 mt-5 text-xs font-bold uppercase tracking-[0.14em] text-club-900/70">Bench</h2>
                <div className="space-y-2">
                  {Array.from({ length: Math.min(BENCH_MAX, current.bench.length + 1) }, (_, i) => (
                    <label key={i} className="grid grid-cols-[3.25rem_1fr] items-center gap-2 text-sm">
                      <span className="font-extrabold text-club-700">B{i + 1}</span>
                      <select className={input} aria-label={`Bench ${i + 1}`} value={current.bench[i] ?? ""} onChange={(e) => {
                        const id = e.target.value, was = current.bench[i];
                        if (!id) { if (was) clear(was); return; }
                        if (was) { const next = without(current, id); next.bench = next.bench.map((b) => (b === was ? id : b)); save(next); } else toBench(id);
                      }}>
                        <option value="">{current.bench[i] ? "Take off the bench" : "Add a bench player"}</option>
                        {optionList(current.bench[i])}
                      </select>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-[calc(var(--hdr,74px)+1rem)] lg:self-start" data-lineup-side>
              <section className={card}>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btn} onClick={() => save({ ...current, published: !current.published }, current.published ? "Taken back to a draft" : "Published: the team can see it on their dashboard")}>
                    {current.published ? "Unpublish" : "Publish to the team"}
                  </button>
                  <button type="button" className={btnLight} onClick={saveImage} disabled={starters === 0}>Save as picture</button>
                </div>
                <p className="mt-2 text-xs text-club-900/60">On a phone, Save as picture opens the share sheet: choose Save Image for your camera roll, or WhatsApp to send it straight to the team.</p>
                {previous && starters === 0 && current.bench.length === 0 && (
                  <button type="button" className={`${btnLight} mt-3 w-full`} onClick={() => save({ ...current, formation: previous.formation, spots: { ...previous.spots }, bench: [...previous.bench], unavailable: [] }, "Copied from the last game")}>
                    Copy the line-up from {nice(previous.date)}
                  </button>
                )}
                <p className="mt-3 text-sm"><strong>{starters}</strong> of {f.spots.length} positions filled · <strong>{current.bench.length}</strong> on the bench</p>
                {msg && <p className="mt-1 text-sm font-semibold text-club-700" role="status">{msg}</p>}
              </section>

              <section className={card} data-squad>
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-club-900/70">Squad ({squad.length})</h2>
                <p className="mt-1 text-xs text-club-900/60">{selSpot ? "Now tap a player to put them there." : "Drag a player, or tap one and then a position."}</p>
                <ul className="thin-scroll-light -mr-2 mt-3 space-y-1.5 pr-2 lg:max-h-[46vh] lg:overflow-y-auto">
                  {squad.map((m) => {
                    const where = placeOf(current, m.id);
                    const out = current.unavailable.includes(m.id);
                    return (
                      <li key={m.id} {...(out ? {} : dragProps(m.id, where ? "placed" : "squad"))} className={`flex cursor-grab items-center gap-2 rounded-xl border bg-white px-2 py-1.5 text-sm ${selPlayer === m.id ? "border-accent-400 ring-2 ring-accent-400/30" : "border-club-900/10"} ${out ? "opacity-50" : ""}`}>
                        <button type="button" disabled={out} onClick={() => onPlayer(m.id)}
                          className="min-w-0 flex-1 text-left disabled:cursor-not-allowed" data-player={m.id}>
                          <span className="block truncate font-semibold">{m.f.preferredName || m.f.firstName} {m.f.lastName}</span>
                          <span className="block truncate text-xs text-club-900/55">{m.f.position || "No position"}{m.f.shirtNumber && ` · #${m.f.shirtNumber}`}</span>
                        </button>
                        {where && <Badge tone={where === "Bench" ? "grey" : "green"}>{where}</Badge>}
                        <label className="flex items-center gap-1 text-xs text-club-900/60" title="Injured or away">
                          <input type="checkbox" className="h-3.5 w-3.5 accent-club-700" checked={out} onChange={() => toggleOut(m.id)} />Out
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-xs text-club-900/60">{free.length} available and not picked yet. Tick Out for anyone injured or away.</p>
              </section>
            </aside>
          </div>
        </>
      )}
      <PreviewNote>Line-ups are saved in this browser only. In the real system a published line-up shows straight away for every player in the team, and for parents of youth players.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="lineup"><LineupTool /></Gate>;
}
