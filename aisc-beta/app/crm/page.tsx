"use client";
import Link from "next/link";
import { useCrm } from "@/lib/crm/store";
import LoginForm from "@/components/crm/LoginForm";
import Capabilities from "@/components/crm/Capabilities";
import { btn, fullName } from "@/components/crm/ui";

export default function CrmLogin() {
  const { user } = useCrm();
  return (
    <>
      <section className="relative overflow-hidden bg-club-900 text-white">
        <div className="absolute inset-0 turf-lines" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Member area preview</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl [font-family:var(--font-archivo)]">Every member, team and season in one place.</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">Sign in with a test login to try the club&apos;s member database from the point of view of an admin, coach, manager, player, parent or volunteer.</p>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[380px_1fr] [&>*]:min-w-0">
        <div className="h-fit rounded-2xl border border-club-900/10 bg-white p-6 shadow-sm">
          {user ? (
            <>
              <p className="text-sm text-club-900/60">Signed in as</p>
              <p className="text-xl font-bold">{fullName(user)}</p>
              <Link href="/crm/home/" className={`${btn} mt-4 w-full !py-3`}>Go to my dashboard</Link>
            </>
          ) : (
            <>
              <h2 className="mb-4 text-xl font-bold">Sign in</h2>
              <LoginForm />
              <p className="mt-4 text-xs text-club-900/55">Usernames are your first name, the first three letters of your last name, and your member number, for example JaneSmi014.</p>
            </>
          )}
        </div>
        <Capabilities />
      </div>
    </>
  );
}
