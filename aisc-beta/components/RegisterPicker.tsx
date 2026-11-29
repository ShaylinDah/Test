"use client";
import { useState } from "react";
import { playhqFor } from "@/lib/data";

type Choice = { code?: string; age?: string; gender?: string };

const ages: Record<string, string[]> = {
  hockey: ["Year 1 to 4", "Year 5 to 8", "Youth (U18)", "Senior (18+)", "Masters (35+)"],
  cricket: ["Junior", "Senior"],
  netball: ["Senior"],
};

function Option({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? "border-club-900 bg-club-900 text-white" : "border-club-900/20 bg-white hover:border-club-900"}`}
    >
      {children}
    </button>
  );
}

export default function RegisterPicker() {
  const [c, setC] = useState<Choice>({});
  const needsGender = c.code === "hockey" && (c.age === "Senior (18+)" || c.age === "Masters (35+)");
  const done = c.code && c.age && (!needsGender || c.gender);
  const formName = done
    ? [c.code === "hockey" ? "Hockey" : c.code === "cricket" ? "Cricket" : "Netball", c.age, needsGender ? c.gender : "", "2027"].filter(Boolean).join(" · ")
    : "";

  return (
    <div className="rounded-3xl border border-club-900/10 bg-white p-6 shadow-xl shadow-club-900/5 sm:p-8">
      <ol className="space-y-7">
        <li>
          <p className="text-sm font-bold uppercase tracking-wider text-club-700">1. What do you want to play?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["hockey", "cricket", "netball"] as const).map((k) => (
              <Option key={k} active={c.code === k} onClick={() => setC({ code: k })}>
                {k[0].toUpperCase() + k.slice(1)}
              </Option>
            ))}
          </div>
        </li>
        {c.code && (
          <li>
            <p className="text-sm font-bold uppercase tracking-wider text-club-700">2. Which age group?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ages[c.code].map((a) => (
                <Option key={a} active={c.age === a} onClick={() => setC({ code: c.code, age: a })}>{a}</Option>
              ))}
            </div>
          </li>
        )}
        {needsGender && (
          <li>
            <p className="text-sm font-bold uppercase tracking-wider text-club-700">3. Which competition?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Women's", "Men's"].map((g) => (
                <Option key={g} active={c.gender === g} onClick={() => setC({ ...c, gender: g })}>{g}</Option>
              ))}
            </div>
          </li>
        )}
      </ol>

      <div className={`mt-8 rounded-2xl p-6 transition ${done ? "bg-club-900 text-white" : "bg-paper text-club-900/50"}`} aria-live="polite">
        {done ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Your registration form</p>
              <p className="mt-1 text-xl font-bold">{formName}</p>
              <p className="mt-1 text-sm text-white/70">{playhqFor(c.code) ? "You'll sign in or create a PlayHQ account to finish and pay." : "Netball sign-ups go through the club. Send us a message and we'll be in touch."}</p>
            </div>
            <a href={playhqFor(c.code) ?? "/contact/"} target={playhqFor(c.code) ? "_blank" : undefined} rel="noopener noreferrer" className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent-500 px-6 py-3 font-bold text-white hover:bg-accent-600">
              {playhqFor(c.code) ? "Register on PlayHQ ↗" : "Contact us to join"}
            </a>
          </div>
        ) : (
          <p className="text-sm">Answer the questions above and your form will appear here.</p>
        )}
      </div>
    </div>
  );
}
