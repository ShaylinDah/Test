"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { allRolesOf, canUse, canEditField, canSeeField, isAdmin, relation, roleEnds, roleEndsText, rolesOf, todayISO } from "@/lib/crm/perm";
import { FIELDS, FIELD_GROUPS, LISTS, ROLES, TEAMS, splitList } from "@/lib/crm/schema";
import { attendance } from "@/lib/crm/util";
import { Avatar, Badge, btn, btnLight, card, fmt, fullName, input, PreviewNote } from "@/components/crm/ui";
import { canSeeFolder, folderById, type Folder } from "@/lib/crm/files";
import type { Member } from "@/lib/crm/types";
import MemberCard from "@/components/crm/MemberCard";
import { TOOLS } from "@/components/crm/Tools";

// How long a role lasts, counted from today.
const DURATIONS: { key: string; label: string; days?: number; months?: number }[] = [
  { key: "none", label: "No end date" },
  { key: "1d", label: "1 day", days: 1 },
  { key: "1w", label: "1 week", days: 7 },
  { key: "1m", label: "1 month", months: 1 },
  { key: "3m", label: "3 months", months: 3 },
  { key: "6m", label: "6 months", months: 6 },
  { key: "1y", label: "1 year", months: 12 },
];
function endFrom(key: string): string {
  const d = DURATIONS.find((x) => x.key === key);
  if (!d || (!d.days && !d.months)) return "";
  const t = new Date();
  if (d.days) t.setDate(t.getDate() + d.days);
  if (d.months) t.setMonth(t.getMonth() + d.months);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}
const KEEP = "keep";

