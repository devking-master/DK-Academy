import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getContinueLearning, listCourses } from "@/lib/data/courses";
import { ContinueCard, CourseCardView } from "@/components/courses/ui";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Courses" };

type SP = { q?: string; category?: string; difficulty?: string; page?: string };
const LEVELS = ["beginner", "intermediate", "advanced"];

function href(sp: SP, patch: Partial<SP>) {
  const p = new URLSearchParams();
  const merged = { ...sp, ...patch };
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/courses?${s}` : "/courses";
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;
  const filtered = !!(sp.q || sp.category || sp.difficulty || page > 1);
  const [{ cards, total, pages, categories }, cont] = await Promise.all([
    listCourses({ q: sp.q, category: sp.category, difficulty: sp.difficulty, page }, user.id),
    filtered ? null : getContinueLearning(user.id),
  ]);

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition-colors ${active ? "border-brand bg-brand/10 text-brand" : "border-line-strong text-muted hover:text-ink"}`;

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-4xl font-semibold tracking-[-0.035em]">Courses</h1>
      <p className="mt-2 text-muted">Pick a path and start writing code.</p>

      {cont?.nextLesson && (
        <div className="mt-8">
          <ContinueCard course={cont.title} lessonTitle={cont.nextLesson.title} lessonHref={`/learn/${cont.slug}/${cont.nextLesson.slug}`} progress={cont.progress} done={cont.completedLessons} total={cont.totalLessons} />
        </div>
      )}

      <form action="/courses" className="mt-8 flex gap-2" role="search">
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        {sp.difficulty && <input type="hidden" name="difficulty" value={sp.difficulty} />}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <input
            name="q"
            defaultValue={sp.q}
            aria-label="Search courses"
            placeholder="Search courses or skills"
            className="h-12 w-full rounded-full border border-line-strong bg-surface pl-11 pr-3 text-sm placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
        </div>
        <Button type="submit" size="lg">Search</Button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Filters">
        <Link href={href(sp, { category: undefined, page: undefined })} className={chip(!sp.category)}>All topics</Link>
        {categories.map((c) => (
          <Link key={c} href={href(sp, { category: c, page: undefined })} className={`${chip(sp.category === c)} capitalize`}>{c}</Link>
        ))}
        <span className="mx-1 hidden w-px bg-line sm:block" aria-hidden="true" />
        {LEVELS.map((l) => (
          <Link key={l} href={href(sp, { difficulty: sp.difficulty === l ? undefined : l, page: undefined })} aria-pressed={sp.difficulty === l} className={`${chip(sp.difficulty === l)} capitalize`}>{l}</Link>
        ))}
      </div>

      {cards.length === 0 ? (
        <div className="mt-12 rounded-(--radius-card) border border-dashed border-line-strong p-12 text-center">
          <p className="font-medium">{total === 0 && !sp.q && !sp.category && !sp.difficulty ? "No courses published yet" : "No courses match your filters"}</p>
          <p className="mt-1 text-sm text-muted">
            {total === 0 && !sp.q && !sp.category && !sp.difficulty ? "Run `npm run seed` to load the starter curriculum." : "Try a different search or clear the filters."}
          </p>
          {(sp.q || sp.category || sp.difficulty) && <Link href="/courses" className="mt-4 inline-block text-sm text-brand hover:underline">Clear filters</Link>}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => <CourseCardView key={c.id} c={c} />)}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={href(sp, { page: String(page - 1) })} className="text-brand hover:underline">Previous</Link>}
          <span className="text-muted">Page {page} of {pages}</span>
          {page < pages && <Link href={href(sp, { page: String(page + 1) })} className="text-brand hover:underline">Next</Link>}
        </nav>
      )}
    </div>
  );
}
