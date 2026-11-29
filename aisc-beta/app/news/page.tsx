import type { Metadata } from "next";
import Link from "next/link";
import { posts, fmtDate } from "@/lib/data";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "News" };

export default function News() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero eyebrow="News" title="Club news and match reports" intro="Results, stories and notices from around the club. Volunteers post these from a simple form in the CMS." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-2">
        {sorted.map((p) => (
          <Link key={p.slug} href={`/news/${p.slug}/`} className="group overflow-hidden rounded-3xl border border-navy-900/10 bg-white shadow-sm transition hover:shadow-lg">
            <div className="h-40 bg-navy-900 stripe-bg" aria-hidden="true" />
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
              <h2 className="mt-2 text-xl font-bold group-hover:underline">{p.title}</h2>
              <p className="mt-2 text-navy-900/70">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