function RolesPanel({ m }: { m: Member }) {
  const { user, members, update } = useCrm();
  const self = user?.id === m.id;
  const startEnds = roleEnds(m);
  const today = todayISO();
  const working = rolesOf(m);
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState<string[]>(working);
  const [len, setLen] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { setOpen(false); setMsg(""); }, [m.id]);

  const begin = () => {
    setOn(rolesOf(m));
    setLen(Object.fromEntries(ROLES.map((r) => [r, startEnds[r] && startEnds[r] > today ? KEEP : "none"])));
    setMsg(""); setOpen(true);
  };
  const lockedAdmin = (r: string) => self && r === "Admin";

  const save = () => {
    if (!on.length) { setMsg("Tick at least one role."); return; }
    const ends: Record<string, string> = {};
    for (const r of on) {
      const l = len[r] ?? "none";
      const e = l === KEEP ? startEnds[r] : endFrom(l);
      if (e) ends[r] = e;
    }
    // The club must always keep at least one admin with no end date.
    const otherForever = members.some((x) => x.id !== m.id && x.f.paused !== "Yes" && rolesOf(x).includes("Admin") && !roleEnds(x).Admin);
    if (!otherForever && !(on.includes("Admin") && !ends.Admin)) {
      setMsg("The club needs at least one admin with no end date. Make someone else a permanent admin first.");
      return;
    }
    const before = rolesOf(m);
    const main = on.includes(m.f.loginRole) ? m.f.loginRole : (ROLES.find((r) => on.includes(r)) ?? on[0]);
    const nice = (d: string) => fmt(d, { day: "numeric", month: "short", year: "numeric" });
    const changes: string[] = [];
    for (const r of on) {
      const was = before.includes(r);
      const endTxt = ends[r] ? ` until ${nice(ends[r])}` : "";
      if (!was) changes.push(`added ${r}${endTxt}`);
      else if ((startEnds[r] ?? "") !== (ends[r] ?? "")) changes.push(`${r} ${ends[r] ? `now ends ${nice(ends[r])}` : "now has no end date"}`);
    }
    for (const r of before) if (!on.includes(r)) changes.push(`removed ${r}`);
    if (!changes.length) { setOpen(false); return; }
    update(m.id, {
      loginRole: main,
      otherRoles: on.filter((r) => r !== main).join(", "),
      roleEnds: roleEndsText(ends),
    }, `Roles changed: ${changes.join(", ")}`);
    setOpen(false);
  };

  const ended = allRolesOf(m).filter((r) => !working.includes(r));
  return (
    <div role="group" aria-labelledby="roles-h" data-panel="roles">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p id="roles-h" className="text-sm font-semibold">Roles</p>
        {!open && <button type="button" className={btnLight} onClick={begin}>Change roles</button>}
      </div>
      {!open ? (
        <>
          <ul className="mt-3 space-y-1.5 text-sm">
            {working.map((r) => (
              <li key={r} className="flex flex-wrap items-center gap-2">
                <Badge tone={r === "Life Member" ? "gold" : "green"}>{r}</Badge>
                <span className="text-club-900/60">{startEnds[r] ? `Ends ${fmt(startEnds[r], { day: "numeric", month: "short", year: "numeric" })}` : "No end date"}</span>
              </li>
            ))}
            {working.length === 0 && <li className="text-club-900/60">No working roles. This person can sign in but sees very little.</li>}
          </ul>
          {ended.length > 0 && <p className="mt-2 text-xs text-club-900/50">Ended: {ended.map((r) => `${r} (${fmt(startEnds[r], { day: "numeric", month: "short", year: "numeric" })})`).join(", ")}</p>}
          <p className="mt-3 text-sm" data-access-summary><span className="font-semibold">Can use:</span> <span className="text-club-900/70">{["Dashboard", "My profile", ...TOOLS.filter((t) => t.area !== "profile" && canUse(m, t.area)).map((t) => t.label)].join(", ")}</span></p>
          <p className="mt-2 text-xs text-club-900/60">A person can hold several roles. They get everything each role allows.{isAdmin(user) && <> Change what a role can use in <Link href="/crm/roles/" className="font-semibold text-club-700 underline">Roles and access</Link>.</>}</p>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-club-900/60">Tick every role this person should have, and choose how long each one lasts.</p>
          <ul className="mt-3 divide-y divide-club-900/10">
            {ROLES.map((r) => {
              const ticked = on.includes(r);
              const lock = lockedAdmin(r) && ticked;
              return (
                <li key={r} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2" data-role={r}>
                  <label className="flex min-w-[13rem] flex-1 items-center gap-2 text-sm font-semibold">
                    <input type="checkbox" className="h-4 w-4 accent-club-700" checked={ticked} disabled={lock}
                      onChange={() => setOn(ticked ? on.filter((x) => x !== r) : [...on, r])} />
                    {r}
                  </label>
                  {ticked && (
                    <select className={`${input} !mt-0 !w-full sm:!w-56`} aria-label={`How long ${r} lasts`} disabled={lock}
                      value={lock ? "none" : (len[r] ?? "none")} onChange={(e) => setLen({ ...len, [r]: e.target.value })}>
                      {startEnds[r] && startEnds[r] > today && <option value={KEEP}>Keep: ends {fmt(startEnds[r], { day: "numeric", month: "short", year: "numeric" })}</option>}
                      {DURATIONS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
                    </select>
                  )}
                  {lock && <span className="w-full text-xs text-club-900/60">You can&apos;t remove or end your own admin role. Another admin can.</span>}
                </li>
              );
            })}
          </ul>
          {msg && <p className="mt-2 text-sm font-semibold text-accent-600" role="alert">{msg}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={save}>Save roles</button>
            <button type="button" className={btnLight} onClick={() => setOpen(false)}>Cancel</button>
          </div>
          <p className="mt-2 text-xs text-club-900/60">When a role ends, it drops off by itself and its access goes with it. Every change is saved in History with who made it.</p>
        </>
      )}
    </div>
  );
}


// Sign-in invite for new members: who it went to, whether they've used it, and a resend button.
function InviteRow({ m }: { m: Member }) {
  const { invites, accounts, sendInvite } = useCrm();
  const inv = invites[m.f.username];
  const hasLogin = accounts.some((a) => a.username.toLowerCase() === m.f.username.toLowerCase());
  if (!inv && hasLogin) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm" data-invite-row>
      <span className="font-semibold">Invite:</span>
      {inv?.accepted ? <Badge>Signed in {fmt(inv.accepted.slice(0, 10), { day: "numeric", month: "short" })}</Badge>
        : inv ? <Badge tone="gold">Sent to {inv.to}, not used yet</Badge> : <Badge tone="grey">Not sent yet</Badge>}
      {!inv?.accepted && (m.f.email
        ? <button type="button" className={btnLight} onClick={() => sendInvite(m.id)}>{inv ? "Send again" : "Send sign-in invite"}</button>
        : <span className="text-xs text-club-900/60">Add an email address first{rolesOf(m).some((r) => r === "Junior player" || r === "Youth player") ? ", or link them to a parent" : ""}.</span>)}
    </div>
  );
}

