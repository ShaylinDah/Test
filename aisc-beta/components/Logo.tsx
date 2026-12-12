import { logo } from "@/lib/media";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="Auckland Indian Sports Club" className="h-11 w-auto max-w-[180px] object-contain" />
    </span>
  );
}
