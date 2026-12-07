"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { isAdmin } from "@/lib/crm/perm";
import { TEAMS } from "@/lib/crm/schema";
import { canDelete, canEditFolder, canMakeAlbum, canSeeFolder, canUpload, myTeams, shrinkPhoto, teamSlug, whoCanSee, whoCanUpload, type AlbumLink, type ClubFile, type Folder } from "@/lib/crm/files";
import { isPhone, original, prepare, sharePhotos, zipPhotos, type Prepared } from "@/lib/crm/download";
import { useSiteContent, postHref } from "@/lib/site-content";
import { fmtDate } from "@/lib/data";
import { Badge, H1, btn, btnLight, btnRed, card, fmt, input, PreviewNote } from "@/components/crm/ui";

const thumb = (src?: string) => (src && src.startsWith("http") ? src.replace(/format=\d+w/, "format=500w") : src);
const shortDate = (d?: string) => (d ? fmtDate(d, { day: "numeric", month: "short", year: "numeric" }) : "");
const dateRange = (f: Folder) => (f.from ? (f.to && f.to !== f.from ? `${shortDate(f.from)} to ${shortDate(f.to)}` : shortDate(f.from)) : "");
const coverOf = (f: Folder, list: ClubFile[]) => (list.find((p) => p.id === f.cover) ?? list[0])?.src;
const label = "mb-1 block text-sm font-semibold";
const fileDate = (file: File) => { const d = new Date(file.lastModified || Date.now()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

function Confirm({ title, body, yes, onYes, onNo }: { title: string; body: string; yes: string; onYes: () => void; onNo: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onNo(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onNo]);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onClick={onNo}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm rounded-2xl bg-white p-5 text-club-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 id="confirm-title" className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-club-900/70">{body}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={btnLight} onClick={onNo} autoFocus>Keep</button>
          <button type="button" className={btnRed} onClick={onYes}>{yes}</button>
        </div>
      </div>
    </div>
  );
}

// Download a set of photos: the share sheet on phones (Save Images → Photos), a zip on computers.
function useDownloader() {
  const [busy, setBusy] = useState<string | null>(null);
  const [ready, setReady] = useState<{ prep: Prepared; title: string } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const run = async (photos: ClubFile[], title: string) => {
    if (!photos.length) return;
    setNote(null);
    setBusy(`Getting photos ready (0 of ${photos.length})…`);
    const prep = await prepare(photos, (n) => setBusy(`Getting photos ready (${n} of ${photos.length})…`));
    setBusy(null);
    if (!prep.files.length) { setNote("Those photos couldn't be downloaded right now. Try again, or open a photo and use Download."); return; }
    const missing = prep.failed.length ? ` ${prep.failed.length} couldn't be added.` : "";
    if (isPhone()) {
      const r = await sharePhotos(prep.files, title);
      if (r === "blocked") { setReady({ prep, title }); return; }
      if (r === "done") { setNote(`Shared ${prep.files.length} photo${prep.files.length === 1 ? "" : "s"}.${missing}`); return; }
      if (r === "cancelled") return;
    }
    await zipPhotos(prep, title);
    setNote(`Downloaded ${prep.files.length} photo${prep.files.length === 1 ? "" : "s"}${prep.files.length > 1 || prep.failed.length ? " as a zip" : ""}.${missing}`);
  };
  const ui = (
    <>
      {busy && <p role="status" className="mb-3 rounded-xl bg-club-100 px-4 py-3 text-sm font-medium">{busy}</p>}
      {note && <p role="status" className="mb-3 rounded-xl bg-club-100 px-4 py-3 text-sm font-medium">{note}</p>}
      {ready && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-club-100 px-4 py-3 text-sm font-medium">
          {ready.prep.files.length} photo{ready.prep.files.length === 1 ? " is" : "s are"} ready.
          <button type="button" className={btn} onClick={async () => { const r = ready; setReady(null); const out = await sharePhotos(r.prep.files, r.title); if (out === "unsupported" || out === "blocked") await zipPhotos(r.prep, r.title); }}>Save to Photos</button>
        </div>
      )}
    </>
  );
  return { run, busy: !!busy, ui };
}

