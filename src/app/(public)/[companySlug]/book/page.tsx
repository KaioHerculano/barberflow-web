import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookingWizard } from "@/features/booking/components/booking-wizard";
import { formatCompanySlugTitle } from "@/features/catalog/api/catalog-api";

interface BookPageProps {
  readonly params: Promise<{ companySlug: string }>;
  readonly searchParams: Promise<{
    barber?: string;
    service?: string;
    date?: string;
    time?: string;
  }>;
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { companySlug } = await params;
  return {
    title: `Agendar | ${formatCompanySlugTitle(companySlug)} | BarberFlow`,
  };
}

export default async function CompanyBookPage({
  params,
  searchParams,
}: BookPageProps) {
  const { companySlug } = await params;
  const query = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href={`/${companySlug}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          <span>Voltar para {formatCompanySlugTitle(companySlug)}</span>
        </Link>
        <p className="text-primary font-mono text-xs tracking-widest uppercase">
          Agendamento online · /{companySlug}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Agendar horário
        </h1>
      </div>

      <BookingWizard
        companySlug={companySlug}
        initialBarberId={query.barber}
        initialServiceId={query.service}
        initialDate={query.date}
        initialTime={query.time}
      />
    </div>
  );
}
