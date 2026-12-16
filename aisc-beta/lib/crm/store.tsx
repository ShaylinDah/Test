"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import sheet from "./sheet-data.json";
import { sampleMembers, sampleSessions, sampleIssues } from "./fixtures";
import { headerToKey, makeUsername, splitList } from "./schema";
import { sampleSignups } from "./signups";
import type { Account, Invite, Issue, Lineup, Member, Message, Session, Signup } from "./types";
import { setRoleAccess, type RoleAccess } from "./perm";
import { allFolders, sampleFiles, type ClubFile, type FileLog, type Folder } from "./files";

const KEY = "aisc-crm-preview-v1";
const USER_KEY = "aisc-crm-preview-user";
// Changes whenever the member sheet is re-imported or the sample members change.
const DATA_VERSION = `roles9-v3|${sheet.importedAt}|${sheet.accounts.length}|${sampleMembers.length}|${sampleFiles.length}`;

type Data = { members: Member[]; sessions: Session[]; issues: Issue[]; outbox: Message[]; accounts: Account[]; extraTags: string[]; files: ClubFile[]; fileLog: FileLog[]; grants: Record<string, string[]>; editGrants: Record<string, string[]>; customFolders: Folder[]; folderMeta: Record<string, Partial<Folder>>; roleAccess: Record<string, RoleAccess>; accessLog: { date: string; by?: string; text: string }[]; lineups?: Lineup[]; signups?: Signup[]; invites?: Record<string, Invite> };

export function rowToFields(row: Record<string, string>) {
  const f: Record<string, string> = {};
  for (const [h, v] of Object.entries(row)) {
    const k = headerToKey.get(h.trim().toLowerCase());
    if (k && k !== "password" && v != null && String(v).trim() !== "") f[k] = String(v).trim();
  }
  return f;
}

function initial(): Data {
  const fromSheet: Member[] = (sheet.rows as Record<string, string>[]).map((row) => {
    const f = rowToFields(row);
    return { id: f.username, f, history: [{ date: (sheet.importedAt || "").slice(0, 10), text: "Added from the member sheet" }], source: "sheet" };
  });
  return {
    members: [...fromSheet, ...structuredClone(sampleMembers)],
    sessions: structuredClone(sampleSessions),
    issues: structuredClone(sampleIssues),
    outbox: [],
    accounts: [...(sheet.accounts as Account[])],
    extraTags: [],
    files: structuredClone(sampleFiles),
    fileLog: [],
    grants: {},
    editGrants: {},
    customFolders: [],
    folderMeta: {},
    roleAccess: {},
    accessLog: [],
    signups: structuredClone(sampleSignups),
    invites: {},
  };
}

export async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const today = () => new Date().toISOString().slice(0, 10);
const rolesOfLite = (m: Member) => [m.f.loginRole, ...splitList(m.f.otherRoles)].filter(Boolean);

type Ctx = Data & {
  ready: boolean;
  user: Member | null;
  login: (username: string, password: string) => Promise<string | null>;
  logout: () => void;
  reset: () => void;
  update: (id: string, patch: Record<string, string>, note?: string) => void;
  setTeam: (ids: string[], team: string) => void;
  merge: (keepId: string, dropId: string) => void;
  saveSession: (s: Session) => void;
  issue: (i: Omit<Issue, "id">) => void;
  toggleReturned: (id: string) => void;
  send: (m: Omit<Message, "id" | "date" | "from">) => void;
  importMembers: (rows: Record<string, string>[], passwords: Record<string, string>) => Promise<{ added: number; updated: number }>;
  addTag: (t: string) => void;
  addFile: (f: Omit<ClubFile, "id" | "by" | "date"> & { id?: string }) => void;
  deleteFile: (id: string) => void;
  setGrant: (memberId: string, folderId: string, on: boolean, folderName: string) => void;
  setPaused: (memberId: string, paused: boolean) => void;
  myGrants: string[];
  myEditGrants: string[];
  folders: Folder[];
  updateFile: (id: string, patch: Partial<Pick<ClubFile, "name" | "date">>) => void;
  deleteFiles: (ids: string[]) => void;
  saveFolder: (f: Folder) => void;
  setEditGrant: (memberId: string, folderId: string, on: boolean, folderName: string) => void;
  saveRoleAccess: (role: string, access: RoleAccess | null, note: string) => void;
  lineups: Lineup[];
  saveLineup: (l: Lineup) => void;
  signups: Signup[];
  invites: Record<string, Invite>;
  /** Creates a member (and a parent account for juniors and youth), then emails a sign-in invite. Returns the username invited. */
  addMember: (f: Record<string, string>, parent?: Record<string, string>, signupId?: string) => string;
  declineSignup: (id: string) => void;
  sendInvite: (memberId: string) => void;
  acceptInvite: (username: string) => Member | null;
  /** Answers from the public Join form, added to New sign-ups in this browser. */
  addSignup: (s: Omit<Signup, "id" | "date" | "status">) => void;
};
const C = createContext<Ctx | null>(null);

