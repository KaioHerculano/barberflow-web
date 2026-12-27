import Link from "next/link";
import { MarketingAuthActions } from "@/features/marketing/components/marketing-auth-actions";
import { BrandMark } from "@/shared/ui/brand-mark";

export function MarketingHeader() {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 border-b backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-3.5 lg:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <BrandMark />
          <span className="font-display text-foreground text-base font-bold tracking-tight">
            FENIX BARBERSHOP
          </span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="text-muted-foreground hidden items-center gap-8 text-sm md:flex"
        >
          <a
            href="#vitrine"
            className="hover:text-foreground transition-colors"
          >
            Vitrine 3D
          </a>
          <a
            href="#operacao"
            className="hover:text-foreground transition-colors"
          >
            Agendamento
          </a>
          <a
            href="#metricas"
            className="hover:text-foreground transition-colors"
          >
            Impacto
          </a>
          <a
            href="#acesso-rapido"
            className="hover:text-foreground transition-colors"
          >
            Sou Cliente
          </a>
        </nav>

        <MarketingAuthActions />
      </div>
    </header>
  );
}
