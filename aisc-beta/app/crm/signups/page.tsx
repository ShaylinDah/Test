"use client";
import Link from "next/link";
import { useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { ROLES, TEAMS } from "@/lib/crm/schema";
import type { Member, Signup } from "@/lib/crm/types";
import { Badge, Gate, H1, btn, btnLight, card, fmt, fullName, input, PreviewNote } from "@/components/crm/ui";

const YOUNG = ["Junior player", "Youth player"];
const split = (name: string) => { const p = name.trim().split(/\s+/); return { firstName: p[0] ?? "", lastName: p.slice(1).join(" ") || "" }; };

function roleFor(s: Signup) {
  if (s.kind === "associate") return "Associate member";
  if (s.kind === "youth") return /youth/i.test(`${s.ageGroup} ${s.teams}`) ? "Youth player" : "Junior player";
  return "Player";
}
// The Join form's team names don't always match the member database's, so match on what they say.
function teamFor(s: Signup) {
  const all = TEAMS as readonly string[];
  const named = (s.teams ?? "").split(",").map((t) => t.trim()).find((t) => all.includes(t));
  if (named) return named;
  const text = `${s.ageGroup ?? ""} ${s.teams ?? ""}`;
  if (/youth|u18/i.test(text)) return "Youth U18";
  if (/year 1 to 4|fun sticks/i.test(text)) return "Juniors Year 1 to 4";
  if (/year 5 to 8|kiwi sticks/i.test(text)) return "Juniors Year 5 to 8";
  return "";
}
const typeFor = (role: string) => (role === "Associate member" ? "Associate member" : YOUNG.includes(role) ? "Junior playing member" : role === "Player" ? "Playing member" : "Non-playing member");

function InviteStatus({ m }: { m?: Member }) {
  const { invites, sendInvite } = useCrm();
  if (!m) return null;
  const inv = invites[m.f.username];
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" data-invite={m.f.username}>
      <span className="font-semibold">{fullName(m)}</span>
      <span className="text-club-900/60">{m.f.username}</span>
      {inv?.accepted ? <Badge>Signed in {fmt(inv.accepted.slice(0, 10), { day: "numeric", month: "short" })}</Badge>
        : inv ? <Badge tone="gold">Invite sent{inv.count > 1 ? ` ${inv.count} times` : ""}, not signed in yet</Badge>
        : <Badge tone="grey">No invite sent</Badge>}
      {!inv?.accepted && <button type="button" className="text-xs font-semibold text-club-700 hover:underline" onClick={() => sendInvite(m.id)}>{inv ? "Send again" : "Send invite"}</button>}
      {inv && !inv.accepted && <Link href={`/crm/welcome/?invite=${encodeURIComponent(m.f.username)}`} className="text-xs font-semibold text-club-700 underline" data-open-invite>Preview: open their invite link</Link>}
    </div>
  );
}

