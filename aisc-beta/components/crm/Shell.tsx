"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { canUse, rolesOf, type Area } from "@/lib/crm/perm";
import { Badge, btn, fullName } from "./ui";
import LoginForm from "./LoginForm";

const NAV: { area: Area; href: string; label: string }[] = [
  { area: "dashboard", href: "/crm/home/", label: "Dashboard" },
  { area: "photos", href: "/crm/photos/", label: "Photos" },
  { area: "files", href: "/crm/files/", label: "Documents" },
  { area: "members", href: "/crm/members/", label: "Members" },
  { area: "teams", href: "/crm/teams/", label: "Team Builder" },
  { area: "attendance", href: "/crm/attendance/", label: "Attendance" },
  { area: "uniforms", href: "/crm/uniforms/", label: "Uniforms and gear" },
  { area: "messages", href: "/crm/messages/", label: "Messages" },
  { area: "reports", href: "/crm/reports/", label: "Reports" },
  { area: "duplicates", href: "/crm/duplicates/", label: "Duplicates" },
  { area: "data", href: "/crm/data/", label: "Import and export" },
  { area: "profile", href: "/crm/member/?id=me", label: "My profile" },
  { area: "card", href: "/crm/card/", label: "Member card" },
  { area: "about", href: "/crm/about/", label: "About this preview" },
];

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

  const items = NAV.filter((n) => canUse(user, n.area));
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
              onClick={() => { if (confirmReset()) { reset(); } }}>Reset demo</button>
            <button type="button" className={`${btn} !px-3 !py-1.5 text-xs`} onClick={() => { logout(); router.push("/crm/"); }}>Sign out</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6" aria-label="Member area">
          {items.map((n) => {
            const active = path?.startsWith(n.href.split("?")[0]);
            return (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${active ? "bg-club-900 text-white" : "text-club-900/75 hover:bg-club-100"}`}>{n.label}</Link>
            );
          })}
        </nav>
      </div>
      <div className="bg-club-950 px-4 py-1.5 text-center text-xs text-white/75">
        Preview with made-up members. Nothing is emailed or texted, and your changes stay in this browser only. <Link href="/crm/about/" className="underline">What this preview can and can&apos;t do</Link>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 [&>*]:min-w-0">{children}</div>
    </div>
  );
}

// A plain in-page confirm would be friendlier, but this is a demo reset; window.confirm is fine here.
function confirmReset() {
  return typeof window !== "undefined" && window.confirm("Reset the demo? This clears every change made in this browser.");
}
