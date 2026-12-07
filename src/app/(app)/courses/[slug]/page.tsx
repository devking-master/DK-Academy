import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Clock, Lock, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getCourseOverview } from "@/lib/data/courses";
import { enroll } from "@/actions/courses";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { DifficultyBadge } from "@/components/courses/ui";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replace(/-/g, " ") };
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const c = await getCourseOverview(slug, user.id);
  if (!c) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={15} aria-hidden="true" /> All courses
      </Link>

      <header className="mt-6">
        <DifficultyBadge level={c.difficulty} />
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{c.title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">{c.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {c.enrolled ? (
            c.nextLesson ? (
              <ButtonLink href={`/learn/${c.slug}/${c.nextLesson.slug}`} size="lg">
                {c.completedLessons ? "Continue" : "Start"}: {c.nextLesson.title}
              </ButtonLink>
            ) : (
              <span className="flex items-center gap-2 text-success"><CheckCircle2 size={18} /> Course complete</span>
            )
          ) : (
            <form action={enroll}>
              <input type="hidden" name="slug" value={c.slug} />
              <Button type="submit" size="lg">Enroll for free</Button>
            </form>
          )}
          <span className="flex items-center gap-1.5 text-sm text-muted"><Clock size={15} aria-hidden="true" /> about {c.estimatedHours} hours · {c.totalLessons} lessons</span>
        </div>
        {c.enrolled && (
          <div className="mt-6 max-w-md">
            <ProgressBar value={c.progress} label="Course progress" />
            <p className="mt-1.5 text-xs text-muted">{c.completedLessons} of {c.totalLessons} lessons complete</p>
          </div>
        )}
      </header>

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <section aria-labelledby="obj">
          <h2 id="obj" className="text-sm font-medium uppercase tracking-wide text-brand">What you&apos;ll learn</h2>
          <ul className="mt-4 space-y-2.5">
            {c.objectives.map((o) => (
              <li key={o} className="flex gap-2.5 text-sm text-muted"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />{o}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="skills">
          <h2 id="skills" className="text-sm font-medium uppercase tracking-wide text-brand">Skills you&apos;ll gain</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.skills.map((s) => <span key={s} className="rounded-md bg-surface-2 px-2.5 py-1 text-sm text-muted">{s}</span>)}
          </div>
        </section>
      </div>

      <section aria-labelledby="syllabus" className="mt-14">
        <h2 id="syllabus" className="text-2xl font-semibold tracking-tight">Curriculum</h2>
        <div className="mt-6 space-y-8">
          {c.chapters.map((ch, ci) => (
            <div key={ch.id}>
              <h3 className="text-lg font-medium"><span className="mr-2 font-mono text-sm text-subtle">{String(ci + 1).padStart(2, "0")}</span>{ch.title}</h3>
              {ch.description && <p className="mt-1 text-sm text-muted">{ch.description}</p>}
              <div className="mt-4 space-y-4">
                {ch.modules.map((m) => (
                  <div key={m.id} className="overflow-hidden rounded-(--radius-card) border border-line bg-surface">
                    <div className="border-b border-line bg-surface-2 px-5 py-3">
                      <p className="font-medium">{m.title}</p>
                    </div>
                    <ul>
                      {m.lessons.map((l) => {
                        const Icon = l.state === "completed" ? CheckCircle2 : l.state === "locked" ? Lock : Circle;
                        const iconCls = l.state === "completed" ? "text-success" : l.state === "locked" ? "text-subtle" : "text-brand";
                        const inner = (
                          <>
                            <Icon size={18} className={`shrink-0 ${iconCls}`} aria-hidden="true" />
                            <span className="flex-1">{l.title}</span>
                            <span className="hidden items-center gap-1 text-xs text-subtle sm:flex"><Zap size={12} aria-hidden="true" />{l.xp} XP</span>
                            <span className="text-xs text-subtle">{l.minutes} min</span>
                            <span className="sr-only">{l.state}</span>
                          </>
                        );
                        const row = "flex items-center gap-3 border-b border-line px-5 py-3.5 text-sm last:border-b-0";
                        return (
                          <li key={l.id}>
                            {l.state === "locked" ? (
                              <div aria-disabled="true" className={`${row} cursor-not-allowed text-subtle`}>{inner}</div>
                            ) : (
                              <Link href={`/learn/${c.slug}/${l.slug}`} className={`${row} transition-colors hover:bg-surface-2`}>{inner}</Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
