"use client";
import Link from "next/link";
import { useCrm } from "@/lib/crm/store";
import { canUse, type Area } from "@/lib/crm/perm";
import type { Member } from "@/lib/crm/types";

export const btn = "inline-flex items-center justify-center gap-2 rounded-full bg-club-900 px-4 py-2 text-sm font-semibold text-white hover:bg-club-800 disabled:opacity-40";
export const btnLight = "inline-flex items-center justify-center gap-2 rounded-full border border-club-900/15 bg-white px-4 py-2 text-sm font-semibold text-club-900 hover:border-club-700";
export const btnRed = "inline-flex items-center justify-center gap-2 rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-600";
export const input = "w-full rounded-lg border border-club-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-club-700 focus:ring-2 focus:ring-club-700/15";
export const card = "rounded-2xl border border-club-900/10 bg-white p-5";

export function H1({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl [font-family:var(--font-archivo)]">{children}</h1>
      {sub && <p className="mt-1 text-club-900/60">{sub}</p>}
    </div>
  );
}

export function Badge({ children, tone = "green" }: { children: React.ReactNode; tone?: "green" | "red" | "grey" | "gold" }) {
  const t = { green: "bg-club-100 text-club-800", red: "bg-red-50 text-accent-600", grey: "bg-black/5 text-club-900/70", gold: "bg-amber-100 text-amber-800" }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${t}`}>{children}</span>;
}

export const fullName = (m: Member) => `${m.f.preferredName || m.f.firstName} ${m.f.lastName}`;

export function Avatar({ m, size = 40 }: { m: Member; size?: number }) {
  const initials = (m.f.firstName[0] ?? "") + (m.f.lastName[0] ?? "");
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.38 }} className="grid shrink-0 place-items-center rounded-full bg-club-900 font-bold text-white" aria-hidden="true">
      {initials.toUpperCase()}
    </span>
  );
}

export function MemberLink({ m, from }: { m: Member; from?: string }) {
  return <Link href={`/crm/member/?id=${encodeURIComponent(m.id)}${from ? `&from=${from}` : ""}`} className="font-semibold hover:text-club-700 hover:underline">{fullName(m)}</Link>;
}

// Shows the page only to roles allowed to use it.
export function Gate({ area, children }: { area: Area; children: React.ReactNode }) {
  const { user } = useCrm();
  if (!canUse(user, area)) {
    return (
      <div className={card}>
        <h1 className="text-xl font-bold">Not part of your login</h1>
        <p className="mt-2 text-club-900/70">Your role doesn&apos;t include this page. Each role only sees what it needs.</p>
        <Link href="/crm/home/" className={`${btn} mt-4`}>Back to my dashboard</Link>
      </div>
    );
  }
  return <>{children}</>;
}

export const fmt = (iso: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  iso ? new Date(iso + (iso.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-NZ", o) : "";

export function Bars({ rows, max, tone = "green" }: { rows: { label: string; value: number; note?: string }[]; max?: number; tone?: "green" | "red" }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-club-900/80">{r.label}</span>
          <span className="h-3 rounded-full bg-mist">
            <span className={`block h-3 rounded-full ${tone === "red" ? "bg-accent-500" : "bg-club-700"}`} style={{ width: `${(r.value / top) * 100}%` }} />
          </span>
          <span className="w-14 text-right font-semibold tabular-nums">{r.note ?? r.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function PreviewNote({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 rounded-lg bg-mist px-3 py-2 text-xs text-club-900/70"><strong className="text-club-900">Preview:</strong> {children}</p>;
}
