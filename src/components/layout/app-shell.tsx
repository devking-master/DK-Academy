"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookOpen, ChevronsLeft, ChevronsRight, CircleUserRound, LayoutDashboard, LogOut, Menu, SlidersHorizontal, X, Zap } from "lucide-react";
import { Logo, LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { logout } from "@/actions/auth";

type Props = {
  user: { name: string; email: string; xp: number; role: "learner" | "admin" };
  children: React.ReactNode;
};

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, ready: true },
  { href: "/courses", label: "Courses", icon: BookOpen, ready: true },
  { href: "/profile", label: "Profile", icon: CircleUserRound, ready: true },
  { href: "/onboarding", label: "Preferences", icon: SlidersHorizontal, ready: true },
];

export function AppShell({ user, children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduce = useReducedMotion();
  const pathname = usePathname();

  const nav = (compact: boolean) => (
    <nav aria-label="Main" className="flex-1 space-y-1 px-3">
      {NAV.map(({ href, label, icon: Icon, ready }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        const cls =
          "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors " +
          (active ? "bg-surface-3 text-ink" : "text-muted hover:bg-surface-2 hover:text-ink");
        if (!ready) {
          return (
            <span key={href} aria-disabled="true" title="Coming in the next phase" className={`${cls} cursor-not-allowed opacity-50 hover:bg-transparent hover:text-muted`}>
              <Icon size={18} className="shrink-0" />
              {!compact && (
                <>
                  <span>{label}</span>
                  <span className="ml-auto rounded bg-surface-3 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-subtle">Soon</span>
                </>
              )}
            </span>
          );
        }
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} title={compact ? label : undefined} onClick={() => setMobileOpen(false)} className={cls}>
            <Icon size={18} className="shrink-0" />
            {!compact && <span>{label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  const account = (compact: boolean) => (
    <div className="border-t border-line p-3">
      <form action={logout}>
        <button type="submit" title="Log out" className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink">
          <LogOut size={18} className="shrink-0" />
          {!compact && <span>Log out</span>}
        </button>
      </form>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 248 }}
        transition={{ duration: reduce ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-line bg-surface md:flex"
      >
        <div className="flex h-16 items-center px-5">{collapsed ? <Link href="/" aria-label="Codewright home" title="Home"><LogoMark /></Link> : <Logo href="/" />}</div>
        {nav(collapsed)}
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm text-subtle transition-colors hover:bg-surface-2 hover:text-ink"
          >
            {collapsed ? <ChevronsRight size={18} /> : <><ChevronsLeft size={18} /><span>Collapse</span></>}
          </button>
        </div>
        {account(collapsed)}
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div key="scrim" className="fixed inset-0 z-40 bg-black/60 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-label="Navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface md:hidden"
              initial={{ x: reduce ? 0 : -260 }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : -260 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex h-16 items-center justify-between px-5">
                <Logo href="/" />
                <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="rounded-md p-1 text-muted hover:text-ink">
                  <X size={20} />
                </button>
              </div>
              {nav(false)}
              {account(false)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-line bg-canvas/85 px-4 backdrop-blur transition-[left] duration-[250ms] sm:px-8 ${collapsed ? "md:left-[72px]" : "md:left-[248px]"}`}>
          <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-md p-2 text-muted hover:text-ink md:hidden">
            <Menu size={20} />
          </button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-sm" title="Experience points">
              <Zap size={15} className="text-brand" aria-hidden="true" />
              <span className="font-medium tabular-nums">{user.xp.toLocaleString()}</span>
              <span className="text-subtle">XP</span>
            </div>
            <Link href="/profile" className="flex size-9 items-center justify-center rounded-full bg-linear-to-br from-brand to-indigo text-sm font-semibold text-white" title={`View ${user.name}'s profile`} aria-label={`View profile for ${user.name}`}>
              {user.name.trim().charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>
        <div className="h-16 shrink-0" aria-hidden="true" />
        <main className="flex-1 px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
