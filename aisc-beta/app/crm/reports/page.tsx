"use client";
import { useCrm } from "@/lib/crm/store";
import { canSeeMember, isAdmin, rolesOf, teamsOf, wholeClub } from "@/lib/crm/perm";
import { ROLES, TEAMS, splitList } from "@/lib/crm/schema";
import { ageOf, attendance } from "@/lib/crm/util";
import { downloadTable } from "@/lib/crm/excel";
import { Bars, Gate, H1, btnLight, card, PreviewNote } from "@/components/crm/ui";

function Reports() {
  const { user, members, sessions, issues } = useCrm();
  const admin = isAdmin(user);
  const scope = members.filter((m) => canSeeMember(user, m, members));
  const teams = wholeClub(user) ? [...TEAMS] : teamsOf(user);
  const players = scope.filter((m) => m.f.loginRole === "Player");

  const byRole = ROLES.map((r) => ({ label: r, value: scope.filter((m) => rolesOf(m).includes(r)).length })).filter((r) => r.value);
  const byTeam = teams.map((t) => ({ label: t, value: players.filter((m) => m.f.team === t).length }));
  const att = teams.map((t) => {
    const squad = players.filter((m) => m.f.team === t);
    const pcts = squad.map((m) => attendance(m, sessions).pct).filter((x): x is number => x !== null);
    const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
    return { label: t, value: avg, note: `${avg}%` };
  });
  const bands: [string, number, number][] = [["Under 10", 0, 9], ["10 to 17", 10, 17], ["18 to 34", 18, 34], ["35 to 49", 35, 49], ["50 to 64", 50, 64], ["65 and over", 65, 200]];
  const ages = bands.map(([label, a, b]) => ({ label, value: scope.filter((m) => { const x = ageOf(m); return x !== null && x >= a && x <= b; }).length }));
  const newRet = [
    { label: "New for 2027", value: scope.filter((m) => splitList(m.f.tags).includes("New for 2027")).length },
    { label: "Returning", value: scope.filter((m) => splitList(m.f.tags).includes("Returning player")).length },
  ];
  const paid = players.filter((m) => m.f.feesPaid === "Yes");
  const owing = players.filter((m) => m.f.feesPaid === "No");
  const total = paid.reduce((s, m) => s + (Number(m.f.amountPaid) || 0), 0);
  const ids = new Set(scope.map((m) => m.id));
  const gearOut = issues.filter((i) => !i.returned && ids.has(i.memberId)).length;

  const exportAll = () => {
    const rows: (string | number)[][] = [];
    const add = (section: string, list: { label: string; value: number }[]) => list.forEach((r) => rows.push([section, r.label, r.value]));
    add("Members by role", byRole); add("Players by team", byTeam); add("Average attendance %", att); add("Age groups", ages); add("New and returning", newRet);
    if (admin) rows.push(["Fees", "Paid", paid.length], ["Fees", "Owing", owing.length], ["Fees", "Collected NZ$", total]);
    rows.push(["Gear", "Kit out on loan", gearOut]);
    downloadTable("Report", ["Section", "Measure", "Value"], rows, "AISC-report");
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <H1 sub={admin ? "The whole club in numbers." : `Numbers for ${teams.join(", ")}.`}>Reports</H1>
        <button type="button" className={btnLight} onClick={exportAll}>Export report to Excel</button>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={card}><p className="text-sm text-club-900/60">Members</p><p className="text-3xl font-extrabold">{scope.length}</p></div>
        <div className={card}><p className="text-sm text-club-900/60">Players</p><p className="text-3xl font-extrabold">{players.length}</p></div>
        {admin && <div className={card}><p className="text-sm text-club-900/60">2027 fees collected</p><p className="text-3xl font-extrabold">NZ${total.toLocaleString("en-NZ")}</p><p className="text-xs text-accent-600">{owing.length} players still owing</p></div>}
        <div className={card}><p className="text-sm text-club-900/60">Kit out on loan</p><p className="text-3xl font-extrabold">{gearOut}</p></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <section className={card}><h2 className="mb-3 font-bold">Players by team</h2><Bars rows={byTeam} /></section>
        <section className={card}><h2 className="mb-3 font-bold">Average 2026 training attendance</h2><Bars rows={att} max={100} /></section>
        {admin && <section className={card}><h2 className="mb-3 font-bold">Members by role</h2><Bars rows={byRole} /></section>}
        <section className={card}><h2 className="mb-3 font-bold">Age groups</h2><Bars rows={ages} /></section>
        <section className={card}><h2 className="mb-3 font-bold">New and returning</h2><Bars rows={newRet} /></section>
        {admin && <section className={card}><h2 className="mb-3 font-bold">2027 fees</h2><Bars rows={[{ label: "Paid", value: paid.length }, { label: "Owing", value: owing.length }]} /></section>}
      </div>
      <PreviewNote>Charts are built from the made-up members, so the numbers mean nothing yet. With real data they update as soon as anything changes.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="reports"><Reports /></Gate>;
}
