import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts, fmtDate } from "@/lib/data";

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
      <header className="bg-navy-900 text-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <Link href="/news/" className="text-sm font-semibold text-gold-400 hover:underline">← All news</Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-gold-400">{p.category} · {fmtDate(p.date, { day: "numeric", month: "long", year: "numeric" })}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl [font-family:var(--font-archivo)]">{p.title}</h1>
          <p className="mt-4 text-lg text-white/80">{p.excerpt}</p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-lg leading-relaxed text-navy-900/85 sm:px-6">
        {p.body.map((para, i) => <p key={i}>{para}</p>)}
      </div>
    </article>
  );
}
