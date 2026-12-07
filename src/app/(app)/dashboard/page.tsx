import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Flame, Target, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { ProgressBar } from "@/components/ui/progress";
import { ButtonLink } from "@/components/ui/button";
import { getContinueLearning, listCourses } from "@/lib/data/courses";

export const metadata: Metadata = { title: "Dashboard" };

function Stat({ icon: Icon, label, value, sub }: { icon: typeof Zap; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-(--radius-card) border border-line bg-surface p-5">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Icon size={16} className="text-brand" aria-hidden="true" />
        {label}
      </div>
      <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-subtle">{sub}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user.onboardingComplete) redirect("/onboarding");
  const first = user.name.split(" ")[0];
  const cont = await getContinueLearning(user.id);
  const suggestions = cont ? null : (await listCourses({}, user.id)).cards.slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Hi {first}, ready to build?</h1>
        <p className="mt-2 text-muted">Your daily goal is {user.dailyGoalMinutes} minutes. Short sessions add up.</p>
      </div>

      <section aria-labelledby="continue" className="rounded-(--radius-card) border border-line bg-surface p-6 sm:p-8">
        <h2 id="continue" className="text-sm font-medium uppercase tracking-wide text-brand">
          Continue learning
        </h2>
        {cont && cont.nextLesson ? (
          <>
            <p className="mt-3 text-xl font-medium">{cont.nextLesson.title}</p>
            <p className="mt-1.5 text-sm text-muted">{cont.title} · {cont.completedLessons} of {cont.totalLessons} lessons complete</p>
            <ProgressBar value={cont.progress} label={`${cont.title} progress`} className="mt-5 max-w-md" />
            <ButtonLink href={`/learn/${cont.slug}/${cont.nextLesson.slug}`} size="lg" className="mt-6">Continue</ButtonLink>
          </>
        ) : (
          <>
            <p className="mt-3 text-xl font-medium">Choose your first course</p>
            <p className="mt-1.5 max-w-xl text-sm text-muted">Enroll in a course and the next lesson will show up here.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {(suggestions ?? []).map((c) => (
                <ButtonLink key={c.id} href={`/courses/${c.slug}`} variant="secondary">{c.title}</ButtonLink>
              ))}
              <ButtonLink href="/courses" variant="ghost">Browse all</ButtonLink>
            </div>
          </>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Zap} label="Experience" value={user.xp.toLocaleString()} sub="XP earned" />
        <Stat icon={Flame} label="Streak" value={`${user.streak}`} sub={user.streak === 1 ? "day in a row" : "days in a row"} />
        <Stat icon={Target} label="Daily goal" value={`${user.dailyGoalMinutes}m`} sub="You can change this any time" />
      </div>
    </div>
  );
}
