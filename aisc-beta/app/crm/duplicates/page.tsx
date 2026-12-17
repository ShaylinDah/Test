"use client";
import { useMemo, useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { findDuplicates } from "@/lib/crm/util";
import type { Member } from "@/lib/crm/types";
import { Badge, Gate, H1, MemberLink, btn, btnLight, card, PreviewNote } from "@/components/crm/ui";

const SHOW = [["username", "Username"], ["dob", "Date of birth"], ["email", "Email"], ["mobile", "Mobile"], ["team", "Team"], ["status", "Status"], ["seasons", "Seasons"], ["memberSince", "Member since"]];

function Dupes() {
  const { members, merge } = useCrm();
  const list = useMemo(() => findDuplicates(members), [members]);
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [keep, setKeep] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string[]>([]);
  const shown = list.filter((d) => !skipped.has(d.a.id + d.b.id));

  const Col = ({ m, pairKey, selected }: { m: Member; pairKey: string; selected: boolean }) => (
    <label className={`block cursor-pointer rounded-xl border-2 p-3 ${selected ? "border-club-700 bg-club-100/40" : "border-club-900/10"}`}>
      <span className="flex items-center gap-2">
        <input type="radio" name={pairKey} checked={selected} onChange={() => setKeep({ ...keep, [pairKey]: m.id })} />
        <MemberLink m={m} />
        {selected && <Badge>Keep</Badge>}
      </span>
      <dl className="mt-2 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-2 gap-y-1 text-xs">
        {SHOW.map(([k, l]) => <div key={k} className="contents"><dt className="text-club-900/50">{l}</dt><dd className="break-words">{m.f[k] || "–"}</dd></div>)}
      </dl>
    </label>
  );

  return (
    <>
      <H1 sub="Records that look like the same person, found by name, email, mobile and date of birth.">Duplicates</H1>
      {done.length > 0 && <p role="status" className="mb-4 rounded-xl bg-club-100 px-4 py-3 text-sm font-medium text-club-800">Merged: {done.join(", ")}. Their history, tags, attendance and gear now sit on one record.</p>}
      {shown.length === 0 && <div className={card}>No likely duplicates left. Nice and tidy.</div>}
      <div className="space-y-4">
        {shown.map((d) => {
          const pairKey = d.a.id + d.b.id;
          // Default: keep the active record with more history
          const defaultKeep = d.a.f.status === "Active" && d.b.f.status !== "Active" ? d.a.id : d.b.f.status === "Active" && d.a.f.status !== "Active" ? d.b.id : d.a.id;
          const k = keep[pairKey] ?? defaultKeep;
          const [kept, dropped] = k === d.a.id ? [d.a, d.b] : [d.b, d.a];
          return (
            <section key={pairKey} className={card}>
              <div className="mb-3 flex flex-wrap gap-1">{d.reasons.map((r) => <Badge key={r} tone="red">{r}</Badge>)}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Col m={d.a} pairKey={pairKey} selected={k === d.a.id} />
                <Col m={d.b} pairKey={pairKey} selected={k === d.b.id} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={btn} onClick={() => { merge(kept.id, dropped.id); setDone([...done, `${dropped.f.username} into ${kept.f.username}`]); }}>Merge into {kept.f.username}</button>
                <button type="button" className={btnLight} onClick={() => setSkipped(new Set([...skipped, pairKey]))}>Not the same person</button>
              </div>
            </section>
          );
        })}
      </div>
      <PreviewNote>Merging keeps the record you pick, fills its gaps from the other one, and combines tags, seasons, attendance and history. Three made-up duplicates are planted so you can try it. Reset demo brings them back.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="duplicates"><Dupes /></Gate>;
}
