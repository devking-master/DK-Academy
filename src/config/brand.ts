/** Central branding. Change via env vars or edit defaults here. */
export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "Codewright",
  tagline:
    process.env.NEXT_PUBLIC_BRAND_TAGLINE ??
    "Learn to code by building real things.",
  description:
    "An interactive coding academy. Write code in your browser, get instant feedback, and build real projects.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
