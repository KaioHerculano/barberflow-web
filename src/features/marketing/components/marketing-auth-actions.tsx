"use client";

import { LogOut, User } from "lucide-react";
import Link from "next/link";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth";
import { MagneticButton } from "@/features/marketing/motion";
import { Button } from "@/shared/ui/button";

export function MarketingAuthActions() {
  const { data } = useCurrentUser();
  const logout = useLogout();
  const user = data?.authenticated ? data.user : null;

  if (user) {
    return (
      <div className="flex items-center gap-2 sm:gap-3">
        <Button variant="ghost" size="md" asChild>
          <Link href="/profile" className="max-w-44 truncate">
            <User className="size-4 shrink-0" strokeWidth={1.5} />
            <span className="truncate">{user.full_name}</span>
          </Link>
        </Button>
        <Button
          variant="outline"
          size="md"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut className="size-4 shrink-0" strokeWidth={1.5} />
          <span>{logout.isPending ? "Saindo..." : "Sair"}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <MagneticButton href="/register/owner">
        <span>Criar Barbearia</span>
      </MagneticButton>
      <Link
        href="/login"
        className="text-muted-foreground hover:text-foreground hidden min-h-11 items-center px-3 text-sm font-medium transition-colors sm:inline-flex"
      >
        Login
      </Link>
    </div>
  );
}
