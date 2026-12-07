import type { Metadata } from "next";
import { OnboardingForm } from "@/components/auth/forms";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Your learning preferences" };

export default async function OnboardingPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">
        {user.onboardingComplete ? "Learning preferences" : `Welcome, ${user.name.split(" ")[0]}`}
      </h1>
      <p className="mb-10 mt-2 text-muted">Two quick questions so we can set a pace that works for you.</p>
      <OnboardingForm defaults={{ experience: user.experience, dailyGoalMinutes: user.dailyGoalMinutes, goal: user.goal }} />
    </div>
  );
}
