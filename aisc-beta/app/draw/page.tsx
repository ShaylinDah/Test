import type { Metadata } from "next";
import { thisWeekend, results, fmtDate, CRICKET_PLAYHQ, HOCKEY_SPORTSRUNNER } from "@/lib/data";
import { PageHero, FixtureCard, ResultRow, SectionTitle, SampleTag } from "@/components/ui";

export const metadata: Metadata = { title: "Draw and results" };

export default function Draw() {
  const days = Array.from(new Set(thisWeekend.map((f) => f.date)));
  return (
    <>
      <PageHero eyebrow="Round 2 · sample" title="Every AISC game, one page" intro="Times, turfs and opponents for all our teams this weekend, pulled from PlayHQ. Tap a turf for directions, or a team for its ladder." />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-12 grid gap-3 sm:grid-cols-2">
          <a href={HOCKEY_SPORTSRUNNER} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-club-900/10 bg-white p-5 hover:border-club-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">Today</p>
            <p className="mt-1 font-bold">AISC hockey draw on SportsRunner ↗</p>
          </a>
          <a href={CRICKET_PLAYHQ} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-club-900/10 bg-white p-5 hover:border-club-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">Today</p>
            <p className="mt-1 font-bold">AISC cricket on PlayHQ ↗</p>
          </a>
        </div>
        {days.map((d) => (
          <section key={d} className="mb-12">
            <SectionTitle eyebrow="Fixtures" title={fmtDate(d, { weekday: "long", day: "numeric", month: "long" })} action={<SampleTag />} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {thisWeekend.filter((f) => f.date === d).map((f) => <FixtureCard key={f.team} f={f} />)}
            </div>
          </section>
        ))}
        <section className="max-w-3xl">
          <SectionTitle eyebrow="Last weekend" title="Results" action={<SampleTag />} />
          <ul className="divide-y divide-club-900/10 rounded-2xl border border-club-900/10 bg-white px-5">
            {results.map((r) => <ResultRow key={r.team} r={r} />)}
          </ul>
        </section>
      </div>
    </>
  );
}
