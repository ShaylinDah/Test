"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { useState } from "react";
import Logo from "./Logo";
import { HOCKEY_PLAYHQ, CRICKET_PLAYHQ } from "@/lib/data";

// Desktop shows the main items; the mobile menu shows everything.
// Order (user, 10 Dec 2026): Join AISC, Draw and results, News, Events, Member login, then the rest.
const nav = [
  { href: "/join/", label: "Join AISC", main: false },
  { href: "/draw/", label: "Draw and results", main: true },
  { href: "/news/", label: "News", main: true },
  { href: "/events/", label: "Events", main: true },
  { href: "/hockey/", label: "Hockey", main: true },
  { href: "/cricket-netball/", label: "Cricket & netball", main: true },
  { href: "/club/", label: "Our club", main: true },
  { href: "/contact/", label: "Contact", main: true },
  { href: "/gallery/", label: "Gallery", main: false },
  { href: "/sponsors/", label: "Sponsors", main: false },
];
const FIRST = 4; // Join AISC, Draw and results, News, Events come before Member login in the phone menu.

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const { user, logout } = useCrm();
  const signOut = () => { logout(); setOpen(false); router.push("/crm/"); };
  return (
    <header className="sticky top-0 z-40 bg-club-900 text-white shadow-lg shadow-club-950/20">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="AISC home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main">
          {nav.filter((n) => n.main).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition hover:bg-white/10 ${path?.startsWith(n.href) ? "bg-white/10 text-white" : "text-white/85"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={HOCKEY_PLAYHQ}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10"
          >
            <span className="h-2 w-2 rounded-full bg-turf-500" aria-hidden="true" />
            My PlayHQ
          </a>
          {user ? (
            <>
              <Link href="/crm/home/" className="hidden sm:inline-flex whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/10">
                {user.f.preferredName || user.f.firstName}
              </Link>
              <button type="button" onClick={signOut} className="hidden sm:inline-flex whitespace-nowrap rounded-full border border-white/30 px-3 py-2 text-sm font-semibold hover:bg-white/10">
                Sign out
              </button>
            </>
          ) : (
            <Link href="/crm/" className="hidden sm:inline-flex whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/10">
              Member login
            </Link>
          )}
          <Link href="/join/" className="whitespace-nowrap rounded-full bg-accent-500 px-4 py-2 text-sm font-bold text-white hover:bg-accent-600">
            Join AISC
          </Link>
          <button
            type="button"
            className="xl:hidden ml-1 rounded-md p-2 hover:bg-white/10"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="xl:hidden border-t border-white/10 px-4 pb-4" aria-label="Mobile">
          {nav.slice(0, FIRST).map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-md px-2 py-3 text-base font-medium hover:bg-white/10">
              {n.label}
            </Link>
          ))}
          <Link href={user ? "/crm/home/" : "/crm/"} onClick={() => setOpen(false)} className="block rounded-md px-2 py-3 text-base font-semibold hover:bg-white/10">
            {user ? "My dashboard" : "Member login"}
          </Link>
          {nav.slice(FIRST).map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-md px-2 py-3 text-base font-medium hover:bg-white/10">
              {n.label}
            </Link>
          ))}
          {user && (
            <button type="button" onClick={signOut} className="mt-2 block w-full rounded-md px-2 py-3 text-left font-semibold text-white">
              Sign out
            </button>
          )}
          <a href={HOCKEY_PLAYHQ} target="_blank" rel="noopener noreferrer" className="block rounded-md px-2 py-3 font-semibold text-white">
            Hockey on PlayHQ ↗
          </a>
          <a href={CRICKET_PLAYHQ} target="_blank" rel="noopener noreferrer" className="block rounded-md px-2 py-3 font-semibold text-white">
            Cricket on PlayHQ ↗
          </a>
        </nav>
      )}
    </header>
  );
}
