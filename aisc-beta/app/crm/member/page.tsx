"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { canEditField, canSeeField, isAdmin, relation, rolesOf } from "@/lib/crm/perm";
import { FIELDS, FIELD_GROUPS, LISTS, splitList } from "@/lib/crm/schema";
import { attendance } from "@/lib/crm/util";
import { Avatar, Badge, btn, btnLight, card, fmt, fullName, input, PreviewNote } from "@/components/crm/ui";
import { canSeeFolder, folderById, type Folder } from "@/lib/crm/files";
import type { Member } from "@/lib/crm/types";
import MemberCard from "@/components/crm/MemberCard";

function AccessPanel({ m }: { m: Member }) {
  const { user, members, grants, editGrants, folders, setGrant, setEditGrant, setPaused } = useCrm();
  const [pick, setPick] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  const mine = grants[m.id] ?? [];
  const edits = editGrants[m.id] ?? [];
  const self = user?.id === m.id;
  const paused = m.f.paused === "Yes";
  const listed = [...new Set([...mine, ...edits])];
  const alreadySees = (f: Folder) => canSeeFolder(m, f, members, []);
  const options = folders.filter((f) => !listed.includes(f.id) && !(isAdmin(m)));
  const label = (id: string) => {
    const f = folderById(id, folders);
    if (!f) return id;
    const kind = f.kind === "photos" ? "photos" : "documents";
    return f.area === "team" ? (f.custom ? `${f.team}: ${f.name}` : `${f.team} ${kind}`) : f.area === "club" ? `${f.name} (${kind})` : f.name;
  };
  const add = () => {
    const f = folderById(pick, folders);
    if (!f) return;
    if (!alreadySees(f)) setGrant(m.id, f.id, true, label(f.id));
    if (canEdit || alreadySees(f)) setEditGrant(m.id, f.id, true, label(f.id));
    setPick(""); setCanEdit(false);
  };
  const remove = (id: string) => { if (mine.includes(id)) setGrant(m.id, id, false, label(id)); if (edits.includes(id)) setEditGrant(m.id, id, false, label(id)); };
  const groups: [string, (f: Folder) => boolean][] = [
    ["Photo albums", (f) => f.kind === "photos"],
    ["Club and team documents", (f) => f.kind === "docs" && f.area !== "committee"],
    ["Committee folders", (f) => f.area === "committee"],
  ];
  return (
    <section className={`${card} mb-4`}>
      <h2 className="font-bold">Account and access</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <div>
          <p className="text-sm font-semibold">Sign-in</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {paused ? <Badge tone="red">Paused: can&apos;t sign in</Badge> : <Badge>Active: can sign in</Badge>}
            {self ? <span className="text-xs text-club-900/60">You can&apos;t pause your own account.</span> : (
              <button type="button" className={paused ? btn : btnLight} onClick={() => setPaused(m.id, !paused)}>{paused ? "Unpause account" : "Pause account"}</button>
            )}
          </div>
          <p className="mt-2 text-xs text-club-900/60">Pausing stops sign-in straight away. Nothing is deleted, and unpausing restores everything.</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Extra albums and folders</p>
          {isAdmin(m) ? <p className="mt-2 text-xs text-club-900/60">Admins already see and edit everything.</p> : (
            <>
              <ul className="mt-2 divide-y divide-club-900/10 rounded-xl border border-club-900/10">
                {listed.map((id) => {
                  return (
                    <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                      <span className="min-w-0 flex-1 basis-40 font-semibold">{label(id)}</span>
                      <label className="flex items-center gap-1.5 text-xs">
                        <input type="checkbox" checked={edits.includes(id)} onChange={(e) => setEditGrant(m.id, id, e.target.checked, label(id))} />
                        Can upload and edit
                      </label>
                      <button type="button" className="text-xs font-semibold text-accent-600 hover:underline" onClick={() => remove(id)}>Remove</button>
                    </li>
                  );
                })}
                {listed.length === 0 && <li className="px-3 py-2 text-xs text-club-900/60">None. They see what their role and team allow.</li>}
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <select className={`${input} min-w-0 flex-1 basis-48`} value={pick} onChange={(e) => { setPick(e.target.value); const f = folderById(e.target.value, folders); setCanEdit(!!f && alreadySees(f)); }} aria-label="Album or folder to give access to">
                  <option value="">Give access to an album or folder…</option>
                  {groups.map(([g, test]) => (
                    <optgroup key={g} label={g}>
                      {options.filter(test).map((f) => <option key={f.id} value={f.id}>{label(f.id)}{alreadySees(f) ? " (can already see)" : ""}</option>)}
                    </optgroup>
                  ))}
                </select>
                <label className="flex items-center gap-1.5 text-xs font-medium">
                  <input type="checkbox" checked={canEdit} onChange={(e) => setCanEdit(e.target.checked)} disabled={!!pick && !!folderById(pick, folders) && alreadySees(folderById(pick, folders)!)} />
                  Can upload and edit
                </label>
                <button type="button" className={btn} disabled={!pick} onClick={add}>Add</button>
              </div>
              <p className="mt-2 text-xs text-club-900/60">&quot;Can upload and edit&quot; lets them upload, rename, re-date and delete photos or files there, and change the album&apos;s details.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

const field = (k: string) => FIELDS.find((f) => f.key === k)!;

function Profile() {
  const { user, members, sessions, issues, update } = useCrm();
  const params = useSearchParams();
  const id = params.get("id") ?? "me";
  const tabParam = params.get("tab");
  const m = id === "me" ? user : members.find((x) => x.id === id);
  type Tab = "details" | "card" | "history" | "attendance";
  const [tab, setTab] = useState<Tab>(tabParam === "card" ? "card" : "details");
  useEffect(() => { setTab(tabParam === "card" ? "card" : "details"); }, [id, tabParam]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  if (!user) return null;
  if (!m) return <div className={card}>That member couldn&apos;t be found. They may have been merged into another record.</div>;
  const rel = relation(user, m, members);
  if (rel === "none") {
    return (
      <div className={card}>
        <h1 className="text-xl font-bold">Not available</h1>
        <p className="mt-2 text-club-900/70">You can only open your own profile, your children&apos;s, or players in a team you look after.</p>
      </div>
    );
  }

  const editable = FIELDS.filter((f) => canSeeField(rel, f) && canEditField(rel, f) && f.key !== "password");
  const a = attendance(m, sessions);
  const gear = issues.filter((i) => i.memberId === m.id);

  const timeline: { date: string; text: string; by?: string }[] = [
    ...(m.f.memberSince ? [{ date: `${m.f.memberSince.slice(-4)}-01-01`, text: "Joined AISC" }] : []),
    ...splitList(m.f.seasons).map((s) => ({ date: `${s}-04-01`, text: `Played the ${s} season` })),
    ...(m.f.lifeYear ? [{ date: `${m.f.lifeYear}-06-01`, text: "Made a Life Member" }] : []),
    ...(canSeeField(rel, field("feesPaid")) && m.f.feesPaid === "Yes" && m.f.paymentDate
      ? [{ date: m.f.paymentDate.split("/").reverse().join("-"), text: `Paid 2027 fees${m.f.amountPaid ? ` (NZ$${m.f.amountPaid})` : ""}` }]
      : []),
    ...(canSeeField(rel, field("itemsIssued")) ? gear.map((g) => ({ date: g.date, text: `Issued ${g.item} (${g.size})${g.returned ? ", since returned" : ""}` })) : []),
    ...m.history,
  ].sort((x, y) => y.date.localeCompare(x.date));

  const tabCls = (t: string) => `rounded-full px-3 py-1.5 text-sm font-semibold ${tab === t ? "bg-club-900 text-white" : "text-club-900/70 hover:bg-club-100"}`;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <Avatar m={m} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl [font-family:var(--font-archivo)]">{fullName(m)}</h1>
          <p className="font-mono text-sm text-club-900/60">Member ID {m.f.username}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {rolesOf(m).map((r) => <Badge key={r} tone={r === "Life Member" ? "gold" : "green"}>{r}</Badge>)}
            {m.f.team && <Badge tone="grey">{m.f.team}</Badge>}
            {m.f.status && <Badge tone={m.f.status === "Active" ? "green" : "grey"}>{m.f.status}</Badge>}
            {m.f.medical && canSeeField(rel, field("medical")) && <Badge tone="red">Medical alert</Badge>}
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1">
        <button type="button" className={tabCls("details")} onClick={() => setTab("details")}>Details</button>
        <button type="button" className={tabCls("card")} onClick={() => setTab("card")}>Member card</button>
        <button type="button" className={tabCls("history")} onClick={() => setTab("history")}>History</button>
        {m.f.team && <button type="button" className={tabCls("attendance")} onClick={() => setTab("attendance")}>Attendance</button>}
      </div>

      {tab === "details" && (
        <>
          {rel === "admin" && <AccessPanel m={m} />}
          {editable.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {editing ? (
                <>
                  <button type="button" className={btn} onClick={() => { update(m.id, draft, rel === "self" ? "Updated their own details" : undefined); setEditing(false); }}>Save changes</button>
                  <button type="button" className={btnLight} onClick={() => setEditing(false)}>Cancel</button>
                </>
              ) : (
                <button type="button" className={btn} onClick={() => { setDraft(Object.fromEntries(editable.map((f) => [f.key, m.f[f.key] ?? ""]))); setEditing(true); }}>Edit details</button>
              )}
              <span className="text-sm text-club-900/60">{rel === "admin" ? "As Admin you can change every field." : `You can change ${editable.length} of these fields.`}</span>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {FIELD_GROUPS.map((g) => {
              const fields = FIELDS.filter((f) => f.group === g && canSeeField(rel, f) && f.key !== "password");
              if (!fields.length) return null;
              return (
                <section key={g} className={card}>
                  <h2 className="mb-3 font-bold">{g}</h2>
                  <dl className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                    {fields.map((f) => {
                      const canEdit = editing && editable.includes(f);
                      let view: React.ReactNode = m.f[f.key] || <span className="text-club-900/30">–</span>;
                      if (f.key === "tags" && m.f.tags) view = <span className="flex flex-wrap gap-1">{splitList(m.f.tags).map((t) => <Badge key={t} tone="grey">{t}</Badge>)}</span>;
                      if (f.key === "children" && m.f.children) {
                        view = (
                          <span className="flex flex-wrap gap-2">
                            {splitList(m.f.children).map((c) => {
                              const k = members.find((x) => x.f.username.toLowerCase() === c.toLowerCase());
                              return k ? <Link key={c} className="font-semibold text-club-700 hover:underline" href={`/crm/member/?id=${k.id}`}>{fullName(k)}</Link> : <span key={c}>{c}</span>;
                            })}
                          </span>
                        );
                      }
                      return (
                        <div key={f.key} className="contents">
                          <dt className="text-club-900/60">{f.header}</dt>
                          <dd className="min-w-0 break-words">
                            {canEdit ? (
                              f.list ? (
                                <select className={input} value={draft[f.key] ?? ""} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} aria-label={f.header}>
                                  <option value="">–</option>
                                  {LISTS[f.list].map((o) => <option key={o}>{o}</option>)}
                                </select>
                              ) : (
                                <input className={input} value={draft[f.key] ?? ""} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} aria-label={f.header} />
                              )
                            ) : view}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              );
            })}
          </div>
          <PreviewNote>Fields your role isn&apos;t allowed to see are hidden completely. Coaches see medical and emergency details for their own players only; fees and home address stay between the member, their parent and the committee.</PreviewNote>
        </>
      )}

      {tab === "history" && (
        <ol className="relative ml-3 border-l-2 border-club-100">
          {timeline.map((h, i) => (
            <li key={i} className="relative mb-5 pl-5">
              <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-club-700" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-wide text-club-900/50">{fmt(h.date)}</p>
              <p className="font-medium">{h.text}{h.by && <span className="font-normal text-club-900/50"> · by {h.by}</span>}</p>
            </li>
          ))}
          {timeline.length === 0 && <li className="pl-5 text-club-900/60">No history yet.</li>}
        </ol>
      )}

      {tab === "card" && (
        <>
          <p className="mb-4 text-club-900/60">Show it at the clubrooms, prizegiving or partner discounts.</p>
          <MemberCard m={m} />
          <PreviewNote>The real card shows the member&apos;s photo and a scannable code, and can be added to Apple Wallet or Google Wallet.</PreviewNote>
        </>
      )}

      {tab === "attendance" && (
        <div className={card}>
          <p className="mb-3 font-bold">{a.pct === null ? "No sessions recorded" : `${a.pct}% attendance: ${a.came} of ${a.of} sessions with ${m.f.team}`}</p>
          <div className="flex flex-wrap gap-1.5">
            {sessions.filter((s) => s.team === m.f.team).sort((x, y) => x.date.localeCompare(y.date)).map((s) => (
              <span key={s.id} title={`${s.kind}, ${fmt(s.date)}`} className={`grid h-10 w-10 place-items-center rounded-lg text-[10px] font-bold ${s.present.includes(m.id) ? "bg-club-700 text-white" : "bg-red-50 text-accent-600"}`}>
                {fmt(s.date, { day: "numeric", month: "numeric" })}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-club-900/60">Green: attended. Red: missed.</p>
        </div>
      )}
    </>
  );
}

export default function Page() {
  return <Suspense><Profile /></Suspense>;
}
