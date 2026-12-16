"use client";
// A hockey pitch with the line-up's positions. Read-only, or interactive (drag and drop, or tap a spot then a player).
import { formationOf } from "@/lib/crm/lineup";
import type { Lineup, Member } from "@/lib/crm/types";

export const shortName = (m?: Member) => (m ? `${m.f.preferredName || m.f.firstName} ${m.f.lastName[0] ?? ""}.` : "");

type Props = {
  lineup: Lineup;
  byId: Map<string, Member>;
  selected?: string | null;
  onSpot?: (spotId: string) => void;
  onDropSpot?: (spotId: string, memberId: string, from: string) => void;
  compact?: boolean;
};

export default function Pitch({ lineup, byId, selected, onSpot, onDropSpot, compact }: Props) {
  const f = formationOf(lineup.formation);
  const live = !!onSpot;
  return (
    <div className="relative mx-auto aspect-[94/98] w-full overflow-hidden rounded-2xl bg-turf-500 shadow-inner" data-pitch>
      <div className="pointer-events-none absolute inset-[3%] rounded-sm border-2 border-white/50" />
      <div className="pointer-events-none absolute inset-x-[3%] top-1/2 border-t-2 border-white/50" />
      <div className="pointer-events-none absolute left-1/2 top-[3%] h-[26%] w-[55%] -translate-x-1/2 rounded-b-full border-2 border-t-0 border-white/50" />
      <div className="pointer-events-none absolute bottom-[3%] left-1/2 h-[26%] w-[55%] -translate-x-1/2 rounded-t-full border-2 border-b-0 border-white/50" />
      {f.spots.map((s) => {
        const m = byId.get(lineup.spots[s.id] ?? "");
        const on = selected === s.id;
        const body = (
          <>
            <span className={`grid place-items-center rounded-full border-2 font-extrabold transition ${compact ? "h-8 w-8 text-[10px]" : "h-11 w-11 text-xs sm:h-12 sm:w-12"} ${m ? "border-white bg-white text-club-900" : "border-white/80 bg-white/15 text-white"} ${on ? "ring-4 ring-accent-400" : ""}`}>{s.code}</span>
            <span className={`mt-1 max-w-[7.5rem] truncate rounded-full bg-club-950/80 px-2 py-0.5 font-semibold text-white ${compact ? "text-[10px]" : "text-[11px] sm:text-xs"}`}>{m ? shortName(m) : live ? "Tap to add" : "Open"}</span>
          </>
        );
        return (
          <div key={s.id} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${s.x}%`, top: `${s.y}%` }}
            draggable={live && !!m} onDragStart={live && m ? (e) => e.dataTransfer.setData("text/plain", `${m.id}|spot:${s.id}`) : undefined}
            onDragOver={onDropSpot ? (e) => e.preventDefault() : undefined}
            onDrop={onDropSpot ? (e) => { e.preventDefault(); const [id, from] = e.dataTransfer.getData("text/plain").split("|"); if (id) onDropSpot(s.id, id, from ?? ""); } : undefined}>
            {live ? (
              <button type="button" onClick={() => onSpot!(s.id)} aria-label={`${s.label}: ${m ? shortName(m) : "empty"}`} aria-pressed={on}
                className="flex flex-col items-center" data-spot={s.id}>{body}</button>
            ) : <div className="flex flex-col items-center" data-spot={s.id}>{body}</div>}
          </div>
        );
      })}
    </div>
  );
}
