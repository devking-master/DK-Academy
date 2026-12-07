import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
      <p className="mb-8 mt-1.5 text-sm text-muted">Enter your email and we&apos;ll send you a link to choose a new one.</p>
      <ForgotForm />
    </>
  );
}
