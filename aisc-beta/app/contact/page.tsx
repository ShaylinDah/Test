import type { Metadata } from "next";
import { PageHero, SectionTitle } from "@/components/ui";
import NetlifyForm from "@/components/NetlifyForm";
import { committee } from "@/lib/data";

export const metadata: Metadata = { title: "Contact" };

const roles = [
  { role: "General enquiries", email: "info@aisc.org.nz" },
  { role: "Hockey", email: "hockey@aisc.org.nz" },
  { role: "Junior hockey", email: "juniorhockey@aisc.org.nz" },
  { role: "Club secretary and membership", email: "secretary@aisc.org.nz" },
  { role: "President", email: "president@aisc.org.nz" },
];

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to the right person, first time" intro="Pick a topic and your message goes straight to the volunteer who can help. Want to volunteer or donate? Use the form too." />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.2fr] [&>*]:min-w-0">
        <div className="space-y-4">
          {roles.map((r) => (
            <a key={r.email} href={`mailto:${r.email}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-club-900/10 bg-white px-5 py-4 transition hover:border-club-900">
              <span className="font-semibold">{r.role}</span>
              <span className="text-sm text-accent-600">{r.email}</span>
            </a>
          ))}
          <div className="rounded-2xl bg-club-900 p-6 text-white">
            <p className="text-sm font-bold uppercase tracking-wider text-white/70">Where we train</p>
            <p className="mt-2 text-white/85">Premier Intercity Reserve men train Tuesdays from 6:00 pm at Avondale College.</p>
            <a className="mt-2 inline-block text-sm font-semibold text-white hover:underline" href="https://www.google.com/maps/search/?api=1&query=Avondale+College+Auckland" target="_blank" rel="noopener noreferrer">Map ↗</a>
          </div>
        </div>
        <div className="rounded-3xl border border-club-900/10 bg-white p-6 sm:p-8">
          <NetlifyForm
            name="contact"
            submitLabel="Send message"
            fields={[
              { name: "name", label: "Your name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "topic", label: "Topic", type: "select", required: true, options: ["Joining the club", "Hockey", "Junior hockey", "Cricket", "Netball", "Sponsorship", "Volunteering", "Donations", "Something else"] },
              { name: "message", label: "Message", type: "textarea", required: true },
            ]}
          />
        </div>
      </div>
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow="Who runs the club" title="Executive and committee" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {committee.map((c) => (
            <li key={c.role} className="rounded-2xl border border-club-900/10 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{c.role}</p>
              <p className="mt-1 text-lg font-bold">{c.name}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-club-900/60">From the club&apos;s 2025 committee list. Updated after each AGM in the CMS.</p>
      </section>
    </>
  );
}
