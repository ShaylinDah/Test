"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { canUse, rolesOf } from "@/lib/crm/perm";
import { alertsFor } from "@/lib/crm/alerts";
import { TOOLS } from "./Tools";
import { resetContent } from "@/lib/site-content";
import { fullName } from "./ui";
import LoginForm from "./LoginForm";

const HOME_ICON = "M3 11.5 12 4l9 7.5M5.5 10v10h5v-6h3v6h5V10";
const roleLabel = (r: string) => (r === "Non-playing member (volunteer)" ? "Non-playing member" : r);

function Icon({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const { ready, user } = useCrm();
  const path = usePathname();
  const loginPage = path === "/crm/" || path === "/crm";
  const aboutPage = path?.startsWith("/crm/about");
  const welcomePage = path?.startsWith("/crm/welcome");

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-20 text-club-900/50 sm:px-6">Loading…</div>;

  if (welcomePage) return <>{children}</>;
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
  return <Suspense fallback={<div className="px-4 py-20 text-club-900/50">Loading…</div>}><Frame>{children}</Frame></Suspense>;
}

/** The signed-in member area: dark green side menu, white top bar, light content. */
function Frame({ children }: { children: React.ReactNode }) {
  const { user } = useCrm();
  const path = usePathname() ?? "";
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); }, [path, params]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const btn = menuBtn.current;
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; btn?.focus(); };
  }, [open]);

  if (!user) return null;
  const id = params.get("id");
  const items = [{ href: "/crm/home/", label: "Dashboard", icon: HOME_ICON, area: "dashboard" as const }, ...TOOLS].filter((t) => canUse(user, t.area));
  const isActive = (href: string) => {
    const [p] = href.split("?");
    if (href.includes("id=me")) return path.startsWith("/crm/member") && id === "me";
    if (p === "/crm/members/") return path.startsWith("/crm/members") || (path.startsWith("/crm/member/") && id !== "me");
    return path.startsWith(p.replace(/\/$/, ""));
  };
  const current = items.find((t) => isActive(t.href));
  const title = current?.label ?? (path.startsWith("/crm/about") ? "About this preview" : path.startsWith("/crm/card") ? "Member card" : "Member area");
  const fromMembers = params.get("from") === "members";

  return (
    // -mb-24 cancels the footer's top margin, so the member area runs straight into the footer with no white gap.
    <div className="-mb-24 min-h-[calc(100vh-var(--hdr,74px))] bg-mist lg:flex">
      <div className="hidden w-64 shrink-0 bg-club-950 lg:block">
        <aside className="sticky top-[var(--hdr,74px)] h-[calc(100vh-var(--hdr,74px))] text-white" aria-label="Member area menu">
          <SideNav items={items} isActive={isActive} />
        </aside>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Member area menu">
          <button type="button" className="absolute inset-0 bg-club-950/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-club-950 text-white shadow-2xl">
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white" aria-label="Close menu">
              <Icon d="M6 6l12 12M18 6 6 18" />
            </button>
            <SideNav items={items} isActive={isActive} autoFocus />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <TopBar title={title} icon={current?.icon ?? HOME_ICON} onMenu={() => setOpen(true)} menuBtn={menuBtn} />
        <div className="bg-club-950 px-4 py-1.5 text-center text-xs text-white/75 lg:bg-club-900">
          Preview with made-up members. Nothing is emailed or texted, and your changes stay in this browser only. <Link href="/crm/about/" className="underline">What this preview can and can&apos;t do</Link>
        </div>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 [&>*]:min-w-0">
          {fromMembers && <Link href="/crm/members/" className="mb-5 inline-block text-sm font-semibold text-club-700 hover:underline">← Members</Link>}
          {children}
        </div>
      </div>
    </div>
  );
}

