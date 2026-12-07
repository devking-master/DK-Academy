import { z } from "zod";
import { EXPERIENCE_LEVELS } from "@/models/User";

const email = z.email("Enter a valid email address.").trim().toLowerCase();
const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use at most 128 characters.")
  .regex(/[a-zA-Z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z.object({
  token: z.string().min(32).max(128),
  password,
});

export const onboardingSchema = z.object({
  experience: z.enum(EXPERIENCE_LEVELS),
  dailyGoalMinutes: z.coerce.number().int().min(5).max(240),
  goal: z.string().trim().max(200).optional().default(""),
});

export type FormState =
  | {
      ok?: boolean;
      message?: string;
      errors?: Record<string, string[] | undefined>;
      /** Dev-only convenience so password reset works without an email provider. */
      devLink?: string;
    }
  | undefined;
