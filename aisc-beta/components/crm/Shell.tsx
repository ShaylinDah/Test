"use client";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { rolesOf } from "@/lib/crm/perm";
import { ToolsButton } from "./Tools";
import { resetContent } from "@/lib/site-content";
import { Badge, btn, fullName } from "./ui";
import LoginForm from "./LoginForm";


export default function Shell({ children }: { children: React.ReactNode }) {
  const { ready, user, logout, reset } = useCrm();
  const path = usePathname();
  const router = useRouter();
  const loginPage = path === "/crm/" || path === "/crm";
  const aboutPage = path?.startsWith("/crm/about");

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-20 text-club-900/50 sm:px-6">Loading…</div>;

  if (!user && !loginPage && !aboutPage) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-extrabold [font-family:var(--font-archivo)]">Sign in to continue</h1>
        <p className="mt-2 text-club-900/60">This part of the site is for members.</p>
        <div className="mt-6"><LoginForm /></div>
      </div>
    );
  }
  if (!user || loginPage) return <>{children}</>;

  const dashboard = path?.startsWith("/crm/home");
  return (
    <div className="bg-mist">
      <div className="border-b border-club-900/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate font-bold">{fullName(user)} <span className="font-normal text-club-900/50">· {user.f.username}</span></p>
            <div className="mt-1 flex flex-wrap gap-1">{rolesOf(user).map((r) => <Badge key={r} tone={r === "Life Member" ? "gold" : "green"}>{r}</Badge>)}</div>
          </div>
          <div className="flex gap-2">
            <button type="button" className="rounded-full border border-club-900/15 px-3 py-1.5 text-xs font-semibold hover:border-accent-500 hover:text-accent-600"
              onClick={() => { if (confirmReset()) { reset(); resetContent(); } }}>Reset demo</button>
            <button type="button" className={`${btn} !px-3 !py-1.5 text-xs`} onClick={() => { logout(); router.push("/crm/"); }}>Sign out</button>
          </div>
        </div>
      </div>
      <div className="bg-club-950 px-4 py-1.5 text-center text-xs text-white/75">
        Preview with made-up members. Nothing is emailed or texted, and your changes stay in this browser only. <Link href="/crm/about/" className="underline">What this preview can and can&apos;t do</Link>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 [&>*]:min-w-0">
        {!dashboard && (
          <div className="mb-6 flex items-center justify-between gap-3">
            <Suspense fallback={<Link href="/crm/home/" className="text-sm font-semibold text-club-700 hover:underline">← Dashboard</Link>}><BackLink /></Suspense>
            <ToolsButton />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// A plain in-page confirm would be friendlier, but this is a demo reset; window.confirm is fine here.
function confirmReset() {
  return typeof window !== "undefined" && window.confirm("Reset the demo? This clears every change made in this browser.");
}

// Profiles opened from the Members list go back there; everything else goes back to the dashboard.
function BackLink() {
  const fromMembers = useSearchParams().get("from") === "members";
  return <Link href={fromMembers ? "/crm/members/" : "/crm/home/"} className="text-sm font-semibold text-club-700 hover:underline">{fromMembers ? "← Members" : "← Dashboard"}</Link>;
}
