import { Schema, type Types } from "mongoose";
import { mk, defineModel } from "./_shared";

type Id = Types.ObjectId;
export interface EnrollmentDoc {
  user: Id; course: Id; status: "active" | "completed"; progressPercent: number;
  lastLesson?: Id; completedAt?: Date;
}
export interface LessonProgressDoc {
  user: Id; course: Id; lesson: Id; status: "in_progress" | "completed";
  attempts: number; bestScore: number; xpAwarded: number; completedAt?: Date;
}
export interface QuizAttemptDoc { user: Id; lesson: Id; answers: unknown; score: number; total: number }
export interface AchievementDoc { user: Id; key: string }
export interface ActivityDoc { user: Id; kind: string; lesson?: Id; course?: Id; xp: number }


/* ---------- Learner state ---------- */

const enrollmentSchema = mk(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    status: { type: String, enum: ["active", "completed"], default: "active" },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    lastLesson: { type: Schema.Types.ObjectId, ref: "Lesson" },
    completedAt: Date,
  },
  { timestamps: { createdAt: "enrolledAt", updatedAt: true } },
);
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ user: 1, updatedAt: -1 });

const lessonProgressSchema = mk(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lesson: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress" },
    attempts: { type: Number, default: 0 },
    bestScore: { type: Number, default: 0 },
    xpAwarded: { type: Number, default: 0 },
    completedAt: Date,
  },
  { timestamps: true },
);
lessonProgressSchema.index({ user: 1, lesson: 1 }, { unique: true });
lessonProgressSchema.index({ user: 1, course: 1, status: 1 });

const quizAttemptSchema = mk(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lesson: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
    answers: { type: Schema.Types.Mixed, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: { createdAt: "attemptedAt", updatedAt: false } },
);
quizAttemptSchema.index({ user: 1, lesson: 1, attemptedAt: -1 });

const achievementSchema = mk(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    key: { type: String, required: true },
  },
  { timestamps: { createdAt: "earnedAt", updatedAt: false } },
);
achievementSchema.index({ user: 1, key: 1 }, { unique: true });

const activitySchema = mk(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    kind: { type: String, required: true }, // lesson_completed, quiz_passed, ...
    lesson: { type: Schema.Types.ObjectId, ref: "Lesson" },
    course: { type: Schema.Types.ObjectId, ref: "Course" },
    xp: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
activitySchema.index({ user: 1, createdAt: -1 });

export const EnrollmentModel = defineModel<EnrollmentDoc>("Enrollment", enrollmentSchema);
export const LessonProgressModel = defineModel<LessonProgressDoc>("LessonProgress", lessonProgressSchema);
export const QuizAttemptModel = defineModel<QuizAttemptDoc>("QuizAttempt", quizAttemptSchema);
export const AchievementModel = defineModel<AchievementDoc>("Achievement", achievementSchema);
export const ActivityModel = defineModel<ActivityDoc>("Activity", activitySchema);
