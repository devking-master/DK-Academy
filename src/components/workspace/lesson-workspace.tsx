"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, Circle, Lightbulb, ListTree, Lock, Play, RotateCcw, Sparkles, Target, Terminal, XCircle, Zap } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LessonContent } from "@/components/courses/lesson-content";
import { CodeEditor, type Lang } from "@/components/workspace/code-editor";
import { Quiz } from "@/components/workspace/quiz";
import { buildSrcdoc, type SandboxMessage } from "@/lib/sandbox/srcdoc";
import { completeLesson } from "@/actions/learning";
import type { CourseOverview, WorkspaceLesson } from "@/lib/data/courses";

type Files = Record<Lang, string>;
type TestResult = { id: string; pass: boolean; msg?: string };
type LogLine = { k: string; t: string };
type Done = { xp: number; progress: number; courseComplete: boolean; nextSlug: string | null };

const FILE_LABEL: Record<Lang, string> = { html: "HTML", css: "CSS", js: "JavaScript" };

type Props = {
  courseSlug: string;
  courseTitle: string;
  lesson: WorkspaceLesson;
  index: number;
  total: number;
  progress: number;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string; locked: boolean } | null;
  tree: CourseOverview["chapters"];
};

export function LessonWorkspace({ courseSlug, courseTitle, lesson, index, total, progress, prev, next, tree }: Props) {
  const reduce = useReducedMotion();
  const hasChallenge = lesson.challenge.tests.length > 0 || !!lesson.challenge.instructions;
  const editable = lesson.challenge.editableFiles;
  const fileList = useMemo(() => {
    const l = (["html", "css", "js"] as Lang[]).filter((f) => editable.includes(f) || lesson.starter[f].trim());
    return l.length ? l : (["html"] as Lang[]);
  }, [editable, lesson.starter]);

  const [files, setFiles] = useState<Files>(lesson.starter);
  const [active, setActive] = useState<Lang>(editable[0] ?? fileList[0]);
  const [resetKey, setResetKey] = useState(0);
  const [doc, setDoc] = useState("");
  const [outTab, setOutTab] = useState<"preview" | "console" | "tests">("preview");
  const [panel, setPanel] = useState<"lesson" | "code" | "preview">("lesson");
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [challengePassed, setChallengePassed] = useState(false);
  const [hints, setHints] = useState(0);
  const [quizPassed, setQuizPassed] = useState(lesson.quizPassed);
  const [sideOpen, setSideOpen] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [completeError, setCompleteError] = useState("");
  const [pending, startTransition] = useTransition();

  const token = useRef("");
  const frame = useRef<HTMLIFrameElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const usesJs = editable.includes("js") || !!lesson.starter.js.trim();
  const draftKey = `cw:draft:${lesson.id}`;

  const render = useCallback(
    (withTests: boolean) => {
      token.current = crypto.randomUUID();
      setLogs([]);
      setTimedOut(false);
      if (withTests) {
        setResults(null);
        setChecking(true);
        setOutTab("tests");
        if (timer.current) clearTimeout(timer.current);
        const t = token.current;
        timer.current = setTimeout(() => {
          if (token.current === t) {
            setChecking(false);
            setTimedOut(true);
          }
        }, 4000);
      } else {
        setChecking(false);
        setOutTab((o) => (o === "tests" ? "preview" : o));
      }
      const f = filesRef.current;
      setDoc(buildSrcdoc({ ...f, tests: withTests ? lesson.challenge.tests : null, token: token.current }));
    },
    [lesson.challenge.tests],
  );

  // Restore a saved draft, then run once so the preview isn't empty.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<Files>;
        const merged = { ...lesson.starter, ...Object.fromEntries(editable.map((f) => [f, typeof saved[f] === "string" ? saved[f] : lesson.starter[f]])) } as Files;
        filesRef.current = merged;
        // Syncing from an external system (localStorage) once on mount; can't be read during SSR.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFiles(merged);
        setResetKey((k) => k + 1);
      }
    } catch {
      /* storage unavailable: fine */
    }
    render(false);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save drafts; live-preview HTML/CSS lessons as the learner types (JS only runs on demand).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(files));
      } catch {
        /* ignore */
      }
      if (!usesJs) render(false);
    }, 400);
    return () => clearTimeout(t);
  }, [files, draftKey, usesJs, render]);

  // Messages from the sandboxed iframe: only trust our iframe and the current run token.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const m = e.data as SandboxMessage;
      if (!m || m.__cw !== token.current) return;
      if (m.type === "log") setLogs((l) => [...l.slice(-199), m.data]);
      if (m.type === "tests") {
        if (timer.current) clearTimeout(timer.current);
        setChecking(false);
        setResults(m.data.results);
        if (m.data.results.length && m.data.results.every((r) => r.pass)) setChallengePassed(true);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const reset = () => {
    const f = { ...filesRef.current, ...Object.fromEntries(editable.map((k) => [k, lesson.starter[k]])) } as Files;
    filesRef.current = f;
    setFiles(f);
    setResetKey((k) => k + 1);
    setResults(null);
    setChallengePassed(false);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
    setTimeout(() => render(false), 0);
  };

  const check = () => {
    setPanel((p) => (p === "code" ? "preview" : p));
    render(true);
  };

  const hasTests = lesson.challenge.tests.length > 0;
  const challengeOk = !hasTests || challengePassed || lesson.completed;
  const canComplete = challengeOk && (lesson.quiz.length === 0 || quizPassed);
  const allPass = !!results && results.length > 0 && results.every((r) => r.pass);

  const complete = () =>
    startTransition(async () => {
      setCompleteError("");
      const r = await completeLesson(lesson.id, challengeOk);
      if ("error" in r) return setCompleteError(r.error ?? "Something went wrong.");
      setDone({ xp: r.xp, progress: r.progress, courseComplete: r.courseComplete, nextSlug: r.nextSlug });
    });

  const isComplete = lesson.completed || !!done;
  const nextHref = isComplete && next && !next.locked ? `/learn/${courseSlug}/${next.slug}` : null;
  const tabBtn = (id: typeof panel, label: string) => (
    <button type="button" onClick={() => setPanel(id)} aria-pressed={panel === id} className={`flex-1 py-2.5 text-sm font-medium ${panel === id ? "border-b-2 border-brand text-brand" : "text-muted"}`}>
      {label}
    </button>
  );

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-3 sm:px-5">
        <button type="button" onClick={() => setSideOpen(true)} aria-label="Open lesson list" className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-ink">
          <ListTree size={17} aria-hidden="true" /> <span className="hidden sm:inline">Lessons</span>
        </button>
        <Link href={`/courses/${courseSlug}`} className="hidden min-w-0 items-center gap-2 text-sm text-muted hover:text-ink md:flex" title="Back to course overview">
          <LogoMark size={20} /> <span className="truncate">{courseTitle}</span>
        </Link>
        <ChevronRight size={14} className="hidden text-subtle md:block" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{lesson.title}</p>
        <ThemeToggle />
        <div className="hidden w-36 sm:block"><ProgressBar value={progress} label="Course progress" /></div>
        <span className="font-mono text-xs text-subtle">{index + 1}/{total}</span>
        <div className="flex gap-1">
          {prev && <ButtonLink href={`/learn/${courseSlug}/${prev.slug}`} variant="ghost" size="sm" aria-label="Previous lesson"><ArrowLeft size={16} /></ButtonLink>}
          {nextHref && <ButtonLink href={nextHref} variant="ghost" size="sm" aria-label="Next lesson"><ArrowRight size={16} /></ButtonLink>}
        </div>
      </header>

      {hasChallenge && <div className="flex shrink-0 border-b border-line bg-surface lg:hidden">{tabBtn("lesson", "Lesson")}{tabBtn("code", "Code")}{tabBtn("preview", "Preview")}</div>}

      <div className={`grid min-h-0 flex-1 ${hasChallenge ? "lg:grid-cols-[minmax(340px,0.8fr)_1.2fr]" : ""}`}>
        {/* Lesson column */}
        <section aria-label="Lesson" className={`${panel === "lesson" || !hasChallenge ? "block" : "hidden"} min-h-0 overflow-y-auto lg:block`}>
          <div className={`mx-auto space-y-8 px-5 py-8 sm:px-8 ${hasChallenge ? "max-w-2xl" : "max-w-3xl"}`}>
            <div>
              <p className="font-mono text-xs text-subtle">{lesson.minutes} min · {lesson.xp} XP</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em]">{lesson.title}</h1>
              {lesson.objective && (
                <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-brand-soft/60 p-3.5 text-sm text-ink">
                  <Target size={17} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
                  <span><span className="font-semibold">Goal:</span> {lesson.objective}</span>
                </p>
              )}
            </div>

            <LessonContent blocks={lesson.content as never} />

            {lesson.challenge.instructions && (
              <section aria-labelledby="challenge" className="rounded-(--radius-card) border border-brand/25 bg-surface p-5 shadow-(--shadow-soft)">
                <h2 id="challenge" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand"><Sparkles size={15} aria-hidden="true" /> Your challenge</h2>
                <div className="mt-3"><LessonContent blocks={[{ type: "markdown", text: lesson.challenge.instructions }]} /></div>
                {lesson.challenge.hints.length > 0 && (
                  <div className="mt-4">
                    {lesson.challenge.hints.slice(0, hints).map((h, i) => (
                      <p key={i} className="mb-2 flex gap-2 rounded-lg bg-warn/8 p-3 text-sm text-ink"><Lightbulb size={16} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" /><span><span className="font-medium">Hint {i + 1}:</span> {h}</span></p>
                    ))}
                    {hints < lesson.challenge.hints.length && (
                      <Button variant="secondary" size="sm" onClick={() => setHints((h) => h + 1)}><Lightbulb size={14} aria-hidden="true" /> {hints === 0 ? "Need a hint?" : "Another hint"}</Button>
                    )}
                  </div>
                )}
                {hasChallenge && <Button className="mt-4 lg:hidden" size="sm" onClick={() => setPanel("code")}>Open the editor <ArrowRight size={14} /></Button>}
              </section>
            )}

            {lesson.quiz.length > 0 && (
              <section aria-labelledby="quiz">
                <h2 id="quiz" className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand">Knowledge check</h2>
                <Quiz lessonId={lesson.id} questions={lesson.quiz} passed={lesson.quizPassed} onPassed={() => setQuizPassed(true)} />
              </section>
            )}

            <section aria-label="Finish lesson" className="border-t border-line pt-6">
              {isComplete ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 size={18} aria-hidden="true" /> Lesson complete</p>
                  {nextHref ? <ButtonLink href={nextHref}>Next lesson <ArrowRight size={16} /></ButtonLink> : <ButtonLink href={`/courses/${courseSlug}`} variant="secondary">Back to course</ButtonLink>}
                </div>
              ) : (
                <div>
                  <Button size="lg" disabled={!canComplete || pending} onClick={complete}>{pending ? "Saving…" : "Complete lesson"} <Zap size={16} aria-hidden="true" /></Button>
                  {!canComplete && (
                    <p className="mt-3 text-sm text-muted">
                      {!challengeOk ? "Pass the challenge in the editor" : ""}{!challengeOk && lesson.quiz.length > 0 && !quizPassed ? " and " : ""}{lesson.quiz.length > 0 && !quizPassed ? (challengeOk ? "Get the knowledge check right" : "get the knowledge check right") : ""} to finish this lesson.
                    </p>
                  )}
                  {completeError && <p role="alert" className="mt-3 text-sm text-danger">{completeError}</p>}
                </div>
              )}
            </section>
          </div>
        </section>

        {/* Editor + output column */}
        {hasChallenge && (
          <div className={`${panel === "lesson" ? "hidden" : "flex"} min-h-0 flex-col border-line bg-editor lg:flex lg:border-l`}>
            <div className={`${panel === "preview" ? "hidden" : "flex"} min-h-0 flex-1 flex-col lg:flex`}>
              <div className="flex shrink-0 items-center gap-1 border-b border-editor-line bg-editor-2 px-2">
                <div role="tablist" aria-label="Files" className="flex">
                  {fileList.map((f) => (
                    <button key={f} role="tab" aria-selected={active === f} onClick={() => setActive(f)} className={`flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-xs font-medium ${active === f ? "border-brand-soft text-white" : "border-transparent text-slate-400 hover:text-slate-200"}`}>
                      {FILE_LABEL[f]} {!editable.includes(f) && <Lock size={11} aria-label="read only" />}
                    </button>
                  ))}
                </div>
                <div className="ml-auto flex items-center gap-1.5 py-1.5">
                  <button type="button" onClick={reset} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"><RotateCcw size={13} aria-hidden="true" /> Reset</button>
                  <button type="button" onClick={() => { setPanel((p) => (p === "code" ? "preview" : p)); render(false); }} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15"><Play size={13} aria-hidden="true" /> Run</button>
                  <button type="button" onClick={check} className="flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-medium text-white hover:bg-brand-deep" title="Check your code (Ctrl/Cmd + Enter)"><CheckCircle2 size={13} aria-hidden="true" /> Check my code</button>
                </div>
              </div>
              <div className="relative min-h-0 flex-1">
                {fileList.map((f) => (
                  <div key={f} className={`absolute inset-0 ${active === f ? "" : "invisible"}`} aria-hidden={active !== f}>
                    <CodeEditor
                      lang={f}
                      label={`${FILE_LABEL[f]} editor`}
                      value={files[f]}
                      readOnly={!editable.includes(f)}
                      resetKey={resetKey}
                      onChange={(v) => setFiles((p) => ({ ...p, [f]: v }))}
                      onRun={check}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className={`${panel === "code" ? "hidden" : "flex"} min-h-0 flex-col border-t border-editor-line bg-surface lg:flex lg:h-[44%] ${panel === "preview" ? "flex-1" : ""}`}>
              <div role="tablist" aria-label="Output" className="flex shrink-0 items-center gap-1 border-b border-line bg-surface-2 px-2">
                {(["preview", "console", "tests"] as const).map((t) => (
                  <button key={t} role="tab" aria-selected={outTab === t} onClick={() => setOutTab(t)} className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium capitalize ${outTab === t ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}>
                    {t === "console" && <Terminal size={13} aria-hidden="true" />}
                    {t}
                    {t === "console" && logs.length > 0 && <span className="rounded-full bg-surface-3 px-1.5 text-[10px]">{logs.length}</span>}
                    {t === "tests" && results && <span className={`rounded-full px-1.5 text-[10px] ${allPass ? "bg-success/15 text-success" : "bg-warn/15 text-warn"}`}>{results.filter((r) => r.pass).length}/{results.length}</span>}
                  </button>
                ))}
              </div>
              <div className="relative min-h-0 flex-1 overflow-hidden">
                <iframe ref={frame} title="Live preview of your code" sandbox="allow-scripts" srcDoc={doc} className={`absolute inset-0 size-full bg-white ${outTab === "preview" ? "" : "invisible"}`} />
                {outTab === "console" && (
                  <div className="absolute inset-0 overflow-y-auto bg-editor p-3 font-mono text-[13px] leading-6" aria-live="polite">
                    {logs.length === 0 ? <p className="text-slate-500">Nothing logged yet. Use console.log(...) and press Run.</p> : logs.map((l, i) => (
                      <p key={i} className={l.k === "error" ? "text-red-400" : l.k === "warn" ? "text-amber-300" : "text-slate-200"}>{l.t}</p>
                    ))}
                  </div>
                )}
                {outTab === "tests" && (
                  <div className="absolute inset-0 overflow-y-auto p-4" aria-live="polite">
                    {checking && <p className="text-sm text-muted">Checking your code…</p>}
                    {timedOut && <p className="rounded-lg bg-warn/10 p-3 text-sm text-ink">We couldn&apos;t run your code. Look for an unclosed tag, quote or comment, then try again.</p>}
                    {!checking && !timedOut && !results && <p className="text-sm text-muted">Press <span className="font-medium text-ink">Check my code</span> to run the tests for this challenge.</p>}
                    {results && (
                      <>
                        <p className={`mb-3 rounded-lg p-3 text-sm font-medium ${allPass ? "bg-success/10 text-success" : "bg-surface-2 text-ink"}`}>
                          {allPass ? "All tests passed. Nice work! You can finish the lesson." : "Almost there. Each check below tells you what to look at."}
                        </p>
                        <ul className="space-y-2">
                          {lesson.challenge.tests.map((t) => {
                            const r = results.find((x) => x.id === t.id);
                            const ok = !!r?.pass;
                            return (
                              <li key={t.id} className="flex gap-2.5 text-sm">
                                {ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" aria-hidden="true" /> : <XCircle size={17} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />}
                                <div>
                                  <p className={ok ? "text-ink" : "font-medium text-ink"}>{t.description}</p>
                                  {!ok && <p className="mt-0.5 text-muted">{r?.msg || t.feedback || "This check didn't pass yet."}</p>}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Course sidebar */}
      <AnimatePresence>
        {sideOpen && (
          <>
            <motion.div key="scrim" className="fixed inset-0 z-40 bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSideOpen(false)} />
            <motion.aside
              key="side"
              role="dialog"
              aria-label="Course lessons"
              className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[88vw] flex-col bg-surface shadow-(--shadow-pop)"
              initial={{ x: reduce ? 0 : -330 }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : -330 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
              onKeyDown={(e) => e.key === "Escape" && setSideOpen(false)}
            >
              <div className="flex items-center justify-between border-b border-line p-4">
                <p className="flex items-center gap-2 font-semibold"><BookOpen size={17} className="text-brand" aria-hidden="true" /> {courseTitle}</p>
                <button type="button" onClick={() => setSideOpen(false)} className="rounded-full px-2.5 py-1 text-sm text-muted hover:bg-surface-2">Close</button>
              </div>
              <nav aria-label="Lessons" className="flex-1 overflow-y-auto p-3">
                {tree.map((ch) => (
                  <div key={ch.id} className="mb-5">
                    <p className="px-2 text-xs font-semibold uppercase tracking-wide text-subtle">{ch.title}</p>
                    {ch.modules.map((m) => (
                      <ul key={m.id} className="mt-1">
                        {m.lessons.map((l) => {
                          const Icon = l.state === "completed" ? CheckCircle2 : l.state === "locked" ? Lock : Circle;
                          const cls = `flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm ${l.slug === lesson.slug ? "bg-brand-soft/70 font-medium text-ink" : "text-muted hover:bg-surface-2"}`;
                          const ic = l.state === "completed" ? "text-success" : l.state === "locked" ? "text-subtle" : "text-brand";
                          return (
                            <li key={l.id}>
                              {l.state === "locked" ? (
                                <span aria-disabled="true" className={`${cls} cursor-not-allowed opacity-60`}><Icon size={16} className={ic} aria-hidden="true" /> {l.title}</span>
                              ) : (
                                <Link href={`/learn/${courseSlug}/${l.slug}`} aria-current={l.slug === lesson.slug ? "page" : undefined} className={cls} onClick={() => setSideOpen(false)}><Icon size={16} className={ic} aria-hidden="true" /> {l.title}</Link>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ))}
                  </div>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Completion celebration */}
      <AnimatePresence>
        {done && (
          <motion.div className="fixed inset-0 z-60 flex items-center justify-center bg-ink/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-label="Lesson complete" className="w-full max-w-sm rounded-3xl bg-surface p-8 text-center shadow-(--shadow-pop)" initial={{ scale: reduce ? 1 : 0.92, y: reduce ? 0 : 12 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
              <div className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-brand text-white">
                {!reduce && <motion.span className="absolute inset-0 rounded-full border-2 border-brand" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 1.2, repeat: 2 }} />}
                <CheckCircle2 size={30} aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight">{done.courseComplete ? "Course complete!" : "Lesson complete!"}</h2>
              <p className="mt-2 text-muted">{done.xp > 0 ? <>You earned <span className="font-semibold text-brand">+{done.xp} XP</span>.</> : "Great review. No new XP for repeats."}</p>
              <div className="mt-5"><ProgressBar value={done.progress} label="Course progress" /><p className="mt-1.5 text-xs text-muted">{done.progress}% of the course complete</p></div>
              <div className="mt-7 flex flex-col gap-2">
                {done.nextSlug ? <ButtonLink href={`/learn/${courseSlug}/${done.nextSlug}`} size="lg">Next lesson <ArrowRight size={16} /></ButtonLink> : <ButtonLink href={`/courses/${courseSlug}`} size="lg">Back to course</ButtonLink>}
                <Button variant="ghost" onClick={() => setDone(null)}>Stay on this lesson</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
