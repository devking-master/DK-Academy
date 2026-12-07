import { Schema, type Types } from "mongoose";
import { mk, defineModel } from "./_shared";

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;
export const LESSON_TYPES = [
  "theory",
  "demo",
  "challenge",
  "quiz",
  "predict",
  "workshop",
  "lab",
  "review",
  "project",
] as const;

type Id = Types.ObjectId;
export interface CourseDoc {
  title: string; slug: string; description: string; category: string;
  difficulty: (typeof DIFFICULTIES)[number]; objectives: string[]; skills: string[];
  estimatedHours: number; accent: string; order: number; published: boolean;
}
export interface ChapterDoc { course: Id; title: string; description?: string; position: number }
export interface ModuleDoc { course: Id; chapter: Id; title: string; description?: string; position: number }

const courseSchema = mk(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true }, // e.g. "web", "backend"
    difficulty: { type: String, enum: DIFFICULTIES, default: "beginner" },
    objectives: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    estimatedHours: { type: Number, default: 1 },
    accent: { type: String, default: "cyan" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
courseSchema.index({ title: "text", description: "text", skills: "text" });

const chapterSchema = mk(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    description: String,
    position: { type: Number, required: true },
  },
  { timestamps: true },
);
chapterSchema.index({ course: 1, position: 1 });

const moduleSchema = mk(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    chapter: { type: Schema.Types.ObjectId, ref: "Chapter", required: true },
    title: { type: String, required: true },
    description: String,
    position: { type: Number, required: true },
  },
  { timestamps: true },
);
moduleSchema.index({ chapter: 1, position: 1 });
moduleSchema.index({ course: 1 });

export const CourseModel = defineModel<CourseDoc>("Course", courseSchema);
export const ChapterModel = defineModel<ChapterDoc>("Chapter", chapterSchema);
export const ModuleModel = defineModel<ModuleDoc>("Module", moduleSchema);