function SignupCard({ s, onDone }: { s: Signup; onDone: (t: string) => void }) {
  const { addMember, declineSignup, members } = useCrm();
  const [role, setRole] = useState(roleFor(s));
  const [team, setTeam] = useState(teamFor(s));
  const young = YOUNG.includes(role);
  const who = young && s.playerName ? s.playerName : s.name;
  const byId = (id?: string) => members.find((m) => m.id === id);

  const approve = () => {
    const person = split(who);
    const f: Record<string, string> = {
      ...person, loginRole: role, membershipType: typeFor(role), team: role === "Associate member" ? "" : team,
      position: s.position ?? "", mobile: young ? "" : s.phone, email: young ? "" : s.email,
      feesPaid: role === "Associate member" || role === "Player" || YOUNG.includes(role) ? "No" : "",
      notes: [s.message, s.connection && `Link to AISC: ${s.connection}`].filter(Boolean).join(" "),
    };
    const parent = young ? { ...split(s.name), email: s.email, mobile: s.phone } : undefined;
    const u = addMember(f, parent, s.id);
    onDone(`Approved ${who}. Welcome email and sign-in link sent to ${s.email} (username ${u}). See them under Approved.`);
  };

  const rows: [string, string | undefined][] = [
    ["Sport", s.sport], ["Age group", s.ageGroup], ["Competition", s.competition], ["Teams they're keen on", s.teams], ["Position", s.position],
    ["Player", s.playerName && `${s.playerName}${s.playerAge ? `, age ${s.playerAge}` : ""}`],
    [s.kind === "youth" ? "Parent or guardian" : "Name", s.name], ["Email", s.email], ["Phone", s.phone],
    ["Link to AISC", s.connection], ["Message", s.message],
  ];
  return (
    <article className={`${card} min-w-0`} data-signup={s.id}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-lg font-bold">{who}</p>
          <p className="text-sm text-club-900/60">Joined online {fmt(s.date, { day: "numeric", month: "short" })}</p>
        </div>
        {s.status === "new" ? <Badge tone="gold">Waiting</Badge> : s.status === "approved" ? <Badge>Approved</Badge> : <Badge tone="grey">Declined</Badge>}
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-club-900/60">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}
      </dl>
      {s.status === "new" && (
        <div className="mt-4 space-y-3 border-t border-club-900/10 pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Role
              <select className={`${input} mt-1`} value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.filter((r) => r !== "Admin" && r !== "Executive").map((r) => <option key={r}>{r}</option>)}</select>
            </label>
            {role !== "Associate member" && (
              <label className="text-sm font-semibold">Team
                <select className={`${input} mt-1`} value={team} onChange={(e) => setTeam(e.target.value)}>
                  <option value="">Not in a team yet</option>{TEAMS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            )}
          </div>
          <p className="text-xs text-club-900/60">
            {young ? `${s.playerName ?? "The player"} gets a ${role.toLowerCase()} record. The sign-in invite goes to ${s.name} at ${s.email}, and ${split(who).firstName} is linked to their parent login.`
              : `The sign-in invite goes to ${s.email}. No password is sent: they sign in with a link emailed to them.`}
            {role === "Associate member" && " Their $25 fee shows as owing on Membership fees until it's paid."}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={approve}>Approve and invite</button>
            <button type="button" className={btnLight} onClick={() => declineSignup(s.id)}>Decline</button>
          </div>
        </div>
      )}
      {s.status === "approved" && (
        <div className="mt-4 space-y-2 border-t border-club-900/10 pt-4">
          <InviteStatus m={byId(s.parentId) ?? byId(s.memberId)} />
          {s.parentId && <p className="text-xs text-club-900/60">Linked child: <Link className="font-semibold underline" href={`/crm/member/?id=${encodeURIComponent(s.memberId ?? "")}`}>{byId(s.memberId) ? fullName(byId(s.memberId)!) : s.playerName}</Link></p>}
          {!s.parentId && s.memberId && <Link className="text-xs font-semibold text-club-700 underline" href={`/crm/member/?id=${encodeURIComponent(s.memberId)}`}>Open their profile</Link>}
          <p className="text-xs text-club-900/50">Approved {s.decided && fmt(s.decided, { day: "numeric", month: "short" })}{s.decidedBy ? ` by ${s.decidedBy}` : ""}</p>
        </div>
      )}
      {s.status === "declined" && <p className="mt-3 text-xs text-club-900/50">Declined {s.decided && fmt(s.decided, { day: "numeric", month: "short" })}{s.decidedBy ? ` by ${s.decidedBy}` : ""}. Nothing was created.</p>}
    </article>
  );
}

