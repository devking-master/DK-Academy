"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // The current page still changes theme when storage is unavailable.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light and dark mode"
      title="Toggle light and dark mode"
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-muted transition-[transform,background-color,color] duration-200 hover:rotate-12 hover:bg-surface-2 hover:text-ink active:scale-90"
    >
      <Moon size={18} className="theme-toggle-moon" aria-hidden="true" />
      <Sun size={18} className="theme-toggle-sun" aria-hidden="true" />
    </button>
  );
}