import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { teams, teamBySlug, thisWeekend, results, ladderFor, PLAYHQ_URL, fmtDate } from "@/lib/data";
import { PageHero, LadderTable, SectionTitle, SampleTag, btnPrimary, btnGhost } from "@/components/ui";

export function generateStaticParams() {
  return teams.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: teamBySlug(slug)?.name ?? "Team" };
}

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = teamBySlug(slug);
  if (!t) notFound();
  const next = thisWeekend.find((f) => f.team === slug);
  const last = results.find((r) => r.team === slug);
  const hasComp = t.code === "hockey";
  return (
    <>
      <PageHero eyebrow={t.grade} title={t.name} intro={t.blurb}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/join/" className={btnPrimary}>Register for this team</Link>
          <a href={PLAYHQ_URL} target="_blank" rel="noopener noreferrer" className={btnGhost}>View on PlayHQ ↗</a>
        </div>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_2fr] [&>*]:min-w-0">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-navy-900/10 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy-700">Team info</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="font-semibold">Training</dt><dd className="text-navy-900/75">{t.training}</dd></div>
              <div><dt className="font-semibold">Competition</dt><dd className="text-navy-900/75">{t.grade}</dd></div>
              <div><dt className="font-semibold">Contact</dt><dd><a className="text-turf-500 hover:underline" href={`mailto:${t.coachEmail}`}>{t.coachEmail}</a></dd></div>
            </dl>
          </div>
          {next && (
            <div className="rounded-2xl bg-navy-900 p-6 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gold-400">Next game</h2>
                <span className="text-[11px] uppercase text-white/60">Sample</span>
              </div>
              <p className="mt-3 text-2xl font-extrabold [font-family:var(--font-archivo)]">{next.home ? "vs" : "at"} {next.opponent}</p>
              <p className="mt-1 text-white/80">{fmtDate(next.date, { weekday: "long", day: "numeric", month: "long" })}, {next.time}</p>
              <a className="mt-3 inline-block text-sm font-semibold text-gold-400 hover:underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(next.venue + ", Auckland")}`}>{next.venue} · Map ↗</a>
            </div>
          )}
          {last && (
            <div className="rounded-2xl border border-navy-900/10 bg-white p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy-700">Last result</h2>
              <p className="mt-3 text-4xl font-extrabold tabular-nums [font-family:var(--font-archivo)]">{last.us}–{last.them}</p>
              <p className="text-sm text-navy-900/70">vs {last.opponent} · {fmtDate(last.date)}</p>
            </div>
          )}
        </aside>
        <section>
          {hasComp ? (
            <>
              <SectionTitle eyebrow="Live from PlayHQ" title="Ladder" action={<SampleTag />} />
              <LadderTable rows={ladderFor(slug)} />
              <p className="mt-4 text-sm text-navy-900/60">In the full site, ladders, fixtures and results refresh automatically from PlayHQ every 15 minutes, and every 5 minutes on game days.</p>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-900/20 bg-white p-8">
              <h2 className="text-xl font-bold">Draw and results</h2>
              <p className="mt-2 text-navy-900/70">This team&apos;s draw will show here once its competition is connected to PlayHQ.</p>
            </div>
          )}
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-navy-900 stripe-bg text-center text-sm text-white/60">Team photo<br />(uploaded by volunteers in the CMS)</div>
            <div className="rounded-2xl border border-navy-900/10 bg-white p-6">
              <h3 className="font-bold">Want to play for {t.name}?</h3>
              <p className="mt-2 text-sm text-navy-900/70">New players are always welcome. Register on PlayHQ, or come along to a training first and meet the team.</p>
              <Link href="/join/" className="mt-4 inline-block font-semibold text-turf-500 hover:underline">Join AISC →</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
