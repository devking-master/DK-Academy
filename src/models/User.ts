import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ROLES = ["learner", "admin"] as const;
export const EXPERIENCE_LEVELS = ["beginner", "some", "experienced"] as const;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String },
    role: { type: String, enum: ROLES, default: "learner", index: true },
    xp: { type: Number, default: 0, min: 0 },
    streak: {
      current: { type: Number, default: 0, min: 0 },
      longest: { type: Number, default: 0, min: 0 },
      lastActiveDate: { type: String }, // YYYY-MM-DD in the learner's day
    },
    preferences: {
      dailyGoalMinutes: { type: Number, default: 15, min: 5, max: 240 },
      experience: { type: String, enum: EXPERIENCE_LEVELS, default: "beginner" },
      goal: { type: String, maxlength: 200 },
      interests: { type: [String], default: [] },
    },
    onboardingComplete: { type: Boolean, default: false },
  },
  { timestamps: true },
);

userSchema.index({ xp: -1 });

export type UserDoc = InferSchemaType<typeof userSchema>;
export const UserModel =
  (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
