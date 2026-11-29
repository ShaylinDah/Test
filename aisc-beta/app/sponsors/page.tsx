import type { Metadata } from "next";
import { sponsorLogos } from "@/lib/media";
import { PageHero, SectionTitle } from "@/components/ui";
import NetlifyForm from "@/components/NetlifyForm";

export const metadata: Metadata = { title: "Sponsors" };

const tiers = [
  { name: "Club Partner", price: "From NZ$5,000 / season", perks: ["Logo on playing shirts", "Home page and every team page", "Naming of a club event", "Monthly click and reach report"], featured: true },
  { name: "Team Sponsor", price: "From NZ$1,500 / season", perks: ["Logo on one team's page and kit", "Social media shout-outs each round", "Match report mentions"] },
  { name: "Community Supporter", price: "From NZ$500 / season", perks: ["Logo on the sponsors wall", "Thank-you post on social media"] },
];

export default function Sponsors() {
  return (
    <>
      <PageHero eyebrow="Partners" title="The people who keep AISC on the turf" intro="Our funders and sponsors make affordable sport possible for hundreds of Aucklanders. Every logo here links out, and partners get a report of the visits we send them." />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="Thank you" title="Funders and grant partners" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {sponsorLogos.map((s) => (
            <li key={s.name} className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-club-900/10 bg-white p-5 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src + "?format=300w"} alt="" loading="lazy" className="h-16 w-auto max-w-full object-contain" />
              <span className="text-xs font-semibold text-club-900/70">{s.name}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-club-900/60">Logos from the club&apos;s current sponsors page. In the full site each logo links to the sponsor and clicks are counted for their report.</p>
      </section>
      <section className="bg-mist py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle eyebrow="Partner with us" title="Sponsorship packages" />
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((t) => (
              <div key={t.name} className={`flex flex-col rounded-3xl p-7 ${t.featured ? "bg-club-900 text-white shadow-xl" : "border border-club-900/10 bg-paper"}`}>
                <h3 className="text-xl font-extrabold [font-family:var(--font-archivo)]">{t.name}</h3>
                <p className={`mt-1 font-semibold ${t.featured ? "text-accent-400" : "text-accent-600"}`}>{t.price}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {t.perks.map((p) => <li key={p} className="flex gap-2"><span aria-hidden="true">✓</span>{p}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-club-900/60">Example packages for the preview. The committee sets the real tiers.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="Get in touch" title="Become a sponsor" />
          <p className="text-club-900/75">Tell us a little about your business and we&apos;ll come back with options. Our members and families are a loyal, local audience across Auckland.</p>
        </div>
        <div className="rounded-3xl border border-club-900/10 bg-white p-6 sm:p-8">
          <NetlifyForm
            name="sponsor"
            submitLabel="Send enquiry"
            fields={[
              { name: "name", label: "Your name", required: true },
              { name: "business", label: "Business", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "tier", label: "Interested in", type: "select", options: tiers.map((t) => t.name) },
              { name: "message", label: "Anything else?", type: "textarea" },
            ]}
          />
        </div>
      </section>
    </>
  );
}
