import type { ReactNode } from "react";
import { AppHeader } from "@/features/auth/components/app-header";

export default function PublicCompanyLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
