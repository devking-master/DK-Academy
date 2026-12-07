import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Clock, Layers } from "lucide-react";
import type { CourseCard } from "@/lib/data/courses";
import { ProgressBar } from "@/components/ui/progress";

export const ACCENT: Record<string, { bar: string; chip: string; dot: string }> = {
  cyan: { bar: "bg-brand", chip: "bg-brand/12 text-brand", dot: "bg-brand" },
  indigo: { bar: "bg-indigo", chip: "bg-indigo/15 text-indigo", dot: "bg-indigo" },
  amber: { bar: "bg-warn", chip: "bg-warn/12 text-warn", dot: "bg-warn" },
};

export function DifficultyBadge({ level }: { level: string }) {
  return <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-xs capitalize text-muted">{level}</span>;
}

const T = "text-[#7dd3fc]"; // tag / selector
const K = "text-[#c4b5fd]"; // keyword
const S = "text-[#86efac]"; // string / value
const P = "text-slate-400"; // punctuation

/** A few lines of real code that hint at what each course teaches. */
const SNIPPETS: Record<string, { file: string; lines: React.ReactNode[] }> = {
  "html-fundamentals": {
    file: "index.html",
    lines: [
      <span key="1"><span className={T}>&lt;h1&gt;</span>About Me<span className={T}>&lt;/h1&gt;</span></span>,
      <span key="2"><span className={T}>&lt;a</span> <span className={K}>href</span>=<span className={S}>&quot;/hello&quot;</span><span className={T}>&gt;</span>Say hi<span className={T}>&lt;/a&gt;</span></span>,
    ],
  },
  "css-fundamentals": {
    file: "style.css",
    lines: [
      <span key="1"><span className={T}>h1</span> <span className={P}>{"{"}</span></span>,
      <span key="2">&nbsp;&nbsp;<span className={K}>color</span><span className={P}>:</span> <span className={S}>tomato</span><span className={P}>;</span></span>,
      <span key="3"><span className={P}>{"}"}</span></span>,
    ],
  },
  "javascript-fundamentals": {
    file: "app.js",
    lines: [
      <span key="1"><span className={K}>const</span> score <span className={P}>=</span> <span className={S}>10</span><span className={P}>;</span></span>,
      <span key="2">console<span className={P}>.</span><span className={T}>log</span><span className={P}>(</span>score <span className={P}>+</span> <span className={S}>5</span><span className={P}>);</span></span>,
    ],
  },
  "responsive-web-design": {
    file: "layout.css",
    lines: [
      <span key="1"><span className={K}>@media</span> <span className={P}>(</span>min-width<span className={P}>:</span> <span className={S}>40rem</span><span className={P}>) {"{"}</span></span>,
      <span key="2">&nbsp;&nbsp;<span className={T}>.grid</span> <span className={P}>{"{"}</span> <span className={K}>columns</span><span className={P}>:</span> <span className={S}>2</span><span className={P}>; {"}"}</span></span>,
    ],
  },
};

function snippetFor(c: Pick<CourseCard, "slug" | "title">) {
  return SNIPPETS[c.slug] ?? { file: "lesson.txt", lines: [<span key="1" className={P}>{`// ${c.title}`}</span>] };
}

export function CourseCardView({ c }: { c: CourseCard }) {
  const accent = ACCENT[c.accent] ?? ACCENT.cyan;
  const snip = snippetFor(c);
  return (
    <Link
      href={`/courses/${c.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-(--shadow-soft) transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-(--shadow-pop)"
    >
      <div className="m-2.5 mb-0 overflow-hidden rounded-2xl bg-editor">
        <div className="flex items-center gap-1.5 border-b border-editor-line px-3.5 py-2.5">
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
          <span className={`size-2 rounded-full ${accent.dot}`} />
          <span className="ml-2 font-mono text-[11px] text-slate-500">{snip.file}</span>
        </div>
        <pre className="h-22 overflow-hidden px-4 py-3 font-mono text-[12.5px] leading-6 text-slate-200">
          {snip.lines.map((l, i) => (
            <div key={i}>
              <span className="mr-3 select-none text-slate-600">{i + 1}</span>
              {l}
            </div>
          ))}
        </pre>
      </div>

      <div className="flex flex-1 flex-col p-6 pt-5">
        <div className="flex items-center gap-2">
          <DifficultyBadge level={c.difficulty} />
          {c.enrolled && <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">Enrolled</span>}
        </div>
        <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em]">{c.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{c.description}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
          <span className="flex items-center gap-1"><Clock size={13} aria-hidden="true" />{c.estimatedHours}h</span>
          <span className="flex items-center gap-1"><Layers size={13} aria-hidden="true" />{c.moduleCount} modules</span>
          <span className="flex items-center gap-1"><BookOpen size={13} aria-hidden="true" />{c.lessonCount} lessons</span>
        </div>

        <div className="mt-auto flex items-center gap-4 pt-6">
          {c.enrolled ? (
            <div className="flex-1">
              <ProgressBar value={c.progress} label={`${c.title} progress`} />
              <p className="mt-1.5 text-xs text-muted">{c.progress}% complete</p>
            </div>
          ) : (
            <span className="flex-1 text-sm font-medium text-ink">Start course</span>
          )}
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition-transform duration-200 group-hover:scale-110">
            <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Wide "pick up where you left off" card for the learner's active course. */
export function ContinueCard({ course, lessonTitle, lessonHref, progress, done, total }: {
  course: string;
  lessonTitle: string;
  lessonHref: string;
  progress: number;
  done: number;
  total: number;
}) {
  return (
    <section aria-label="Continue learning" className="relative overflow-hidden rounded-3xl bg-editor p-7 text-white sm:p-9">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand/40 blur-3xl" aria-hidden="true" />
      <p className="relative text-xs font-medium uppercase tracking-wider text-[#5eead4]">Continue learning</p>
      <h2 className="relative mt-3 max-w-xl text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">{lessonTitle}</h2>
      <p className="relative mt-1.5 text-sm text-slate-400">{course} · {done} of {total} lessons complete</p>
      <div className="relative mt-6 flex flex-wrap items-center gap-5">
        <div className="w-full max-w-xs">
          <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <div className="h-full rounded-full bg-[#2dd4bf]" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <Link href={lessonHref} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-ink transition-transform hover:scale-[1.03] active:scale-[0.98]">
          Continue <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
