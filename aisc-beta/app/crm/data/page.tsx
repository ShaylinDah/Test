"use client";
import { useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { FIELDS, headerToKey } from "@/lib/crm/schema";
import { downloadMembers, readMembersFile } from "@/lib/crm/excel";
import { Badge, Gate, H1, btn, btnLight, card, PreviewNote } from "@/components/crm/ui";

type Preview = { rows: Record<string, string>[]; file: string; unknown: string[]; problems: string[]; isNew: number; isUpdate: number; withPw: number };

function Data() {
  const { members, importMembers } = useCrm();
  const [busy, setBusy] = useState(false);
  const [prev, setPrev] = useState<Preview | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (f: File) => {
    setError(null); setResult(null); setBusy(true);
    try {
      const rows = await readMembersFile(f);
      const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
      const unknown = headers.filter((h) => !headerToKey.has(h.trim().toLowerCase()));
      const existing = new Set(members.map((m) => m.f.username.toLowerCase()));
      const seen = new Set<string>();
      const problems: string[] = [];
      let isNew = 0, isUpdate = 0, withPw = 0;
      for (const r of rows) {
        const u = r["Username"].toLowerCase();
        if (seen.has(u)) problems.push(`${r["Username"]} appears twice in the file`);
        seen.add(u);
        if (existing.has(u)) isUpdate++; else isNew++;
        if (r["Password"]) withPw++;
        if (!r["Login role"]) problems.push(`${r["Username"]} has no Login role`);
      }
      setPrev({ rows, file: f.name, unknown, problems, isNew, isUpdate, withPw });
    } catch {
      setError("That file couldn't be read. Make sure it's an .xlsx saved from the member sheet.");
    }
    setBusy(false);
  };

  return (
    <>
      <H1 sub="Bring members in from Excel, or take any list out to Excel.">Import and export</H1>
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <section className={card}>
          <h2 className="font-bold">Import from Excel</h2>
          <p className="mt-1 text-sm text-club-900/70">Upload the AISC member sheet. New usernames are added, existing ones are updated, and anyone with a password can then sign in to this preview on this browser.</p>
          <label className={`${btn} mt-4 cursor-pointer`}>
            {busy ? "Reading…" : "Choose .xlsx file"}
            <input type="file" accept=".xlsx" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
          </label>
          <a href="/crm/AISC-Member-Import-Sheet.xlsx" download className={`${btnLight} ml-2 mt-4`}>Download the blank sheet</a>
          {error && <p role="alert" className="mt-3 text-sm font-medium text-accent-600">{error}</p>}
          {result && <p role="status" className="mt-3 rounded-lg bg-club-100 px-3 py-2 text-sm font-medium text-club-800">{result}</p>}
          {prev && (
            <div className="mt-4 rounded-xl border border-club-900/10 p-4 text-sm">
              <p className="font-bold">{prev.file}: {prev.rows.length} people</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge>{prev.isNew} new</Badge><Badge tone="grey">{prev.isUpdate} updates</Badge><Badge tone="grey">{prev.withPw} with a password</Badge>
              </div>
              {prev.unknown.length > 0 && <p className="mt-2 text-club-900/70">Columns we&apos;ll ignore: {prev.unknown.join(", ")}</p>}
              {prev.problems.length > 0 && <ul className="mt-2 list-disc pl-5 text-accent-600">{prev.problems.slice(0, 8).map((p) => <li key={p}>{p}</li>)}</ul>}
              <div className="mt-3 flex gap-2">
                <button type="button" className={btn} onClick={async () => {
                  const pw = Object.fromEntries(prev.rows.map((r) => [r["Username"], r["Password"] ?? ""]));
                  const res = await importMembers(prev.rows, pw);
                  setResult(`Imported: ${res.added} added, ${res.updated} updated.`);
                  setPrev(null);
                }}>Import {prev.rows.length} people</button>
                <button type="button" className={btnLight} onClick={() => setPrev(null)}>Cancel</button>
              </div>
            </div>
          )}
        </section>
        <section className={card}>
          <h2 className="font-bold">Export to Excel</h2>
          <p className="mt-1 text-sm text-club-900/70">Download every member with all {FIELDS.length - 1} fields, in the same layout as the import sheet, so it can go straight back in. You can also export any filtered list from the Members page.</p>
          <button type="button" className={`${btn} mt-4`} disabled={busy} onClick={async () => { setBusy(true); await downloadMembers(members, FIELDS, "AISC-all-members"); setBusy(false); }}>Export all {members.length} members</button>
          <h3 className="mt-6 font-bold">PlayHQ and Hockey NZ</h3>
          <p className="mt-1 text-sm text-club-900/70">In the real system, the club&apos;s PlayHQ registration export is imported each season and matched to members by their PlayHQ ID, so PlayHQ stays the source of truth for registrations.</p>
        </section>
      </div>
      <PreviewNote>Imports here are saved in this browser only. Passwords in the sheet are turned into a scrambled code before they&apos;re stored, but this is still a demo, so use made-up passwords.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="data"><Data /></Gate>;
}
