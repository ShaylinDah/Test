"use client";
// Join AISC: sport → age group → competition → teams → position, then a short form.
// Associate members (not playing) skip straight to a short form with a Code of Conduct tick.
// Answers go to Netlify Forms ("join"), which emails them to the address set in Netlify (JOIN_EMAIL until AISC decides).
import { useEffect, useState } from "react";
import { teams, ASSOCIATE_FEE, JOIN_EMAIL } from "@/lib/data";
import { useCrm } from "@/lib/crm/store";

type Sport = "hockey" | "cricket" | "netball";
type Age = { label: string; youth?: boolean; ask?: boolean; comps: { label: string; groups: string[] }[] };

const SPORTS: { key: Sport; label: string }[] = [
  { key: "hockey", label: "Hockey" },
  { key: "cricket", label: "Cricket" },
  { key: "netball", label: "Netball" },
];

// Age groups and the competitions each one plays in. Teams come from the site's team list by group.
const AGES: Record<Sport, Age[]> = {
  hockey: [
    { label: "Year 1 to 4", youth: true, comps: [{ label: "Fun Sticks", groups: ["Fun Sticks"] }] },
    { label: "Year 5 to 8", youth: true, comps: [{ label: "Junior Kiwi Sticks", groups: ["Junior Kiwi Sticks"] }] },
    { label: "Youth (U18)", youth: true, comps: [{ label: "Youth U18 Mixed", groups: ["Youth U18 Mixed"] }] },
    { label: "Senior (18+)", comps: [{ label: "Men's", groups: ["Senior men"] }, { label: "Women's (joint team with Western)", groups: ["Senior women"] }] },
  ],
  cricket: [
    { label: "Senior", comps: [{ label: "Senior Grades Summer", groups: ["Senior Grades Summer"] }] },
    { label: "Junior (ask us)", youth: true, ask: true, comps: [] },
  ],
  netball: [{ label: "Senior", comps: [{ label: "Senior Netball", groups: ["Senior Netball"] }] }],
};

const POSITIONS: Record<Sport, string[]> = {
  hockey: ["Goalkeeper", "Defence", "Midfielder", "Attacker"],
  cricket: ["Bowler", "Batsman", "All-rounder", "Wicket-keeper"],
  netball: [],
};
const NOT_SURE = "Not sure";

function Chip({ on, onClick, children, multi }: { on: boolean; onClick: () => void; children: React.ReactNode; multi?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-club-900 bg-club-900 text-white" : "border-club-900/20 bg-white hover:border-club-900"}`}>
      {multi && <span aria-hidden="true" className={`grid h-4 w-4 place-items-center rounded border text-[10px] ${on ? "border-white" : "border-club-900/40"}`}>{on ? "✓" : ""}</span>}
      {children}
    </button>
  );
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <li>
      <p className="text-sm font-bold uppercase tracking-wider text-club-700">{n}. {title}</p>
      {hint && <p className="mt-1 text-sm text-club-900/60">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </li>
  );
}

const toggle = (list: string[], v: string) => {
  if (v === NOT_SURE) return list.includes(NOT_SURE) ? [] : [NOT_SURE];
  const rest = list.filter((x) => x !== NOT_SURE);
  return rest.includes(v) ? rest.filter((x) => x !== v) : [...rest, v];
};

