"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fmtDate, type Post } from "@/lib/data";
import { postHref, saveContent, slugify, todayIso, useSiteContent, type SiteEvent } from "@/lib/site-content";
import { shrinkPhoto } from "@/lib/crm/files";
import { Badge, Gate, H1, btn, btnLight, btnRed, card, input, PreviewNote } from "@/components/crm/ui";

const CATEGORIES = ["Club news", "Hockey", "Events", "Newsletter", "Governance"];
const label = "mb-1 block text-sm font-semibold";
const longDate = (d: string) => fmtDate(d, { day: "numeric", month: "long", year: "numeric" });
const autoWhen = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(/,/g, "");

type PostDraft = { slug?: string; title: string; date: string; category: string; excerpt: string; body: string; source: string; image?: string };
type EventDraft = { id?: string; title: string; date: string; when: string; venue: string; note: string };

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <button type="button" className="text-sm font-semibold text-accent-600 hover:underline" onClick={() => setSure(true)}>Delete</button>;
  return (
    <span className="flex items-center gap-2">
      <button type="button" className={`${btnRed} !px-3 !py-1 text-xs`} onClick={onDelete}>Yes, delete</button>
      <button type="button" className="text-xs font-semibold text-club-900/60 hover:underline" onClick={() => setSure(false)}>Keep</button>
    </span>
  );
}

