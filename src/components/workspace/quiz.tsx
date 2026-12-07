"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { checkAnswer, submitQuiz } from "@/actions/learning";

export type QuizQ = { id: string; kind: string; prompt: string; code?: string; options?: { id: string; text: string }[] };

type Feedback = { correct: boolean; explanation: string };
type Summary = { score: number; total: number; results: { id: string; correct: boolean }[] };

export function Quiz({ lessonId, questions, passed, onPassed }: { lessonId: string; questions: QuizQ[]; passed: boolean; onPassed: () => void }) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [order, setOrder] = useState<string[] | null>(null);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [summary, setSummary] = useState<Summary | null>(null);
  const [started, setStarted] = useState(!passed);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const q = questions[idx];

  const reset = () => {
    setIdx(0); setSel([]); setText(""); setOrder(null); setFb(null); setAnswers({}); setSummary(null); setError("");
  };

  if (!started) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-success/30 bg-success/5 p-4">
        <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 size={18} aria-hidden="true" /> Knowledge check passed</p>
        <Button variant="secondary" size="sm" onClick={() => { reset(); setStarted(true); }}>Practice again</Button>
      </div>
    );
  }

  if (summary) {
    const wrong = summary.results.filter((r) => !r.correct);
    const perfect = wrong.length === 0;
    return (
      <div className="rounded-xl border border-line bg-surface p-5">
        <p className="text-lg font-semibold">{perfect ? "Nicely done!" : "Good effort. Let's tighten it up."}</p>
        <p className="mt-1 text-sm text-muted">You got {summary.score} of {summary.total} right.</p>
        {!perfect && (
          <ul className="mt-4 space-y-2 text-sm">
            {wrong.map((r) => {
              const qq = questions.find((x) => x.id === r.id);
              return <li key={r.id} className="rounded-lg bg-surface-2 p-3 text-muted"><span className="font-medium text-ink">Review: </span>{qq?.prompt}</li>;
            })}
          </ul>
        )}
        <div className="mt-5 flex gap-3">
          {!perfect && <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Try again</Button>}
          {perfect && passed && <Button variant="secondary" onClick={() => setStarted(false)}>Done</Button>}
        </div>
      </div>
    );
  }

  const currentOrder = order ?? q.options?.map((o) => o.id) ?? [];
  const given = (): string[] => (q.kind === "fill" ? (text.trim() ? [text] : []) : q.kind === "order" ? currentOrder : sel);
  const canCheck = q.kind === "order" || given().length > 0;
  const multi = q.kind === "multi";

  const check = () =>
    start(async () => {
      setError("");
      const a = given();
      const r = await checkAnswer(lessonId, q.id, a);
      if ("error" in r) return setError(r.error ?? "Something went wrong.");
      setAnswers((p) => ({ ...p, [q.id]: a }));
      setFb({ correct: r.correct, explanation: r.explanation });
    });

  const next = () => {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1); setSel([]); setText(""); setOrder(null); setFb(null);
      return;
    }
    start(async () => {
      const r = await submitQuiz(lessonId, answers);
      if ("error" in r) return setError(r.error ?? "Something went wrong.");
      setSummary(r);
      if (r.score === r.total) onPassed();
    });
  };

  const move = (i: number, d: -1 | 1) => {
    const arr = [...currentOrder];
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setOrder(arr);
  };

  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <div className="mb-4 flex items-center justify-between text-xs text-muted">
        <span>Question {idx + 1} of {questions.length}</span>
        <ProgressBar value={((idx + (fb ? 1 : 0)) / questions.length) * 100} label="Quiz progress" className="ml-4 max-w-40" />
      </div>
      <p className="font-medium leading-snug">{q.prompt}</p>
      {q.code && <pre className="mt-3 overflow-x-auto rounded-lg bg-editor p-3.5 font-mono text-[13px] leading-6 text-slate-200"><code>{q.code}</code></pre>}

      <div className="mt-4 space-y-2" role={multi ? "group" : "radiogroup"} aria-label="Answer choices">
        {q.kind === "fill" ? (
          <input value={text} onChange={(e) => setText(e.target.value)} disabled={!!fb} aria-label="Your answer" placeholder="Type your answer" className="h-11 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25" />
        ) : q.kind === "order" ? (
          <ol className="space-y-2">
            {currentOrder.map((id, i) => (
              <li key={id} className="flex items-center gap-2 rounded-lg border border-line-strong bg-surface-2 px-3 py-2 font-mono text-[13px]">
                <span className="flex-1">{q.options?.find((o) => o.id === id)?.text}</span>
                <button type="button" disabled={!!fb} aria-label="Move up" onClick={() => move(i, -1)} className="rounded p-1 text-muted hover:text-ink disabled:opacity-40"><ArrowUp size={16} /></button>
                <button type="button" disabled={!!fb} aria-label="Move down" onClick={() => move(i, 1)} className="rounded p-1 text-muted hover:text-ink disabled:opacity-40"><ArrowDown size={16} /></button>
              </li>
            ))}
          </ol>
        ) : (
          q.options?.map((o) => {
            const on = sel.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                role={multi ? "checkbox" : "radio"}
                aria-checked={on}
                disabled={!!fb}
                onClick={() => setSel(multi ? (on ? sel.filter((x) => x !== o.id) : [...sel, o.id]) : [o.id])}
                className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${on ? "border-brand bg-brand-soft/60" : "border-line-strong hover:bg-surface-2"} disabled:cursor-default`}
              >
                <span className={`flex size-5 shrink-0 items-center justify-center border text-[10px] ${multi ? "rounded" : "rounded-full"} ${on ? "border-brand bg-brand text-white" : "border-line-strong"}`}>{on ? "✓" : ""}</span>
                <span>{o.text}</span>
              </button>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {fb && (
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className={`mt-4 flex gap-3 rounded-lg border p-3.5 text-sm ${fb.correct ? "border-success/30 bg-success/5" : "border-warn/30 bg-warn/5"}`}
          >
            {fb.correct ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" /> : <XCircle size={18} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />}
            <div>
              <p className="font-medium">{fb.correct ? "Correct!" : "Not quite. That's okay."}</p>
              <p className="mt-1 text-muted">{fb.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

      <div className="mt-5">
        {fb ? (
          <Button onClick={next} disabled={pending}>{idx + 1 < questions.length ? "Next question" : pending ? "Scoring…" : "See results"}</Button>
        ) : (
          <Button onClick={check} disabled={!canCheck || pending}>{pending ? "Checking…" : "Check answer"}</Button>
        )}
      </div>
    </div>
  );
}
