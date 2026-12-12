"use client";
import { useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { teamsOf, wholeClub } from "@/lib/crm/perm";
import { LISTS } from "@/lib/crm/schema";
import { downloadTable } from "@/lib/crm/excel";
import { Badge, Gate, H1, MemberLink, btn, btnLight, card, fmt, fullName, input, PreviewNote } from "@/components/crm/ui";

const ITEMS = ["Playing shirt", "Socks", "Shorts", "Skirt", "Training top", "Goalkeeper kit", "Loan stick", "Club bag"];

function Uniforms() {
  const { user, members, issues, issue, toggleReturned } = useCrm();
  const admin = wholeClub(user);
  const teams = teamsOf(user);
  const people = members.filter((m) => admin || teams.includes(m.f.team)).sort((a, b) => a.f.firstName.localeCompare(b.f.firstName));
  const ids = new Set(people.map((m) => m.id));
  const mine = issues.filter((i) => ids.has(i.memberId));
  const [onlyOut, setOnlyOut] = useState(true);
  const [form, setForm] = useState({ memberId: "", item: ITEMS[0], size: "M", date: new Date().toISOString().slice(0, 10) });
  const byId = new Map(members.map((m) => [m.id, m]));
  const shown = mine.filter((i) => !onlyOut || !i.returned).sort((a, b) => b.date.localeCompare(a.date));
  const needs = people.filter((m) => m.f.loginRole === "Player" && !mine.some((i) => i.memberId === m.id && !i.returned));

  const counts = new Map<string, number>();
  for (const i of mine.filter((x) => !x.returned)) counts.set(`${i.item}|${i.size}`, (counts.get(`${i.item}|${i.size}`) ?? 0) + 1);

  return (
    <>
      <H1 sub={admin ? "What's out, who has it, and what size." : `Gear for ${teams.join(", ")}.`}>Uniforms and gear</H1>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={onlyOut} onChange={(e) => setOnlyOut(e.target.checked)} /> Only items not yet returned</label>
            <button type="button" className={`${btnLight} ml-auto`} onClick={() => downloadTable("Uniforms", ["Member", "Username", "Team", "Item", "Size", "Issued", "Returned"], shown.map((i) => { const m = byId.get(i.memberId); return [m ? fullName(m) : i.memberId, m?.f.username ?? "", m?.f.team ?? "", i.item, i.size, i.date, i.returned ? "Yes" : "No"]; }), "AISC-uniforms")}>Export to Excel</button>
          </div>
          <div className="thin-scroll-light overflow-x-auto rounded-2xl border border-club-900/10 bg-white">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-mist text-left text-xs uppercase tracking-wide text-club-900/60"><tr><th className="px-3 py-2">Member</th><th className="px-3 py-2">Item</th><th className="px-3 py-2">Size</th><th className="px-3 py-2">Issued</th><th className="px-3 py-2">Returned</th></tr></thead>
              <tbody className="divide-y divide-club-900/10">
                {shown.map((i) => {
                  const m = byId.get(i.memberId);
                  return (
                    <tr key={i.id}>
                      <td className="px-3 py-2">{m ? <><MemberLink m={m} /><span className="block text-xs text-club-900/50">{m.f.team}</span></> : i.memberId}</td>
                      <td className="px-3 py-2">{i.item}</td>
                      <td className="px-3 py-2">{i.size}</td>
                      <td className="px-3 py-2">{fmt(i.date)}</td>
                      <td className="px-3 py-2">
                        <button type="button" onClick={() => toggleReturned(i.id)} className="text-left">
                          {i.returned ? <Badge>Returned</Badge> : <Badge tone="red">Out · mark returned</Badge>}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {shown.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-club-900/60">Nothing outstanding.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <aside className="space-y-4">
          <form className={card} onSubmit={(e) => { e.preventDefault(); if (form.memberId) { issue({ ...form, returned: false }); setForm({ ...form, memberId: "" }); } }}>
            <h2 className="mb-3 font-bold">Issue an item</h2>
            <div className="space-y-2">
              <select className={input} value={form.memberId} onChange={(e) => { const m = byId.get(e.target.value); setForm({ ...form, memberId: e.target.value, size: m?.f.shirtSize || form.size }); }} aria-label="Member" required>
                <option value="">Choose a member…</option>
                {people.map((m) => <option key={m.id} value={m.id}>{fullName(m)}{m.f.team ? ` (${m.f.team})` : ""}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select className={input} value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} aria-label="Item">{ITEMS.map((i) => <option key={i}>{i}</option>)}</select>
                <select className={input} value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} aria-label="Size">{[...LISTS.Sizes, "One size"].map((s) => <option key={s}>{s}</option>)}</select>
              </div>
              <input type="date" className={input} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-label="Date issued" />
              <button className={`${btn} w-full`}>Issue</button>
            </div>
          </form>
          <section className={card}>
            <h2 className="mb-2 font-bold">Players with no kit</h2>
            <p className="text-sm text-club-900/70">{needs.length ? needs.map((m) => fullName(m)).join(", ") : "Everyone has kit."}</p>
          </section>
          <section className={card}>
            <h2 className="mb-2 font-bold">Out right now</h2>
            <ul className="text-sm">
              {[...counts].sort().map(([k, n]) => { const [item, size] = k.split("|"); return <li key={k} className="flex justify-between py-0.5"><span>{item} · {size}</span><span className="font-semibold tabular-nums">{n}</span></li>; })}
            </ul>
          </section>
        </aside>
      </div>
      <PreviewNote>The issued kit is made up. In the real system you could also email everyone who still has gear out at the end of the season.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="uniforms"><Uniforms /></Gate>;
}
