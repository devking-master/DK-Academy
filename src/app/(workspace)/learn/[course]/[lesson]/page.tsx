import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getCourseOverview, getWorkspaceLesson } from "@/lib/data/courses";
import { LessonWorkspace } from "@/components/workspace/lesson-workspace";

export const metadata: Metadata = { title: "Lesson" };

export default async function LessonPage({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const user = await requireUser();
  const { course, lesson: ls } = await params;
  const [lesson, overview] = await Promise.all([getWorkspaceLesson(course, ls, user.id), getCourseOverview(course, user.id)]);
  if (!lesson || !overview) notFound();

  const flat = overview.chapters.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const idx = flat.findIndex((l) => l.slug === ls);
  if (idx === -1) notFound();
  // Server-side gate: locked lessons can't be opened by guessing the URL.
  if (flat[idx].state === "locked") redirect(`/courses/${course}`);

  const prev = flat[idx - 1];
  const next = flat[idx + 1];
  return (
    <LessonWorkspace
      courseSlug={course}
      courseTitle={overview.title}
      lesson={lesson}
      index={idx}
      total={flat.length}
      progress={overview.progress}
      prev={prev ? { slug: prev.slug, title: prev.title } : null}
      next={next ? { slug: next.slug, title: next.title, locked: next.state === "locked" } : null}
      tree={overview.chapters}
    />
  );
}
