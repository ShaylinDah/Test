import type { Metadata } from "next";
import { thisWeekend, results, fmtDate } from "@/lib/data";
import { PageHero, FixtureCard, ResultRow, SectionTitle, SampleTag } from "@/components/ui";

export const metadata: Metadata = { title: "Draw and results" };

export default function Draw() {
  const days = Array.from(new Set(thisWeekend.map((f) => f.date)));
  return (
    <>
      <PageHero eyebrow="Round 2 · sample" title="Every AISC game, one page" intro="Times, turfs and opponents for all our teams this weekend, pulled from PlayHQ. Tap a turf for directions, or a team for its ladder." />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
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
          <ul className="divide-y divide-navy-900/10 rounded-2xl border border-navy-900/10 bg-white px-5">
            {results.map((r) => <ResultRow key={r.team} r={r} />)}
          </ul>
        </section>
      </div>
    </>
  );
}
