import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { teams } from "@/lib/data";

export const metadata: Metadata = { title: "Cricket and netball" };

export default function Other() {
  const list = teams.filter((t) => t.code !== "hockey");
  return (
    <>
      <PageHero eyebrow="More than hockey" title="Cricket in summer, netball in winter" intro="AISC has fielded cricket teams for generations, and our netball teams keep growing. Same club, same welcome." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-2">
        {list.map((t) => (
          <Link key={t.slug} href={`/teams/${t.slug}/`} className="group rounded-3xl border border-navy-900/10 bg-white p-8 shadow-sm transition hover:shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{t.group}</p>
            <h2 className="mt-1 text-3xl font-extrabold [font-family:var(--font-archivo)]">{t.name}</h2>
            <p className="mt-3 text-navy-900/70">{t.blurb}</p>
            <p className="mt-4 text-sm"><span className="font-semibold">Training:</span> {t.training}</p>
            <p className="mt-6 font-semibold text-navy-700 group-hover:underline">Team page →</p>
          </Link>
        ))}
      </div>
    </>
  );
}
