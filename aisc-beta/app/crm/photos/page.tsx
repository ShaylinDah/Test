"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { FOLDERS, canDelete, canSeeFolder, canUpload, folderById, myTeams, shrinkPhoto, whoCanSee, whoCanUpload, type ClubFile, type Folder } from "@/lib/crm/files";
import { Badge, H1, btn, btnLight, card, fmt, PreviewNote } from "@/components/crm/ui";

const thumb = (src?: string) => (src && src.startsWith("http") ? src.replace(/format=\d+w/, "format=500w") : src);
const original = (src?: string) => (src && src.startsWith("http") ? src.replace(/format=\d+w/, "format=2500w") : src);

function AlbumCard({ f, files }: { f: Folder; files: ClubFile[] }) {
  const cover = files[0]?.src;
  return (
    <Link href={`/crm/photos/?album=${f.id}`} className="group overflow-hidden rounded-2xl border border-club-900/10 bg-white transition hover:border-club-700">
      <div className="aspect-[4/3] overflow-hidden bg-club-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover ? <img src={thumb(cover)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-sm text-white/60">No photos yet</div>}
      </div>
      <div className="p-4">
        <p className="font-bold">{f.name}</p>
        <p className="text-sm text-club-900/60">{files.length} photo{files.length === 1 ? "" : "s"}</p>
      </div>
    </Link>
  );
}

function Album({ f }: { f: Folder }) {
  const { user, files, addFile, deleteFile } = useCrm();
  const list = files.filter((x) => x.folder === f.id);
  const [open, setOpen] = useState<ClubFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const upload = canUpload(user, f);

  const onFiles = async (fl: FileList) => {
    setBusy(true); setErr(null);
    try {
      for (const file of Array.from(fl).slice(0, 10)) {
        if (!file.type.startsWith("image/")) continue;
        const src = await shrinkPhoto(file);
        addFile({ folder: f.id, name: file.name.replace(/\.[^.]+$/, ""), kind: "photo", src });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    }
    setBusy(false);
  };

  return (
    <>
      <Link href="/crm/photos/" className="text-sm font-semibold text-club-700 hover:underline">← All albums</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <H1 sub={f.about}>{f.name}</H1>
        {upload && (
          <label className={`${btn} cursor-pointer`}>
            {busy ? "Uploading…" : "Upload photos"}
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </div>
      <div className="-mt-3 mb-5 flex flex-wrap gap-2 text-xs text-club-900/60">
        <span><strong className="text-club-900">Who can see:</strong> {whoCanSee(f)}.</span>
        <span><strong className="text-club-900">Who can upload:</strong> {whoCanUpload(f)}.</span>
      </div>
      {err && <p role="alert" className="mb-3 text-sm font-medium text-accent-600">{err}</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(p)} className="group block w-full overflow-hidden rounded-xl bg-club-900 text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(p.src)} alt={p.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
            </button>
            <p className="mt-1 truncate text-xs text-club-900/60">{p.name}{p.placeholder && " · sample"}</p>
          </li>
        ))}
        {list.length === 0 && <li className={`${card} col-span-full text-center text-club-900/60`}>No photos in this album yet.</li>}
      </ul>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.name} className="fixed inset-0 z-50 flex flex-col bg-black/90 p-4" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between gap-3 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="min-w-0 truncate text-sm">{open.name} · {fmt(open.date)}</p>
            <div className="flex shrink-0 gap-2">
              <a href={original(open.src)} download={`${open.name}.jpg`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-club-900">Download</a>
              {canDelete(user, open) && (
                <button type="button" className="rounded-full bg-accent-500 px-3 py-1.5 text-sm font-semibold" onClick={() => { deleteFile(open.id); setOpen(null); }}>Delete</button>
              )}
              <button type="button" className="rounded-full px-3 py-1.5 text-sm font-semibold text-white/80" onClick={() => setOpen(null)}>Close</button>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={original(open.src)} alt={open.name} className="mx-auto mt-4 min-h-0 max-w-full flex-1 object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
      <PreviewNote>Photos you upload are shrunk and saved in this browser only. In the real system they go to the club&apos;s cloud storage and everyone allowed to see the album sees them.</PreviewNote>
    </>
  );
}

function Photos() {
  const { user, members, files, myGrants } = useCrm();
  const albumId = useSearchParams().get("album");
  if (!user) return null;
  const visible = FOLDERS.filter((f) => f.kind === "photos" && canSeeFolder(user, f, members, myGrants));
  if (albumId) {
    const f = folderById(albumId);
    if (!f || f.kind !== "photos" || !visible.includes(f)) {
      return <div className={card}><h1 className="text-xl font-bold">Not part of your login</h1><p className="mt-2 text-club-900/70">This album isn&apos;t shared with your role or team.</p><Link href="/crm/photos/" className={`${btnLight} mt-4`}>Back to albums</Link></div>;
    }
    return <Album f={f} />;
  }
  const mine = myTeams(user, members);
  const club = visible.filter((f) => f.area === "club");
  const teams = visible.filter((f) => f.area === "team").sort((a, b) => Number(mine.includes(b.team!)) - Number(mine.includes(a.team!)));
  const byFolder = (id: string) => files.filter((x) => x.folder === id);
  return (
    <>
      <H1 sub={teams.length > mine.length ? "You can see every team's albums." : mine.length ? `The club gallery and ${mine.join(", ")}.` : "The club gallery."}>Photos</H1>
      <section className="mb-10">
        <h2 className="mb-3 text-lg font-bold">Club</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{club.map((f) => <AlbumCard key={f.id} f={f} files={byFolder(f.id)} />)}</div>
      </section>
      {teams.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Teams</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {teams.map((f) => (
              <div key={f.id} className="relative">
                <AlbumCard f={f} files={byFolder(f.id)} />
                {mine.includes(f.team!) && <span className="absolute left-2 top-2"><Badge>Your team</Badge></span>}
              </div>
            ))}
          </div>
        </section>
      )}
      <PreviewNote>Team albums use sample photos from the club&apos;s current website.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Suspense><Photos /></Suspense>;
}
