"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/ui/field";
import {
  login,
  requestPasswordReset,
  resetPassword,
  saveOnboarding,
  signup,
} from "@/actions/auth";

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Just a moment…" : children}
    </Button>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Name" name="name" autoComplete="name" placeholder="Ada Lovelace" errors={state?.errors?.name} required />
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" errors={state?.errors?.email} required />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        errors={state?.errors?.password}
        required
      />
      <FormMessage>{state?.message}</FormMessage>
      <Submit pending={pending}>Create account</Submit>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-brand hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}

export function LoginForm({ justReset }: { justReset?: boolean }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4" noValidate>
      {justReset && <FormMessage tone="success">Password updated. Log in with your new password.</FormMessage>}
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" errors={state?.errors?.email} required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" errors={state?.errors?.password} required />
      <div className="-mt-1 text-right">
        <Link href="/forgot-password" className="text-sm text-muted hover:text-brand">
          Forgot password?
        </Link>
      </div>
      <FormMessage>{state?.message}</FormMessage>
      <Submit pending={pending}>Log in</Submit>
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" errors={state?.errors?.email} required />
      {state?.ok && <FormMessage tone="success">{state.message}</FormMessage>}
      {state?.devLink && (
        <div className="rounded-lg border border-line-strong bg-surface p-3 text-xs text-muted">
          <p className="mb-1 font-medium text-ink">Dev mode: no email provider configured</p>
          <Link href={state.devLink} className="break-all font-mono text-brand hover:underline">
            {state.devLink}
          </Link>
        </div>
      )}
      <Submit pending={pending}>Send reset link</Submit>
      <p className="text-center text-sm text-muted">
        <Link href="/login" className="text-brand hover:underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        errors={state?.errors?.password ?? state?.errors?.token}
        required
      />
      <FormMessage>{state?.message}</FormMessage>
      <Submit pending={pending}>Update password</Submit>
    </form>
  );
}

const LEVELS = [
  { v: "beginner", t: "Brand new", d: "I've never written code." },
  { v: "some", t: "Some experience", d: "I've tinkered or followed tutorials." },
  { v: "experienced", t: "Experienced", d: "I code, and want to level up." },
] as const;
const GOALS = [10, 15, 30, 60] as const;

export function OnboardingForm({
  defaults,
}: {
  defaults: { experience: string; dailyGoalMinutes: number; goal: string };
}) {
  const [state, action, pending] = useActionState(saveOnboarding, undefined);
  return (
    <form action={action} className="space-y-8" noValidate>
      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium text-ink">Where are you starting from?</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((l) => (
            <label key={l.v} className="cursor-pointer">
              <input type="radio" name="experience" value={l.v} defaultChecked={defaults.experience === l.v} className="peer sr-only" />
              <div className="h-full rounded-xl border border-line-strong bg-surface p-4 transition-colors hover:border-subtle peer-checked:border-brand peer-checked:bg-brand/5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                <p className="font-medium">{l.t}</p>
                <p className="mt-1 text-sm text-muted">{l.d}</p>
              </div>
            </label>
          ))}
        </div>
        {state?.errors?.experience && <p role="alert" className="text-xs text-danger">{state.errors.experience[0]}</p>}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-medium text-ink">Daily learning goal</legend>
        <div className="flex flex-wrap gap-3">
          {GOALS.map((g) => (
            <label key={g} className="cursor-pointer">
              <input type="radio" name="dailyGoalMinutes" value={g} defaultChecked={defaults.dailyGoalMinutes === g} className="peer sr-only" />
              <div className="rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm transition-colors hover:border-subtle peer-checked:border-brand peer-checked:bg-brand/5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                {g} min
              </div>
            </label>
          ))}
        </div>
        <p className="text-xs text-subtle">A goal, not a rule. Missing a day never resets your progress.</p>
      </fieldset>

      <Field label="What do you want to build? (optional)" name="goal" defaultValue={defaults.goal} placeholder="A portfolio site, a game, a career change…" maxLength={200} errors={state?.errors?.goal} />

      <FormMessage>{state?.message}</FormMessage>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Start learning"}
      </Button>
    </form>
  );
}