// Coaches and managers can run one or more teams, separate from the team they play in.
function StaffTeamsPanel({ m }: { m: Member }) {
  const { update } = useCrm();
  const [pick, setPick] = useState("");
  useEffect(() => { setPick(""); }, [m.id]);
  const roles = rolesOf(m);
  const staffRoles = roles.filter((r) => r === "Coach" || r === "Manager");
  if (!staffRoles.length) return null;
  const list = splitList(m.f.staffTeams);
  const set = (next: string[], note: string) => update(m.id, { staffTeams: next.join(", ") }, note);
  const choices = TEAMS.filter((t) => !list.includes(t));
  return (
    <div className="mt-4 border-t border-club-900/10 pt-4" data-panel="staff-teams">
      <p className="text-sm font-semibold">Teams they {staffRoles.length === 2 ? "coach or manage" : staffRoles[0] === "Coach" ? "coach" : "manage"}</p>
      {list.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {list.map((t) => (
            <li key={t} className="inline-flex items-center gap-1 rounded-full bg-club-100 py-1 pl-3 pr-1 text-sm font-semibold text-club-900">
              {t}
              <button type="button" aria-label={`Remove ${t}`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-club-900/10"
                onClick={() => set(list.filter((x) => x !== t), `No longer coaches or manages ${t}`)}>×</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-club-900/60">{m.f.team ? `None added, so they run the team they're in (${m.f.team}).` : "None yet. Add the teams they run."}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        <select className={`${input} !mt-0 !w-full sm:!w-64`} aria-label="Add a team they coach or manage" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Add a team…</option>
          {choices.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button type="button" className={btnLight} disabled={!pick} onClick={() => { set([...list, pick], `Now coaches or manages ${pick}`); setPick(""); }}>Add team</button>
      </div>
      <p className="mt-2 text-xs text-club-900/60">This is separate from the team they play in{m.f.team ? ` (${m.f.team})` : ""}. They get the squad, attendance, line-ups, messages and team folders for every team listed.</p>
    </div>
  );
}

// Links junior and youth players to a parent account, so the parent sees them on their dashboard and profile.
// The link is kept on the parent's record ("Linked children (usernames)").
function FamilyPanel({ m }: { m: Member }) {
  const { members, update } = useCrm();
  const [pick, setPick] = useState("");
  const roles = rolesOf(m);
  const parent = roles.includes("Parent");
  const young = roles.some((r) => r === "Junior player" || r === "Youth player");
  useEffect(() => { setPick(""); }, [m.id]);
  if (!parent && !young) return null;
  const kidsOf = (p: Member) => splitList(p.f.children);
  const setKids = (p: Member, list: string[], note: string) => update(p.id, { children: list.join(", ") }, note);
  const isYoung = (x: Member) => rolesOf(x).some((r) => r === "Junior player" || r === "Youth player");

  if (parent) {
    const linked = members.filter((x) => kidsOf(m).map((k) => k.toLowerCase()).includes(x.f.username.toLowerCase()));
    const choices = members.filter((x) => isYoung(x) && !linked.includes(x)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
    return (
      <div className="mt-4 border-t border-club-900/10 pt-4" data-panel="family">
        <p className="text-sm font-semibold">Linked children</p>
        <ul className="mt-2 divide-y divide-club-900/10 rounded-xl border border-club-900/10">
          {linked.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
              <Link href={`/crm/member/?id=${encodeURIComponent(k.id)}`} className="font-semibold hover:underline">{fullName(k)}</Link>
              <span className="text-club-900/60">{rolesOf(k).find((r) => r.endsWith("player"))}{k.f.team && `, ${k.f.team}`}</span>
              <button type="button" className="ml-auto text-xs font-semibold text-accent-600 hover:underline"
                onClick={() => setKids(m, kidsOf(m).filter((u) => u.toLowerCase() !== k.f.username.toLowerCase()), `Unlinked child ${fullName(k)}`)}>Unlink</button>
            </li>
          ))}
          {linked.length === 0 && <li className="px-3 py-2 text-sm text-club-900/60">No children linked yet.</li>}
        </ul>
        <div className="mt-2 flex flex-wrap gap-2">
          <select className={`${input} !mt-0 min-w-0 flex-1`} aria-label="Junior or youth player to link" value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Link a junior or youth player…</option>
            {choices.map((x) => <option key={x.id} value={x.id}>{fullName(x)} ({rolesOf(x).find((r) => r.endsWith("player"))}{x.f.team && `, ${x.f.team}`})</option>)}
          </select>
          <button type="button" className={btn} disabled={!pick} onClick={() => {
            const k = members.find((x) => x.id === pick); if (!k) return;
            setKids(m, [...kidsOf(m), k.f.username], `Linked child ${fullName(k)}`); setPick("");
          }}>Link</button>
        </div>
        <p className="mt-2 text-xs text-club-900/60">A parent sees each linked child on their dashboard, and can open their profile, medical details and member card.</p>
      </div>
    );
  }

  const parents = members.filter((p) => kidsOf(p).map((k) => k.toLowerCase()).includes(m.f.username.toLowerCase()));
  const choices = members.filter((p) => rolesOf(p).includes("Parent") && !parents.includes(p)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  return (
    <div className="mt-4 border-t border-club-900/10 pt-4" data-panel="family">
      <p className="text-sm font-semibold">Parent accounts</p>
      <ul className="mt-2 divide-y divide-club-900/10 rounded-xl border border-club-900/10">
        {parents.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
            <Link href={`/crm/member/?id=${encodeURIComponent(p.id)}`} className="font-semibold hover:underline">{fullName(p)}</Link>
            <span className="text-club-900/60">{p.f.username}</span>
            <button type="button" className="ml-auto text-xs font-semibold text-accent-600 hover:underline"
              onClick={() => setKids(p, kidsOf(p).filter((u) => u.toLowerCase() !== m.f.username.toLowerCase()), `Unlinked child ${fullName(m)}`)}>Unlink</button>
          </li>
        ))}
        {parents.length === 0 && <li className="px-3 py-2 text-sm text-club-900/60">Not linked to a parent account yet.</li>}
      </ul>
      <div className="mt-2 flex flex-wrap gap-2">
        <select className={`${input} !mt-0 min-w-0 flex-1`} aria-label="Parent account to link" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Link to a parent account…</option>
          {choices.map((p) => <option key={p.id} value={p.id}>{fullName(p)} ({p.f.username})</option>)}
        </select>
        <button type="button" className={btn} disabled={!pick} onClick={() => {
          const p = members.find((x) => x.id === pick); if (!p) return;
          setKids(p, [...kidsOf(p), m.f.username], `Linked child ${fullName(m)}`); setPick("");
        }}>Link</button>
      </div>
      <p className="mt-2 text-xs text-club-900/60">Only people with the Parent role are listed. A child can be linked to more than one parent.</p>
    </div>
  );
}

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
      <div className="mt-3 border-b border-club-900/10 pb-4"><RolesPanel m={m} /><StaffTeamsPanel m={m} /><FamilyPanel m={m} /></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <div>
          <p className="text-sm font-semibold">Sign-in</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {paused ? <Badge tone="red">Paused: can&apos;t sign in</Badge> : <Badge>Active: can sign in</Badge>}
            {self ? <span className="text-xs text-club-900/60">You can&apos;t pause your own account.</span> : (
              <button type="button" className={paused ? btn : btnLight} onClick={() => setPaused(m.id, !paused)}>{paused ? "Unpause account" : "Pause account"}</button>
            )}
          </div>
          <p className="mt-2 text-xs text-club-900/60">Pausing stops sign-in straight away. Nothing is deleted, and unpausing restores everything.</p>
          <InviteRow m={m} />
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


// Photo consent: is this person happy to appear in photos on the website and social media?
// Adults set their own. For junior and youth players a linked parent (or an admin) sets it, and the player sees it read-only.
function ConsentPanel({ m, rel }: { m: Member; rel: string }) {
  const { update } = useCrm();
  const child = rolesOf(m).some((r) => r === "Junior player" || r === "Youth player");
  const canSet = rel === "admin" || rel === "parent" || (rel === "self" && !child);
  const v = m.f.photoConsent;
  const set = (val: "Yes" | "No") => {
    const tags = splitList(m.f.tags).filter((t) => t !== "No photos");
    if (val === "No") tags.push("No photos");
    const who = rel === "parent" ? " by their parent" : rel === "admin" ? " by an admin" : "";
    update(m.id, { photoConsent: val, tags: tags.join(", ") }, `Photo consent changed to ${val === "Yes" ? "yes" : "no"}${who}`);
  };
  return (
    <section className={`${card} mb-4`} data-panel="consent">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-bold">{child ? "Photo consent (from a parent)" : "Photo consent"}</h2>
          <p className="mt-1 text-sm text-club-900/70">
            {rel === "self" ? "Are you" : `Is ${m.f.preferredName || m.f.firstName}`} happy to appear in club photos on the AISC website and social media?
          </p>
        </div>
        {v === "Yes" ? <Badge>Yes, happy to appear</Badge> : v === "No" ? <Badge tone="red">No photos, please</Badge> : <Badge tone="grey">Not answered yet</Badge>}
      </div>
      {canSet ? (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Photo consent">
          <button type="button" aria-pressed={v === "Yes"} className={v === "Yes" ? btn : btnLight} onClick={() => set("Yes")}>Yes</button>
          <button type="button" aria-pressed={v === "No"} className={v === "No" ? btn : btnLight} onClick={() => set("No")}>No</button>
        </div>
      ) : (
        <p className="mt-3 text-xs text-club-900/60">{child ? "A parent or guardian sets this from their own account. Ask them, or a club admin, if it needs changing." : "Only this person, or a club admin, can change this."}</p>
      )}
      <p className="mt-3 text-xs text-club-900/60">This can be changed at any time, and each change is saved in History. Whoever posts photos for the club checks this first.</p>
    </section>
  );
}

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

  const ROLE_KEYS = ["loginRole", "otherRoles", "roleEnds"];
  const editable = FIELDS.filter((f) => canSeeField(rel, f) && canEditField(rel, f) && f.key !== "password" && !ROLE_KEYS.includes(f.key));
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
          {rel !== "viewer" && <ConsentPanel m={m} rel={rel} />}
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
              const fields = FIELDS.filter((f) => f.group === g && canSeeField(rel, f) && f.key !== "password" && f.key !== "roleEnds");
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
