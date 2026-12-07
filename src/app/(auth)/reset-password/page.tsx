import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <>
        <h1 className="text-2xl font-semibold tracking-tight">Link missing</h1>
        <p className="mt-2 text-sm text-muted">
          This page needs a reset link.{" "}
          <Link href="/forgot-password" className="text-brand hover:underline">
            Request a new one
          </Link>
          .
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mb-8 mt-1.5 text-sm text-muted">You&apos;ll be asked to log in afterwards.</p>
      <ResetForm token={token} />
    </>
  );
}
