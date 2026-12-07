"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db/connect";
import { adminEmails, env } from "@/lib/env";
import { createSession, destroySession, requireUser } from "@/lib/auth/session";
import { sendMail } from "@/lib/mail";
import { UserModel } from "@/models/User";
import { PasswordResetModel } from "@/models/PasswordReset";
import {
  type FormState,
  forgotSchema,
  loginSchema,
  onboardingSchema,
  resetSchema,
  signupSchema,
} from "@/lib/validation/auth";

// Used to keep login timing similar whether or not the email exists.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= bcrypt.hash("not-a-real-password", 12));

const sha256 = (v: string) => crypto.createHash("sha256").update(v).digest("hex");

export async function signup(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { name, email, password } = parsed.data;

  await connectDB();
  if (await UserModel.exists({ email })) {
    return { errors: { email: ["An account with this email already exists."] } };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await UserModel.create({
      name,
      email,
      passwordHash,
      role: adminEmails().includes(email) ? "admin" : "learner",
    });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      return { errors: { email: ["An account with this email already exists."] } };
    }
    throw e;
  }

  await createSession(String(user._id), user.role === "admin" ? "admin" : "learner");
  redirect("/onboarding");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { email, password } = parsed.data;

  await connectDB();
  const user = await UserModel.findOne({ email }).select("+passwordHash");
  const ok = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) return { message: "Incorrect email or password." };

  await createSession(String(user._id), user.role === "admin" ? "admin" : "learner");
  redirect(user.onboardingComplete ? "/dashboard" : "/onboarding");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  // Same response whether or not the account exists, to avoid leaking who has one.
  const generic: FormState = {
    ok: true,
    message: "If an account exists for that email, a reset link is on its way.",
  };

  await connectDB();
  const user = await UserModel.findOne({ email: parsed.data.email }).select("_id email");
  if (!user) return generic;

  const token = crypto.randomBytes(32).toString("hex");
  await PasswordResetModel.deleteMany({ user: user._id });
  await PasswordResetModel.create({
    user: user._id,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });

  const link = `${env().NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;
  await sendMail({
    to: user.email,
    subject: "Reset your password",
    text: `Use this link within one hour to choose a new password:\n${link}`,
  });

  return process.env.NODE_ENV === "production" ? generic : { ...generic, devLink: link };
}

export async function resetPassword(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  await connectDB();
  // Atomic delete-and-fetch makes each token single use.
  const record = await PasswordResetModel.findOneAndDelete({
    tokenHash: sha256(parsed.data.token),
    expiresAt: { $gt: new Date() },
  });
  if (!record) return { message: "This reset link is invalid or has expired. Request a new one." };

  await UserModel.updateOne(
    { _id: record.user },
    { passwordHash: await bcrypt.hash(parsed.data.password, 12) },
  );
  await PasswordResetModel.deleteMany({ user: record.user });
  redirect("/login?reset=1");
}

export async function saveOnboarding(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = onboardingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  await connectDB();
  await UserModel.updateOne(
    { _id: user.id },
    {
      "preferences.experience": parsed.data.experience,
      "preferences.dailyGoalMinutes": parsed.data.dailyGoalMinutes,
      "preferences.goal": parsed.data.goal,
      onboardingComplete: true,
    },
  );
  redirect("/dashboard");
}

function fieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "form");
    (out[k] ??= []).push(issue.message);
  }
  return out;
}
