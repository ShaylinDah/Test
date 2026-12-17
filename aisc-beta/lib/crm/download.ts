"use client";
// Downloads photos: one zip on a computer, or the phone's share sheet ("Save Images" puts them in Photos).
import type { ClubFile } from "./files";

export const original = (src?: string) => (src && src.startsWith("http") ? src.replace(/format=\d+w/, "format=2500w") : src);

export function isPhone() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

const safe = (s: string) => s.replace(/[\\/:*?"<>|]+/g, "-").trim().slice(0, 80) || "photo";

async function toFile(p: ClubFile, used: Set<string>): Promise<File> {
  const res = await fetch(original(p.src)!, { mode: "cors" });
  if (!res.ok) throw new Error(String(res.status));
  const blob = await res.blob();
  const ext = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
  let name = `${safe(p.name)}.${ext}`;
  for (let n = 2; used.has(name.toLowerCase()); n++) name = `${safe(p.name)} (${n}).${ext}`;
  used.add(name.toLowerCase());
  return new File([blob], name, { type: blob.type || "image/jpeg" });
}

function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export type Prepared = { files: File[]; failed: ClubFile[] };

export async function prepare(photos: ClubFile[], onProgress?: (done: number) => void): Promise<Prepared> {
  const files: File[] = [];
  const failed: ClubFile[] = [];
  const used = new Set<string>();
  let done = 0;
  for (const p of photos) {
    try { files.push(await toFile(p, used)); } catch { failed.push(p); }
    onProgress?.(++done);
  }
  return { files, failed };
}

// Phones: open the share sheet. Returns "blocked" when the browser needs a fresh tap first.
export async function sharePhotos(files: File[], title: string): Promise<"done" | "cancelled" | "blocked" | "unsupported"> {
  if (!files.length || !navigator.canShare?.({ files })) return "unsupported";
  try {
    await navigator.share({ files, title });
    return "done";
  } catch (e) {
    const n = e instanceof DOMException ? e.name : "";
    return n === "AbortError" ? "cancelled" : n === "NotAllowedError" ? "blocked" : "unsupported";
  }
}

export async function zipPhotos({ files, failed }: Prepared, zipName: string) {
  if (files.length === 1 && !failed.length) { save(files[0], files[0].name); return; }
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const f of files) zip.file(f.name, f);
  if (failed.length) {
    zip.file("Photos that could not be added.txt", `These photos couldn't be copied into the zip. Open each link to save it:\n\n${failed.map((p) => `${p.name}: ${original(p.src)}`).join("\n")}\n`);
  }
  save(await zip.generateAsync({ type: "blob" }), `${safe(zipName)}.zip`);
}
