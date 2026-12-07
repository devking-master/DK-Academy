import { Schema, type Types } from "mongoose";
import { mk, defineModel } from "./_shared";
import { LESSON_TYPES } from "./Course";

type Id = Types.ObjectId;
export interface ChallengeTest { id: string; description: string; code: string; feedback?: string }
export interface QuizQuestion {
  id: string; kind: "single" | "multi" | "boolean" | "predict" | "fill" | "bug" | "order";
  prompt: string; code?: string; options?: { id: string; text: string }[];
  answer: string[]; explanation: string; optionExplanations?: Map<string, string>;
}
export interface LessonDoc {
  course: Id; module: Id; title: string; slug: string; type: (typeof LESSON_TYPES)[number];
  objective?: string; content: unknown[];
  starterCode: { html: string; css: string; js: string };
  challenge: { instructions?: string; editableFiles: string[]; tests: ChallengeTest[]; hints: string[]; solution?: string };
  quiz: { questions: QuizQuestion[] };
  position: number; estimatedMinutes: number; xpReward: number; published: boolean;
}

/** One automated check run inside the sandboxed preview. */
const testSchema = mk(
  {
    id: { type: String, required: true },
    description: { type: String, required: true },
    /** Body of a function `(ctx) => boolean | string`, evaluated inside the sandbox iframe. */
    code: { type: String, required: true },
    /** Shown when the test fails. */
    feedback: String,
  },
  { _id: false },
);

const quizQuestionSchema = mk(
  {
    id: { type: String, required: true },
    kind: {
      type: String,
      enum: ["single", "multi", "boolean", "predict", "fill", "bug", "order"],
      required: true,
    },
    prompt: { type: String, required: true },
    code: String,
    options: [{ id: String, text: String, _id: false }],
    /** Option ids (single/multi/boolean), text answers (fill/predict) or ordered ids (order). */
    answer: { type: [String], required: true, select: false },
    explanation: { type: String, required: true },
    optionExplanations: { type: Map, of: String },
  },
  { _id: false },
);

const lessonSchema = mk(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    module: { type: Schema.Types.ObjectId, ref: "Module", required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, lowercase: true },
    type: { type: String, enum: LESSON_TYPES, required: true },
    objective: String,
    /** Ordered content blocks (markdown, callouts, demos). Validated by Zod at the edge. */
    content: { type: [Schema.Types.Mixed], default: [] },
    starterCode: {
      html: { type: String, default: "" },
      css: { type: String, default: "" },
      js: { type: String, default: "" },
    },
    challenge: {
      instructions: String,
      editableFiles: { type: [String], default: ["html"] },
      tests: { type: [testSchema], default: [] },
      hints: { type: [String], default: [] },
      solution: { type: String, select: false },
    },
    quiz: { questions: { type: [quizQuestionSchema], default: [] } },
    position: { type: Number, required: true },
    estimatedMinutes: { type: Number, default: 5 },
    xpReward: { type: Number, default: 10 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);
lessonSchema.index({ module: 1, position: 1 });
lessonSchema.index({ course: 1, slug: 1 }, { unique: true });
lessonSchema.index({ course: 1, published: 1 });

export const LessonModel = defineModel<LessonDoc>("Lesson", lessonSchema);
