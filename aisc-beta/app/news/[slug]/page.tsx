import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts, fmtDate } from "@/lib/data";
import Photo from "@/components/Photo";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: posts.find((p) => p.slug === slug)?.title ?? "News" };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <article>
      <header className="bg-club-900 text-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <Link href="/news/" className="text-sm font-semibold text-accent-400 hover:underline">← All news</Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-accent-400">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl [font-family:var(--font-archivo)]">{p.title}</h1>
          <p className="mt-4 text-lg text-white/80">{p.excerpt}</p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-lg leading-relaxed text-club-900/85 sm:px-6">
        {p.image && <Photo src={p.image} alt="" className="w-full rounded-2xl" />}
        {p.body.map((para, i) => <p key={i}>{para}</p>)}
        {p.source && (
          <p className="pt-4 text-base">
            <a href={p.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-600 hover:underline">Read the full post, with attachments ↗</a>
          </p>
        )}
      </div>
    </article>
  );
}