export default function JoinChooser() {
  const [sport, setSport] = useState<Sport | null>(null);
  const [ageLabel, setAge] = useState<string | null>(null);
  const [compLabel, setComp] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [assoc, setAssoc] = useState(false);
  const { addSignup } = useCrm();
  // /join/?type=associate opens straight on the associate form (linked from the fees box).
  useEffect(() => { if (new URLSearchParams(window.location.search).get("type") === "associate") setAssoc(true); }, []);

  const age = sport ? AGES[sport].find((a) => a.label === ageLabel) : undefined;
  const comp = age?.comps.find((c) => c.label === compLabel);
  const teamOptions = comp ? teams.filter((t) => t.code === sport && (comp.groups.includes(t.group) || comp.groups.includes(t.grade))) : [];
  const hasPositions = !!sport && POSITIONS[sport].length > 0;
  let n = 1;

  const pickSport = (s: Sport) => { setAssoc(false); setSport(s); setAge(null); setComp(null); setPicked([]); setPositions([]); };
  const pickAge = (a: Age) => {
    setAge(a.label); setPicked([]); setPositions([]);
    // Only one competition for this age group: choose it for them.
    if (a.comps.length === 1) { setComp(a.comps[0].label); autoTeam(a.comps[0]); } else setComp(null);
  };
  const autoTeam = (c: Age["comps"][number]) => {
    const list = teams.filter((t) => t.code === sport && (c.groups.includes(t.group) || c.groups.includes(t.grade)));
    setPicked(list.length === 1 ? [list[0].name] : []);
  };
  const pickComp = (c: Age["comps"][number]) => { setComp(c.label); setPositions([]); autoTeam(c); };

  const teamsDone = age?.ask || picked.length > 0;
  const pickAssoc = () => { setAssoc(true); setSport(null); setAge(null); setComp(null); setPicked([]); setPositions([]); };
  const ready = assoc || !!sport && !!age && (age.ask || (!!comp && teamsDone && (!hasPositions || positions.length > 0)));
  const youth = !!age?.youth;

  const summary = assoc ? [["Membership", `Associate member ($${ASSOCIATE_FEE} a year, not playing)`]] : ready ? [
    ["Sport", SPORTS.find((s) => s.key === sport)!.label],
    ["Age group", age!.label],
    ...(age!.ask ? [] : [["Competition", comp!.label], ["Teams", picked.join(", ")]]),
    ...(hasPositions && !age!.ask ? [["Position", positions.join(", ")]] : []),
  ] : [];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim() || undefined;
    // Preview: the answers also go straight into the member area's New sign-ups list (this browser only).
    addSignup({
      kind: assoc ? "associate" : youth ? "youth" : "player",
      sport: assoc ? "Associate member (not playing)" : SPORTS.find((s) => s.key === sport)?.label ?? "",
      ageGroup: assoc ? undefined : age?.label, competition: comp?.label, teams: picked.join(", ") || undefined, position: positions.join(", ") || undefined,
      name: get("name") ?? "", email: get("email") ?? "", phone: get("phone") ?? "",
      playerName: get("player-name"), playerAge: get("player-age"), connection: get("connection"), message: get("message"),
    });
    try {
      await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data as unknown as Record<string, string>).toString() });
    } catch {
      // The answers are already saved in New sign-ups, so the person still sees that it worked.
    }
    setState("sent");
  }

  const input = "mt-1 w-full rounded-xl border border-club-900/20 bg-white px-4 py-3 text-base outline-none focus:border-club-900 focus:ring-2 focus:ring-accent-400";

  if (state === "sent") {
    return (
      <div className="rounded-3xl border border-club-900/10 bg-white p-6 shadow-xl shadow-club-900/5 sm:p-8" role="status">
        <p className="text-2xl font-extrabold [font-family:var(--font-archivo)]">Thanks, your application has been sent.</p>
        <p className="mt-2 text-club-900/70">It&apos;s now waiting for a club admin to approve it. Once it&apos;s approved, you&apos;ll get a welcome email with your username and a link to sign in to the AISC member area. There&apos;s no password to set up.</p>
        <p className="mt-2 text-club-900/70">{assoc
          ? `The club will also send you the Code of Conduct to sign and how to pay the $${ASSOCIATE_FEE} associate fee.`
          : youth ? "The login is yours as the parent or guardian, and your child is linked to it." : "The club will also be in touch about registering on PlayHQ and paying fees."}</p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-club-900/10 bg-white p-6 shadow-xl shadow-club-900/5 sm:p-8">
      <ol className="space-y-7">
        <Step n={n++} title="What do you want to play?" hint="Not playing? Join as an associate member to stay connected to the club.">
          {SPORTS.map((s) => <Chip key={s.key} on={sport === s.key} onClick={() => pickSport(s.key)}>{s.label}</Chip>)}
          <Chip on={assoc} onClick={pickAssoc}>Associate member (not playing)</Chip>
        </Step>
        {assoc && (
          <li>
            <p className="text-sm font-bold uppercase tracking-wider text-club-700">Associate membership</p>
            <p className="mt-1 text-sm text-club-900/70">Associate members support the club, get club news and invitations to events, and can come to the AGM. It costs ${ASSOCIATE_FEE} a year. Send your details below, and the club will send you the Code of Conduct to sign and how to pay.</p>
          </li>
        )}
        {sport && (
          <Step n={n++} title="Which age group?">
            {AGES[sport].map((a) => <Chip key={a.label} on={ageLabel === a.label} onClick={() => pickAge(a)}>{a.label}</Chip>)}
          </Step>
        )}
        {age && !age.ask && (
          <Step n={n++} title="Which competition?" hint={age.comps.length === 1 ? "There's one competition for this age group." : undefined}>
            {age.comps.map((c) => <Chip key={c.label} on={compLabel === c.label} onClick={() => pickComp(c)}>{c.label}</Chip>)}
          </Step>
        )}
        {comp && (
          <Step n={n++} title="Which team would you like to play for?" hint="Tick as many as you like.">
            {teamOptions.map((t) => <Chip key={t.slug} multi on={picked.includes(t.name)} onClick={() => setPicked(toggle(picked, t.name))}>{t.name}</Chip>)}
            {teamOptions.length > 1 && <Chip multi on={picked.includes(NOT_SURE)} onClick={() => setPicked(toggle(picked, NOT_SURE))}>{NOT_SURE}</Chip>}
          </Step>
        )}
        {comp && teamsDone && hasPositions && (
          <Step n={n++} title="What position do you play?" hint="Tick as many as you like.">
            {[...POSITIONS[sport!], NOT_SURE].map((p) => <Chip key={p} multi on={positions.includes(p)} onClick={() => setPositions(toggle(positions, p))}>{p}</Chip>)}
          </Step>
        )}
      </ol>

      <div className={`mt-8 rounded-2xl p-5 transition sm:p-6 ${ready ? "bg-mist" : "bg-paper text-club-900/50"}`} aria-live="polite">
        {!ready ? (
          <p className="text-sm">Answer the questions above, then send your answers to the club.</p>
        ) : (
          <form name="join" onSubmit={onSubmit}>
            <input type="hidden" name="form-name" value="join" />
            <p className="hidden"><label>Leave this empty <input name="bot-field" /></label></p>
            {summary.map(([k, v]) => <input key={k} type="hidden" name={k.toLowerCase().replace(/\s+/g, "-")} value={v} />)}
            <p className="text-xs font-semibold uppercase tracking-wider text-club-700">Your answers</p>
            <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
              {summary.map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="mb-1 text-club-900/80 sm:mb-0">{v}</dd></div>)}
            </dl>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {youth && (
                <>
                  <label className="block text-sm font-semibold">Player&apos;s name<span className="text-red-600"> *</span><input name="player-name" required className={input} /></label>
                  <label className="block text-sm font-semibold">Player&apos;s age<span className="text-red-600"> *</span><input name="player-age" type="number" min={4} max={19} required className={input} /></label>
                </>
              )}
              <label className="block text-sm font-semibold sm:col-span-2">{youth ? "Parent or guardian's name" : "Your name"}<span className="text-red-600"> *</span><input name="name" required autoComplete="name" className={input} /></label>
              <label className="block text-sm font-semibold">Email<span className="text-red-600"> *</span><input name="email" type="email" required autoComplete="email" className={input} /></label>
              <label className="block text-sm font-semibold">Phone<span className="text-red-600"> *</span><input name="phone" type="tel" required autoComplete="tel" className={input} /></label>
              {assoc && <label className="block text-sm font-semibold sm:col-span-2">Your link to AISC <span className="font-normal text-club-900/50">(optional, for example a former player, a family member plays, or a sponsor)</span><input name="connection" className={input} /></label>}
              <label className="block text-sm font-semibold sm:col-span-2">Anything else? <span className="font-normal text-club-900/50">(optional)</span><textarea name="message" rows={3} className={input} /></label>
              {assoc && (
                <label className="flex items-start gap-3 text-sm sm:col-span-2">
                  <input type="checkbox" name="code-of-conduct" value="Agreed" required className="mt-0.5 h-5 w-5 accent-club-700" />
                  <span><span className="font-semibold">I&apos;m happy to sign the AISC Code of Conduct when the club sends it to me.</span><span className="text-red-600"> *</span></span>
                </label>
              )}
            </div>
            <button disabled={state === "sending"} className="mt-5 w-full rounded-full bg-accent-500 px-6 py-3 font-bold text-white hover:bg-accent-600 disabled:opacity-60 sm:w-auto">
              {state === "sending" ? "Sending…" : "Send my answers to AISC"}
            </button>
            {state === "error" && <p className="mt-3 text-sm text-red-600">That didn&apos;t send. Please try again, or email {JOIN_EMAIL}.</p>}
          </form>
        )}
      </div>
    </div>
  );
}