export function CrmProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(initial);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      // Saved changes are only kept while they belong to the same build of the member data.
      // A new sheet import or new sample data starts the demo fresh.
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved?.version === DATA_VERSION && saved.data) setData(saved.data);
      else localStorage.removeItem(KEY);
      setUserId(localStorage.getItem(USER_KEY));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ version: DATA_VERSION, data })); } catch {}
  }, [data, ready]);

  // A paused account is signed out straight away.
  const user = useMemo(() => data.members.find((m) => m.id === userId && m.f.paused !== "Yes") ?? null, [data.members, userId]);
  const by = user ? `${user.f.firstName} ${user.f.lastName}` : undefined;

  const login = useCallback(async (username: string, password: string) => {
    const u = username.trim().toLowerCase();
    const acct = data.accounts.find((a) => a.username.toLowerCase() === u);
    if (!acct && data.invites && Object.keys(data.invites).some((k) => k.toLowerCase() === u)) return "This new member signs in with the link from their welcome email. In this preview, an admin can open it again from New sign-ups.";
    if (!acct) return data.accounts.length ? "We couldn't find that username." : "No test logins are loaded yet.";
    if ((await sha256(password)) !== acct.hash) return "That password doesn't match.";
    const m = data.members.find((x) => x.f.username.toLowerCase() === u);
    if (!m) return "That login has no member record.";
    if (m.f.paused === "Yes") return "This account is paused. Please contact a club admin.";
    setUserId(m.id);
    try { localStorage.setItem(USER_KEY, m.id); } catch {}
    return null;
  }, [data.accounts, data.members, data.invites]);

  const logout = useCallback(() => { setUserId(null); try { localStorage.removeItem(USER_KEY); } catch {} }, []);
  const reset = useCallback(() => { try { localStorage.removeItem(KEY); } catch {} setData(initial()); }, []);

  const mutate = (fn: (d: Data) => Data) => setData((d) => fn(structuredClone(d)));

  const update: Ctx["update"] = (id, patch, note) => mutate((d) => {
    const m = d.members.find((x) => x.id === id);
    if (!m) return d;
    const changed = Object.keys(patch).filter((k) => (m.f[k] ?? "") !== patch[k]);
    if (!changed.length) return d;
    Object.assign(m.f, patch);
    m.history.push({ date: today(), text: note ?? `Updated ${changed.length === 1 ? "1 field" : `${changed.length} fields`}`, by });
    return d;
  });

  const setTeam: Ctx["setTeam"] = (ids, team) => mutate((d) => {
    for (const m of d.members) if (ids.includes(m.id) && m.f.team !== team) {
      m.history.push({ date: today(), text: team ? `Moved to ${team}${m.f.team ? ` from ${m.f.team}` : ""}` : `Removed from ${m.f.team}`, by });
      m.f.team = team;
    }
    return d;
  });

  const merge: Ctx["merge"] = (keepId, dropId) => mutate((d) => {
    const keep = d.members.find((x) => x.id === keepId), drop = d.members.find((x) => x.id === dropId);
    if (!keep || !drop) return d;
    for (const [k, v] of Object.entries(drop.f)) if (!keep.f[k] && v) keep.f[k] = v;
    keep.f.tags = Array.from(new Set([...splitList(keep.f.tags), ...splitList(drop.f.tags)])).join(", ");
    keep.f.seasons = Array.from(new Set([...splitList(drop.f.seasons), ...splitList(keep.f.seasons)])).sort().join(", ");
    keep.history.push(...drop.history, { date: today(), text: `Merged with duplicate record ${drop.f.username}`, by });
    for (const s of d.sessions) s.present = Array.from(new Set(s.present.map((p) => (p === dropId ? keepId : p))));
    for (const i of d.issues) if (i.memberId === dropId) i.memberId = keepId;
    d.members = d.members.filter((x) => x.id !== dropId);
    return d;
  });

  const saveSession: Ctx["saveSession"] = (s) => mutate((d) => {
    const i = d.sessions.findIndex((x) => x.id === s.id);
    if (i >= 0) d.sessions[i] = s; else d.sessions.push(s);
    return d;
  });

  const issue: Ctx["issue"] = (i) => mutate((d) => {
    d.issues.push({ ...i, id: `i${Date.now()}` });
    const m = d.members.find((x) => x.id === i.memberId);
    m?.history.push({ date: i.date, text: `Issued ${i.item} (${i.size})`, by });
    return d;
  });
  const toggleReturned: Ctx["toggleReturned"] = (id) => mutate((d) => {
    const it = d.issues.find((x) => x.id === id);
    if (!it) return d;
    it.returned = !it.returned;
    d.members.find((x) => x.id === it.memberId)?.history.push({ date: today(), text: `${it.item} marked ${it.returned ? "returned" : "not returned"}`, by });
    return d;
  });

  const send: Ctx["send"] = (msg) => mutate((d) => {
    d.outbox.unshift({ ...msg, id: `m${Date.now()}`, date: new Date().toISOString(), from: by ?? "" });
    return d;
  });

  const importMembers: Ctx["importMembers"] = async (rows, passwords) => {
    const hashes: Record<string, string> = {};
    for (const [u, p] of Object.entries(passwords)) if (p) hashes[u.toLowerCase()] = await sha256(p);
    const existing = new Set(data.members.map((m) => m.f.username.toLowerCase()));
    let added = 0, updated = 0;
    for (const row of rows) {
      const u = rowToFields(row).username?.toLowerCase();
      if (u) { if (existing.has(u)) updated++; else added++; }
    }
    mutate((d) => {
      for (const row of rows) {
        const f = rowToFields(row);
        if (!f.username) continue;
        const ex = d.members.find((m) => m.f.username.toLowerCase() === f.username.toLowerCase());
        if (ex) { Object.assign(ex.f, f); ex.history.push({ date: today(), text: "Updated from an Excel import", by }); }
        else { d.members.push({ id: f.username, f, history: [{ date: today(), text: "Added from an Excel import", by }], source: "import" }); }
        const h = hashes[f.username.toLowerCase()];
        if (h) { d.accounts = d.accounts.filter((a) => a.username.toLowerCase() !== f.username.toLowerCase()); d.accounts.push({ username: f.username, hash: h }); }
      }
      return d;
    });
    return { added, updated };
  };

  const addTag = (t: string) => mutate((d) => { if (!d.extraTags.includes(t)) d.extraTags.push(t); return d; });

  const stamp = () => ({ date: new Date().toISOString(), by: by ?? "" });
  const addFile: Ctx["addFile"] = (f) => mutate((d) => {
    d.files.unshift({ ...f, id: f.id ?? `u${Date.now()}${Math.random().toString(36).slice(2, 6)}`, by: user?.f.username ?? "", date: today() });
    d.fileLog.unshift({ ...stamp(), text: `Uploaded "${f.name}"` });
    return d;
  });
  const deleteFile: Ctx["deleteFile"] = (id) => mutate((d) => {
    const f = d.files.find((x) => x.id === id);
    d.files = d.files.filter((x) => x.id !== id);
    if (f) d.fileLog.unshift({ ...stamp(), text: `Deleted "${f.name}"` });
    return d;
  });
  const updateFile: Ctx["updateFile"] = (id, patch) => mutate((d) => {
    const f = d.files.find((x) => x.id === id);
    if (!f) return d;
    if (patch.name !== undefined && patch.name !== f.name) d.fileLog.unshift({ ...stamp(), text: `Renamed "${f.name}" to "${patch.name}"` });
    if (patch.date !== undefined && patch.date !== f.date) d.fileLog.unshift({ ...stamp(), text: `Changed the date of "${patch.name ?? f.name}"` });
    Object.assign(f, patch);
    return d;
  });
  const deleteFiles: Ctx["deleteFiles"] = (ids) => mutate((d) => {
    const gone = d.files.filter((x) => ids.includes(x.id));
    d.files = d.files.filter((x) => !ids.includes(x.id));
    if (gone.length) d.fileLog.unshift({ ...stamp(), text: gone.length === 1 ? `Deleted "${gone[0].name}"` : `Deleted ${gone.length} files` });
    return d;
  });
  const saveFolder: Ctx["saveFolder"] = (f) => mutate((d) => {
    const custom = d.customFolders.findIndex((x) => x.id === f.id);
    if (f.custom) {
      if (custom >= 0) d.customFolders[custom] = f; else d.customFolders.unshift({ ...f, by: user?.f.username });
    } else {
      d.folderMeta[f.id] = { name: f.name, about: f.about, cover: f.cover, from: f.from, to: f.to, links: f.links };
    }
    d.fileLog.unshift({ ...stamp(), text: custom < 0 && f.custom ? `Made the album "${f.name}"` : `Updated the album "${f.name}"` });
    return d;
  });
  const setEditGrant: Ctx["setEditGrant"] = (memberId, folderId, on, folderName) => mutate((d) => {
    const cur = new Set(d.editGrants[memberId] ?? []);
    if (on) cur.add(folderId); else cur.delete(folderId);
    d.editGrants[memberId] = [...cur];
    const m = d.members.find((x) => x.id === memberId);
    m?.history.push({ date: today(), text: `${on ? "Can now" : "Can no longer"} upload to and edit ${folderName}`, by });
    return d;
  });
  const setGrant: Ctx["setGrant"] = (memberId, folderId, on, folderName) => mutate((d) => {
    const cur = new Set(d.grants[memberId] ?? []);
    if (on) cur.add(folderId); else cur.delete(folderId);
    d.grants[memberId] = [...cur];
    const m = d.members.find((x) => x.id === memberId);
    const who = m ? `${m.f.firstName} ${m.f.lastName}` : memberId;
    d.fileLog.unshift({ ...stamp(), text: `${on ? "Gave" : "Removed"} ${who} ${on ? "access to" : "access from"} ${folderName}` });
    m?.history.push({ date: today(), text: `${on ? "Given" : "Removed from"} extra folder: ${folderName}`, by });
    return d;
  });
  const setPaused: Ctx["setPaused"] = (memberId, paused) => mutate((d) => {
    const m = d.members.find((x) => x.id === memberId);
    if (!m) return d;
    m.f.paused = paused ? "Yes" : "";
    m.history.push({ date: today(), text: paused ? "Account paused (can't sign in)" : "Account unpaused", by });
    d.fileLog.unshift({ ...stamp(), text: `${paused ? "Paused" : "Unpaused"} ${m.f.firstName} ${m.f.lastName}` });
    return d;
  });
  const myGrants = user ? data.grants[user.id] ?? [] : [];
  const myEditGrants = user ? data.editGrants[user.id] ?? [] : [];
  const folders = useMemo(() => allFolders(data.customFolders, data.folderMeta), [data.customFolders, data.folderMeta]);

  const saveRoleAccess: Ctx["saveRoleAccess"] = (role, access, note) => mutate((d) => {
    d.roleAccess = { ...(d.roleAccess ?? {}) };
    if (access) d.roleAccess[role] = access; else delete d.roleAccess[role];
    d.accessLog = [{ date: today(), by, text: note }, ...(d.accessLog ?? [])].slice(0, 50);
    return d;
  });
  const saveLineup: Ctx["saveLineup"] = (l) => mutate((d) => {
    const list = (d.lineups ?? []).filter((x) => x.id !== l.id);
    d.lineups = [{ ...l, by, updated: new Date().toISOString() }, ...list];
    return d;
  });
  // Keep the permission checks in step with the saved role settings (set during render so every page sees it).
  setRoleAccess(data.roleAccess);
  // ---- New members and sign-in invites ----
  const nextNumber = (d: Data) => {
    const nums = d.members.map((m) => Number(m.f.username.slice(-3))).filter((n) => n > 0 && n < 900);
    return Math.max(0, ...nums) + 1;
  };
  const inviteMail = (d: Data, m: Member, to: string, forChild?: Member) => {
    const first = m.f.preferredName || m.f.firstName;
    const old = d.invites?.[m.f.username];
    d.invites = { ...(d.invites ?? {}), [m.f.username]: { username: m.f.username, to, sent: new Date().toISOString(), count: (old?.count ?? 0) + 1, accepted: old?.accepted } };
    d.outbox.unshift({
      id: `m${Date.now()}${Math.random().toString(36).slice(2, 5)}`, date: new Date().toISOString(), from: by ?? "AISC", to: `${first} ${m.f.lastName} <${to}>`, recipients: 1,
      subject: old ? "Your AISC sign-in link (sent again)" : "Welcome to AISC: your member login",
      body: `Kia ora ${first},\n\nWelcome to the Auckland Indian Sports Club${forChild ? `. ${forChild.f.firstName} is now set up as a ${forChild.f.loginRole.toLowerCase()}, and they're linked to your login` : ""}.\n\nYour username is ${m.f.username}. Open the link below to sign in to the member area. You won't need a password: each time you sign in, we email you a link like this one.\n\n[Sign in to the AISC member area]\n\nIf you weren't expecting this, you can ignore it.`,
    });
    m.history.push({ date: today(), text: `Sign-in invite ${old ? "sent again" : "sent"} to ${to}`, by });
  };
  const makeMember = (d: Data, username: string, f: Record<string, string>, note: string) => {
    const m: Member = { id: username, f: { status: "Active", memberSince: "2027", seasons: "", ...f, username }, history: [{ date: today(), text: note, by }], source: "import" };
    d.members.push(m);
    return m;
  };
  const addMember: Ctx["addMember"] = (f, parent, signupId) => {
    // Work out usernames from the current data first, so the caller gets the answer straight away.
    const n = nextNumber(data);
    const childName = makeUsername(f.firstName, f.lastName, n);
    const existingParent = parent ? data.members.find((x) => x.f.email && x.f.email.toLowerCase() === (parent.email ?? "").toLowerCase()) : undefined;
    const parentName = parent ? (existingParent?.f.username ?? makeUsername(parent.firstName, parent.lastName, n + 1)) : "";
    mutate((d) => {
      const via = signupId ? "Approved from the Join form" : "Added by an admin";
      const m = makeMember(d, childName, { ...f, tags: [f.tags, "New for 2027"].filter(Boolean).join(", ") }, via);
      let p: Member | undefined;
      if (parent) {
        p = d.members.find((x) => x.f.username === parentName);
        if (p) {
          if (!rolesOfLite(p).includes("Parent")) p.f.otherRoles = [p.f.otherRoles, "Parent"].filter(Boolean).join(", ");
        } else p = makeMember(d, parentName, { ...parent, loginRole: "Parent", membershipType: "Non-playing member" }, `${via} (parent of ${f.firstName} ${f.lastName})`);
        p.f.children = [...splitList(p.f.children), m.f.username].join(", ");
        p.history.push({ date: today(), text: `Linked to child ${f.firstName} ${f.lastName}`, by });
        m.f.guardianName = `${p.f.firstName} ${p.f.lastName}`; m.f.guardianEmail = p.f.email; m.f.guardianMobile = p.f.mobile ?? "";
      }
      const target = p ?? m;
      inviteMail(d, target, target.f.email, p ? m : undefined);
      if (signupId) {
        const s = d.signups?.find((x) => x.id === signupId);
        if (s) Object.assign(s, { status: "approved", memberId: m.id, parentId: p?.id, decidedBy: by, decided: today() });
      }
      return d;
    });
    return parent ? parentName : childName;
  };
  const declineSignup: Ctx["declineSignup"] = (id) => mutate((d) => {
    const s = d.signups?.find((x) => x.id === id);
    if (s) Object.assign(s, { status: "declined", decidedBy: by, decided: today() });
    return d;
  });
  const sendInvite: Ctx["sendInvite"] = (memberId) => mutate((d) => {
    const m = d.members.find((x) => x.id === memberId);
    if (m?.f.email) inviteMail(d, m, m.f.email);
    return d;
  });
  const acceptInvite: Ctx["acceptInvite"] = (username) => {
    const m = data.members.find((x) => x.f.username.toLowerCase() === username.toLowerCase());
    if (!m || !data.invites?.[m.f.username] || m.f.paused === "Yes") return null;
    mutate((d) => {
      const inv = d.invites?.[m.f.username];
      if (inv && !inv.accepted) inv.accepted = new Date().toISOString();
      d.members.find((x) => x.id === m.id)?.history.push({ date: today(), text: "Signed in for the first time from their invite" });
      return d;
    });
    setUserId(m.id);
    try { localStorage.setItem(USER_KEY, m.id); } catch {}
    return m;
  };

  const addSignup: Ctx["addSignup"] = (s) => mutate((d) => {
    d.signups = [{ ...s, id: `j${Date.now()}`, date: today(), status: "new" }, ...(d.signups ?? [])];
    return d;
  });

  const value: Ctx = { ...data, signups: data.signups ?? [], invites: data.invites ?? {}, addSignup, addMember, declineSignup, sendInvite, acceptInvite, lineups: data.lineups ?? [], saveLineup, ready, user, login, logout, reset, update, setTeam, merge, saveSession, issue, toggleReturned, send, importMembers, addTag, addFile, deleteFile, setGrant, setPaused, myGrants, myEditGrants, folders, updateFile, deleteFiles, saveFolder, setEditGrant, saveRoleAccess };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useCrm() {
  const c = useContext(C);
  if (!c) throw new Error("useCrm outside CrmProvider");
  return c;
}
