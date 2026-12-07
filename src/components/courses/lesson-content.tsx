import { Info, Lightbulb, TriangleAlert } from "lucide-react";

type Block =
  | { type: "markdown"; text: string }
  | { type: "code"; lang: string; code: string; caption?: string }
  | { type: "callout"; tone: "tip" | "note" | "warn"; text: string };

/** Tiny, safe inline renderer: **bold**, *italic*, `code`. Returns React nodes (no raw HTML). */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <strong key={i} className="font-semibold text-ink">{p.slice(2, -2)}</strong>;
        if (p.startsWith("`")) return <code key={i} className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[0.85em] text-brand">{p.slice(1, -1)}</code>;
        if (p.startsWith("*")) return <em key={i}>{p.slice(1, -1)}</em>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const list = lines.every((l) => l.startsWith("- "));
  if (list) {
    return (
      <ul className="list-disc space-y-1.5 pl-5 text-muted marker:text-subtle">
        {lines.map((l, i) => <li key={i}><Inline text={l.slice(2)} /></li>)}
      </ul>
    );
  }
  return (
    <>
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i} className="leading-relaxed text-muted"><Inline text={para} /></p>
      ))}
    </>
  );
}

const TONES = {
  tip: { icon: Lightbulb, cls: "border-brand/30 bg-brand/5", ic: "text-brand" },
  note: { icon: Info, cls: "border-indigo/30 bg-indigo/5", ic: "text-indigo" },
  warn: { icon: TriangleAlert, cls: "border-warn/30 bg-warn/5", ic: "text-warn" },
};

export function LessonContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => {
        if (b.type === "markdown") return <Markdown key={i} text={b.text} />;
        if (b.type === "code")
          return (
            <figure key={i}>
              <pre className="overflow-x-auto rounded-xl border border-line-strong bg-surface p-4 font-mono text-[13px] leading-6 text-ink"><code>{b.code}</code></pre>
              {b.caption && <figcaption className="mt-2 text-xs text-subtle">{b.caption}</figcaption>}
            </figure>
          );
        const t = TONES[b.tone];
        const Icon = t.icon;
        return (
          <div key={i} className={`flex gap-3 rounded-xl border p-4 text-sm ${t.cls}`}>
            <Icon size={18} className={`mt-0.5 shrink-0 ${t.ic}`} aria-hidden="true" />
            <p className="leading-relaxed text-ink/90"><Inline text={b.text} /></p>
          </div>
        );
      })}
    </div>
  );
}
