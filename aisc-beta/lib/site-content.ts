"use client";
// News posts and events, editable from the member area's "News and events" tool.
// In the preview, edits are kept in this browser and the public News and Events pages read them from here.
// In the real build they're saved to the club's database and show for everyone straight away.
import { useSyncExternalStore } from "react";
import { posts as basePosts, events as baseEvents, type ClubEvent, type Post } from "./data";

export type SiteEvent = ClubEvent & { id: string };
export type Content = { posts: Post[]; events: SiteEvent[] };

// v2: posts now carry their full text, so older saved copies (with summaries) are left behind.
const KEY = "aisc-site-content-v2";
export const BASE_SLUGS = new Set(basePosts.map((p) => p.slug));
const defaults: Content = { posts: basePosts, events: baseEvents.map((e, i) => ({ ...e, id: `ev-${i}` })) };

let cache: Content | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): Content {
  if (cache) return cache;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = s && Array.isArray(s.posts) && Array.isArray(s.events) ? s : defaults;
  } catch {
    cache = defaults;
  }
  return cache!;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { cache = null; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

export const useSiteContent = () => useSyncExternalStore(subscribe, read, () => defaults);

export function saveContent(c: Content) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    throw new Error("This browser is out of room for the preview. Try a smaller photo, or use Reset demo.");
  }
  cache = c;
  emit();
}

export function resetContent() {
  try { localStorage.removeItem(KEY); } catch {}
  cache = null;
  emit();
}

export const postHref = (slug: string) => (BASE_SLUGS.has(slug) ? `/news/${slug}/` : `/news/post/?slug=${encodeURIComponent(slug)}`);

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60) || "post";
