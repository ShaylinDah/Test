"use client";
import { useState } from "react";

type Field = { name: string; label: string; type?: "text" | "email" | "tel" | "textarea" | "select"; options?: string[]; required?: boolean };

export default function NetlifyForm({ name, fields, submitLabel }: { name: string; fields: Field[]; submitLabel: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(data as unknown as Record<string, string>).toString(),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-2xl bg-turf-500/10 p-6 text-club-900" role="status">
        <p className="text-lg font-bold">Thanks, we&apos;ve got it.</p>
        <p className="mt-1 text-sm text-club-900/70">Someone from the club will reply within a few days.</p>
      </div>
    );
  }

  const input = "mt-1 w-full rounded-xl border border-club-900/20 bg-white px-4 py-3 text-base outline-none focus:border-club-900 focus:ring-2 focus:ring-accent-400";
  return (
    <form name={name} onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="form-name" value={name} />
      <p className="hidden"><label>Leave this empty <input name="bot-field" /></label></p>
      {fields.map((f) => (
        <label key={f.name} className="block text-sm font-semibold">
          {f.label}{f.required && <span className="text-red-600"> *</span>}
          {f.type === "textarea" ? (
            <textarea name={f.name} required={f.required} rows={5} className={input} />
          ) : f.type === "select" ? (
            <select name={f.name} required={f.required} className={input} defaultValue="">
              <option value="" disabled>Choose one</option>
              {f.options?.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input name={f.name} type={f.type ?? "text"} required={f.required} className={input} />
          )}
        </label>
      ))}
      <button disabled={state === "sending"} className="rounded-full bg-club-900 px-6 py-3 font-semibold text-white hover:bg-club-800 disabled:opacity-60">
        {state === "sending" ? "Sending…" : submitLabel}
      </button>
      {state === "error" && <p className="text-sm text-red-600">Something went wrong. Please email info@aisc.org.nz instead.</p>}
    </form>
  );
}
