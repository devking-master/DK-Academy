# Codewright (working name; change in `.env` / `src/config/brand.ts`)

Interactive coding academy: Next.js (App Router) + TypeScript + Tailwind v4 + MongoDB/Mongoose + Zod.

## Run
1. `npm install`
2. `cp .env.example .env.local`, set `MONGODB_URI` (Atlas or local) and `AUTH_SECRET` (`openssl rand -base64 48`).
   Put your email in `ADMIN_EMAILS` to become admin on sign-up.
3. `npm run dev` → http://localhost:3000

## Architecture
- `src/models/` Mongoose models (User, PasswordReset, Course/Chapter/Module, Lesson, Enrollment, LessonProgress, QuizAttempt, Achievement, Activity). Split into small files on purpose (a single big file made `tsc` run out of memory).
- `src/lib/auth/` JWT session cookie (`token.ts`, edge-safe) and the Data Access Layer (`session.ts`: `getCurrentUser`, `requireUser`, `requireAdmin`), which re-reads the user from MongoDB on every request.
- `src/actions/` Server Actions (signup, login, logout, forgot/reset password, onboarding), all Zod-validated.
- `src/proxy.ts` optimistic redirects only; real authorization lives in the DAL.
- `src/components/ui` design-system primitives; tokens live in `src/app/globals.css`.
- Learner code never runs on the server: challenges will be evaluated inside a sandboxed iframe (Phase 3).

## Phases
1 Foundation (done) · 2 Course catalog/overview/workspace · 3 Editor, preview, validation, quiz engine · 4 XP/streaks/achievements/dashboard · 5 Admin + seeded HTML/CSS/JS content · 6 Polish, security audit, a11y

## Notes
- Password reset emails go through `src/lib/mail.ts`, which only logs to the console until you add a provider. In dev the reset link is also shown on the page.
- Login/signup have no rate limiting yet (planned for Phase 6).

## Courses
Courses live in MongoDB. Source content is in `src/content/*.ts`; load or refresh it with `npm run seed` (safe to re-run; ids stay stable so progress isn't lost). Add a course by creating a file there and listing it in `scripts/seed.ts`.

## Lesson workspace
`/learn/[course]/[lesson]`: CodeMirror 6 editor (HTML/CSS/JS tabs), live preview, console, automatic challenge tests, hints, quiz engine, and server-validated completion (XP, streak, progress).
- Learner code runs only in a sandboxed iframe (`sandbox="allow-scripts"`, no same-origin), never on the server.
- Quiz answers are graded on the server; answer keys are never sent to the browser.
- Known limitation: challenge tests run in the learner's browser, so "challenge passed" is self-reported to the server. Quiz results and lesson order are enforced server-side.
