"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { requireUser } from "@/lib/auth/session";
import { CourseModel, EnrollmentModel } from "@/models/Curriculum";

const slugSchema = z.string().regex(/^[a-z0-9-]{1,80}$/);

export async function enroll(formData: FormData) {
  const user = await requireUser();
  const slug = slugSchema.safeParse(formData.get("slug"));
  if (!slug.success) return;

  await connectDB();
  const course = await CourseModel.findOne({ slug: slug.data, published: true }).select("_id").lean();
  if (!course) return;

  // Upsert: safe if the learner double-clicks or enrolls from two tabs.
  await EnrollmentModel.updateOne(
    { user: user.id, course: course._id },
    { $setOnInsert: { user: user.id, course: course._id, status: "active", progressPercent: 0 } },
    { upsert: true },
  );
  revalidatePath("/courses");
  revalidatePath(`/courses/${slug.data}`);
}
