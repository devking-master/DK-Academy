import Link from "next/link";
import { ArrowRight, ArrowUpRight, Hammer, Lightbulb, MessageSquareText, Rocket, Sparkles, SquarePen, Star } from "lucide-react";
import { brand } from "@/config/brand";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { HeroDemo } from "@/components/marketing/hero-demo";
import { TechMarquee } from "@/components/marketing/tech-marquee";
import { getCurrentUser } from "@/lib/auth/session";
import { listCourses } from "@/lib/data/courses";

const STEPS = [
  { icon: Lightbulb, t: "Learn", d: "A short, plain-language idea. Why it exists and where developers use it." },
  { icon: Sparkles, t: "Understand", d: "See it explained visually, with a real example you can poke at." },
  { icon: SquarePen, t: "Experiment", d: "Change the code. Break it on purpose. Watch what happens." },
  { icon: MessageSquareText, t: "Solve", d: "A small challenge, checked instantly, with hints that guide rather than give away." },
  { icon: Hammer, t: "Build", d: "Apply it in workshops and projects that look like real work." },
  { icon: Rocket, t: "Master", d: "Reinforce with quizzes and revisit what you've learned." },
];

const FALLBACK = [
  { slug: "", title: "HTML Fundamentals", description: "Structure a page: headings, links, images, lists, forms." },
  { slug: "", title: "CSS Fundamentals", description: "Style with color, spacing, layout, and typography." },
  { slug: "", title: "JavaScript Fundamentals", description: "Variables, logic, functions, and making pages respond." },
];

export default async function Home() {
  const user = await getCurrentUser();
  const cta = user ? { href: "/dashboard", label: "Go to dashboard" } : { href: "/signup", label: "Start learning" };
  let paths: { slug: string; title: string; description: string }[] = FALLBACK;
  try {
    const { cards } = await listCourses({});
    if (cards.length) paths = cards;
  } catch {
    // Database unavailable: the page still renders with the static list.
  }

  return (
    <div className="mx-auto w-full max-w-310 p-3 sm:p-5">
      {/* HERO */}
      <section className="hero-wash relative overflow-hidden rounded-[28px] pb-24">
        <header className="px-4 pt-4 sm:px-8 sm:pt-6">
          <div className="mx-auto flex h-14 max-w-4xl items-center justify-between rounded-full bg-surface/95 pl-5 pr-2 shadow-(--shadow-soft)">
            <Logo />
            <nav aria-label="Primary" className="hidden items-center gap-9 text-sm text-ink md:flex">
              <a href="#paths" className="hover:text-brand">Learning paths</a>
              <a href="#how" className="hover:text-brand">How it works</a>
              <a href="#editor" className="hover:text-brand">The editor</a>
            </nav>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              {!user && <ButtonLink href="/login" variant="ghost" size="sm">Log in</ButtonLink>}
              <ButtonLink href={cta.href} size="sm">{user ? "Dashboard" : "Get started"}</ButtonLink>
            </div>
          </div>
        </header>

        <div className="relative mx-auto mt-16 max-w-4xl px-5 text-center sm:mt-24">
          <p className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-brand shadow-(--shadow-soft)">
            <Star size={13} className="fill-brand" aria-hidden="true" /> Free to start · learn by doing
          </p>
          <h1 className="mt-6 text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.04em] text-ink sm:text-7xl">
            Learn to code by
            <br />
            building <span className="chip-highlight">real projects</span>
          </h1>
          <p className="mx-auto mt-7 max-w-lg text-pretty text-base text-muted sm:text-lg">
            Short lessons, a real code editor in your browser, and instant feedback on every challenge. No lectures. Just small wins that stack up.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href={cta.href} size="lg">
              {cta.label} <ArrowRight size={18} />
            </ButtonLink>
            <ButtonLink href="#paths" variant="secondary" size="lg">Browse paths</ButtonLink>
          </div>

        </div>
        <span className="absolute left-8 top-[17.5rem] hidden rounded-full bg-navy px-4 py-2 text-sm font-medium text-white shadow-(--shadow-soft) xl:block">Live code editor</span>
        <span className="absolute right-8 top-[23rem] hidden rounded-full bg-navy px-4 py-2 text-sm font-medium text-white shadow-(--shadow-soft) xl:block">Instant feedback</span>
      </section>

      {/* TECH STRIP */}
      <section className="py-14" aria-label="Technologies">
        <TechMarquee />
      </section>

      {/* LEARNING PATHS */}
      <section id="paths" className="scroll-mt-6 px-3 py-10 sm:px-8">
        <div className="text-center">
          <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">Learning paths</h2>
          <p className="mt-3 text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">
            built for <span className="chip-highlight">beginners</span>
          </p>
          <p className="mx-auto mt-6 max-w-md text-muted">Pick a path and start writing code in minutes. Every lesson has a challenge you solve yourself.</p>
        </div>
        <ol className="mt-14 divide-y divide-line border-y border-line">
          {paths.map((p, i) => (
            <li key={p.title}>
              <Link href={user && p.slug ? `/courses/${p.slug}` : "/signup"} className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-2 py-8 sm:grid-cols-[4rem_1fr_1fr_auto] sm:gap-x-8 sm:py-10">
                <span className="text-2xl font-semibold text-subtle">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-2xl font-semibold tracking-tight sm:text-4xl">{p.title}</span>
                <span className="col-span-2 col-start-2 row-start-2 max-w-sm text-sm text-muted sm:col-span-1 sm:col-start-3 sm:row-start-1">{p.description}</span>
                <span className="row-span-2 flex size-12 items-center justify-center rounded-full bg-brand text-white transition-transform duration-200 group-hover:scale-105 sm:row-span-1 sm:size-14">
                  <ArrowUpRight size={22} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-6 px-3 py-16 sm:px-8">
        <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Every lesson follows the same loop</h2>
        <p className="mt-3 max-w-xl text-muted">Six steps that turn an idea into a skill you can actually use.</p>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(({ icon: Icon, t, d }, i) => (
            <li key={t} className="rounded-(--radius-card) border border-line bg-surface p-6 shadow-(--shadow-soft)">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand"><Icon size={20} aria-hidden="true" /></span>
                <span className="font-mono text-xs text-subtle">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* EDITOR */}
      <section id="editor" className="scroll-mt-6 px-3 py-16 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">A real editor, <span className="chip-highlight">right in your browser</span></h2>
            <p className="mt-6 max-w-md text-muted">Write HTML, CSS and JavaScript, see the result live, and get checked instantly. Hints are there when you need them, and mistakes are part of the process.</p>
          </div>
          <HeroDemo />
        </div>
      </section>

      {/* CTA */}
      <section className="hero-wash mt-10 rounded-[28px] px-6 py-20 text-center">
        <h2 className="mx-auto max-w-2xl text-balance text-4xl font-semibold tracking-[-0.035em] sm:text-6xl">Write your first line of code today</h2>
        <p className="mx-auto mt-4 max-w-md text-muted">No setup, no credit card. Open the editor and begin.</p>
        <ButtonLink href={cta.href} size="lg" className="mt-8">{cta.label} <ArrowRight size={18} /></ButtonLink>
      </section>

      <footer className="px-3 py-10 text-center text-sm text-subtle">
        © {new Date().getFullYear()} {brand.name}. {!user && <Link href="/login" className="hover:text-ink">Log in</Link>}
      </footer>
    </div>
  );
}
