import type { Metadata } from "next";
import JoinChooser from "@/components/JoinChooser";
import { PageHero, SectionTitle, SampleTag } from "@/components/ui";
import { fees, keyDates, ASSOCIATE_FEE } from "@/lib/data";

export const metadata: Metadata = { title: "Join AISC" };

const faqs = [
  { q: "Do I need a PlayHQ account?", a: "Yes, for hockey and cricket. Hockey New Zealand and NZ Cricket run registrations through PlayHQ. After you send your answers, the club will reply with the right PlayHQ link. If you've played in NZ in recent seasons, you probably already have an account." },
  { q: "I've never played. Can I still join?", a: "Absolutely. Come to a have-a-go day or a pre-season training, borrow a stick, and we'll find the right team for you." },
  { q: "What gear do I need?", a: "A stick, shin pads and a mouthguard. Juniors can borrow sticks. Club playing uniform is ordered through our uniform supplier." },
  { q: "Can I pay fees in instalments?", a: "Yes. Talk to the treasurer before the early-bird date and we'll set up a plan. We never want cost to stop someone playing." },
  { q: "Can I join mid-season?", a: "Often yes, depending on team numbers. Email the hockey director and we'll let you know where there's space." },
];

export default function Join() {
  return (
    <>
      <PageHero eyebrow="2027 season" title="Join AISC in five quick steps" intro="Tell us what, where and how you like to play, then send your answers to the club. We'll reply with everything you need to get started." />

      <section id="join-form" className="relative z-10 mx-auto -mt-10 max-w-4xl scroll-mt-24 px-4 sm:px-6">
        <JoinChooser />
      </section>

      <section id="fees" className="mx-auto mt-20 grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr] [&>*]:min-w-0">
        <div>
          <SectionTitle eyebrow="What it costs" title="2027 fees" action={<SampleTag />} />
          <div className="overflow-x-auto rounded-2xl border border-club-900/10 bg-white">
            <table className="w-full min-w-[440px] text-sm">
              <thead className="bg-club-900 text-left text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3 text-right">Early bird (NZ$)</th>
                  <th className="px-4 py-3 text-right">Standard (NZ$)</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((f) => (
                  <tr key={f.group} className="border-t border-club-900/5">
                    <td className="px-4 py-3 font-medium">{f.group}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums text-turf-500">{f.early}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{f.standard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-club-900 px-5 py-4 text-white">
            <div>
              <p className="font-bold">Associate or affiliate membership</p>
              <p className="text-sm text-white/70">Not playing? Stay connected to the club. <a href="/join/?type=associate#join-form" className="font-semibold text-white underline">Apply online</a>, then sign the Code of Conduct.</p>
            </div>
            <p className="text-2xl font-extrabold [font-family:var(--font-archivo)]">${ASSOCIATE_FEE}</p>
          </div>
          <p className="mt-3 text-sm text-club-900/60">The associate fee is the club&apos;s published rate. Playing fees above are placeholders because the current site doesn&apos;t publish them. The committee sets real fees in the CMS each season, and they update here automatically.</p>
        </div>
        <div>
          <SectionTitle eyebrow="Diary" title="Key dates" />
          <ol className="relative space-y-5 border-l-2 border-accent-500 pl-6">
            {keyDates.map((k) => (
              <li key={k.label} className="relative">
                <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-paper bg-accent-500" aria-hidden="true" />
                <p className="text-sm font-bold text-club-700">{k.date}</p>
                <p className="text-club-900/80">{k.label}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-3xl px-4 sm:px-6">
        <SectionTitle eyebrow="Questions" title="FAQs" />
        <div className="divide-y divide-club-900/10 rounded-2xl border border-club-900/10 bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="text-accent-600 transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-club-900/75">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
