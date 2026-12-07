import { requireUser } from "@/lib/auth/session";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <>{children}</>;
}