function AddOne() {
  const { addMember } = useCrm();
  const blank = { firstName: "", lastName: "", email: "", mobile: "", role: "Player", team: "", pFirst: "", pLast: "", pEmail: "", pMobile: "" };
  const [v, setV] = useState(blank);
  const [msg, setMsg] = useState("");
  const young = YOUNG.includes(v.role);
  const ok = v.firstName.trim() && v.lastName.trim() && (young ? v.pFirst.trim() && v.pLast.trim() && /@/.test(v.pEmail) : /@/.test(v.email));
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const add = () => {
    const f: Record<string, string> = { firstName: v.firstName.trim(), lastName: v.lastName.trim(), email: young ? "" : v.email.trim(), mobile: young ? "" : v.mobile.trim(), loginRole: v.role, membershipType: typeFor(v.role), team: v.team };
    const parent = young ? { firstName: v.pFirst.trim(), lastName: v.pLast.trim(), email: v.pEmail.trim(), mobile: v.pMobile.trim() } : undefined;
    const u = addMember(f, parent);
    setMsg(`Added ${f.firstName} ${f.lastName}. Invite emailed to ${young ? parent!.email : f.email} (username ${u}).`);
    setV(blank);
  };
  return (
    <section className={card} data-add-member>
      <h2 className="text-lg font-bold">Add someone yourself</h2>
      <p className="mt-1 text-sm text-club-900/60">For someone who joined in person or by phone. They get the same sign-in invite.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">First name<input className={`${input} mt-1`} value={v.firstName} onChange={set("firstName")} /></label>
        <label className="text-sm font-semibold">Last name<input className={`${input} mt-1`} value={v.lastName} onChange={set("lastName")} /></label>
        <label className="text-sm font-semibold">Role
          <select className={`${input} mt-1`} value={v.role} onChange={set("role")}>{ROLES.filter((r) => r !== "Admin" && r !== "Executive").map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Team
          <select className={`${input} mt-1`} value={v.team} onChange={set("team")}><option value="">Not in a team yet</option>{TEAMS.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        {!young ? (
          <>
            <label className="text-sm font-semibold">Email<input type="email" className={`${input} mt-1`} value={v.email} onChange={set("email")} /></label>
            <label className="text-sm font-semibold">Mobile <span className="font-normal text-club-900/50">(optional)</span><input className={`${input} mt-1`} value={v.mobile} onChange={set("mobile")} /></label>
          </>
        ) : (
          <>
            <p className="text-sm text-club-900/70 sm:col-span-2">Juniors and youth are signed up through a parent or guardian. The invite goes to them, and the child is linked to their login. If the parent is already a member (same email), the child is added to their existing login.</p>
            <label className="text-sm font-semibold">Parent first name<input className={`${input} mt-1`} value={v.pFirst} onChange={set("pFirst")} /></label>
            <label className="text-sm font-semibold">Parent last name<input className={`${input} mt-1`} value={v.pLast} onChange={set("pLast")} /></label>
            <label className="text-sm font-semibold">Parent email<input type="email" className={`${input} mt-1`} value={v.pEmail} onChange={set("pEmail")} /></label>
            <label className="text-sm font-semibold">Parent mobile <span className="font-normal text-club-900/50">(optional)</span><input className={`${input} mt-1`} value={v.pMobile} onChange={set("pMobile")} /></label>
          </>
        )}
      </div>
      <button type="button" className={`${btn} mt-4`} disabled={!ok} onClick={add}>Add and invite</button>
      {msg && <p className="mt-2 text-sm font-semibold text-club-700" role="status">{msg}</p>}
    </section>
  );
}

function SignupsTool() {
  const { signups } = useCrm();
  const [tab, setTab] = useState<"new" | "approved" | "declined">("new");
  const [note, setNote] = useState("");
  const count = (s: Signup["status"]) => signups.filter((x) => x.status === s).length;
  const list = signups.filter((x) => x.status === tab).sort((a, b) => b.date.localeCompare(a.date));
  const tabs: [typeof tab, string][] = [["new", "Waiting"], ["approved", "Approved"], ["declined", "Declined"]];
  return (
    <>
      <H1 sub="Answers from the Join form land here. Check each one, choose their role and team, and approve. They're emailed a link to sign in, so nobody has to make up or send passwords.">New sign-ups</H1>
      <ol className="mb-5 grid gap-2 text-sm sm:grid-cols-3" aria-label="How a new member gets their login">
        {["They fill in the Join form on the website.", "An admin checks it here, picks a role and team, and presses Approve and invite.", "They get a welcome email with their username and a sign-in link. Parents get it for juniors and youth."].map((t, i) => (
          <li key={i} className="flex gap-2 rounded-xl bg-mist px-3 py-2"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-club-900 text-xs font-bold text-white">{i + 1}</span><span>{t}</span></li>
        ))}
      </ol>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setNote(""); }}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${tab === k ? "border-club-900 bg-club-900 text-white" : "border-club-900/15 bg-white hover:border-club-700"}`}>{label} ({count(k)})</button>
        ))}
      </div>
      {note && <p className="mb-4 rounded-xl bg-club-100 px-4 py-3 text-sm font-semibold text-club-900" role="status">{note}</p>}
      <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
        {list.map((s) => <SignupCard key={s.id} s={s} onDone={setNote} />)}
        {list.length === 0 && <p className="text-sm text-club-900/60">{tab === "new" ? "No one waiting. New Join form answers will show up here." : "Nothing here yet."}</p>}
      </div>
      <div className="mt-6"><AddOne /></div>
      <p className="mt-4 text-sm text-club-900/70">Adding lots of people at once, such as at the start of the season? Use <Link href="/crm/data/" className="font-semibold text-club-700 underline">Import and export</Link>, then send each person their invite from their profile.</p>
      <PreviewNote>No emails are really sent. Each invite is shown in Messages instead, and you can open the sign-in link here to see what the new member sees. Answers sent from the Join form on this browser show up here too. In the real system every Join form arrives here automatically.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="signups"><SignupsTool /></Gate>;
}