type Item = { href: string; label: string; icon: string };
function SideNav({ items, isActive, autoFocus }: { items: Item[]; isActive: (h: string) => boolean; autoFocus?: boolean }) {
  const { user, logout, reset } = useCrm();
  const router = useRouter();
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => { if (autoFocus) first.current?.focus(); }, [autoFocus]);
  if (!user) return null;
  const roles = rolesOf(user);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-400 text-sm font-black tracking-tight">AISC</span>
        <span className="leading-tight">
          <span className="block font-bold">Member area</span>
          <span className="block text-xs text-white/55">Auckland Indian Sports Club</span>
        </span>
      </div>
      <nav className="thin-scroll flex-1 overflow-y-auto px-3 py-4" aria-label="Member tools">
        <ul className="space-y-0.5">
          {items.map((t, i) => {
            const on = isActive(t.href);
            return (
              <li key={t.href}>
                <Link ref={i === 0 ? first : undefined} href={t.href} aria-current={on ? "page" : undefined}
                  className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${on ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>
                  {on && <span className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-accent-400" aria-hidden="true" />}
                  <Icon d={t.icon} className={`h-5 w-5 ${on ? "text-white" : "text-white/55"}`} />
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-white/10 px-3 py-3">
        <button type="button" onClick={() => { if (confirmReset()) { reset(); resetContent(); } }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white">
          <Icon d="M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0 0 12.4 2M18.5 9A7 7 0 0 0 6.1 7" />Reset demo
        </button>
        <button type="button" onClick={() => { logout(); router.push("/crm/"); }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white">
          <Icon d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />Sign out
        </button>
        <Link href="/crm/member/?id=me" className="mt-2 flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5 hover:bg-white/10">
          <Initials name={fullName(user)} />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold">{fullName(user)}</span>
            <span className="block truncate text-xs text-white/55">{roles.map(roleLabel).join(" · ") || "No role"}</span>
          </span>
        </Link>
      </div>
    </div>
  );
}

function Initials({ name, light }: { name: string; light?: boolean }) {
  const i = name.split(" ").filter(Boolean).map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  return <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${light ? "bg-club-900 text-white" : "bg-accent-400 text-white"}`} aria-hidden="true">{i}</span>;
}

function TopBar({ title, icon, onMenu, menuBtn }: { title: string; icon: string; onMenu: () => void; menuBtn: React.RefObject<HTMLButtonElement | null> }) {
  const { user, members, issues, signups } = useCrm();
  const router = useRouter();
  const [q, setQ] = useState("");
  if (!user) return null;
  const staff = canUse(user, "members");
  const alerts = alertsFor(user, members, issues, signups.filter((x) => x.status === "new").length);
  return (
    <div className="sticky top-[var(--hdr,74px)] z-30 border-b border-club-900/10 bg-white lg:static">
      <div className="flex items-center gap-2 px-4 py-2.5 sm:gap-3 sm:px-6 lg:px-8">
        <button ref={menuBtn} type="button" onClick={onMenu} className="-ml-1 grid h-10 w-10 place-items-center rounded-lg text-club-900 hover:bg-mist lg:hidden" aria-label="Open member menu">
          <Icon d="M4 6h16M4 12h16M4 18h16" className="h-6 w-6" />
        </button>
        <span className="hidden h-9 w-9 place-items-center rounded-lg bg-club-100 text-club-800 sm:grid"><Icon d={icon} /></span>
        <p className="min-w-0 flex-1 truncate text-sm font-extrabold uppercase tracking-[0.12em] [font-family:var(--font-archivo)]">{title}</p>
        {staff && (
          <form role="search" className="hidden md:block" onSubmit={(e) => { e.preventDefault(); router.push(`/crm/members/?q=${encodeURIComponent(q.trim())}`); }}>
            <label className="flex w-64 items-center gap-2 rounded-lg border border-club-900/15 bg-mist px-3 py-2 text-sm focus-within:border-club-700">
              <Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 2-4-4" className="h-4 w-4 text-club-900/50" />
              <span className="sr-only">Search members</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members" className="w-full bg-transparent outline-none placeholder:text-club-900/45" />
            </label>
          </form>
        )}
        <Bell alerts={alerts} />
        <Link href="/crm/member/?id=me" aria-label="My profile" className="rounded-full ring-club-700/30 hover:ring-4"><Initials name={fullName(user)} light /></Link>
      </div>
    </div>
  );
}

function Bell({ alerts }: { alerts: ReturnType<typeof alertsFor> }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  const dot = { red: "bg-accent-400", gold: "bg-amber-500", grey: "bg-club-900/30" };
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Alerts (${alerts.length})`}
        className="relative grid h-10 w-10 place-items-center rounded-lg text-club-900 hover:bg-mist">
        <Icon d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16zm4 4h4" />
        {alerts.length > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent-400 px-1 text-[10px] font-bold text-white">{alerts.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-club-900/10 bg-white p-2 shadow-xl">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-club-900/55">Alerts</p>
          {alerts.length === 0 ? <p className="px-3 pb-3 text-sm text-club-900/60">Nothing needs you right now.</p> : (
            <ul>
              {alerts.map((a) => {
                const body = <><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot[a.tone]}`} aria-hidden="true" /><span>{a.text}</span></>;
                return <li key={a.id}>{a.href ? <Link href={a.href} className="flex gap-3 rounded-lg px-3 py-2 text-sm hover:bg-mist">{body}</Link> : <p className="flex gap-3 px-3 py-2 text-sm">{body}</p>}</li>;
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// A plain in-page confirm would be friendlier, but this is a demo reset; window.confirm is fine here.
function confirmReset() {
  return typeof window !== "undefined" && window.confirm("Reset the demo? This clears every change made in this browser.");
}
