"use client";
import { useEffect, useRef } from "react";

// The club's existing homepage background video (Squarespace-hosted HLS stream).
// Plays muted, looped, at half speed like the current site. Falls back to the poster photo.
const SRC = "https://video.squarespace-cdn.com/content/v1/5e4cc75eaf3715758ae2e16a/b2729387-4b5e-4421-b6c0-a66d8397d0ab/playlist.m3u8";

export default function HeroVideo({ poster }: { poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hls: { destroy: () => void } | null = null;
    const start = () => {
      video.playbackRate = 0.5;
      video.play().catch(() => {});
    };
    video.addEventListener("loadedmetadata", start);
    import("hls.js").then(({ default: Hls }) => {
      if (Hls.isSupported()) {
        const h = new Hls({ capLevelToPlayerSize: true });
        h.loadSource(SRC);
        h.attachMedia(video);
        hls = h;
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = SRC; // older iPhones play HLS natively
      }
    });
    return () => {
      video.removeEventListener("loadedmetadata", start);
      hls?.destroy();
    };
  }, []);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      poster={poster}
      muted
      loop
      playsInline
      autoPlay
      aria-hidden="true"
    />
  );
}
