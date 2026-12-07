import "server-only";

export type GradableQuestion = { kind: string; answer: string[] };

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Grades one question on the server. The client never receives the answer key. */
export function isCorrect(q: GradableQuestion, given: string[]): boolean {
  switch (q.kind) {
    case "multi": {
      const a = new Set(q.answer);
      const g = new Set(given);
      return a.size === g.size && [...a].every((x) => g.has(x));
    }
    case "order":
      return given.length === q.answer.length && given.every((x, i) => x === q.answer[i]);
    case "fill":
      return given.length > 0 && q.answer.some((a) => norm(a) === norm(given[0] ?? ""));
    default:
      return given.length === 1 && q.answer.includes(given[0]);
  }
}
