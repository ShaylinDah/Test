import type { Metadata } from "next";
import Link from "next/link";
import { olderPosts, fmtDate } from "@/lib/data";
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
          {olderPosts.map((n) => (
            <li key={n.slug}>
              <Link href={`/news/${n.slug}/`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-mist">
                <span className="font-semibold">{n.title}</span>
                <span className="shrink-0 text-sm text-club-900/60">{fmtDate(n.date, { day: "numeric", month: "short", year: "numeric" })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
