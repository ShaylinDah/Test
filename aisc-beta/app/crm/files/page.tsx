"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { isAdmin } from "@/lib/crm/perm";
import { DOC_TYPES, canDelete, canSeeFolder, canUpload, fmtSize, folderById, myTeams, sessionBlobs, whoCanSee, whoCanUpload, type ClubFile, type Folder } from "@/lib/crm/files";
import { Badge, H1, btn, btnLight, card, fmt, input, PreviewNote } from "@/components/crm/ui";

const ICON: Record<string, string> = { PDF: "bg-accent-500", Word: "bg-blue-600", Excel: "bg-club-700", PowerPoint: "bg-orange-600" };

function download(f: ClubFile) {
  const url = sessionBlobs.get(f.id);
  const a = document.createElement("a");
  if (url) {
    a.href = url;
    a.download = f.name;
  } else {
    const text = `${f.name}\n\nThis is a placeholder in the AISC member area preview.\nIn the real system, this downloads the actual ${f.type ?? ""} file stored in the club's cloud storage.\n`;
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = `${f.name} (placeholder).txt`;
  }
  a.click();
}

function DocRow({ f, showFolder }: { f: ClubFile; showFolder?: boolean }) {
  const { user, deleteFile, members, folders, myEditGrants } = useCrm();
  const by = members.find((m) => m.f.username === f.by);
  const folder = folderById(f.folder, folders);
  return (
    <li className="flex items-center gap-3 py-3">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white ${ICON[f.type ?? ""] ?? "bg-club-900"}`}>{(f.type ?? "FILE").slice(0, 4).toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{f.name}</p>
        <p className="truncate text-xs text-club-900/60">
          {showFolder && folder && <>{folder.area === "team" ? `${folder.team} documents` : folder.name} · </>}
          {f.type} · {f.size} · {by ? `${by.f.firstName} ${by.f.lastName}` : f.by} · {fmt(f.date)}{f.placeholder && " · placeholder"}
        </p>
      </div>
      <button type="button" className="text-sm font-semibold text-club-700 hover:underline" onClick={() => download(f)}>Download</button>
      {canDelete(user, f, folder, myEditGrants) && <button type="button" className="text-sm font-semibold text-accent-600 hover:underline" onClick={() => deleteFile(f.id)}>Delete</button>}
    </li>
  );
}

function FolderView({ f }: { f: Folder }) {
  const { user, files, addFile, myEditGrants } = useCrm();
  const [err, setErr] = useState<string | null>(null);
  const list = files.filter((x) => x.folder === f.id);
  const onFiles = (fl: FileList) => {
    setErr(null);
    for (const file of Array.from(fl).slice(0, 10)) {
      const type = DOC_TYPES[file.type] ?? (/\.(pdf)$/i.test(file.name) ? "PDF" : /\.docx?$/i.test(file.name) ? "Word" : /\.xlsx?$/i.test(file.name) ? "Excel" : /\.pptx?$/i.test(file.name) ? "PowerPoint" : null);
      if (!type) { setErr(`${file.name} isn't a PDF, Word, Excel or PowerPoint file.`); continue; }
      if (file.size > 25e6) { setErr(`${file.name} is over 25 MB.`); continue; }
      const id = `u${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
      // Keep the real file for downloads during this visit.
      sessionBlobs.set(id, URL.createObjectURL(file));
      addFile({ id, folder: f.id, name: file.name, kind: "doc", type, size: fmtSize(file.size) });
    }
  };
  return (
    <>
      <Link href="/crm/files/" className="text-sm font-semibold text-club-700 hover:underline">← All folders</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <H1 sub={f.about}>{f.area === "team" ? `${f.team}: documents` : f.name}</H1>
        {canUpload(user, f, myEditGrants) && (
          <label className={`${btn} cursor-pointer`}>
            Upload documents
            <input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" className="sr-only" onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </div>
      <div className="-mt-3 mb-5 flex flex-wrap gap-2 text-xs text-club-900/60">
        <span><strong className="text-club-900">Who can see:</strong> {whoCanSee(f)}.</span>
        <span><strong className="text-club-900">Who can upload:</strong> {whoCanUpload(f)}.</span>
      </div>
      {err && <p role="alert" className="mb-3 text-sm font-medium text-accent-600">{err}</p>}
      <ul className={`${card} divide-y divide-club-900/10 !py-1`}>
        {list.map((d) => <DocRow key={d.id} f={d} />)}
        {list.length === 0 && <li className="py-6 text-center text-club-900/60">No documents here yet.</li>}
      </ul>
      <PreviewNote>Sample documents download as a short placeholder note. A document you upload can be downloaded again until you close the page; in the real system it&apos;s stored in the club&apos;s cloud.</PreviewNote>
    </>
  );
}

function FolderLink({ f, count, mine }: { f: Folder; count: number; mine?: boolean }) {
  return (
    <Link href={`/crm/files/?folder=${f.id}`} className="flex items-center gap-3 rounded-xl border border-club-900/10 bg-white p-4 transition hover:border-club-700">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-club-100 text-club-800" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" /></svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{f.area === "team" ? f.team : f.name}</span>
        <span className="block text-xs text-club-900/60">{count} file{count === 1 ? "" : "s"}</span>
      </span>
      {mine && <Badge>Your team</Badge>}
    </Link>
  );
}

function Files() {
  const { user, members, files, myGrants, fileLog, folders } = useCrm();
  const folderId = useSearchParams().get("folder");
  const [q, setQ] = useState("");
  if (!user) return null;
  const visible = folders.filter((f) => f.kind === "docs" && canSeeFolder(user, f, members, myGrants));
  if (folderId) {
    const f = folders.find((x) => x.id === folderId);
    if (!f || f.kind !== "docs" || !visible.includes(f)) {
      return <div className={card}><h1 className="text-xl font-bold">Not part of your login</h1><p className="mt-2 text-club-900/70">This folder isn&apos;t shared with your role or team.</p><Link href="/crm/files/" className={`${btnLight} mt-4`}>Back to folders</Link></div>;
    }
    return <FolderView f={f} />;
  }
  const ids = new Set(visible.map((f) => f.id));
  const count = (id: string) => files.filter((x) => x.folder === id).length;
  const mine = myTeams(user, members);
  const hits = q.trim() ? files.filter((x) => x.kind === "doc" && ids.has(x.folder) && x.name.toLowerCase().includes(q.toLowerCase())) : [];
  const groups: [string, Folder[]][] = [
    ["Club", visible.filter((f) => f.area === "club")],
    ["Teams", visible.filter((f) => f.area === "team")],
    ["Committee", visible.filter((f) => f.area === "committee")],
  ];
  return (
    <>
      <H1 sub="Everything you're allowed to see, in one place.">Documents</H1>
      <input className={`${input} mb-6 max-w-md`} placeholder="Search documents" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search documents" />
      {q.trim() ? (
        <ul className={`${card} divide-y divide-club-900/10 !py-1`}>
          {hits.map((d) => <DocRow key={d.id} f={d} showFolder />)}
          {hits.length === 0 && <li className="py-6 text-center text-club-900/60">No documents match.</li>}
        </ul>
      ) : (
        groups.filter(([, l]) => l.length).map(([title, l]) => (
          <section key={title} className="mb-8">
            <h2 className="mb-3 text-lg font-bold">{title}{title === "Committee" && <span className="ml-2 align-middle"><Badge tone="red">Restricted</Badge></span>}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">{l.map((f) => <FolderLink key={f.id} f={f} count={count(f.id)} mine={mine.includes(f.team ?? "")} />)}</div>
          </section>
        ))
      )}
      {isAdmin(user) && fileLog.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-3 text-lg font-bold">Activity</h2>
          <ul className={`${card} divide-y divide-club-900/10 text-sm !py-1`}>
            {fileLog.slice(0, 15).map((l, i) => <li key={i} className="py-2">{l.text} <span className="text-club-900/50">· {l.by}, {fmt(l.date.slice(0, 10))}</span></li>)}
          </ul>
        </section>
      )}
    </>
  );
}

export default function Page() {
  return <Suspense><Files /></Suspense>;
}
