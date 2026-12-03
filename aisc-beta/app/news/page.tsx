import type { Metadata } from "next";
import { olderNews, fmtDate } from "@/lib/data";
import { NewsGrid } from "@/components/SiteContent";
import { PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "News" };

export default function News() {
  return (
    <>
      <PageHero eyebrow="News" title="Club news, notices and newsletters" intro="Everything from the club's news feed, in one place. Admins post new stories from the News and events tool in the member area." />
      <NewsGrid />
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
