import Link from "next/link";
import { thisWeekend, results, posts, sponsors, fmtDate, teamBySlug } from "@/lib/data";
import { FixtureCard, ResultRow, SectionTitle, SampleTag, btnPrimary, btnGhost, btnDark } from "@/components/ui";

export default function Home() {
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 turf-lines" aria-hidden="true" />
        <div className="absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-gold-500/15 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-400">Auckland Indian Sports Club</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl [font-family:var(--font-archivo)]">
              Ninety years of hockey, <span className="text-gold-400">one club family.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">
              Hockey, cricket and netball for juniors, youth, seniors and masters. Find your team, check this weekend&apos;s draw and sign up in minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/join/" className={btnPrimary}>Join for 2027</Link>
              <Link href="/draw/" className={btnGhost}>This weekend&apos;s games</Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-wider text-gold-400">Next up</p>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white/80">Sample</span>
            </div>
            <ul className="mt-4 divide-y divide-white/10">
              {thisWeekend.slice(3, 6).map((f) => (
                <li key={f.team} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{teamBySlug(f.team)?.name}</p>
                    <p className="truncate text-sm text-white/60">{f.home ? "vs" : "at"} {f.opponent} · {f.venue}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-gold-400">{f.time}</p>
                    <p className="text-xs text-white/60">{fmtDate(f.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/draw/" className="mt-4 inline-block text-sm font-semibold text-gold-400 hover:underline">Full draw →</Link>
          </div>
        </div>
        <div className="relative border-t border-white/10 bg-navy-950/40">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 text-center sm:grid-cols-4 sm:px-6">
            {[
              ["1936", "Founded"],
              ["300+", "Playing members"],
              ["3", "Codes: hockey, cricket, netball"],
              ["Ages 5 to 60+", "Juniors to masters"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="text-2xl font-extrabold text-white sm:text-3xl [font-family:var(--font-archivo)]">{n}</dd>
                <dd className="text-xs uppercase tracking-wider text-white/60">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pathways */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionTitle eyebrow="Find your place" title="Where do you fit?" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { t: "Juniors", d: "Year 1 to 8. Fun Sticks and Kiwi Sticks on Saturday mornings.", href: "/hockey/#juniors" },
            { t: "Youth", d: "U18 hockey with real coaching and a pathway to senior teams.", href: "/hockey/#youth" },
            { t: "Seniors", d: "Men's and women's teams from Championship to social grades.", href: "/hockey/#seniors" },
            { t: "Masters", d: "Over 35 and still keen? Midweek hockey and good company.", href: "/hockey/#masters" },
          ].map((c) => (
            <Link key={c.t} href={c.href} className="group rounded-2xl border border-navy-900/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg">
              <h3 className="text-xl font-extrabold [font-family:var(--font-archivo)]">{c.t}</h3>
              <p className="mt-2 text-sm text-navy-900/70">{c.d}</p>
              <p className="mt-5 text-sm font-semibold text-gold-600 group-hover:underline">See teams →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* This weekend */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle
            eyebrow="Live from PlayHQ"
            title="This weekend"
            action={<div className="flex items-center gap-3"><SampleTag /><Link href="/draw/" className="text-sm font-semibold text-navy-700 hover:underline">Full draw →</Link></div>}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {thisWeekend.slice(0, 8).map((f) => (
              <FixtureCard key={f.team} f={f} />
            ))}
          </div>
        </div>
      </section>

      {/* Results + news */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] [&>*]:min-w-0">
        <div>
          <SectionTitle eyebrow="Last round" title="Results" action={<SampleTag />} />
          <ul className="divide-y divide-navy-900/10 rounded-2xl border border-navy-900/10 bg-white px-5">
            {results.map((r) => (
              <ResultRow key={r.team} r={r} />
            ))}
          </ul>
        </div>
        <div>
          <SectionTitle eyebrow="Club news" title="Latest" action={<Link href="/news/" className="text-sm font-semibold text-navy-700 hover:underline">All news →</Link>} />
          <div className="grid gap-4">
            {latest.map((p, i) => (
              <Link key={p.slug} href={`/news/${p.slug}/`} className={`group grid gap-4 rounded-2xl border border-navy-900/10 bg-white p-5 shadow-sm transition hover:shadow-md ${i === 0 ? "sm:grid-cols-[160px_1fr]" : ""}`}>
                {i === 0 && <div className="hidden rounded-xl bg-navy-900 stripe-bg sm:block" aria-hidden="true" />}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
                  <h3 className="mt-1 text-lg font-bold group-hover:underline">{p.title}</h3>
                  <p className="mt-1 text-sm text-navy-900/70">{p.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsors */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle eyebrow="Thank you" title="Our funders and sponsors" action={<Link href="/sponsors/" className={btnDark}>Become a sponsor</Link>} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {sponsors.funders.map((s) => (
              <li key={s} className="grid min-h-20 place-items-center rounded-xl border border-navy-900/10 bg-paper px-3 py-4 text-center text-xs font-semibold text-navy-900/70">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gold-500 px-6 py-12 sm:px-12">
          <div className="absolute inset-0 stripe-bg opacity-60" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-navy-950 [font-family:var(--font-archivo)]">New to hockey, or coming back?</h2>
              <p className="mt-2 max-w-xl text-navy-950/80">Answer three quick questions and we&apos;ll send you to the right PlayHQ registration form.</p>
            </div>
            <Link href="/join/" className={btnDark}>Start here</Link>
          </div>
        </div>
      </section>
    </>
  );
}
