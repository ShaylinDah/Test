import type { Metadata } from "next";
import { events, fmtDate } from "@/lib/data";
import { PageHero, SectionTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Events" };

function EventRow({ e, highlight }: { e: (typeof events)[number]; highlight?: boolean }) {
  const d = new Date(e.date + "T12:00:00");
  return (
    <li className={`flex gap-5 rounded-2xl border p-5 ${highlight ? "border-accent-500 bg-white shadow-md" : "border-club-900/10 bg-white"}`}>
      <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-xl text-center leading-none ${highlight ? "bg-accent-500 text-white" : "bg-club-900 text-white"}`}>
        <span>
          <span className="block text-xl font-extrabold [font-family:var(--font-archivo)]">{d.getDate()}</span>
          <span className="block text-[11px] uppercase tracking-wider">{d.toLocaleDateString("en-NZ", { month: "short" })}</span>
        </span>
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-bold">{e.title}</h3>
        <p className="text-sm font-semibold text-club-700">{e.when}</p>
        <p className="text-sm text-club-900/70">{e.venue}</p>
        {e.note && <p className="mt-1 text-sm text-club-900/70">{e.note}</p>}
      </div>
    </li>
  );
}

export default function Events() {
  const upcoming = events.filter((e) => e.upcoming);
  const past = events.filter((e) => !e.upcoming);
  return (
    <>
      <PageHero eyebrow="Club calendar" title="Events and club days" intro="Socials, prizegivings, tournaments and meetings, all in one place. In the full site, volunteers add events in the CMS and members can add them to their phone calendar." />
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="Coming up" title="2027" />
        <ul className="space-y-3">{upcoming.map((e) => <EventRow key={e.title} e={e} highlight />)}</ul>
        <div className="mt-6 rounded-2xl bg-mist p-6">
          <p className="font-bold">Club days through the year</p>
          <p className="mt-1 text-sm text-club-900/70">Dates to be confirmed. The club is looking for volunteers and sponsors to help run them. <a className="font-semibold text-accent-600 hover:underline" href="/contact/">Get involved →</a></p>
        </div>
        <div className="mt-14">
          <SectionTitle eyebrow="Looking back" title="2026, our 90th year" />
          <ul className="space-y-3">{past.map((e) => <EventRow key={e.title} e={e} />)}</ul>
          <p className="mt-4 text-sm text-club-900/60">Event details from the club&apos;s May 2026 newsletter and the SGM/AGM notice, as at {fmtDate("2026-11-30", { day: "numeric", month: "long", year: "numeric" })}.</p>
        </div>
      </div>
    </>
  );
}
