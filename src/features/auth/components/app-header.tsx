"use client";

import { LogOut, User } from "lucide-react";
import Link from "next/link";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth";
import { BrandMark } from "@/shared/ui/brand-mark";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

export function AppHeader() {
  const { data, isLoading } = useCurrentUser();
  const logout = useLogout();
  const user = data?.authenticated ? data.user : null;

  return (
    <header className="border-border bg-background/90 sticky top-0 z-40 h-16 border-b backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2.5 text-sm font-semibold tracking-wider uppercase"
        >
          <BrandMark />
          <span className="font-display text-foreground">FENIX BARBERSHOP</span>
        </Link>

        <nav
          aria-label="Navegação da conta"
          className="flex items-center gap-2 sm:gap-3"
        >
          {isLoading ? (
            <Skeleton className="h-9 w-36" />
          ) : user ? (
            <>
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
            </>
          ) : (
            <>
              <Button variant="ghost" size="md" asChild>
                <Link href="/login">Entrar</Link>
              </Button>
              <Button variant="primary" size="md" asChild>
                <Link href="/register/owner">Criar Barbearia</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
