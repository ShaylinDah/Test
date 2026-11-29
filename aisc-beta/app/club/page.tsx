import type { Metadata } from "next";
import { PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Our club" };

const timeline = [
  { year: "1936", text: "Auckland Indian Sports Club is founded, giving Auckland's Indian community a home for sport." },
  { year: "Decades of growth", text: "Hockey becomes the heart of the club, alongside cricket and later netball. (The club's full history goes here.)" },
  { year: "Today", text: "300+ playing members across hockey, cricket and netball, run entirely by volunteers." },
  { year: "2026", text: "A new strategic plan sets priorities for juniors, women's hockey and community partnerships." },
];

export default function Club() {
  return (
    <>
      <PageHero eyebrow="Since 1936" title="Our story" intro="For nine decades AISC has brought families together through sport. This is where we tell that story, and honour the people who built the club." />
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="History" title="Ninety years in brief" />
        <ol className="relative space-y-8 border-l-2 border-gold-500 pl-8">
          {timeline.map((t) => (
            <li key={t.year} className="relative">
              <span className="absolute -left-[41px] top-1 h-5 w-5 rounded-full border-4 border-paper bg-navy-900" aria-hidden="true" />
              <p className="text-xl font-extrabold [font-family:var(--font-archivo)]">{t.year}</p>
              <p className="mt-1 text-navy-900/80">{t.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-navy-900/60">Placeholder history for the preview. The club&apos;s historians supply the real milestones and photos.</p>
      </section>
      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Honours" title="Life members" />
            <div className="rounded-2xl border border-dashed border-navy-900/20 bg-paper p-8 text-navy-900/60">
              The full list of life members, with the year each was honoured and a short citation, is managed in the CMS.
            </div>
          </div>
          <div>
            <SectionTitle eyebrow="Records" title="Honours board" />
            <div className="rounded-2xl border border-dashed border-navy-900/20 bg-paper p-8 text-navy-900/60">
              Championship wins, representative players and club award winners by season, searchable by name and year.
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="Governance" title="Documents" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {["Constitution", "Code of Conduct", "Strategic Plan 2026", "AGM 2026 papers", "Annual report", "Privacy policy"].map((d) => (
            <li key={d} className="flex items-center justify-between rounded-xl border border-navy-900/10 bg-white px-5 py-4">
              <span className="font-semibold">{d}</span>
              <span className="text-xs font-semibold uppercase text-navy-900/50">PDF</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
