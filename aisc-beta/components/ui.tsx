import Link from "next/link";
import { Fixture, Result, LadderRow, teamBySlug, fmtDate } from "@/lib/data";

export function PageHero({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-club-900 text-white">
      <div className="absolute inset-0 turf-lines" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-400">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl [font-family:var(--font-archivo)]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-white/80">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-600">{eyebrow}</p>}
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl [font-family:var(--font-archivo)]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function SampleTag() {
  return <span className="rounded-full bg-accent-400/25 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-600">Sample data</span>;
}

export function FixtureCard({ f }: { f: Fixture }) {
  const t = teamBySlug(f.team);
  return (
    <article className="flex flex-col rounded-2xl border border-club-900/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-club-700">
        <span>{fmtDate(f.date)}</span>
        <span className="rounded-full bg-club-900 px-2 py-0.5 text-white">{f.time}</span>
      </div>
      <h3 className="mt-3 text-lg font-bold leading-snug">
        <Link href={`/teams/${f.team}/`} className="hover:text-club-700 hover:underline">{t?.name}</Link>
      </h3>
      <p className="text-sm text-club-900/70">{f.home ? "vs" : "at"} {f.opponent}</p>
      <p className="mt-auto pt-4 text-sm">
        <a
          className="inline-flex items-center gap-1 font-medium text-turf-500 hover:underline"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.venue + ", Auckland")}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
          {f.venue}
        </a>
      </p>
    </article>
  );
}

export function ResultRow({ r }: { r: Result }) {
  const t = teamBySlug(r.team);
  const outcome = r.us > r.them ? "W" : r.us === r.them ? "D" : "L";
  const colour = outcome === "W" ? "bg-turf-500" : outcome === "D" ? "bg-accent-500" : "bg-red-600";
  return (
    <li className="flex items-center gap-4 py-3">
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${colour}`} aria-label={outcome === "W" ? "Win" : outcome === "D" ? "Draw" : "Loss"}>{outcome}</span>
      <div className="min-w-0 flex-1">
        <Link href={`/teams/${r.team}/`} className="font-semibold hover:underline">{t?.name}</Link>
        <p className="text-sm text-club-900/60">vs {r.opponent} · {fmtDate(r.date)}</p>
      </div>
      <span className="text-xl font-extrabold tabular-nums [font-family:var(--font-archivo)]">{r.us}–{r.them}</span>
    </li>
  );
}

export function LadderTable({ rows }: { rows: LadderRow[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-club-900/10 bg-white">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="bg-club-900 text-left text-xs uppercase tracking-wide text-white">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Team</th>
            <th className="px-3 py-3 text-right">P</th>
            <th className="px-3 py-3 text-right">W</th>
            <th className="px-3 py-3 text-right">D</th>
            <th className="px-3 py-3 text-right">L</th>
            <th className="px-3 py-3 text-right">GD</th>
            <th className="px-4 py-3 text-right">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.team} className={`border-t border-club-900/5 ${r.us ? "bg-accent-400/20 font-semibold" : ""}`}>
              <td className="px-4 py-3 tabular-nums">{i + 1}</td>
              <td className="px-4 py-3">{r.team}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.p}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.w}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.d}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.l}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
              <td className="px-4 py-3 text-right font-bold tabular-nums">{r.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const btnPrimary = "inline-flex items-center justify-center rounded-full bg-accent-500 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-accent-600";
export const btnGhost = "inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10";
export const btnDark = "inline-flex items-center justify-center rounded-full bg-club-900 px-6 py-3 font-semibold text-white transition hover:bg-club-800";
