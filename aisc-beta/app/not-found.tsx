import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-4xl font-extrabold [font-family:var(--font-archivo)]">Page not found</h1>
      <p className="mt-3 text-club-900/70">That page has moved or doesn&apos;t exist.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-turf-500 hover:underline">Back to home</Link>
    </div>
  );
}
