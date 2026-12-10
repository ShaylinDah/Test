"use client";
// Public News and Events lists that pick up changes made in the member area's News and events tool.
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fmtDate, olderPosts } from "@/lib/data";
import { photos } from "@/lib/media";
import { postHref, useSiteContent, type SiteEvent } from "@/lib/site-content";
import { SectionTitle } from "@/components/ui";
import Photo from "@/components/Photo";

// Paragraphs use a light format: "## Heading", "- item" lines, "![](picture)" and [text](link).
function Inline({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s)]+)|([\w.+-]+@[\w-]+\.[\w.]+)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  const a = "font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 break-words";
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1]) parts.push(<a key={i++} href={m[2]} target="_blank" rel="noopener noreferrer" className={a}>{m[1]}</a>);
    else if (m[3]) parts.push(<a key={i++} href={m[3].replace(/[.,]$/, "")} target="_blank" rel="noopener noreferrer" className={a}>{m[3].replace(/[.,]$/, "")}</a>);
    else parts.push(<a key={i++} href={`mailto:${m[4].replace(/\.$/, "")}`} className={a}>{m[4]}</a>);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

export function RichBody({ body }: { body: string[] }) {
  return (
    <>
      {body.map((para, i) => {
        const img = para.match(/^!\[[^\]]*\]\((\S+)\)$/);
        if (img) return <Photo key={i} src={img[1]} alt="" className="w-full rounded-2xl" />;
        if (para.startsWith("## ")) return <h2 key={i} className="pt-4 text-2xl font-extrabold tracking-tight text-club-900 [font-family:var(--font-archivo)]">{para.slice(3)}</h2>;
        const lines = para.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return <ul key={i} className="list-disc space-y-1 pl-6">{lines.map((l, j) => <li key={j} className="break-words"><Inline text={l.slice(2)} /></li>)}</ul>;
        }
        return <p key={i} className="whitespace-pre-line break-words"><Inline text={para} /></p>;
      })}
    </>
  );
}

const byNewest = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

export function NewsGrid() {
  const { posts } = useSiteContent();
  const sorted = [...posts].sort(byNewest);
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
      {sorted.map((p) => (
        <Link key={p.slug} href={postHref(p.slug)} className="group flex flex-col overflow-hidden rounded-3xl border border-club-900/10 bg-white shadow-sm transition hover:shadow-lg">
          <Photo src={p.image ?? photos.historyHeader} alt="" className="h-48 w-full" />
          <div className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-600">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
            <h2 className="mt-2 text-xl font-bold group-hover:underline">{p.title}</h2>
            <p className="mt-2 text-club-900/70">{p.excerpt}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function LatestNews() {
  const { posts } = useSiteContent();
  return (
    <>
      {[...posts].sort(byNewest).slice(0, 3).map((p) => (
        <li key={p.slug}>
          <Link href={postHref(p.slug)} className="group block py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-club-900/50">{fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
            <h3 className="mt-1 text-lg font-bold group-hover:text-accent-500">{p.title}</h3>
          </Link>
        </li>
      ))}
    </>
  );
}

export function NewsArticle({ slug }: { slug: string }) {
  const { posts } = useSiteContent();
  const p = posts.find((x) => x.slug === slug) ?? olderPosts.find((x) => x.slug === slug);
  if (!p) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h1 className="text-3xl font-extrabold [font-family:var(--font-archivo)]">This post isn&apos;t available</h1>
        <p className="mt-3 text-club-900/70">It may have been taken down.</p>
        <Link href="/news/" className="mt-6 inline-block font-semibold text-accent-600 hover:underline">← All news</Link>
      </div>
    );
  }
  return (
    <article>
      <header className="bg-club-900 text-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <Link href="/news/" className="text-sm font-semibold text-white hover:underline">← All news</Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-white/70">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
          <h1 className="mt-2 break-words text-4xl font-extrabold tracking-tight sm:text-5xl [font-family:var(--font-archivo)]">{p.title}</h1>
          <p className="mt-4 text-lg text-white/80">{p.excerpt}</p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-lg leading-relaxed text-club-900/85 sm:px-6">
        {p.image && !p.body.some((b) => b.includes(p.image!.split("?")[0].split("/").pop()!)) && <Photo src={p.image} alt="" className="w-full rounded-2xl" />}
        <RichBody body={p.body} />
        {p.source && (
          <p className="pt-4 text-base">
            <a href={p.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-600 hover:underline">See the original post on the current club site ↗</a>
          </p>
        )}
      </div>
    </article>
  );
}

function ArticleFromQuery() {
  return <NewsArticle slug={useSearchParams().get("slug") ?? ""} />;
}
export function NewsArticleFromQuery() {
  return <Suspense><ArticleFromQuery /></Suspense>;
}

function EventRow({ e, highlight }: { e: SiteEvent; highlight?: boolean }) {
  const d = new Date(e.date + "T12:00:00");
  return (
    <li id={e.id} className={`flex scroll-mt-24 gap-5 rounded-2xl border p-5 ${highlight ? "border-accent-500 bg-white shadow-md" : "border-club-900/10 bg-white"}`}>
      <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-xl text-center leading-none ${highlight ? "bg-accent-500 text-white" : "bg-club-900 text-white"}`}>
        <span>
          <span className="block text-xl font-extrabold [font-family:var(--font-archivo)]">{d.getDate()}</span>
          <span className="block text-[11px] uppercase tracking-wider">{d.toLocaleDateString("en-NZ", { month: "short" })}</span>
        </span>
      </div>
      <div className="min-w-0">
        <h3 className="break-words text-lg font-bold">{e.title}</h3>
        <p className="text-sm font-semibold text-club-700">{e.when}</p>
        <p className="text-sm text-club-900/70">{e.venue}</p>
        {e.note && <p className="mt-1 text-sm text-club-900/70">{e.note}</p>}
      </div>
    </li>
  );
}

export function EventsList() {
  const { events } = useSiteContent();
  const upcoming = events.filter((e) => e.upcoming).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => !e.upcoming).sort(byNewest);
  return (
    <>
      <SectionTitle eyebrow="Coming up" title="What's next" />
      {upcoming.length ? <ul className="space-y-3">{upcoming.map((e) => <EventRow key={e.id} e={e} highlight />)}</ul> : <p className="text-club-900/60">New events will show here.</p>}
      <div className="mt-6 rounded-2xl bg-mist p-6">
        <p className="font-bold">Club days through the year</p>
        <p className="mt-1 text-sm text-club-900/70">Dates to be confirmed. The club is looking for volunteers and sponsors to help run them. <a className="font-semibold text-accent-600 hover:underline" href="/contact/">Get involved →</a></p>
      </div>
      {past.length > 0 && (
        <div className="mt-14">
          <SectionTitle eyebrow="Looking back" title="Past events" />
          <ul className="space-y-3">{past.map((e) => <EventRow key={e.id} e={e} />)}</ul>
        </div>
      )}
    </>
  );
}
