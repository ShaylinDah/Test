export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 48 48" className="h-10 w-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="23" fill="#0b1f3a" stroke="#f2a900" strokeWidth="2" />
        <path d="M15 33 L28 12 M28 12 q3 -4 7 -1" stroke="#f2a900" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <circle cx="31" cy="32" r="4" fill="#ffffff" />
      </svg>
      <span className="leading-tight">
        <span className="block font-display text-lg font-extrabold tracking-tight [font-family:var(--font-archivo)]">AISC</span>
        <span className="block text-[11px] uppercase tracking-[0.14em] opacity-80">Est. 1936</span>
      </span>
    </span>
  );
}
