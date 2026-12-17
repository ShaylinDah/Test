import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { olderPosts, posts as newest } from "@/lib/data";

const posts = [...newest, ...olderPosts];
import { NewsArticle } from "@/components/SiteContent";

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
  return <NewsArticle slug={p.slug} />;
}
