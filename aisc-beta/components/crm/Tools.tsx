"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { canUse, type Area } from "@/lib/crm/perm";

// Every member-area page except the dashboard, shown as tiles in the Tools box.
// Admins see all 12 (4 x 3 on desktop, 2 x 6 on phones); other roles see the ones their login allows.
export const TOOLS: { area: Area; href: string; label: string; about: string; icon: string }[] = [
  { area: "profile", href: "/crm/member/?id=me", label: "My profile", about: "My details and member card", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0" },
  { area: "news", href: "/crm/news/", label: "News and events", about: "Update the public pages", icon: "M5 4h11v16H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zm11 4h3v10a2 2 0 0 1-2 2M8 8h5m-5 4h5m-5 4h3" },
  { area: "messages", href: "/crm/messages/", label: "Messages", about: "Email or text a group", icon: "M4 5h16v11H8l-4 4V5z" },
  { area: "members", href: "/crm/members/", label: "Members", about: "Find and edit people", icon: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8" },
  { area: "uniforms", href: "/crm/uniforms/", label: "Uniforms and gear", about: "Kit on loan and returns", icon: "M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z" },
  { area: "teams", href: "/crm/teams/", label: "Team Builder", about: "Put players in teams", icon: "M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z" },
  { area: "attendance", href: "/crm/attendance/", label: "Attendance", about: "Training registers", icon: "M8 3v3m8-3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm4 9 2 2 4-4" },
  { area: "duplicates", href: "/crm/duplicates/", label: "Duplicates", about: "Merge double-ups", icon: "M9 9h11v11H9zM5 15H4V4h11v1" },
  { area: "photos", href: "/crm/photos/", label: "Photos", about: "Club and team albums", icon: "M4 6h16v13H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01" },
  { area: "files", href: "/crm/files/", label: "Documents", about: "Club and team files", icon: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h6m-6 4h6" },
  { area: "reports", href: "/crm/reports/", label: "Reports", about: "The club in numbers", icon: "M4 20V10m6 10V4m6 16v-7m4 7H2" },
  { area: "data", href: "/crm/data/", label: "Import and export", about: "Excel in and out", icon: "M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" },
];

export function ToolsButton({ className = "", big = false }: { className?: string; big?: boolean }) {
  const { user } = useCrm();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const first = useRef<HTMLAnchorElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; trigger.current?.focus(); };
  }, [open]);

  if (!user) return null;
  const tools = TOOLS.filter((t) => canUse(user, t.area));

  return (
    <>
      {big ? (
        <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
          className={`h-full w-full rounded-2xl border border-club-900 bg-club-900 p-5 text-left text-white transition hover:bg-club-800 ${className}`}>
          <span className="block truncate text-sm text-white/70">Open your tools</span>
          <span className="mt-1 flex items-center gap-2 text-3xl font-extrabold [font-family:var(--font-archivo)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="currentColor" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
            Tools
          </span>
        </button>
      ) : (
        <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
          className={`inline-flex items-center gap-2 rounded-xl border-2 border-club-900 bg-white px-4 py-2 font-bold text-club-900 transition hover:bg-club-900 hover:text-white ${className}`}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
          Tools
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-club-950/60 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="tools-title" className="w-full max-w-3xl rounded-3xl bg-white p-4 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="tools-title" className="text-xl font-extrabold [font-family:var(--font-archivo)]">Tools</h2>
              <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full text-club-900/60 hover:bg-club-100 hover:text-club-900" aria-label="Close tools">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3" aria-label="Member area tools">
              {tools.map((t, i) => {
                const active = path?.startsWith(t.href.split("?")[0]) && t.href !== "/crm/member/?id=me";
                return (
                  <li key={t.href} className="min-w-0">
                    <Link ref={i === 0 ? first : undefined} href={t.href} data-tool={t.area}
                      className={`flex h-full flex-col items-start gap-2 rounded-2xl border p-3 transition focus-visible:outline-2 focus-visible:outline-club-700 sm:p-4 ${active ? "border-club-900 bg-club-900 text-white" : "border-club-900/10 bg-mist hover:border-club-700 hover:bg-club-100"}`}>
                      <span className={`grid h-10 w-10 place-items-center rounded-xl ${active ? "bg-white/15" : "bg-white text-club-800"}`} aria-hidden="true">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold leading-tight sm:text-base">{t.label}</span>
                        <span className={`mt-0.5 block text-xs leading-snug ${active ? "text-white/70" : "text-club-900/60"}`}>{t.about}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {tools.length < TOOLS.length && <p className="mt-4 text-xs text-club-900/60">You see the tools your login allows. Admins see all {TOOLS.length}.</p>}
          </div>
        </div>
      )}
    </>
  );
}
