import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { brand } from "@/config/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1.05fr_1fr]">
      <aside className="hero-wash relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo className="relative" />
        <div className="relative max-w-md">
          <pre className="rounded-2xl border border-editor-line bg-editor p-5 font-mono text-[13px] leading-6 text-slate-400 shadow-(--shadow-pop)">
            <span className="text-[#c4b5fd]">const</span> <span className="text-white">you</span> = {"{"}
            {"\n"}  status: <span className="text-emerald-300">&quot;learning&quot;</span>,
            {"\n"}  next: <span className="text-emerald-300">&quot;build something&quot;</span>,
            {"\n"}{"}"};<span className="caret ml-0.5" />
          </pre>
          <p className="mt-8 text-3xl font-semibold leading-tight tracking-[-0.03em] text-ink">{brand.tagline}</p>
          <p className="mt-3 text-muted">Write real code from your first minute. Mistakes are part of the process.</p>
        </div>
        <p className="relative text-xs text-muted">© {new Date().getFullYear()} {brand.name}</p>
      </aside>
      <main className="relative flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="absolute right-6 top-4 sm:right-12"><ThemeToggle /></div>
        <Logo className="mb-10 lg:hidden" />
        <div className="mx-auto w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
