export type Block =
  | { type: "markdown"; text: string }
  | { type: "code"; lang: "html" | "css" | "js"; code: string; caption?: string }
  | { type: "callout"; tone: "tip" | "note" | "warn"; text: string };

export type SeedQuestion = {
  id: string;
  kind: "single" | "multi" | "boolean" | "predict" | "fill" | "bug" | "order";
  prompt: string;
  code?: string;
  options?: { id: string; text: string }[];
  answer: string[];
  explanation: string;
};

/**
 * Tests run inside the sandboxed preview iframe. `code` is a function body that receives
 * `ctx = { doc, win, html, css, js, logs }` and returns true (pass), or false / a string (fail).
 */
export type SeedTest = { id: string; description: string; code: string; feedback?: string };

export type SeedLesson = {
  slug: string;
  title: string;
  type: "theory" | "demo" | "challenge" | "quiz" | "predict" | "workshop" | "lab" | "review" | "project";
  objective: string;
  minutes: number;
  xp: number;
  content: Block[];
  starter?: { html?: string; css?: string; js?: string };
  challenge?: { instructions: string; editableFiles: ("html" | "css" | "js")[]; tests: SeedTest[]; hints: string[] };
  quiz?: SeedQuestion[];
};

export type SeedModule = { title: string; description: string; lessons: SeedLesson[] };
export type SeedChapter = { title: string; description: string; modules: SeedModule[] };

export type SeedCourse = {
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  objectives: string[];
  skills: string[];
  estimatedHours: number;
  accent: "cyan" | "indigo" | "amber";
  order: number;
  published: boolean;
  chapters: SeedChapter[];
};

/** Helper for compact single-answer multiple-choice questions. */
export function mcq(id: string, prompt: string, options: string[], correct: number, explanation: string, code?: string): SeedQuestion {
  const ids = ["a", "b", "c", "d", "e"];
  return {
    id,
    kind: "single",
    prompt,
    code,
    options: options.map((text, i) => ({ id: ids[i], text })),
    answer: [ids[correct]],
    explanation,
  };
}
