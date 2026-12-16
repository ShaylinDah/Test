"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCrm } from "@/lib/crm/store";
import { btn, fullName } from "@/components/crm/ui";

// The page a new member lands on from the sign-in link in their welcome email.
export default function Welcome() {
  const { members, invites, acceptInvite } = useCrm();
  const router = useRouter();
  const [username, setUsername] = useState("");
  useEffect(() => { setUsername(new URLSearchParams(window.location.search).get("invite") ?? ""); }, []);
  const m = members.find((x) => x.f.username.toLowerCase() === username.toLowerCase());
  const inv = m ? invites[m.f.username] : undefined;
  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-club-900/10 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-600">Auckland Indian Sports Club</p>
        {m && inv ? (
          <>
            <h1 className="mt-2 text-3xl font-extrabold [font-family:var(--font-archivo)]">Welcome to AISC, {m.f.preferredName || m.f.firstName}</h1>
            <p className="mt-3 text-club-900/70">Your member login is ready. Your username is <strong>{m.f.username}</strong>.</p>
            <p className="mt-2 text-club-900/70">There&apos;s no password to remember. Whenever you want to sign in, enter your email and we send you a link like this one.</p>
            <button type="button" className={`${btn} mt-6 w-full !py-3`} onClick={() => { if (acceptInvite(m.f.username)) router.push("/crm/home/"); }}>Sign in to the member area</button>
            <p className="mt-4 text-xs text-club-900/55">Not {fullName(m)}? Please ignore this link and let the club know.</p>
          </>
        ) : (
          <>
            <h1 className="mt-2 text-2xl font-extrabold [font-family:var(--font-archivo)]">This sign-in link doesn&apos;t work</h1>
            <p className="mt-3 text-club-900/70">It may have been used already or replaced by a newer one. Ask a club admin to send your invite again.</p>
            <Link href="/crm/" className={`${btn} mt-6`}>Go to the member area</Link>
          </>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-club-900/55">Preview: in the real system this page opens from the link in the welcome email.</p>
    </div>
  );
}
