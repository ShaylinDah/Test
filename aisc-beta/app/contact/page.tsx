import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import NetlifyForm from "@/components/NetlifyForm";

export const metadata: Metadata = { title: "Contact" };

const roles = [
  { role: "General enquiries", email: "info@aisc.org.nz" },
  { role: "Hockey", email: "hockey@aisc.org.nz" },
  { role: "Junior hockey", email: "juniorhockey@aisc.org.nz" },
  { role: "Club secretary", email: "secretary@aisc.org.nz" },
  { role: "President", email: "president@aisc.org.nz" },
];

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to the right person, first time" intro="Pick a topic and your message goes straight to the volunteer who can help." />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          {roles.map((r) => (
            <a key={r.email} href={`mailto:${r.email}`} className="flex items-center justify-between gap-4 rounded-2xl border border-navy-900/10 bg-white px-5 py-4 transition hover:border-navy-900">
              <span className="font-semibold">{r.role}</span>
              <span className="truncate text-sm text-turf-500">{r.email}</span>
            </a>
          ))}
          <div className="rounded-2xl bg-navy-900 p-6 text-white">
            <p className="text-sm font-bold uppercase tracking-wider text-gold-400">Grounds</p>
            <p className="mt-2 text-white/80">Home turf and training venues, with maps and parking notes, are listed here. (To confirm with the club.)</p>
          </div>
        </div>
        <div className="rounded-3xl border border-navy-900/10 bg-white p-6 sm:p-8">
          <NetlifyForm
            name="contact"
            submitLabel="Send message"
            fields={[
              { name: "name", label: "Your name", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "topic", label: "Topic", type: "select", required: true, options: ["Joining the club", "Hockey", "Junior hockey", "Cricket", "Netball", "Sponsorship", "Volunteering", "Something else"] },
              { name: "message", label: "Message", type: "textarea", required: true },
            ]}
          />
        </div>
      </div>
    </>
  );
}
