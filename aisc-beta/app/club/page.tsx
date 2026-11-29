import type { Metadata } from "next";
import { PageHero, SectionTitle } from "@/components/ui";
import { photos, lifeMembers } from "@/lib/media";
import Photo from "@/components/Photo";

export const metadata: Metadata = { title: "Our club" };

const timeline = [
  { year: "1935", text: "The All India hockey team, led by Dhyan Chand, tours New Zealand and inspires Auckland's Indian community to form a club." },
  { year: "1936", text: "Auckland Indian Sports Club is founded. Chibba Lala is the first president and Khusal Madhu the first secretary. Early training is at Blanford Park, Grafton." },
  { year: "1948", text: "The club joins the Auckland Cricket and Auckland Hockey Associations." },
  { year: "1965", text: "AISC wins the NZISA Dhyan Chand trophy." },
  { year: "1972", text: "Junior hockey starts, and the men's first-grade team wins promotion to Premier grade." },
  { year: "2008", text: "Premier Men's Auckland champions, and named Auckland's top men's hockey club." },
  { year: "2010", text: "Premier Men's grade winners again." },
  { year: "2026", text: "90 years of AISC, celebrated at the Prize Giving and 90-Year Celebration in September." },
];

const historic = [
  { src: photos.team1948, caption: "Auckland Indian Sports Club, 1948-49" },
  { src: photos.cricket1948, caption: "Auckland Indian cricket team, 1948-49" },
  { src: photos.team1951, caption: "Auckland Indian Sports Club, 1951-52" },
];

export default function Club() {
  return (
    <>
      <section className="relative overflow-hidden bg-club-900 text-white">
        <Photo src={photos.historyHeader} alt="" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-club-950/95 via-club-900/85 to-club-900/40" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-400">Since 1936</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl [font-family:var(--font-archivo)]">Our story</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            More than 300 playing members, aged five to 60-plus, from many cultures. Our roots are in Auckland&apos;s Indian community, and our honours include national representatives and Auckland titles. We&apos;re a not-for-profit club built on fair play, fun and volunteers.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1fr] [&>*]:min-w-0">
        <div>
          <SectionTitle eyebrow="History" title="Ninety years in brief" />
          <ol className="relative space-y-7 border-l-2 border-accent-500 pl-8">
            {timeline.map((t) => (
              <li key={t.year} className="relative">
                <span className="absolute -left-[41px] top-1 h-5 w-5 rounded-full border-4 border-white bg-club-900" aria-hidden="true" />
                <p className="text-xl font-extrabold text-club-800 [font-family:var(--font-archivo)]">{t.year}</p>
                <p className="mt-1 text-club-900/80">{t.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-club-900/60">Former New Zealand representatives from the club include Peter Daji, Paresh Patel and Ian Woodley.</p>
        </div>
        <div className="space-y-4">
          {historic.map((h) => (
            <figure key={h.src} className="overflow-hidden rounded-2xl border border-club-900/10 bg-white">
              <Photo src={h.src} alt={h.caption} className="w-full" />
              <figcaption className="px-4 py-3 text-sm font-semibold">{h.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-mist py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle eyebrow="Honours" title="Life members" />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-accent-600">Active</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">{lifeMembers.active.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
            <div className="rounded-2xl bg-white p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-club-700">In memory and past</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-club-900/80">{lifeMembers.past.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="Governance" title="Documents" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { t: "Constitution and SGM/AGM 2026 papers", href: "https://www.aisc.org.nz/news-feed/special-amp-annual-general-meeting-2026" },
            { t: "Strategic Plan 2026", href: "https://www.aisc.org.nz/news-feed/strategic-plan-2026" },
            { t: "Ratified constitution update", href: "https://www.aisc.org.nz/news-feed/aiscnbspratified-constitution-communication-update" },
          ].map((d) => (
            <li key={d.t}>
              <a href={d.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 rounded-xl border border-club-900/10 bg-white px-5 py-4 hover:border-club-900">
                <span className="font-semibold">{d.t}</span>
                <span className="text-xs font-semibold uppercase text-accent-600">Open ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
