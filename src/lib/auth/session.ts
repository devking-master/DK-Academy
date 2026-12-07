import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db/connect";
import { UserModel } from "@/models/User";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  signToken,
  verifyToken,
} from "@/lib/auth/token";

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: "learner" | "admin";
  xp: number;
  streak: number;
  onboardingComplete: boolean;
  dailyGoalMinutes: number;
  experience: "beginner" | "some" | "experienced";
  goal: string;
  avatar?: string;
};

export async function createSession(userId: string, role: "learner" | "admin") {
  const token = await signToken({ sub: userId, role });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Data Access Layer: verifies the cookie AND re-reads the user from MongoDB,
 * so deleted users and role changes take effect immediately.
 */
export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifyToken(token);
  if (!session) return null;
  await connectDB();
  const u = await UserModel.findById(session.sub).lean();
  if (!u) return null;
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role === "admin" ? "admin" : "learner",
    xp: u.xp ?? 0,
    streak: u.streak?.current ?? 0,
    onboardingComplete: !!u.onboardingComplete,
    dailyGoalMinutes: u.preferences?.dailyGoalMinutes ?? 15,
    experience: u.preferences?.experience ?? "beginner",
    goal: u.preferences?.goal ?? "",
    avatar: u.avatar ?? undefined,
  };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
