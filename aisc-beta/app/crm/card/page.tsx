"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// The member card now lives in My profile. Old links land here and are sent on.
function Redirect() {
  const id = useSearchParams().get("id") ?? "me";
  const router = useRouter();
  useEffect(() => { router.replace(`/crm/member/?id=${encodeURIComponent(id)}&tab=card`); }, [id, router]);
  return <p className="text-club-900/60">Opening the member card…</p>;
}

export default function Page() {
  return <Suspense><Redirect /></Suspense>;
}
