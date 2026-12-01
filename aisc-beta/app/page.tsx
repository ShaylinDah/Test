import Link from "next/link";
import { thisWeekend, results, posts, fmtDate } from "@/lib/data";
import { photos, sponsorLogos, gallery, YOUTUBE_CHANNEL } from "@/lib/media";
import Photo from "@/components/Photo";
import HeroVideo from "@/components/HeroVideo";
import { FixtureCard, ResultRow, SectionTitle, SampleTag, btnPrimary, btnGhost } from "@/components/ui";

const linkCls = "text-sm font-semibold text-club-700 hover:underline";

export default function Home() {
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <>
      {/* Hero: one message, two actions */}
      <section className="relative overflow-hidden bg-club-900 text-white">
        <HeroVideo poster={photos.mens} />
        <div className="absolute inset-0 bg-gradient-to-r from-club-950/90 via-club-900/70 to-club-900/30" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Auckland Indian Sports Club · Est. 1936</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl [font-family:var(--font-archivo)]">
            Ninety years of hockey, one club family.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">Hockey, cricket and netball for every age. Find your team and sign up in minutes.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/join/" className={btnPrimary}>Join for 2027</Link>
            <Link href="/draw/" className={btnGhost}>This weekend&apos;s games</Link>
          </div>
        </div>
      </section>

      {/* Pathways */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionTitle title="Find your team" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { t: "Juniors", d: "Year 1 to 8", href: "/hockey/#juniors" },
            { t: "Youth", d: "Under 18", href: "/hockey/#youth" },
            { t: "Men", d: "Five senior teams", href: "/hockey/#men" },
            { t: "Women", d: "Joint teams with Western", href: "/hockey/#women" },
          ].map((c) => (
            <Link key={c.t} href={c.href} className="group rounded-2xl border border-club-900/10 p-5 transition hover:border-club-700 sm:p-6">
              <h3 className="text-lg font-bold sm:text-xl">{c.t}</h3>
              <p className="mt-1 text-sm text-club-900/60">{c.d}</p>
              <p className="mt-4 text-sm font-semibold text-accent-500 group-hover:underline">See teams →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* This weekend */}
      <section className="bg-mist py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle title="This weekend" action={<div className="flex items-center gap-3"><SampleTag /><Link href="/draw/" className={linkCls}>Full draw →</Link></div>} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {thisWeekend.slice(2, 6).map((f) => <FixtureCard key={f.team} f={f} />)}
          </div>
        </div>
      </section>

      {/* Results + news */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 [&>*]:min-w-0">
        <div>
          <SectionTitle title="Latest results" action={<Link href="/draw/" className={linkCls}>All results →</Link>} />
          <ul className="divide-y divide-club-900/10">
            {results.slice(0, 4).map((r) => <ResultRow key={r.team} r={r} />)}
          </ul>
        </div>
        <div>
          <SectionTitle title="Club news" action={<Link href="/news/" className={linkCls}>All news →</Link>} />
          <ul className="divide-y divide-club-900/10">
            {latest.map((p) => (
              <li key={p.slug}>
                <Link href={`/news/${p.slug}/`} className="group block py-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-club-900/50">{fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
                  <h3 className="mt-1 text-lg font-bold group-hover:text-accent-500">{p.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
        <SectionTitle title="Moments from the club" action={<div className="flex gap-4"><a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className={linkCls}>YouTube ↗</a><Link href="/gallery/" className={linkCls}>Gallery →</Link></div>} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[gallery[1], gallery[4], gallery[13], gallery[14]].map((g) => (
            <Link key={g.src} href="/gallery/" className="group overflow-hidden rounded-2xl">
              <Photo src={g.src} alt={g.caption} className="aspect-[4/3] h-full w-full transition duration-500 group-hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      {/* Sponsors */}
      <section className="border-t border-club-900/10 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-club-900/50">Thank you to our funders and sponsors</h2>
            <Link href="/sponsors/" className={linkCls}>Become a sponsor →</Link>
          </div>
          <ul className="grid grid-cols-3 items-center gap-x-8 gap-y-6 sm:grid-cols-5 lg:grid-cols-7">
            {sponsorLogos.map((s) => (
              <li key={s.name} className="flex h-14 items-center justify-center" title={s.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src + "?format=300w"} alt={s.name} loading="lazy" className="max-h-12 w-auto max-w-full object-contain opacity-80 transition hover:opacity-100" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
