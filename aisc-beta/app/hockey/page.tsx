import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { teams, Team } from "@/lib/data";

export const metadata: Metadata = { title: "Hockey" };

const groups: { id: string; title: string; intro: string; match: Team["group"][] }[] = [
  { id: "juniors", title: "Juniors", intro: "Year 1 to 8. Small-sided games, qualified coaches and lots of fun on Saturday mornings.", match: ["Juniors"] },
  { id: "youth", title: "Youth", intro: "Our U18 programme bridges juniors and seniors with structured training and match play.", match: ["Youth"] },
  { id: "men", title: "Men", intro: "Five men's teams in Auckland Hockey's Saturday competitions, from Premier Intercity to Division 3.", match: ["Senior men"] },
  { id: "women", title: "Women", intro: "AISC doesn't have its own women's team right now. Our women play in joint teams with Western Hockey Club.", match: ["Senior women"] },
];

export default function Hockey() {
  return (
    <>
      <PageHero eyebrow="Hockey at AISC" title="A team for every age and stage" intro="From five-year-olds picking up a stick for the first time to players who've been on the turf for decades. Pick your pathway to see teams, training times and the draw." />
      <nav className="sticky top-[72px] z-30 border-b border-club-900/10 bg-paper/90 backdrop-blur" aria-label="Pathways">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="shrink-0 rounded-full border border-club-900/15 bg-white px-4 py-1.5 text-sm font-semibold hover:border-club-900">{g.title}</a>
          ))}
        </div>
      </nav>
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-36">
            <h2 className="text-3xl font-extrabold [font-family:var(--font-archivo)]">{g.title}</h2>
            <p className="mt-2 max-w-2xl text-club-900/70">{g.intro}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teams.filter((t) => g.match.includes(t.group)).map((t) => (
                <Link key={t.slug} href={`/teams/${t.slug}/`} className="group flex flex-col rounded-2xl border border-club-900/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{t.grade}</p>
                  <h3 className="mt-1 text-xl font-bold">{t.name}</h3>
                  <p className="mt-2 text-sm text-club-900/70">{t.blurb}</p>
                  <p className="mt-4 text-sm"><span className="font-semibold">Training:</span> {t.training}</p>
                  <p className="mt-auto pt-5 text-sm font-semibold text-club-700 group-hover:underline">Team page, draw and ladder →</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
