import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, LogOut, Target, UserRound, Zap } from "lucide-react";
import { logout } from "@/actions/auth";
import { requireUser } from "@/lib/auth/session";
import { listCourses } from "@/lib/data/courses";
import { ProgressBar } from "@/components/ui/progress";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  const firstPage = await listCourses({ page: 1 }, user.id);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.pages - 1) }, (_, index) => listCourses({ page: index + 2 }, user.id)),
  );
  const enrolledCourses = [firstPage, ...remainingPages].flatMap(({ cards }) => cards).filter((course) => course.enrolled);
  const completedLessons = enrolledCourses.reduce((total, course) => total + course.completedLessons, 0);
  const totalLessons = enrolledCourses.reduce((total, course) => total + course.lessonCount, 0);
  const completedCourses = enrolledCourses.filter((course) => course.progress === 100).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-medium text-brand">Your learning account</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Profile</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink">
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </form>
      </header>

      <section aria-label="Account details" className="flex flex-wrap items-center gap-5 border-y border-line py-6">
        <div className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-2xl font-semibold text-brand">
          {user.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold">{user.name}</h2>
          <p className="mt-1 truncate text-sm text-muted">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-2"><UserRound size={16} className="text-brand" aria-hidden="true" /> {user.experience} learner</span>
          <span className="inline-flex items-center gap-2"><Target size={16} className="text-brand" aria-hidden="true" /> {user.dailyGoalMinutes} min daily goal</span>
        </div>
      </section>

      <section aria-label="Learning totals" className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="flex items-center gap-2 text-sm text-muted"><BookOpen size={16} className="text-brand" aria-hidden="true" /> Courses started</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{enrolledCourses.length}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="flex items-center gap-2 text-sm text-muted"><CheckCircle2 size={16} className="text-success" aria-hidden="true" /> Lessons complete</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{completedLessons}<span className="ml-1 text-base font-normal text-subtle">/ {totalLessons}</span></p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="flex items-center gap-2 text-sm text-muted"><Zap size={16} className="text-brand" aria-hidden="true" /> Experience points</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums">{user.xp.toLocaleString()}<span className="ml-1 text-base font-normal text-subtle">XP</span></p>
        </div>
      </section>

      <section aria-labelledby="course-progress">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 id="course-progress" className="text-xl font-semibold">Course progress</h2>
            <p className="mt-1 text-sm text-muted">{completedCourses} of {enrolledCourses.length} courses completed · {user.streak} day streak</p>
          </div>
          <ButtonLink href="/courses" variant="secondary" size="sm">Browse courses</ButtonLink>
        </div>

        {enrolledCourses.length ? (
          <ul className="divide-y divide-line">
            {enrolledCourses.map((course) => (
              <li key={course.id} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <Link href={`/courses/${course.slug}`} className="font-medium hover:text-brand">{course.title}</Link>
                  <p className="mt-1 text-sm text-muted">{course.completedLessons} of {course.lessonCount} lessons · {course.estimatedHours} hours</p>
                  <ProgressBar value={course.progress} label={`${course.title} progress`} className="mt-3 max-w-xl" />
                </div>
                <span className="font-mono text-sm tabular-nums text-muted">{course.progress}%</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-8">
            <p className="font-medium">No courses started yet</p>
            <p className="mt-1 text-sm text-muted">Your course progress will appear here as you begin learning.</p>
            <ButtonLink href="/courses" size="sm" className="mt-4">Explore courses</ButtonLink>
          </div>
        )}
      </section>
    </div>
  );
}