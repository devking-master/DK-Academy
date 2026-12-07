"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type Props = {
  ctaHref: string;
  isLoggedIn: boolean;
};

function NavContent({ ctaHref, isLoggedIn }: Props) {
  return (
    <div className="mx-auto flex h-14 max-w-4xl items-center justify-between rounded-full bg-surface/95 pl-5 pr-2 shadow-(--shadow-soft)">
      <Logo />
      <nav aria-label="Primary" className="hidden items-center gap-9 text-sm text-ink md:flex">
        <a href="#paths" className="hover:text-brand">Learning paths</a>
        <a href="#how" className="hover:text-brand">How it works</a>
        <a href="#editor" className="hover:text-brand">The editor</a>
      </nav>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        {!isLoggedIn && <ButtonLink href="/login" variant="ghost" size="sm">Log in</ButtonLink>}
        <ButtonLink href={ctaHref} size="sm">{isLoggedIn ? "Dashboard" : "Get started"}</ButtonLink>
      </div>
    </div>
  );
}

export function FixedNav({ ctaHref, isLoggedIn }: Props) {
  const [isScrolled, setIsScrolled] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const updateVisibility = () => setIsScrolled(window.scrollY > 80);

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  return (
    <>
      <header
        aria-hidden={isScrolled}
        inert={isScrolled}
        className={`px-4 pt-4 sm:px-8 sm:pt-6 ${isScrolled ? "invisible" : ""}`}
      >
        <NavContent ctaHref={ctaHref} isLoggedIn={isLoggedIn} />
      </header>
      <AnimatePresence>
        {isScrolled && (
          <motion.header
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
            className="fixed inset-x-0 top-4 z-50 mx-auto w-full max-w-310 px-7 sm:px-[52px]"
          >
            <NavContent ctaHref={ctaHref} isLoggedIn={isLoggedIn} />
          </motion.header>
        )}
      </AnimatePresence>
    </>
  );
}