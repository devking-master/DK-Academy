import "server-only";
import { cache } from "react";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import {
  ChapterModel,
  CourseModel,
  EnrollmentModel,
  LessonModel,
  LessonProgressModel,
  ModuleModel,
  QuizAttemptModel,
} from "@/models/Curriculum";

export const PAGE_SIZE = 9;

export type CourseCard = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedHours: number;
  skills: string[];
  accent: string;
  moduleCount: number;
  lessonCount: number;
  completedLessons: number;
  enrolled: boolean;
  progress: number;
};

export type CatalogFilters = { q?: string; category?: string; difficulty?: string; page?: number };

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listCourses(filters: CatalogFilters, userId?: string) {
  await connectDB();
  const query: Record<string, unknown> = { published: true };
  if (filters.category) query.category = filters.category;
  if (filters.difficulty) query.difficulty = filters.difficulty;
  if (filters.q?.trim()) {
    const rx = new RegExp(escapeRegex(filters.q.trim().slice(0, 60)), "i");
    query.$or = [{ title: rx }, { description: rx }, { skills: rx }];
  }
  const page = Math.max(1, filters.page ?? 1);

  const [total, courses, categories] = await Promise.all([
    CourseModel.countDocuments(query),
    CourseModel.find(query).sort({ order: 1, title: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    CourseModel.distinct("category", { published: true }),
  ]);

  const ids = courses.map((c) => c._id);
  const [moduleCounts, lessonCounts, enrollments, done] = await Promise.all([
    ModuleModel.aggregate<{ _id: Types.ObjectId; n: number }>([{ $match: { course: { $in: ids } } }, { $group: { _id: "$course", n: { $sum: 1 } } }]),
    LessonModel.aggregate<{ _id: Types.ObjectId; n: number }>([{ $match: { course: { $in: ids }, published: true } }, { $group: { _id: "$course", n: { $sum: 1 } } }]),
    userId ? EnrollmentModel.find({ user: userId, course: { $in: ids } }).select("course").lean() : [],
    userId
      ? LessonProgressModel.aggregate<{ _id: Types.ObjectId; n: number }>([{ $match: { user: new Types.ObjectId(userId), course: { $in: ids }, status: "completed" } }, { $group: { _id: "$course", n: { $sum: 1 } } }])
      : [],
  ]);

  const byId = (rows: { _id: Types.ObjectId; n: number }[]) => new Map(rows.map((r) => [String(r._id), r.n]));
  const mc = byId(moduleCounts);
  const lc = byId(lessonCounts);
  const dc = byId(done);
  const enrolled = new Set(enrollments.map((e) => String(e.course)));

  const cards: CourseCard[] = courses.map((c) => {
    const id = String(c._id);
    const lessons = lc.get(id) ?? 0;
    return {
      id,
      slug: c.slug,
      title: c.title,
      description: c.description,
      category: c.category,
      difficulty: c.difficulty,
      estimatedHours: c.estimatedHours,
      skills: c.skills,
      accent: c.accent,
      moduleCount: mc.get(id) ?? 0,
      lessonCount: lessons,
      completedLessons: dc.get(id) ?? 0,
      enrolled: enrolled.has(id),
      progress: lessons ? Math.round(((dc.get(id) ?? 0) / lessons) * 100) : 0,
    };
  });

  return { cards, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), categories: categories.sort() as string[] };
}

export type LessonRow = {
  id: string;
  slug: string;
  title: string;
  type: string;
  minutes: number;
  xp: number;
  state: "completed" | "available" | "locked";
};
export type CourseOverview = {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  category: string;
  objectives: string[];
  skills: string[];
  estimatedHours: number;
  enrolled: boolean;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  nextLesson: { slug: string; title: string } | null;
  chapters: { id: string; title: string; description?: string; modules: { id: string; title: string; description?: string; lessons: LessonRow[] }[] }[];
};

export const getCourseOverview = cache(async function getCourseOverview(slug: string, userId?: string): Promise<CourseOverview | null> {
  await connectDB();
  const course = await CourseModel.findOne({ slug, published: true }).lean();
  if (!course) return null;

  const [chapters, modules, lessons, enrollment, progress] = await Promise.all([
    ChapterModel.find({ course: course._id }).sort({ position: 1 }).lean(),
    ModuleModel.find({ course: course._id }).sort({ position: 1 }).lean(),
    LessonModel.find({ course: course._id, published: true })
      .select("title slug type estimatedMinutes xpReward module position")
      .sort({ position: 1 })
      .lean(),
    userId ? EnrollmentModel.exists({ user: userId, course: course._id }) : null,
    userId ? LessonProgressModel.find({ user: userId, course: course._id, status: "completed" }).select("lesson").lean() : [],
  ]);

  const completed = new Set(progress.map((p) => String(p.lesson)));
  const enrolled = !!enrollment;
  const lessonsByModule = new Map<string, typeof lessons>();
  for (const l of lessons) {
    const k = String(l.module);
    lessonsByModule.set(k, [...(lessonsByModule.get(k) ?? []), l]);
  }

  // Course order = chapter -> module -> lesson. Lessons unlock one after another.
  let previousDone = true;
  let nextLesson: CourseOverview["nextLesson"] = null;
  const tree = chapters.map((ch) => ({
    id: String(ch._id),
    title: ch.title,
    description: ch.description ?? undefined,
    modules: modules
      .filter((m) => String(m.chapter) === String(ch._id))
      .map((m) => ({
        id: String(m._id),
        title: m.title,
        description: m.description ?? undefined,
        lessons: (lessonsByModule.get(String(m._id)) ?? []).map((l): LessonRow => {
          const id = String(l._id);
          const done = completed.has(id);
          const state: LessonRow["state"] = done ? "completed" : !enrolled || previousDone ? "available" : "locked";
          if (enrolled && !done && previousDone && !nextLesson) nextLesson = { slug: l.slug, title: l.title };
          previousDone = done;
          return { id, slug: l.slug, title: l.title, type: l.type, minutes: l.estimatedMinutes, xp: l.xpReward, state };
        }),
      })),
  }));

  return {
    id: String(course._id),
    slug: course.slug,
    title: course.title,
    description: course.description,
    difficulty: course.difficulty,
    category: course.category,
    objectives: course.objectives,
    skills: course.skills,
    estimatedHours: course.estimatedHours,
    enrolled,
    progress: lessons.length ? Math.round((completed.size / lessons.length) * 100) : 0,
    totalLessons: lessons.length,
    completedLessons: completed.size,
    nextLesson,
    chapters: tree,
  };
});

export type WorkspaceLesson = {
  id: string;
  slug: string;
  title: string;
  type: string;
  objective?: string;
  minutes: number;
  xp: number;
  content: unknown[];
  starter: { html: string; css: string; js: string };
  challenge: { instructions?: string; editableFiles: ("html" | "css" | "js")[]; tests: { id: string; description: string; code: string; feedback?: string }[]; hints: string[] };
  quiz: { id: string; kind: string; prompt: string; code?: string; options?: { id: string; text: string }[] }[];
  completed: boolean;
  quizPassed: boolean;
};

/** One published lesson shaped for the browser. Answer keys and solutions are never included. */
export async function getWorkspaceLesson(courseSlug: string, lessonSlug: string, userId: string): Promise<WorkspaceLesson | null> {
  await connectDB();
  const course = await CourseModel.findOne({ slug: courseSlug, published: true }).select("_id").lean();
  if (!course) return null;
  const l = await LessonModel.findOne({ course: course._id, slug: lessonSlug, published: true }).lean();
  if (!l) return null;
  const quiz = l.quiz?.questions ?? [];
  const [prog, perfect] = await Promise.all([
    LessonProgressModel.exists({ user: userId, lesson: l._id, status: "completed" }),
    quiz.length ? QuizAttemptModel.exists({ user: userId, lesson: l._id, total: quiz.length, score: quiz.length }) : null,
  ]);
  return {
    id: String(l._id),
    slug: l.slug,
    title: l.title,
    type: l.type,
    objective: l.objective ?? undefined,
    minutes: l.estimatedMinutes,
    xp: l.xpReward,
    content: l.content as unknown[],
    starter: { html: l.starterCode?.html ?? "", css: l.starterCode?.css ?? "", js: l.starterCode?.js ?? "" },
    challenge: {
      instructions: l.challenge?.instructions ?? undefined,
      editableFiles: (l.challenge?.editableFiles ?? ["html"]) as ("html" | "css" | "js")[],
      tests: (l.challenge?.tests ?? []).map((t) => ({ id: t.id, description: t.description, code: t.code, feedback: t.feedback ?? undefined })),
      hints: l.challenge?.hints ?? [],
    },
    quiz: quiz.map((q) => ({ id: q.id, kind: q.kind, prompt: q.prompt, code: q.code ?? undefined, options: q.options?.map((o) => ({ id: o.id, text: o.text })) })),
    completed: !!prog,
    quizPassed: !!perfect,
  };
}

/** The learner's most recently active enrollment and the next lesson to take in it. */
export async function getContinueLearning(userId: string) {
  await connectDB();
  const e = await EnrollmentModel.findOne({ user: userId, status: "active" }).sort({ updatedAt: -1 }).lean();
  if (!e) return null;
  const course = await CourseModel.findById(e.course).select("slug").lean();
  if (!course) return null;
  const overview = await getCourseOverview(course.slug, userId);
  return overview && overview.nextLesson ? overview : null;
}
