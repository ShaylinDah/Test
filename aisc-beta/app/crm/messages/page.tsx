"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { isAdmin, teamsOf, wholeClub } from "@/lib/crm/perm";
import { TEAMS, splitList } from "@/lib/crm/schema";
import { ageOf } from "@/lib/crm/util";
import { Badge, Gate, H1, btn, card, fmt, fullName, input, PreviewNote } from "@/components/crm/ui";

function Messages() {
  const { user, members, outbox, send } = useCrm();
  const sp = useSearchParams();
  const admin = isAdmin(user);
  const groups = wholeClub(user) ? ["All active members", ...TEAMS, "Tag: Volunteer", "Tag: Fees owing"] : teamsOf(user).length ? teamsOf(user) : user?.f.team ? [user.f.team] : [];
  const [to, setTo] = useState(sp.get("team") && groups.includes(sp.get("team")!) ? sp.get("team")! : groups[0] ?? "");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);

  const recipients = useMemo(() => {
    let people = members.filter((m) => m.f.status === "Active");
    if (to.startsWith("Tag: ")) people = people.filter((m) => splitList(m.f.tags).includes(to.slice(5)));
    else if (to !== "All active members") people = people.filter((m) => m.f.team === to);
    return people.map((m) => {
      const age = ageOf(m);
      const junior = age !== null && age < 18;
      return { m, junior, address: junior ? m.f.guardianEmail || m.f.email : m.f.email, via: junior && m.f.guardianName ? m.f.guardianName : "" };
    });
  }, [members, to]);

  const mine = outbox.filter((o) => admin || groups.includes(o.to));

  return (
    <>
      <H1 sub="Write to a team. For juniors, the message goes to their parent or guardian.">Messages</H1>
      <div className="grid gap-4 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <form className={card} onSubmit={(e) => { e.preventDefault(); send({ to, subject, body, recipients: recipients.length }); setSubject(""); setBody(""); setSent(true); }}>
          <label className="block text-sm font-semibold">To
            <select className={`${input} mt-1`} value={to} onChange={(e) => { setTo(e.target.value); setSent(false); }}>{groups.map((g) => <option key={g}>{g}</option>)}</select>
          </label>
          <label className="mt-3 block text-sm font-semibold">Subject
            <input className={`${input} mt-1`} value={subject} onChange={(e) => { setSubject(e.target.value); setSent(false); }} placeholder="Training moved to Thursday" required />
          </label>
          <label className="mt-3 block text-sm font-semibold">Message
            <textarea className={`${input} mt-1 min-h-40`} value={body} onChange={(e) => { setBody(e.target.value); setSent(false); }} placeholder={`Kia ora ${to},\n\n…`} required />
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className={btn}>Send to {recipients.length} people</button>
            {sent && <p role="status" className="text-sm font-semibold text-club-700">Saved. In the preview nothing is actually emailed.</p>}
          </div>
        </form>
        <section className={card}>
          <h2 className="mb-2 font-bold">Who this reaches ({recipients.length})</h2>
          <ul className="max-h-96 divide-y divide-club-900/10 overflow-y-auto text-sm">
            {recipients.map(({ m, junior, via }) => (
              <li key={m.id} className="py-1.5">
                <span className="font-medium">{fullName(m)}</span>
                {junior && <span className="ml-1"><Badge tone="grey">Junior</Badge></span>}
                {via && <span className="block text-xs text-club-900/60">via {via}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {mine.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold">Sent from this preview</h2>
          <ul className="space-y-2">
            {mine.map((o) => (
              <li key={o.id} className={card}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{o.subject}</p>
                  <Badge tone="grey">Not actually sent</Badge>
                </div>
                <p className="text-sm text-club-900/60">To {o.to} ({o.recipients} people) · from {o.from} · {fmt(o.date.slice(0, 10))}</p>
                <p className="mt-2 whitespace-pre-line text-sm">{o.body}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <PreviewNote>The real system sends by email (and text, if the club wants it) and shows who opened each message.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="messages"><Suspense><Messages /></Suspense></Gate>;
}
