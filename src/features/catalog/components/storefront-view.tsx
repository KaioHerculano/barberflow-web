"use client";

import { Calendar, Clock, Scissors, Users } from "lucide-react";
import Link from "next/link";
import {
  formatCompanySlugTitle,
  WEEKDAY_LABELS,
} from "@/features/catalog/api/catalog-api";
import {
  useCompanyBarbers,
  useCompanyServices,
  useCompanyWorkingHours,
} from "@/features/catalog/hooks/use-catalog";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { formatCurrencyBRL, formatTimeBR } from "@/shared/lib/formatters";
import { Alert } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

interface StorefrontViewProps {
  readonly companySlug: string;
}

export function StorefrontView({ companySlug }: StorefrontViewProps) {
  const servicesQuery = useCompanyServices(companySlug);
  const barbersQuery = useCompanyBarbers(companySlug);
  const hoursQuery = useCompanyWorkingHours(companySlug);

  const isLoading =
    servicesQuery.isLoading || barbersQuery.isLoading || hoursQuery.isLoading;

  const firstError =
    servicesQuery.error ?? barbersQuery.error ?? hoursQuery.error;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-11 w-44" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isApiClientError(firstError) && firstError.status === 404) {
    return (
      <Card>
        <CardHeader>
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            Erro 404
          </p>
          <CardTitle>Barbearia não encontrada</CardTitle>
          <CardDescription>
            Não encontramos uma barbearia ativa para o identificador informado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/">Voltar para o início</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (firstError) {
    return (
      <Alert variant="destructive" role="alert">
        {firstError.message}
      </Alert>
    );
  }

  const services = servicesQuery.data ?? [];
  const barbers = barbersQuery.data ?? [];
  const workingHours = [...(hoursQuery.data ?? [])].sort(
    (a, b) => a.weekday - b.weekday,
  );
  const title = formatCompanySlugTitle(companySlug);

  return (
    <div className="space-y-10">
      <section className="border-border flex flex-col gap-4 border-b pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            Barbearia · /{companySlug}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="text-muted-foreground text-sm">
            Escolha um serviço, selecione o barbeiro e confirme seu horário.
          </p>
        </div>

        <Button size="lg" asChild>
          <Link href={`/${companySlug}/book`}>
            <Calendar className="size-4 shrink-0" strokeWidth={1.5} />
            <span>Agendar horário</span>
          </Link>
        </Button>
      </section>

      <section aria-labelledby="services-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Scissors className="text-primary size-5" strokeWidth={1.5} />
          <h2
            id="services-heading"
            className="font-display text-xl font-bold tracking-tight"
          >
            Serviços
          </h2>
        </div>

        {services.length === 0 ? (
          <Card>
            <CardContent className="text-muted-foreground py-8 text-center text-sm">
              Nenhum serviço disponível no momento.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {services.map((service) => (
              <Card key={service.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                    <span className="text-primary font-mono text-base font-semibold whitespace-nowrap">
                      {formatCurrencyBRL(service.price)}
                    </span>
                  </div>
                  {service.description ? (
                    <CardDescription>{service.description}</CardDescription>
                  ) : null}
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3 pt-0">
                  <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-xs">
                    <Clock className="size-3.5" strokeWidth={1.5} />
                    {service.duration_minutes} min
                  </span>
                  <Button variant="secondary" size="sm" asChild>
                    <Link href={`/${companySlug}/book?service=${service.id}`}>
                      Agendar
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="barbers-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="text-primary size-5" strokeWidth={1.5} />
          <h2
            id="barbers-heading"
            className="font-display text-xl font-bold tracking-tight"
          >
            Equipe
          </h2>
        </div>

        {barbers.length === 0 ? (
          <Card>
            <CardContent className="text-muted-foreground py-8 text-center text-sm">
              Nenhum barbeiro disponível no momento.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {barbers.map((barber) => (
              <Card key={barber.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{barber.full_name}</CardTitle>
                  {barber.services.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {barber.services.map((svc) => (
                        <Badge key={svc.id} variant="outline">
                          {svc.name}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </CardHeader>
                <CardContent className="pt-0">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/${companySlug}/book?barber=${barber.id}`}>
                      Agendar com {barber.full_name}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="hours-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="text-primary size-5" strokeWidth={1.5} />
          <h2
            id="hours-heading"
            className="font-display text-xl font-bold tracking-tight"
          >
            Horários de funcionamento
          </h2>
        </div>

        <Card>
          <CardContent className="divide-border divide-y py-2">
            {workingHours.length === 0 ? (
              <p className="text-muted-foreground py-6 text-center text-sm">
                Horários ainda não configurados.
              </p>
            ) : (
              workingHours.map((wh) => (
                <div
                  key={wh.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="font-medium">
                    {WEEKDAY_LABELS[wh.weekday] ?? `Dia ${wh.weekday}`}
                  </span>
                  <span className="text-muted-foreground font-mono">
                    {formatTimeBR(wh.start_time)} – {formatTimeBR(wh.end_time)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
