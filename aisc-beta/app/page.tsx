import Link from "next/link";
import { thisWeekend, results, posts, fmtDate, teamBySlug } from "@/lib/data";
import { photos, sponsorLogos, gallery, YOUTUBE_CHANNEL } from "@/lib/media";
import Photo from "@/components/Photo";
import { FixtureCard, ResultRow, SectionTitle, SampleTag, btnPrimary, btnGhost, btnDark } from "@/components/ui";

export default function Home() {
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-club-900 text-white">
        <Photo src={photos.mens} alt="" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-club-950/95 via-club-900/85 to-club-900/50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-400">Auckland Indian Sports Club</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl [font-family:var(--font-archivo)]">
              Ninety years of hockey, <span className="text-accent-400">one club family.</span>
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
              <p className="text-sm font-semibold uppercase tracking-wider text-accent-400">Next up</p>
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
                    <p className="text-sm font-bold text-accent-400">{f.time}</p>
                    <p className="text-xs text-white/60">{fmtDate(f.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/draw/" className="mt-4 inline-block text-sm font-semibold text-accent-400 hover:underline">Full draw →</Link>
          </div>
        </div>
        <div className="relative border-t border-white/10 bg-club-950/40">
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
            <Link key={c.t} href={c.href} className="group rounded-2xl border border-club-900/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-accent-500 hover:shadow-lg">
              <h3 className="text-xl font-extrabold [font-family:var(--font-archivo)]">{c.t}</h3>
              <p className="mt-2 text-sm text-club-900/70">{c.d}</p>
              <p className="mt-5 text-sm font-semibold text-accent-600 group-hover:underline">See teams →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* This weekend */}
      <section className="bg-mist py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle
            eyebrow="Live from PlayHQ"
            title="This weekend"
            action={<div className="flex items-center gap-3"><SampleTag /><Link href="/draw/" className="text-sm font-semibold text-club-700 hover:underline">Full draw →</Link></div>}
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
          <ul className="divide-y divide-club-900/10 rounded-2xl border border-club-900/10 bg-white px-5">
            {results.map((r) => (
              <ResultRow key={r.team} r={r} />
            ))}
          </ul>
        </div>
        <div>
          <SectionTitle eyebrow="Club news" title="Latest" action={<Link href="/news/" className="text-sm font-semibold text-club-700 hover:underline">All news →</Link>} />
          <div className="grid gap-4">
            {latest.map((p, i) => (
              <Link key={p.slug} href={`/news/${p.slug}/`} className={`group grid gap-4 rounded-2xl border border-club-900/10 bg-white p-5 shadow-sm transition hover:shadow-md ${i === 0 ? "sm:grid-cols-[160px_1fr]" : ""}`}>
                {i === 0 && <Photo src={photos.historyHeader} alt="" className="hidden h-full min-h-28 w-full rounded-xl sm:block" />}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
                  <h3 className="mt-1 text-lg font-bold group-hover:underline">{p.title}</h3>
                  <p className="mt-1 text-sm text-club-900/70">{p.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsors */}
      <section className="bg-mist py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle eyebrow="Thank you" title="Our funders and sponsors" action={<Link href="/sponsors/" className={btnDark}>Become a sponsor</Link>} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {sponsorLogos.map((s) => (
              <li key={s.name} className="grid h-24 place-items-center rounded-xl border border-club-900/10 bg-white p-4" title={s.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src + "?format=300w"} alt={s.name} loading="lazy" className="max-h-14 w-auto max-w-full object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Gallery strip */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <SectionTitle eyebrow="Since 1936" title="Moments from the club" action={<div className="flex flex-wrap gap-3"><a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-club-900/20 px-4 py-2 text-sm font-semibold hover:border-club-900"><span className="grid h-5 w-5 place-items-center rounded bg-accent-500 text-[10px] text-white" aria-hidden="true">▶</span>Watch on YouTube</a><Link href="/gallery/" className={btnDark}>Full gallery</Link></div>} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[gallery[1], gallery[4], gallery[11], gallery[14]].map((g, i) => (
            <Link key={g.src} href="/gallery/" className={`group relative overflow-hidden rounded-2xl ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}>
              <Photo src={g.src} alt={g.caption} className={`h-full w-full transition duration-500 group-hover:scale-105 ${i === 0 ? "aspect-square" : "aspect-[4/3]"}`} />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-club-950/90 to-transparent p-3 text-sm font-semibold text-white">{g.caption}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-accent-500 px-6 py-12 sm:px-12">
          <div className="absolute inset-0 stripe-bg opacity-60" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-white [font-family:var(--font-archivo)]">New to hockey, or coming back?</h2>
              <p className="mt-2 max-w-xl text-white/85">Answer three quick questions and we&apos;ll send you to the right PlayHQ registration form.</p>
            </div>
            <Link href="/join/" className={btnDark}>Start here</Link>
          </div>
        </div>
      </section>
    </>
  );
}
