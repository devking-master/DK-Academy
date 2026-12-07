import Link from "next/link";
import { brand } from "@/config/brand";

/** Original mark: a hexagon "forge" with a terminal prompt chevron and cursor. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 2.5 28 9.25v13.5L16 29.5 4 22.75V9.25L16 2.5Z"
        fill="url(#lg)"
        stroke="rgb(14 127 134 / .35)"
      />
      <path d="m11.5 12.5 4 3.5-4 3.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.5 20h4" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <defs>
        <linearGradient id="lg" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#17a898" />
          <stop offset="1" stopColor="#0a5f78" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Logo({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${className}`}>
      <LogoMark />
      <span className="text-[17px]">{brand.name}</span>
    </Link>
  );
}
