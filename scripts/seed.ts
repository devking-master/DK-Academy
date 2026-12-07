/**
 * Idempotent curriculum seed: `npm run seed`.
 * Upserts by stable keys so lesson/course ids (and learner progress) survive re-runs.
 */
import mongoose from "mongoose";
import { ChapterModel, CourseModel, LessonModel, ModuleModel } from "../src/models/Curriculum";
import { htmlFundamentals } from "../src/content/html-fundamentals";
import { cssFundamentals } from "../src/content/css-fundamentals";
import { jsFundamentals } from "../src/content/js-fundamentals";
import { responsiveWebDesign } from "../src/content/responsive-web-design";

const courses = [htmlFundamentals, cssFundamentals, jsFundamentals, responsiveWebDesign];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (put it in .env.local)");
  await mongoose.connect(uri);

  let lessonCount = 0;
  for (const c of courses) {
    const { chapters, ...fields } = c;
    const course = await CourseModel.findOneAndUpdate({ slug: c.slug }, fields, { upsert: true, new: true, setDefaultsOnInsert: true });

    for (const [ci, ch] of chapters.entries()) {
      const chapter = await ChapterModel.findOneAndUpdate(
        { course: course._id, position: ci + 1 },
        { course: course._id, title: ch.title, description: ch.description, position: ci + 1 },
        { upsert: true, new: true },
      );
      for (const [mi, mod] of ch.modules.entries()) {
        const moduleDoc = await ModuleModel.findOneAndUpdate(
          { chapter: chapter._id, position: mi + 1 },
          { course: course._id, chapter: chapter._id, title: mod.title, description: mod.description, position: mi + 1 },
          { upsert: true, new: true },
        );
        for (const [li, l] of mod.lessons.entries()) {
          await LessonModel.findOneAndUpdate(
            { course: course._id, slug: l.slug },
            {
              course: course._id,
              module: moduleDoc._id,
              title: l.title,
              slug: l.slug,
              type: l.type,
              objective: l.objective,
              content: l.content,
              starterCode: { html: l.starter?.html ?? "", css: l.starter?.css ?? "", js: l.starter?.js ?? "" },
              challenge: l.challenge ?? { editableFiles: ["html"], tests: [], hints: [] },
              quiz: { questions: l.quiz ?? [] },
              position: li + 1,
              estimatedMinutes: l.minutes,
              xpReward: l.xp,
              published: true,
            },
            { upsert: true, new: true, setDefaultsOnInsert: true },
          );
          lessonCount++;
        }
      }
    }
    console.log(`✓ ${c.title}`);
  }
  console.log(`Seeded ${courses.length} courses, ${lessonCount} lessons.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