function AlbumForm({ folder, photos, onDone }: { folder: Folder; photos: ClubFile[]; onDone: (saved?: Folder) => void }) {
  const { user, saveFolder, addFile } = useCrm();
  const content = useSiteContent();
  const [d, setD] = useState<Folder>(folder);
  const [pick, setPick] = useState("");
  const [paste, setPaste] = useState({ label: "", href: "" });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const isNew = !photos.length && folder.custom && !folder.name;
  const admin = isAdmin(user);
  const links = d.links ?? [];
  const set = (patch: Partial<Folder>) => setD((x) => ({ ...x, ...patch }));

  // News and events, newest first, for linking.
  const choices = useMemo(() => [
    ...content.posts.map((p) => ({ key: `n:${p.slug}`, date: p.date, label: `News: ${p.title}`, href: postHref(p.slug), name: p.title })),
    ...content.events.map((e) => ({ key: `e:${e.id}`, date: e.date, label: `Event: ${e.title}`, href: `/events/#${e.id}`, name: e.title })),
  ].sort((a, b) => b.date.localeCompare(a.date)).filter((c) => !links.some((l) => l.href === c.href)), [content, links]);

  const addLink = (l: AlbumLink) => set({ links: [...links, l] });
  const save = async () => {
    if (!d.name.trim()) { setErr("Give the album a name."); return; }
    if (d.to && d.from && d.to < d.from) { setErr("The end date is before the start date."); return; }
    const out: Folder = { ...d, name: d.name.trim(), about: d.about.trim(), id: d.id || `${d.area === "team" ? `team-${teamSlug(d.team ?? "")}` : "club"}-album-${Date.now().toString(36)}` };
    if (coverFile) {
      try {
        const src = await shrinkPhoto(coverFile);
        const id = `u${Date.now()}c`;
        addFile({ id, folder: out.id, name: coverFile.name.replace(/\.[^.]+$/, ""), kind: "photo", src });
        out.cover = id;
      } catch (e) { setErr(e instanceof Error ? e.message : "That photo couldn't be read."); return; }
    }
    saveFolder(out);
    onDone(out);
  };

  return (
    <section className={`${card} mb-6`} aria-label={isNew ? "New album" : "Edit album"}>
      <h2 className="mb-4 text-lg font-bold">{isNew ? "New album" : "Edit album"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label} htmlFor="a-name">Album name</label><input id="a-name" className={input} value={d.name} onChange={(e) => set({ name: e.target.value })} /></div>
        {isNew && d.area === "team" && admin && (
          <div className="sm:col-span-2"><label className={label} htmlFor="a-team">Team</label>
            <select id="a-team" className={input} value={d.team} onChange={(e) => set({ team: e.target.value })}>{TEAMS.map((t) => <option key={t}>{t}</option>)}</select>
          </div>
        )}
        <div><label className={label} htmlFor="a-from">Date</label><input id="a-from" type="date" className={input} value={d.from ?? ""} onChange={(e) => set({ from: e.target.value })} /></div>
        <div><label className={label} htmlFor="a-to">End date <span className="font-normal text-club-900/50">(for a range, optional)</span></label><input id="a-to" type="date" className={input} value={d.to ?? ""} onChange={(e) => set({ to: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="a-about">Description</label><textarea id="a-about" rows={2} className={input} value={d.about} onChange={(e) => set({ about: e.target.value })} /></div>

        <div className="sm:col-span-2">
          <p className={label}>Links to news or events</p>
          {links.length > 0 && (
            <ul className="mb-2 flex flex-wrap gap-2">
              {links.map((l) => (
                <li key={l.href} className="inline-flex max-w-full items-center gap-1 rounded-full bg-club-100 py-1 pl-3 pr-1 text-xs font-semibold text-club-800">
                  <span className="truncate">{l.label}</span>
                  <button type="button" aria-label={`Remove link ${l.label}`} className="grid h-5 w-5 shrink-0 place-items-center rounded-full hover:bg-white" onClick={() => set({ links: links.filter((x) => x.href !== l.href) })}>×</button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <select className={`${input} min-w-0`} value={pick} onChange={(e) => setPick(e.target.value)} aria-label="News post or event to link">
              <option value="">Pick a news post or event…</option>
              {choices.map((c) => <option key={c.key} value={c.key}>{shortDate(c.date)} · {c.label}</option>)}
            </select>
            <button type="button" className={btnLight} disabled={!pick} onClick={() => { const c = choices.find((x) => x.key === pick); if (c) addLink({ label: c.name, href: c.href }); setPick(""); }}>Add</button>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
            <input className={input} placeholder="Link name" aria-label="Link name" value={paste.label} onChange={(e) => setPaste({ ...paste, label: e.target.value })} />
            <input className={input} type="url" placeholder="Or paste a link: https://" aria-label="Link address" value={paste.href} onChange={(e) => setPaste({ ...paste, href: e.target.value })} />
            <button type="button" className={btnLight} disabled={!/^https?:\/\/\S+\.\S+/.test(paste.href)} onClick={() => { addLink({ label: paste.label.trim() || paste.href, href: paste.href.trim() }); setPaste({ label: "", href: "" }); }}>Add link</button>
          </div>
        </div>

        <div className="sm:col-span-2">
          <p className={label}>Cover photo</p>
          {photos.length > 0 ? (
            <ul className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-6" role="radiogroup" aria-label="Cover photo">
              {photos.map((p) => {
                const on = (d.cover ?? photos[0]?.id) === p.id;
                return (
                  <li key={p.id}>
                    <button type="button" role="radio" aria-checked={on} aria-label={p.name} onClick={() => set({ cover: p.id })} className={`block w-full overflow-hidden rounded-lg ring-offset-2 ${on ? "ring-4 ring-club-700" : "opacity-80 hover:opacity-100"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumb(p.src)} alt="" className="aspect-[4/3] w-full object-cover" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <label className={`${btnLight} cursor-pointer`}>
              {coverFile ? `Cover: ${coverFile.name}` : "Choose a cover photo"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { setCoverFile(e.target.files?.[0] ?? null); e.target.value = ""; }} />
            </label>
          )}
        </div>
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-medium text-accent-600">{err}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={save}>{isNew ? "Make album" : "Save album"}</button>
        <button type="button" className={btnLight} onClick={() => onDone()}>Cancel</button>
      </div>
    </section>
  );
}

function AlbumCard({ f, files }: { f: Folder; files: ClubFile[] }) {
  const cover = coverOf(f, files);
  return (
    <Link href={`/crm/photos/?album=${f.id}`} className="group block overflow-hidden rounded-2xl border border-club-900/10 bg-white transition hover:border-club-700">
      <div className="aspect-[4/3] overflow-hidden bg-club-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover ? <img src={thumb(cover)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-sm text-white/60">No photos yet</div>}
      </div>
      <div className="p-4">
        <p className="font-bold">{f.name}</p>
        {f.area === "team" && f.custom && <p className="text-xs font-semibold text-club-700">{f.team}</p>}
        <p className="text-sm text-club-900/60">{files.length} photo{files.length === 1 ? "" : "s"}{f.from && ` · ${dateRange(f)}`}</p>
      </div>
    </Link>
  );
}

function Album({ f }: { f: Folder }) {
  const { user, files, addFile, deleteFiles, updateFile, saveFolder, myEditGrants } = useCrm();
  const list = files.filter((x) => x.folder === f.id);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = list.find((p) => p.id === openId) ?? null;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [draft, setDraft] = useState({ name: "", date: "" });
  const dl = useDownloader();
  const upload = canUpload(user, f, myEditGrants);
  const editor = canEditFolder(user, f, myEditGrants);
  const mayDelete = (p: ClubFile) => canDelete(user, p, f, myEditGrants);
  const chosen = list.filter((p) => sel.has(p.id));

  // Load the photo's details only when a different photo opens, so typing isn't overwritten after a save.
  useEffect(() => {
    const p = list.find((x) => x.id === openId);
    if (p) setDraft({ name: p.name, date: p.date });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  const onFiles = async (fl: FileList) => {
    setBusy(true); setErr(null);
    try {
      for (const file of Array.from(fl).slice(0, 10)) {
        if (!file.type.startsWith("image/")) continue;
        const src = await shrinkPhoto(file);
        const id = `u${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
        addFile({ id, folder: f.id, name: file.name.replace(/\.[^.]+$/, ""), kind: "photo", src });
        updateFile(id, { date: fileDate(file) });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    }
    setBusy(false);
  };
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const stopSelecting = () => { setSelecting(false); setSel(new Set()); };
  const saveDraft = () => { if (open && draft.name.trim() && (draft.name !== open.name || draft.date !== open.date)) updateFile(open.id, { name: draft.name.trim(), date: draft.date || open.date }); };

  if (editing) return <AlbumForm folder={f} photos={list} onDone={() => setEditing(false)} />;

  return (
    <>
      <Link href="/crm/photos/" className="text-sm font-semibold text-club-700 hover:underline">← All albums</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <H1 sub={<>{f.from && <span className="block font-semibold text-club-700">{dateRange(f)}</span>}{f.about}</>}>{f.name}</H1>
          {f.links && f.links.length > 0 && (
            <ul className="-mt-3 mb-5 flex flex-wrap gap-2">
              {f.links.map((l) => (
                <li key={l.href}><a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="inline-flex max-w-full rounded-full border border-club-900/15 bg-white px-3 py-1 text-xs font-semibold text-club-800 hover:border-club-700"><span className="truncate">{l.label} →</span></a></li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-48">
          {upload && (
            <label className={`${btn} cursor-pointer`}>
              {busy ? "Uploading…" : "Upload photos"}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }} />
            </label>
          )}
          {list.length > 0 && <button type="button" className={btnLight} disabled={dl.busy} onClick={() => dl.run(list, f.name)}>Download all ({list.length})</button>}
          {editor && <button type="button" className={btnLight} onClick={() => setEditing(true)}>Edit album</button>}
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-club-900/60">
        <div className="flex flex-wrap gap-2">
          <span><strong className="text-club-900">Who can see:</strong> {whoCanSee(f)}.</span>
          <span><strong className="text-club-900">Who can upload:</strong> {whoCanUpload(f)}.</span>
        </div>
        {list.length > 0 && !selecting && <button type="button" className="rounded-full border border-club-900/15 bg-white px-3 py-1.5 text-sm font-semibold text-club-900 hover:border-club-700" onClick={() => setSelecting(true)}>Select photos</button>}
      </div>
      {dl.ui}
      {err && <p role="alert" className="mb-3 text-sm font-medium text-accent-600">{err}</p>}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => {
          const on = sel.has(p.id);
          return (
            <li key={p.id} className="min-w-0">
              <button type="button" onClick={() => (selecting ? toggle(p.id) : setOpenId(p.id))} aria-pressed={selecting ? on : undefined} aria-label={selecting ? `Select ${p.name}` : p.name}
                className={`group relative block w-full overflow-hidden rounded-xl bg-club-900 text-left ${on ? "ring-4 ring-club-700 ring-offset-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(p.src)} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover transition duration-500 ${selecting ? "" : "group-hover:scale-105"} ${selecting && !on ? "opacity-80" : ""}`} />
                {selecting && <span className={`absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-white text-xs font-bold ${on ? "bg-club-700 text-white" : "bg-black/30"}`} aria-hidden="true">{on ? "✓" : ""}</span>}
                {f.cover === p.id && <span className="absolute right-2 top-2"><Badge>Cover</Badge></span>}
              </button>
              <p className="mt-1 flex justify-between gap-2 text-xs text-club-900/60">
                <span className="min-w-0 truncate">{p.name}{p.placeholder && " · sample"}</span>
                <span className="shrink-0 tabular-nums">{fmt(p.date)}</span>
              </p>
            </li>
          );
        })}
        {list.length === 0 && <li className={`${card} col-span-full text-center text-club-900/60`}>No photos in this album yet.</li>}
      </ul>

      {selecting && (
        <div className="sticky bottom-3 z-40 mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-club-950 p-3 text-sm text-white shadow-xl">
          <span className="mr-auto font-semibold">{sel.size} selected</span>
          <button type="button" className="rounded-full px-3 py-1.5 font-semibold text-white/80 hover:text-white" onClick={() => setSel(sel.size === list.length ? new Set() : new Set(list.map((p) => p.id)))}>{sel.size === list.length ? "Select none" : "Select all"}</button>
          <button type="button" disabled={!sel.size || dl.busy} className="rounded-full bg-white px-3 py-1.5 font-semibold text-club-900 disabled:opacity-40" onClick={() => dl.run(chosen, `${f.name} (${chosen.length})`)}>Download</button>
          {chosen.length > 0 && chosen.every(mayDelete) && <button type="button" className="rounded-full bg-accent-500 px-3 py-1.5 font-semibold" onClick={() => setConfirm(chosen.map((p) => p.id))}>Delete</button>}
          <button type="button" className="rounded-full px-3 py-1.5 font-semibold text-white/80 hover:text-white" onClick={stopSelecting}>Done</button>
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.name} className="fixed inset-0 z-50 flex flex-col bg-black/90 p-4" onClick={() => { saveDraft(); setOpenId(null); }}>
          <div className="flex flex-wrap items-center justify-between gap-3 text-white" onClick={(e) => e.stopPropagation()}>
            {editor || mayDelete(open) ? (
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <input aria-label="Photo name" className="min-w-0 flex-1 basis-40 rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white outline-none focus:ring-2 focus:ring-white/50" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} onBlur={saveDraft} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
                <input aria-label="Photo date" type="date" className="rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white outline-none [color-scheme:dark] focus:ring-2 focus:ring-white/50" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} onBlur={saveDraft} />
              </div>
            ) : (
              <p className="flex min-w-0 flex-1 justify-between gap-3 text-sm"><span className="truncate">{open.name}</span><span className="shrink-0">{fmt(open.date)}</span></p>
            )}
            <div className="flex shrink-0 flex-wrap gap-2">
              <a href={original(open.src)} download={`${open.name}.jpg`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-club-900">Download</a>
              {editor && f.cover !== open.id && <button type="button" className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold" onClick={() => { saveDraft(); saveFolder({ ...f, cover: open.id }); }}>Make cover</button>}
              {mayDelete(open) && <button type="button" className="rounded-full bg-accent-500 px-3 py-1.5 text-sm font-semibold" onClick={() => setConfirm([open.id])}>Delete</button>}
              <button type="button" className="rounded-full px-3 py-1.5 text-sm font-semibold text-white/80" onClick={() => { saveDraft(); setOpenId(null); }}>Close</button>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={original(open.src)} alt={open.name} className="mx-auto mt-4 min-h-0 max-w-full flex-1 object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {confirm && (
        <Confirm
          title={confirm.length === 1 ? "Delete this photo?" : `Delete ${confirm.length} photos?`}
          body={`${confirm.length === 1 ? `"${list.find((p) => p.id === confirm[0])?.name}" will be removed` : "They'll be removed"} for everyone who can see this album.`}
          yes="Delete"
          onNo={() => setConfirm(null)}
          onYes={() => { deleteFiles(confirm); setConfirm(null); setOpenId(null); setSel(new Set()); setSelecting(false); }}
        />
      )}
      <PreviewNote>Photos you upload are shrunk and saved in this browser only. In the real system they go to the club&apos;s cloud storage and everyone allowed to see the album sees them. On a phone, Download opens the share sheet so you can save to Photos; on a computer it downloads a zip.</PreviewNote>
    </>
  );
}

function NewAlbum({ area, onDone }: { area: "club" | "team"; onDone: () => void }) {
  const { user } = useCrm();
  const router = useRouter();
  const team = area === "team" ? (isAdmin(user) ? TEAMS[0] : user?.f.team) : undefined;
  const blank: Folder = { id: "", name: "", kind: "photos", area, team, about: "", custom: true, from: "", to: "", links: [] };
  return <AlbumForm folder={blank} photos={[]} onDone={(saved) => { onDone(); if (saved) router.push(`/crm/photos/?album=${saved.id}`); }} />;
}

function Photos() {
  const { user, members, files, myGrants, folders } = useCrm();
  const albumId = useSearchParams().get("album");
  const [making, setMaking] = useState<"club" | "team" | null>(null);
  if (!user) return null;
  const visible = folders.filter((f) => f.kind === "photos" && canSeeFolder(user, f, members, myGrants));
  if (albumId) {
    const f = folders.find((x) => x.id === albumId);
    if (!f || f.kind !== "photos" || !visible.includes(f)) {
      return <div className={card}><h1 className="text-xl font-bold">Not part of your login</h1><p className="mt-2 text-club-900/70">This album isn&apos;t shared with your role or team.</p><Link href="/crm/photos/" className={`${btnLight} mt-4`}>Back to albums</Link></div>;
    }
    return <Album key={f.id} f={f} />;
  }
  if (making) return <NewAlbum area={making} onDone={() => setMaking(null)} />;

  const mine = myTeams(user, members);
  const byFolder = (id: string) => files.filter((x) => x.folder === id);
  const newest = (f: Folder) => f.from || byFolder(f.id).reduce((m, p) => (p.date > m ? p.date : m), "");
  const club = visible.filter((f) => f.area === "club").sort((a, b) => newest(b).localeCompare(newest(a)));
  const teams = visible.filter((f) => f.area === "team").sort((a, b) => Number(mine.includes(b.team!)) - Number(mine.includes(a.team!)) || TEAMS.indexOf(a.team as (typeof TEAMS)[number]) - TEAMS.indexOf(b.team as (typeof TEAMS)[number]) || newest(b).localeCompare(newest(a)));
  const teamNames = new Set(teams.map((f) => f.team));
  const newBtn = (area: "club" | "team") => <button type="button" className={`${btnLight} !py-1.5`} onClick={() => setMaking(area)}>New album</button>;
  return (
    <>
      <H1 sub={teamNames.size > mine.length ? "You can see every team's albums." : mine.length ? `The club gallery and ${mine.join(", ")}.` : "The club gallery."}>Photos</H1>
      <section className="mb-10">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Club</h2>{canMakeAlbum(user, "club") && newBtn("club")}</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{club.map((f) => <AlbumCard key={f.id} f={f} files={byFolder(f.id)} />)}</div>
      </section>
      {teams.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Teams</h2>{(isAdmin(user) || canMakeAlbum(user, "team", user.f.team)) && newBtn("team")}</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {teams.map((f) => (
              <div key={f.id} className="relative min-w-0">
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
