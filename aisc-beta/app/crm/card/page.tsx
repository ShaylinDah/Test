"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { childrenOf, relation, rolesOf } from "@/lib/crm/perm";
import { logo } from "@/lib/media";
import type { Member } from "@/lib/crm/types";
import { Avatar, H1, card, fullName, PreviewNote } from "@/components/crm/ui";

function MemberCard({ m }: { m: Member }) {
  const life = rolesOf(m).includes("Life Member");
  const active = m.f.status === "Active";
  return (
    <div className={`relative w-full max-w-sm overflow-hidden rounded-3xl p-6 text-white shadow-xl ${life ? "bg-gradient-to-br from-amber-700 via-club-900 to-club-950" : "bg-gradient-to-br from-club-700 via-club-900 to-club-950"}`}>
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[18px] border-white/5" aria-hidden="true" />
      <div className="flex items-center justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="AISC" className="h-10 w-auto" />
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">2027 season</span>
      </div>
      <div className="mt-8 flex items-center gap-4">
        <span className="rounded-full ring-4 ring-white/20"><Avatar m={m} size={72} /></span>
        <div className="min-w-0">
          <p className="truncate text-2xl font-extrabold leading-tight [font-family:var(--font-archivo)]">{fullName(m)}</p>
          <p className="text-sm text-white/75">{life ? `Life Member${m.f.lifeYear ? ` since ${m.f.lifeYear}` : ""}` : m.f.membershipType || m.f.loginRole}</p>
          {m.f.team && <p className="text-sm text-white/75">{m.f.team}</p>}
        </div>
      </div>
      <div className="mt-8 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">Member ID</p>
          <p className="font-mono text-lg font-bold tracking-wider">{m.f.username}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${active ? "bg-turf-500" : "bg-accent-500"}`}>{active ? "Current member" : m.f.status || "Not active"}</span>
      </div>
      <div className="mt-4 h-1 rounded-full bg-accent-500" aria-hidden="true" />
    </div>
  );
}

function CardPage() {
  const { user, members } = useCrm();
  const id = useSearchParams().get("id");
  if (!user) return null;
  const target = id ? members.find((m) => m.id === id) : null;
  const allowed = target && relation(user, target, members) !== "none";
  const cards = target && allowed ? [target] : [user, ...childrenOf(user, members)];
  return (
    <>
      <H1 sub="Show it at the clubrooms, prizegiving or partner discounts.">Member card</H1>
      {id && !allowed && <p className={`${card} mb-4`}>You can only open your own card or your children&apos;s.</p>}
      <div className="flex flex-wrap gap-6">{cards.map((m) => <MemberCard key={m.id} m={m} />)}</div>
      <PreviewNote>The real card shows the member&apos;s photo and a scannable code, and can be added to Apple Wallet or Google Wallet.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Suspense><CardPage /></Suspense>;
}
