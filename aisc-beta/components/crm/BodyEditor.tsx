"use client";
// Full-story box for the News and events tool: highlight words, then press Link to attach a web address.
// Links are kept as [words](address) in the text, and the preview underneath shows them as blue, clickable text.
import { useRef, useState } from "react";
import { RichBody } from "@/components/SiteContent";
import { btn, btnLight, input } from "@/components/crm/ui";

export default function BodyEditor({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [sel, setSel] = useState<{ start: number; end: number } | null>(null);
  const [url, setUrl] = useState("");
  const [hint, setHint] = useState("");

  const startLink = () => {
    const t = ref.current;
    if (!t) return;
    const start = t.selectionStart, end = t.selectionEnd;
    if (start === end) { setHint("Highlight the words you want to turn into a link first."); t.focus(); return; }
    setHint(""); setSel({ start, end }); setUrl("");
  };
  const addLink = () => {
    if (!sel || !url.trim()) return;
    let u = url.trim();
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(u)) u = `mailto:${u}`;
    else if (!/^(https?:|mailto:)/i.test(u)) u = `https://${u}`;
    const words = value.slice(sel.start, sel.end).replace(/[[\]]/g, "");
    const next = value.slice(0, sel.start) + `[${words}](${u})` + value.slice(sel.end);
    onChange(next); setSel(null); setUrl("");
  };
  const wrapLine = (prefix: string) => {
    const t = ref.current;
    if (!t) return;
    const s = value.lastIndexOf("\n", t.selectionStart - 1) + 1;
    onChange(value.slice(0, s) + prefix + value.slice(s));
    t.focus();
  };
  const paras = value.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Formatting">
        <button type="button" className={`${btnLight} !px-3 !py-1.5 text-sm`} onMouseDown={(e) => e.preventDefault()} onClick={startLink}>🔗 Link</button>
        <button type="button" className={`${btnLight} !px-3 !py-1.5 text-sm`} onMouseDown={(e) => e.preventDefault()} onClick={() => wrapLine("## ")}>Heading</button>
        <button type="button" className={`${btnLight} !px-3 !py-1.5 text-sm`} onMouseDown={(e) => e.preventDefault()} onClick={() => wrapLine("- ")}>List item</button>
        {hint && <span className="text-sm font-semibold text-accent-600" role="status">{hint}</span>}
      </div>
      {sel && (
        <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-mist p-3">
          <span className="text-sm">Link &ldquo;<b>{value.slice(sel.start, sel.end).slice(0, 60)}</b>&rdquo; to</span>
          <input className={`${input} !mt-0 min-w-0 flex-1 basis-56`} type="text" inputMode="url" placeholder="Web address or email" aria-label="Link address" value={url} autoFocus
            onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLink(); } }} />
          <button type="button" className={btn} disabled={!url.trim()} onClick={addLink}>Add link</button>
          <button type="button" className={btnLight} onClick={() => setSel(null)}>Cancel</button>
        </div>
      )}
      <textarea ref={ref} id={id} rows={9} className={input} value={value} onChange={(e) => onChange(e.target.value)} />
      {paras.length > 0 && (
        <details className="mt-3 rounded-xl border border-club-900/10 bg-white" open>
          <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">Preview: how it will look</summary>
          <div className="space-y-4 px-4 pb-4 text-base leading-relaxed text-club-900/85"><RichBody body={paras} /></div>
        </details>
      )}
    </div>
  );
}
