"use client";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { canSeeMember, isAdmin, rolesOf, relation, visibleFields } from "@/lib/crm/perm";
import { LISTS, ROLES, STARTER_TAGS, TEAMS, NO_TEAM, splitList } from "@/lib/crm/schema";
import { downloadMembers } from "@/lib/crm/excel";
import { Badge, Gate, H1, MemberLink, btn, btnLight, input, PreviewNote } from "@/components/crm/ui";

function Members() {
  const { user, members, update, extraTags, addTag } = useCrm();
  const q0 = useSearchParams();
  const [q, setQ] = useState(q0.get("q") ?? "");
  useEffect(() => { const v = q0.get("q"); if (v !== null) setQ(v); }, [q0]);
  const [team, setTeam] = useState(q0.get("team") ?? "");
  const [role, setRole] = useState(q0.get("role") ?? "");
  const [status, setStatus] = useState("");
  const [tag, setTag] = useState(q0.get("tag") ?? "");
  const [fees, setFees] = useState(q0.get("fees") ?? "");
  const [season, setSeason] = useState("");
  const [consent, setConsent] = useState(q0.get("consent") ?? "");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [bulkTag, setBulkTag] = useState("");
  const [busy, setBusy] = useState(false);
  const admin = isAdmin(user);

  const mine = useMemo(() => members.filter((m) => canSeeMember(user, m, members)), [members, user]);
  const allTags = useMemo(() => Array.from(new Set([...STARTER_TAGS, ...extraTags, ...mine.flatMap((m) => splitList(m.f.tags))])).sort(), [mine, extraTags]);
  const seasons = useMemo(() => Array.from(new Set(mine.flatMap((m) => splitList(m.f.seasons)))).sort().reverse(), [mine]);

  const list = mine.filter((m) => {
    const hay = `${m.f.firstName} ${m.f.lastName} ${m.f.preferredName ?? ""} ${m.f.username} ${m.f.email ?? ""}`.toLowerCase();
    return (!q || hay.includes(q.toLowerCase())) &&
      (!team || (team === NO_TEAM ? !m.f.team : m.f.team === team)) &&
      (!role || rolesOf(m).includes(role)) &&
      (!status || m.f.status === status) &&
      (!tag || splitList(m.f.tags).includes(tag)) &&
      (!fees || m.f.feesPaid === fees) &&
      (!season || splitList(m.f.seasons).includes(season)) &&
      (!consent || (consent === "Not answered" ? !m.f.photoConsent : m.f.photoConsent === consent));
  }).sort((a, b) => a.f.lastName.localeCompare(b.f.lastName) || a.f.firstName.localeCompare(b.f.firstName));

  const allSel = list.length > 0 && list.every((m) => sel.has(m.id));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const chosen = list.filter((m) => sel.has(m.id));
  const clear = () => { setQ(""); setTeam(""); setRole(""); setStatus(""); setTag(""); setFees(""); setSeason(""); setConsent(""); };
  const sel_ = "rounded-lg border border-club-900/15 bg-white px-2 py-2 text-sm";

  const applyTag = () => {
    const t = bulkTag.trim();
    if (!t) return;
    if (!allTags.includes(t)) addTag(t);
    for (const m of chosen) if (!splitList(m.f.tags).includes(t)) update(m.id, { tags: [...splitList(m.f.tags), t].join(", ") }, `Tagged "${t}"`);
    setBulkTag("");
  };

  return (
    <>
      <H1 sub={admin ? "Everyone in the club, past and present." : "The players in your team. You only see the teams you look after."}>Members</H1>
      <div className="rounded-2xl border border-club-900/10 bg-white p-4">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <input className={`${input} col-span-2`} placeholder="Search name, username or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
          <select className={sel_} value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Team"><option value="">All teams</option>{[...TEAMS, NO_TEAM].map((t) => <option key={t}>{t}</option>)}</select>
          <select className={sel_} value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role"><option value="">All roles</option>{ROLES.map((t) => <option key={t}>{t}</option>)}</select>
          <select className={sel_} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="">Any status</option>{LISTS.Status.map((t) => <option key={t}>{t}</option>)}</select>
          <select className={sel_} value={season} onChange={(e) => setSeason(e.target.value)} aria-label="Season"><option value="">Any season</option>{seasons.map((t) => <option key={t}>{t}</option>)}</select>
          <select className={sel_} value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Tag"><option value="">Any tag</option>{allTags.map((t) => <option key={t}>{t}</option>)}</select>
          {admin && <select className={sel_} value={fees} onChange={(e) => setFees(e.target.value)} aria-label="Fees"><option value="">Fees: any</option><option value="Yes">Fees paid</option><option value="No">Fees owing</option></select>}
          <select className={sel_} value={consent} onChange={(e) => setConsent(e.target.value)} aria-label="Photo consent"><option value="">Photo consent: any</option><option value="Yes">Happy to appear in photos</option><option value="No">No photos</option><option value="Not answered">Not answered</option></select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-club-900/60">{list.length} of {mine.length} members <button type="button" onClick={clear} className="ml-2 font-semibold text-club-700 hover:underline">Clear filters</button></p>
          <button type="button" className={btnLight} disabled={busy} onClick={async () => { setBusy(true); await downloadMembers(chosen.length ? chosen : list, visibleFields(relation(user, list[0] ?? user!, members))); setBusy(false); }}>
            {busy ? "Preparing…" : `Export ${chosen.length ? `${chosen.length} selected` : "list"} to Excel`}
          </button>
        </div>
      </div>

      {chosen.length > 0 && (
        <div className="sticky top-16 z-10 mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-club-900 p-3 text-sm text-white">
          <span className="font-semibold">{chosen.length} selected</span>
          <input list="tag-list" className="min-w-0 flex-1 rounded-lg px-3 py-1.5 text-club-900" placeholder="Add a tag (pick or type a new one)" value={bulkTag} onChange={(e) => setBulkTag(e.target.value)} />
          <datalist id="tag-list">{allTags.map((t) => <option key={t} value={t} />)}</datalist>
          <button type="button" className="rounded-full bg-white px-3 py-1.5 font-semibold text-club-900" onClick={applyTag}>Add tag</button>
          <button type="button" className="rounded-full px-3 py-1.5 font-semibold text-white/80 hover:text-white" onClick={() => setSel(new Set())}>Clear</button>
        </div>
      )}

      <div className="thin-scroll-light mt-3 overflow-x-auto rounded-2xl border border-club-900/10 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-mist text-left text-xs uppercase tracking-wide text-club-900/60">
            <tr>
              <th className="w-10 px-3 py-2"><input type="checkbox" aria-label="Select all" checked={allSel} onChange={() => setSel(allSel ? new Set() : new Set(list.map((m) => m.id)))} /></th>
              <th className="px-3 py-2">Name</th><th className="px-3 py-2">Username</th><th className="px-3 py-2">Role</th><th className="px-3 py-2">Team</th><th className="px-3 py-2">Status</th>
              {admin && <th className="px-3 py-2">Fees</th>}
              <th className="px-3 py-2">Tags</th>
              <th className="sticky right-0 w-12 bg-mist px-3 py-2"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-club-900/10">
            {list.map((m) => (
              <tr key={m.id} className={sel.has(m.id) ? "bg-club-100/50" : ""}>
                <td className="px-3 py-2"><input type="checkbox" aria-label={`Select ${m.f.firstName}`} checked={sel.has(m.id)} onChange={() => toggle(m.id)} /></td>
                <td className="px-3 py-2"><MemberLink m={m} from="members" />{m.f.paused === "Yes" && <span className="ml-1"><Badge tone="red">Paused</Badge></span>}{m.source === "sample" ? "" : <span className="ml-1 text-xs text-club-700">●</span>}</td>
                <td className="px-3 py-2 font-mono text-xs text-club-900/70">{m.f.username}</td>
                <td className="px-3 py-2">{rolesOf(m).join(", ")}</td>
                <td className="px-3 py-2">{m.f.team || <span className="text-club-900/40">–</span>}</td>
                <td className="px-3 py-2"><Badge tone={m.f.status === "Active" ? "green" : "grey"}>{m.f.status || "–"}</Badge></td>
                {admin && <td className="px-3 py-2">{m.f.feesPaid === "Yes" ? <Badge>Paid</Badge> : m.f.feesPaid === "No" ? <Badge tone="red">Owing</Badge> : ""}</td>}
                <td className="max-w-[260px] px-3 py-2"><div className="flex flex-wrap gap-1">{splitList(m.f.tags).slice(0, 3).map((t) => <Badge key={t} tone="grey">{t}</Badge>)}{splitList(m.f.tags).length > 3 && <span className="text-xs text-club-900/50">+{splitList(m.f.tags).length - 3}</span>}</div></td>
                <td className={`sticky right-0 px-2 py-1 text-right ${sel.has(m.id) ? "bg-club-100" : "bg-white"}`}>
                  <Link href={`/crm/member/?id=${encodeURIComponent(m.id)}&from=members`} aria-label={`Edit ${m.f.firstName} ${m.f.lastName}`} title="Open and edit" className="inline-grid h-9 w-9 place-items-center rounded-full text-club-700 hover:bg-club-100">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                  </Link>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={9} className="px-3 py-10 text-center text-club-900/60">No members match those filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <PreviewNote>Everyone marked ● came from the member sheet; everyone else is made up for the demo. In the real system, past seasons come from the club&apos;s PlayHQ exports.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="members"><Suspense><Members /></Suspense></Gate>;
}
