"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCrm } from "@/lib/crm/store";
import { btn, input } from "./ui";

export default function LoginForm() {
  const { login, accounts } = useCrm();
  const router = useRouter();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await login(u, p);
        setBusy(false);
        if (res) setErr(res); else router.push("/crm/home/");
      }}
    >
      <label className="block">
        <span className="text-sm font-semibold">Username</span>
        <input className={`${input} mt-1`} value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" placeholder="e.g. FirstnameLas001" required />
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Password</span>
        <input className={`${input} mt-1`} type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" required />
      </label>
      {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-accent-600">{err}</p>}
      <button className={`${btn} w-full !py-3`} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      {accounts.length === 0 && (
        <p className="text-sm text-club-900/60">Test logins haven&apos;t been loaded into this preview yet.</p>
      )}
    </form>
  );
}
