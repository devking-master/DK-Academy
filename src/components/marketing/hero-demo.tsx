"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const LINES = [
  { code: "<h1>About Me</h1>", html: "About Me" },
  { code: "<p>I build things for the web.</p>", html: "I build things for the web." },
];
const FULL = LINES.map((l) => l.code).join("\n");

/** Typing demo: the preview is derived from the text typed so far. */
export function HeroDemo() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const done = n >= FULL.length;
    const t = setTimeout(() => setN((v) => (done ? 0 : v + 1)), done ? 3200 : 55 + ((n * 37) % 40));
    return () => clearTimeout(t);
  }, [n, reduce]);

  const typed = reduce ? FULL : FULL.slice(0, n);
  const typedLines = typed.split("\n");
  const rendered = LINES.map((l, i) => (typedLines[i] === l.code ? l : null));

  return (
    <div className="overflow-hidden rounded-3xl border border-line-strong bg-editor shadow-(--shadow-pop)">
      <div className="flex items-center gap-2 border-b border-editor-line bg-editor-2 px-4 py-3">
        <span className="size-2.5 rounded-full bg-[#ff6b6b]/80" />
        <span className="size-2.5 rounded-full bg-[#fbbf24]/80" />
        <span className="size-2.5 rounded-full bg-[#34d399]/80" />
        <span className="ml-3 rounded-md bg-editor px-2.5 py-0.5 font-mono text-xs text-slate-400">index.html</span>
      </div>
      <div className="grid sm:grid-cols-2">
        <div className="min-h-48 border-b border-editor-line p-5 font-mono text-[13px] leading-6 sm:border-b-0 sm:border-r" aria-label="Code editor demo">
          <div className="mb-2 text-xs text-slate-500">{"<!-- Task: introduce yourself -->"}</div>
          {typedLines.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap">
              <span className="mr-4 select-none text-slate-600">{i + 1}</span>
              <span className="text-[#7dd3fc]">{line}</span>
              {i === typedLines.length - 1 && !reduce && <span className="caret" />}
            </div>
          ))}
        </div>
        <div className="min-h-48 bg-white p-5 text-slate-900" aria-label="Live preview">
          {rendered[0] && <h1 className="text-2xl font-bold">{rendered[0].html}</h1>}
          {rendered[1] && <p className="mt-1 text-sm">{rendered[1].html}</p>}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-editor-line bg-editor-2 px-4 py-2.5 text-xs">
        <span className="flex items-center gap-2 text-emerald-400">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          {rendered[0] ? "Test passed: heading found" : "Waiting for your code…"}
        </span>
        <span className="text-slate-500">+10 XP</span>
      </div>
    </div>
  );
}
