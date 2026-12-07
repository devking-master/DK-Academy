"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/connect";
import { requireUser } from "@/lib/auth/session";
import { isCorrect } from "@/lib/learning/grade";
import { getCourseOverview } from "@/lib/data/courses";
import { UserModel } from "@/models/User";
import {
  ActivityModel,
  CourseModel,
  EnrollmentModel,
  LessonModel,
  LessonProgressModel,
  QuizAttemptModel,
} from "@/models/Curriculum";

const oid = z.string().regex(/^[a-f0-9]{24}$/);
const answerArr = z.array(z.string().max(500)).max(20);

async function loadLesson(lessonId: string) {
  return LessonModel.findOne({ _id: lessonId, published: true }).select("+quiz.questions.answer").lean();
}

/** Immediate per-question feedback. Answer keys stay on the server. */
export async function checkAnswer(lessonId: string, questionId: string, answer: string[]) {
  await requireUser();
  const p = z.object({ l: oid, q: z.string().max(60), a: answerArr }).safeParse({ l: lessonId, q: questionId, a: answer });
  if (!p.success) return { error: "Invalid request." as const };
  await connectDB();
  const lesson = await loadLesson(p.data.l);
  const q = lesson?.quiz?.questions?.find((x) => x.id === p.data.q);
  if (!q) return { error: "Question not found." as const };
  return { correct: isCorrect(q, p.data.a), explanation: q.explanation };
}

/** Grades the whole quiz again on the server and records the attempt. Completion depends on this. */
export async function submitQuiz(lessonId: string, answers: Record<string, string[]>) {
  const user = await requireUser();
  const p = z.object({ l: oid, a: z.record(z.string().max(60), answerArr) }).safeParse({ l: lessonId, a: answers });
  if (!p.success) return { error: "Invalid request." as const };
  await connectDB();
  const lesson = await loadLesson(p.data.l);
  const questions = lesson?.quiz?.questions ?? [];
  if (!lesson || !questions.length) return { error: "This lesson has no quiz." as const };

  const results = questions.map((q) => ({ id: q.id, correct: isCorrect(q, p.data.a[q.id] ?? []) }));
  const score = results.filter((r) => r.correct).length;
  await QuizAttemptModel.create({ user: user.id, lesson: lesson._id, answers: p.data.a, score, total: questions.length });
  return { score, total: questions.length, results };
}

const utcDay = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Marks a lesson complete and awards XP once. Server-side checks: lesson exists and is published,
 * the lesson is unlocked, the quiz was passed (graded here, not trusted from the client).
 * Limitation: challenge tests run in the learner's browser sandbox, so `challengePassed` is self-reported.
 */
export async function completeLesson(lessonId: string, challengePassed: boolean) {
  const user = await requireUser();
  const p = oid.safeParse(lessonId);
  if (!p.success) return { error: "Invalid request." as const };
  await connectDB();

  const lesson = await LessonModel.findOne({ _id: p.data, published: true }).lean();
  if (!lesson) return { error: "Lesson not found." as const };
  const course = await CourseModel.findOne({ _id: lesson.course, published: true }).select("slug").lean();
  if (!course) return { error: "Course not found." as const };

  if ((lesson.challenge?.tests?.length ?? 0) > 0 && challengePassed !== true) {
    return { error: "Pass the challenge first." as const };
  }
  const quizSize = lesson.quiz?.questions?.length ?? 0;
  if (quizSize > 0) {
    const perfect = await QuizAttemptModel.exists({ user: user.id, lesson: lesson._id, total: quizSize, score: quizSize });
    if (!perfect) return { error: "Answer the knowledge check correctly first." as const };
  }

  // Completing a lesson enrolls the learner if they hadn't yet.
  await EnrollmentModel.updateOne(
    { user: user.id, course: course._id },
    { $setOnInsert: { user: user.id, course: course._id, status: "active", progressPercent: 0 } },
    { upsert: true },
  );

  const overview = await getCourseOverview(course.slug, user.id);
  const flat = overview?.chapters.flatMap((c) => c.modules.flatMap((m) => m.lessons)) ?? [];
  const idx = flat.findIndex((l) => l.id === String(lesson._id));
  if (idx === -1) return { error: "Lesson not found." as const };
  if (flat[idx].state === "locked") return { error: "Finish the previous lesson first." as const };

  // Atomic "first completion": the unique (user, lesson) index turns a repeat into a duplicate-key error.
  let first = true;
  try {
    await LessonProgressModel.findOneAndUpdate(
      { user: user.id, lesson: lesson._id, status: { $ne: "completed" } },
      { $set: { course: course._id, status: "completed", completedAt: new Date(), xpAwarded: lesson.xpReward, bestScore: 100 }, $inc: { attempts: 1 } },
      { upsert: true },
    );
  } catch (e) {
    if ((e as { code?: number }).code === 11000) first = false;
    else throw e;
  }

  const done = await LessonProgressModel.countDocuments({ user: user.id, course: course._id, status: "completed" });
  const progress = flat.length ? Math.round((done / flat.length) * 100) : 0;
  const courseComplete = flat.length > 0 && done >= flat.length;
  const next = flat[idx + 1];

  if (first) {
    const u = await UserModel.findById(user.id).select("streak").lean();
    const today = utcDay(new Date());
    const yesterday = utcDay(new Date(Date.now() - 86_400_000));
    const last = u?.streak?.lastActiveDate;
    const cur = u?.streak?.current ?? 0;
    // Gentle streaks: a gap simply starts a new count; nothing is taken away.
    const nextStreak = last === today ? Math.max(cur, 1) : last === yesterday ? cur + 1 : 1;
    await UserModel.updateOne(
      { _id: user.id },
      { $inc: { xp: lesson.xpReward }, $set: { "streak.current": nextStreak, "streak.lastActiveDate": today }, $max: { "streak.longest": nextStreak } },
    );
    await ActivityModel.create({ user: user.id, kind: "lesson_completed", lesson: lesson._id, course: course._id, xp: lesson.xpReward });
  }
  await EnrollmentModel.updateOne(
    { user: user.id, course: course._id },
    { $set: { progressPercent: progress, lastLesson: lesson._id, ...(courseComplete ? { status: "completed", completedAt: new Date() } : {}) } },
  );

  revalidatePath("/dashboard");
  revalidatePath(`/courses/${course.slug}`);
  return { ok: true as const, xp: first ? lesson.xpReward : 0, first, progress, courseComplete, nextSlug: next && next.state !== "locked" ? next.slug : null, courseSlug: course.slug };
}
