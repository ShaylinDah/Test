/* eslint-disable @next/next/no-img-element */
export default function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} loading="lazy" className={`bg-club-800 object-cover ${className}`} />;
}
