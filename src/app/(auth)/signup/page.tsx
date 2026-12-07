import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Create your account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mb-8 mt-1.5 text-sm text-muted">Free to start. Your first line of code is a few minutes away.</p>
      <SignupForm />
    </>
  );
}
