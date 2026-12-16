"use client";
import type { Area } from "@/lib/crm/perm";

// Every member-area page except the dashboard, listed in the side menu.
// Admins see all 12; other roles see the ones their login allows (canUse).
export const TOOLS: { area: Area; href: string; label: string; about: string; icon: string }[] = [
  { area: "profile", href: "/crm/member/?id=me", label: "My profile", about: "My details and member card", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0" },
  { area: "lineup", href: "/crm/lineup/", label: "Game day", about: "Starting line-up and bench", icon: "M4 4h16v16H4zM4 12h16M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" },
  { area: "news", href: "/crm/news/", label: "News and events", about: "Update the public pages", icon: "M5 4h11v16H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zm11 4h3v10a2 2 0 0 1-2 2M8 8h5m-5 4h5m-5 4h3" },
  { area: "messages", href: "/crm/messages/", label: "Messages", about: "Email or text a group", icon: "M4 5h16v11H8l-4 4V5z" },
  { area: "signups", href: "/crm/signups/", label: "New sign-ups", about: "Approve new members and send their login", icon: "M15 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M8.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 8v6m3-3h-6" },
  { area: "members", href: "/crm/members/", label: "Members", about: "Find people (only admins edit records)", icon: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8" },
  { area: "fees", href: "/crm/fees/", label: "Membership fees", about: "Associate $25 fees and who has paid", icon: "M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10v4m12-4v4" },
  { area: "uniforms", href: "/crm/uniforms/", label: "Uniforms and gear", about: "Kit on loan and returns", icon: "M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z" },
  { area: "teams", href: "/crm/teams/", label: "Team Builder", about: "Put players in teams", icon: "M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z" },
  { area: "attendance", href: "/crm/attendance/", label: "Attendance", about: "Training registers", icon: "M8 3v3m8-3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm4 9 2 2 4-4" },
  { area: "duplicates", href: "/crm/duplicates/", label: "Duplicates", about: "Merge double-ups", icon: "M9 9h11v11H9zM5 15H4V4h11v1" },
  { area: "photos", href: "/crm/photos/", label: "Photos", about: "Club and team albums", icon: "M4 6h16v13H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01" },
  { area: "files", href: "/crm/files/", label: "Documents", about: "Club and team files", icon: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h6m-6 4h6" },
  { area: "reports", href: "/crm/reports/", label: "Reports", about: "The club in numbers", icon: "M4 20V10m6 10V4m6 16v-7m4 7H2" },
  { area: "roles", href: "/crm/roles/", label: "Roles and access", about: "What each role can see and use", icon: "M12 3 4 6v6c0 4.4 3.4 8 8 9 4.6-1 8-4.6 8-9V6l-8-3zm-3 9 2 2 4-4" },
  { area: "data", href: "/crm/data/", label: "Import and export", about: "Excel in and out", icon: "M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" },
];
