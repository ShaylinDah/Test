import type { Metadata } from "next";
import { sponsors } from "@/lib/data";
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
          {sponsors.funders.map((s) => (
            <li key={s} className="grid min-h-24 place-items-center rounded-2xl border border-navy-900/10 bg-white px-4 text-center font-semibold text-navy-900/75">{s}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-navy-900/60">Logos and links are added by volunteers in the CMS. Names shown as text in the preview.</p>
      </section>
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle eyebrow="Partner with us" title="Sponsorship packages" />
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((t) => (
              <div key={t.name} className={`flex flex-col rounded-3xl p-7 ${t.featured ? "bg-navy-900 text-white shadow-xl" : "border border-navy-900/10 bg-paper"}`}>
                <h3 className="text-xl font-extrabold [font-family:var(--font-archivo)]">{t.name}</h3>
                <p className={`mt-1 font-semibold ${t.featured ? "text-gold-400" : "text-gold-600"}`}>{t.price}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {t.perks.map((p) => <li key={p} className="flex gap-2"><span aria-hidden="true">✓</span>{p}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-navy-900/60">Example packages for the preview. The committee sets the real tiers.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="Get in touch" title="Become a sponsor" />
          <p className="text-navy-900/75">Tell us a little about your business and we&apos;ll come back with options. Our members and families are a loyal, local audience across Auckland.</p>
        </div>
        <div className="rounded-3xl border border-navy-900/10 bg-white p-6 sm:p-8">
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