function PostForm({ draft, onDone }: { draft: PostDraft; onDone: (msg?: string) => void }) {
  const content = useSiteContent();
  const [d, setD] = useState(draft);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof PostDraft, v: string | undefined) => setD((x) => ({ ...x, [k]: v }));

  const onPhoto = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr("Choose a photo (JPG or PNG)."); return; }
    setBusy(true);
    try { set("image", await shrinkPhoto(f, 1200)); setErr(null); } catch (e) { setErr(e instanceof Error ? e.message : "That photo couldn't be read."); }
    setBusy(false);
  };

  const save = () => {
    if (!d.title.trim() || !d.excerpt.trim() || !d.date) { setErr("Add a title, a date and a short summary."); return; }
    let slug = d.slug;
    if (!slug) {
      const base = slugify(d.title);
      slug = base;
      for (let n = 2; content.posts.some((p) => p.slug === slug); n++) slug = `${base}-${n}`;
    }
    const body = d.body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    const post: Post = { slug, title: d.title.trim(), date: d.date, category: d.category, excerpt: d.excerpt.trim(), body: body.length ? body : [d.excerpt.trim()], ...(d.source.trim() && { source: d.source.trim() }), ...(d.image && { image: d.image }) };
    const posts = d.slug ? content.posts.map((p) => (p.slug === d.slug ? post : p)) : [post, ...content.posts];
    try { saveContent({ ...content, posts }); onDone(d.slug ? `Saved "${post.title}".` : `Posted "${post.title}". It's now on the News page.`); } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't save."); }
  };

  return (
    <section className={`${card} mb-6`} aria-label={d.slug ? "Edit news post" : "New news post"}>
      <h2 className="mb-4 text-lg font-bold">{d.slug ? "Edit news post" : "New news post"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label} htmlFor="p-title">Title</label><input id="p-title" className={input} value={d.title} onChange={(e) => set("title", e.target.value)} /></div>
        <div><label className={label} htmlFor="p-date">Date</label><input id="p-date" type="date" className={input} value={d.date} onChange={(e) => set("date", e.target.value)} /></div>
        <div><label className={label} htmlFor="p-cat">Category</label><select id="p-cat" className={input} value={d.category} onChange={(e) => set("category", e.target.value)}>{[...new Set([...CATEGORIES, d.category])].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="p-ex">Short summary <span className="font-normal text-club-900/50">(shows on the news list)</span></label><textarea id="p-ex" rows={2} className={input} value={d.excerpt} onChange={(e) => set("excerpt", e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="p-body">Full story <span className="font-normal text-club-900/50">(leave a blank line between paragraphs. Start a line with ## for a heading or - for a list. Pictures show as ![](link) and links as [text](link))</span></label><textarea id="p-body" rows={7} className={input} value={d.body} onChange={(e) => set("body", e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="p-src">Link for more <span className="font-normal text-club-900/50">(optional, for example a newsletter PDF)</span></label><input id="p-src" type="url" className={input} placeholder="https://" value={d.source} onChange={(e) => set("source", e.target.value)} /></div>
        <div className="sm:col-span-2">
          <p className={label}>Photo <span className="font-normal text-club-900/50">(optional)</span></p>
          <div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {d.image && <img src={d.image} alt="" className="h-20 w-28 rounded-lg object-cover" />}
            <label className={`${btnLight} cursor-pointer`}>
              {busy ? "Adding…" : d.image ? "Change photo" : "Add a photo"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {d.image && <button type="button" className="text-sm font-semibold text-accent-600 hover:underline" onClick={() => set("image", undefined)}>Remove photo</button>}
          </div>
        </div>
      </div>
      {err && <p role="alert" className="mt-4 text-sm font-medium text-accent-600">{err}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={save} disabled={busy}>{d.slug ? "Save changes" : "Post it"}</button>
        <button type="button" className={btnLight} onClick={() => onDone()}>Cancel</button>
      </div>
    </section>
  );
}

function EventForm({ draft, onDone }: { draft: EventDraft; onDone: (msg?: string) => void }) {
  const content = useSiteContent();
  const [d, setD] = useState(draft);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof EventDraft, v: string) => setD((x) => ({ ...x, [k]: v }));

  const save = () => {
    if (!d.title.trim() || !d.date) { setErr("Add a title and a date."); return; }
    const ev: SiteEvent = {
      id: d.id ?? `ev-${Date.now()}`,
      title: d.title.trim(),
      date: d.date,
      when: d.when.trim() || autoWhen(d.date),
      venue: d.venue.trim() || "Venue to be confirmed",
      ...(d.note.trim() && { note: d.note.trim() }),
      upcoming: d.date >= todayIso(),
    };
    const events = d.id ? content.events.map((e) => (e.id === d.id ? ev : e)) : [ev, ...content.events];
    try { saveContent({ ...content, events }); onDone(d.id ? `Saved "${ev.title}".` : `Added "${ev.title}". It's now on the Events page.`); } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't save."); }
  };

  return (
    <section className={`${card} mb-6`} aria-label={d.id ? "Edit event" : "New event"}>
      <h2 className="mb-4 text-lg font-bold">{d.id ? "Edit event" : "New event"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label} htmlFor="e-title">Event name</label><input id="e-title" className={input} value={d.title} onChange={(e) => set("title", e.target.value)} /></div>
        <div><label className={label} htmlFor="e-date">Date</label><input id="e-date" type="date" className={input} value={d.date} onChange={(e) => set("date", e.target.value)} /></div>
        <div><label className={label} htmlFor="e-when">Day and time <span className="font-normal text-club-900/50">(optional)</span></label><input id="e-when" className={input} placeholder={d.date ? `${autoWhen(d.date)}, 6:00 pm` : "Sat 12 Sep 2026, 6:00 pm"} value={d.when} onChange={(e) => set("when", e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="e-venue">Venue</label><input id="e-venue" className={input} value={d.venue} onChange={(e) => set("venue", e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="e-note">Extra details <span className="font-normal text-club-900/50">(optional)</span></label><textarea id="e-note" rows={2} className={input} value={d.note} onChange={(e) => set("note", e.target.value)} /></div>
      </div>
      <p className="mt-3 text-xs text-club-900/60">Events on or after today show under &quot;Coming up&quot;. Earlier ones move to &quot;Past events&quot;.</p>
      {err && <p role="alert" className="mt-4 text-sm font-medium text-accent-600">{err}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={save}>{d.id ? "Save changes" : "Add event"}</button>
        <button type="button" className={btnLight} onClick={() => onDone()}>Cancel</button>
      </div>
    </section>
  );
}

function NewsEvents() {
  const content = useSiteContent();
  const router = useRouter();
  const tab = useSearchParams().get("tab") === "events" ? "events" : "news";
  const [post, setPost] = useState<PostDraft | null>(null);
  const [ev, setEv] = useState<EventDraft | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const done = (m?: string) => { setPost(null); setEv(null); setMsg(m ?? null); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); };
  const switchTab = (t: string) => { done(); router.replace(t === "events" ? "/crm/news/?tab=events" : "/crm/news/"); };

  const posts = [...content.posts].sort((a, b) => b.date.localeCompare(a.date));
  const events = [...content.events].sort((a, b) => b.date.localeCompare(a.date));
  const tabCls = (t: string) => `rounded-full px-4 py-2 text-sm font-semibold ${tab === t ? "bg-club-900 text-white" : "text-club-900/70 hover:bg-club-100"}`;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <H1 sub="Add, change or take down what shows on the public News and Events pages.">News and events</H1>
        {tab === "news" && !post && <button type="button" className={btn} onClick={() => { setMsg(null); setPost({ title: "", date: todayIso(), category: "Club news", excerpt: "", body: "", source: "" }); }}>Add a news post</button>}
        {tab === "events" && !ev && <button type="button" className={btn} onClick={() => { setMsg(null); setEv({ title: "", date: todayIso(), when: "", venue: "", note: "" }); }}>Add an event</button>}
      </div>
      <div className="mb-5 flex flex-wrap gap-1" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "news"} className={tabCls("news")} onClick={() => switchTab("news")}>News ({content.posts.length})</button>
        <button type="button" role="tab" aria-selected={tab === "events"} className={tabCls("events")} onClick={() => switchTab("events")}>Events ({content.events.length})</button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-club-100 px-4 py-3 text-sm font-medium text-club-900">{msg} <Link href={tab === "news" ? "/news/" : "/events/"} className="font-semibold underline">View the page</Link></p>}

      {tab === "news" && (
        <>
          {post && <PostForm key={post.slug ?? "new"} draft={post} onDone={done} />}
          <ul className={`${card} divide-y divide-club-900/10 !py-1`}>
            {posts.map((p) => (
              <li key={p.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="break-words font-semibold">{p.title}</p>
                  <p className="text-xs text-club-900/60">{p.category} · {longDate(p.date)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Link href={postHref(p.slug)} className="text-sm font-semibold text-club-700 hover:underline">View</Link>
                  <button type="button" className="text-sm font-semibold text-club-700 hover:underline" onClick={() => { setMsg(null); setPost({ slug: p.slug, title: p.title, date: p.date, category: p.category, excerpt: p.excerpt, body: p.body.join("\n\n"), source: p.source ?? "", image: p.image }); window.scrollTo({ top: 0 }); }}>Edit</button>
                  <DeleteButton onDelete={() => { saveContent({ ...content, posts: content.posts.filter((x) => x.slug !== p.slug) }); setMsg(`Took down "${p.title}".`); }} />
                </div>
              </li>
            ))}
            {posts.length === 0 && <li className="py-6 text-center text-club-900/60">No news posts yet.</li>}
          </ul>
        </>
      )}

      {tab === "events" && (
        <>
          {ev && <EventForm key={ev.id ?? "new"} draft={ev} onDone={done} />}
          <ul className={`${card} divide-y divide-club-900/10 !py-1`}>
            {events.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="break-words font-semibold">{e.title} {e.upcoming ? <Badge>Coming up</Badge> : <Badge tone="grey">Past</Badge>}</p>
                  <p className="text-xs text-club-900/60">{e.when} · {e.venue}</p>
                </div>
                <div className="flex items-center gap-4">
                  <button type="button" className="text-sm font-semibold text-club-700 hover:underline" onClick={() => { setMsg(null); setEv({ id: e.id, title: e.title, date: e.date, when: e.when, venue: e.venue, note: e.note ?? "" }); window.scrollTo({ top: 0 }); }}>Edit</button>
                  <DeleteButton onDelete={() => { saveContent({ ...content, events: content.events.filter((x) => x.id !== e.id) }); setMsg(`Took down "${e.title}".`); }} />
                </div>
              </li>
            ))}
            {events.length === 0 && <li className="py-6 text-center text-club-900/60">No events yet.</li>}
          </ul>
        </>
      )}
      <PreviewNote>Changes show on the public News and Events pages in this browser only, and Reset demo puts the originals back. In the real system they go live for everyone as soon as you save.</PreviewNote>
    </>
  );
}

export default function Page() {
  return <Gate area="news"><Suspense><NewsEvents /></Suspense></Gate>;
}
