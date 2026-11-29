import type { Metadata } from "next";
import Link from "next/link";
import { posts, olderNews, fmtDate } from "@/lib/data";
import { photos } from "@/lib/media";
import { PageHero, SectionTitle } from "@/components/ui";
import Photo from "@/components/Photo";

export const metadata: Metadata = { title: "News" };

export default function News() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero eyebrow="News" title="Club news, notices and newsletters" intro="Everything from the club's news feed, in one place. Volunteers post new stories from a simple form in the CMS." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
        {sorted.map((p) => (
          <Link key={p.slug} href={`/news/${p.slug}/`} className="group flex flex-col overflow-hidden rounded-3xl border border-club-900/10 bg-white shadow-sm transition hover:shadow-lg">
            <Photo src={p.image ?? photos.historyHeader} alt="" className="h-48 w-full" />
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
              <h2 className="mt-2 text-xl font-bold group-hover:underline">{p.title}</h2>
              <p className="mt-2 text-club-900/70">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionTitle eyebrow="Archive" title="Older posts" />
        <ul className="divide-y divide-club-900/10 rounded-2xl border border-club-900/10 bg-white">
          {olderNews.map((n) => (
            <li key={n.url}>
              <a href={n.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-mist">
                <span className="font-semibold">{n.title}</span>
                <span className="shrink-0 text-sm text-club-900/60">{fmtDate(n.date, { day: "numeric", month: "short", year: "numeric" })}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-club-900/60">Older posts link to the current site for the preview. In the full build they are moved across.</p>
      </section>
    </>
  );
}
