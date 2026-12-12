"use client";
import { useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { rolesOf } from "@/lib/crm/perm";
import { LISTS } from "@/lib/crm/schema";
import { dmy } from "@/lib/crm/util";
import type { Member } from "@/lib/crm/types";
import { ASSOCIATE_FEE } from "@/lib/data";
import { Badge, Gate, H1, MemberLink, btn, btnLight, card, input, PreviewNote } from "@/components/crm/ui";

const isAssociate = (m: Member) => rolesOf(m).includes("Associate member") || /associate|affiliate/i.test(m.f.membershipType ?? "");
const todayDMY = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };
const niceDMY = (s?: string) => { const d = dmy(s); return d ? d.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" }) : ""; };

function Fees() {
  const { members, update } = useCrm();
  const [show, setShow] = useState<"all" | "owing" | "paid">("all");
  const [method, setMethod] = useState<Record<string, string>>({});
  const assoc = members.filter((m) => isAssociate(m) && m.f.status !== "Deceased").sort((a, b) => a.f.lastName.localeCompare(b.f.lastName));
  const paid = assoc.filter((m) => m.f.feesPaid === "Yes");
  const owing = assoc.filter((m) => m.f.feesPaid !== "Yes");
  const collected = paid.reduce((a, m) => a + (Number(m.f.amountPaid) || ASSOCIATE_FEE), 0);
  const list = show === "paid" ? paid : show === "owing" ? owing : assoc;
  const methods = LISTS.PayMethods.filter((x) => x !== "PlayHQ");

  const record = (m: Member) => {
    const how = method[m.id] ?? "Bank transfer";
    update(m.id, { feesPaid: "Yes", amountPaid: how === "Waived" ? "0" : String(ASSOCIATE_FEE), paymentDate: todayDMY(), paymentMethod: how },
      how === "Waived" ? "2027 associate fee waived" : `2027 associate fee of $${ASSOCIATE_FEE} paid (${how.toLowerCase()})`);
  };
  const undo = (m: Member) => update(m.id, { feesPaid: "No", amountPaid: "", paymentDate: "", paymentMethod: "" }, "2027 associate fee payment taken off");

  return (
    <>
      <H1 sub={`Associate members pay $${ASSOCIATE_FEE} a year. Record each payment here so the club always knows who has paid.`}>Membership fees</H1>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={card}><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-club-900/55">Associate members</p><p className="mt-1 text-3xl font-extrabold tabular-nums [font-family:var(--font-archivo)]">{assoc.length}</p></div>
        <div className={card}><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-club-900/55">Paid for 2027</p><p className="mt-1 text-3xl font-extrabold tabular-nums text-club-700 [font-family:var(--font-archivo)]">{paid.length}</p></div>
        <div className={card}><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-club-900/55">Still owing</p><p className="mt-1 text-3xl font-extrabold tabular-nums text-accent-600 [font-family:var(--font-archivo)]">{owing.length}</p></div>
        <div className={card}><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-club-900/55">Collected</p><p className="mt-1 text-3xl font-extrabold tabular-nums [font-family:var(--font-archivo)]">${collected}</p><p className="text-xs text-club-900/55">of ${assoc.length * ASSOCIATE_FEE} due</p></div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Show">
        {(["all", "owing", "paid"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${show === k ? "border-club-900 bg-club-900 text-white" : "border-club-900/15 bg-white hover:border-club-700"}`}>
            {k === "all" ? `Everyone (${assoc.length})` : k === "owing" ? `Owing (${owing.length})` : `Paid (${paid.length})`}
          </button>
        ))}
      </div>

      <div className="thin-scroll-light overflow-x-auto rounded-2xl border border-club-900/10 bg-white">
        <table className="w-full min-w-[640px] text-sm" data-table="associate-fees">
          <thead className="bg-mist text-left text-[11px] uppercase tracking-[0.12em] text-club-900/60">
            <tr><th className="px-4 py-2">Name</th><th className="px-4 py-2">Type</th><th className="px-4 py-2">2027 fee</th><th className="px-4 py-2">Paid on</th><th className="px-4 py-2 text-right">Record</th></tr>
          </thead>
          <tbody className="divide-y divide-club-900/10">
            {list.map((m) => {
              const done = m.f.feesPaid === "Yes";
              return (
                <tr key={m.id} data-member={m.id}>
                  <td className="px-4 py-2.5"><MemberLink m={m} /></td>
                  <td className="px-4 py-2.5 text-club-900/70">{m.f.membershipType || "Associate member"}</td>
                  <td className="px-4 py-2.5">{done ? <Badge>{m.f.paymentMethod === "Waived" ? "Waived" : `Paid $${m.f.amountPaid || ASSOCIATE_FEE}`}</Badge> : <Badge tone="red">Owing ${ASSOCIATE_FEE}</Badge>}</td>
                  <td className="px-4 py-2.5 text-club-900/70">{done ? `${niceDMY(m.f.paymentDate)}${m.f.paymentMethod ? `, ${m.f.paymentMethod.toLowerCase()}` : ""}` : "–"}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      {done ? <button type="button" className={btnLight} onClick={() => undo(m)}>Undo</button> : (
                        <>
                          <select className={`${input} !w-36`} aria-label={`How ${m.f.firstName} paid`} value={method[m.id] ?? "Bank transfer"} onChange={(e) => setMethod({ ...method, [m.id]: e.target.value })}>
                            {methods.map((x) => <option key={x}>{x}</option>)}
                          </select>
                          <button type="button" className={btn} onClick={() => record(m)}>Mark paid</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {list.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-club-900/60">Nobody here.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-club-900/60">Each payment is saved in the person&apos;s History with who recorded it. Associate members see whether they&apos;ve paid on their own dashboard.</p>
      <PreviewNote>No money changes hands here. In the real system the treasurer records payments as they reach the bank, and it could also take online payments.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="fees"><Fees /></Gate>;
}
