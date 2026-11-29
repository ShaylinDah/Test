import type { Metadata } from "next";
import { gallery, YOUTUBE_CHANNEL } from "@/lib/media";
import { PageHero, SectionTitle } from "@/components/ui";
import Photo from "@/components/Photo";

export const metadata: Metadata = { title: "Gallery" };

const albums = ["Hockey", "Netball", "History"] as const;

export default function Gallery() {
  return (
    <>
      <PageHero eyebrow="Gallery" title="Ninety years in pictures" intro="Match days, champions and the teams of the 1940s and 50s. In the full site, albums are added by volunteers or pulled from Instagram automatically." />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="mb-14 flex flex-col items-start justify-between gap-4 rounded-3xl bg-club-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent-500 text-2xl" aria-hidden="true">▶</span>
            <div>
              <p className="text-xl font-extrabold [font-family:var(--font-archivo)]">AISC on YouTube</p>
              <p className="text-sm text-white/70">Match highlights and club videos. New uploads will appear here automatically.</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-club-900">Watch the channel ↗</span>
        </a>
        {albums.map((a) => (
          <section key={a} className="mb-14">
            <SectionTitle eyebrow="Album" title={a === "History" ? "From the archive" : a} />
            <ul className="columns-2 gap-3 md:columns-3 lg:columns-4">
              {gallery.filter((g) => g.album === a).map((g) => (
                <li key={g.src} className="mb-3 break-inside-avoid overflow-hidden rounded-2xl bg-club-100">
                  <a href={g.src.replace("format=1000w", "format=2500w")} target="_blank" rel="noopener noreferrer" className="group block">
                    <Photo src={g.src} alt={g.caption} className="w-full transition duration-500 group-hover:scale-105" />
                  </a>
                  <p className="px-3 py-2 text-xs font-semibold text-club-900/80">{g.caption}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
