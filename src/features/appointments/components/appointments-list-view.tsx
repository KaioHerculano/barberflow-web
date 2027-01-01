"use client";

import { ArrowRight, Calendar, Clock, Scissors } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { splitAppointments } from "@/features/appointments/api/appointments-api";
import { AppointmentStatusBadge } from "@/features/appointments/components/appointment-status-badge";
import { useAppointments } from "@/features/appointments/hooks/use-appointments";
import { rememberCompanySlug } from "@/features/appointments/lib/recent-companies";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { cn } from "@/shared/lib/cn";
import { formatDateBR, formatTimeBR } from "@/shared/lib/formatters";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

type AppointmentTab = "upcoming" | "history";

export function AppointmentsListView({
  companySlug,
}: {
  readonly companySlug: string;
}) {
  const [activeTab, setActiveTab] = useState<AppointmentTab>("upcoming");
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const query = useAppointments(companySlug);

  useEffect(() => {
    setRecentSlugs(rememberCompanySlug(companySlug));
  }, [companySlug]);

  const otherSlugs = recentSlugs.filter((slug) => slug !== companySlug);
  const { upcoming, history } = splitAppointments(query.data ?? []);
  const tabs: { key: AppointmentTab; label: string; count: number }[] = [
    { key: "upcoming", label: "Próximos", count: upcoming.length },
    { key: "history", label: "Histórico", count: history.length },
  ];
  const items = activeTab === "upcoming" ? upcoming : history;
  const isNotFound =
    isApiClientError(query.error) && query.error.status === 404;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            {companySlug}
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Meus agendamentos
          </h1>
        </div>
        <Button asChild>
          <Link href={`/${companySlug}/book`}>Novo agendamento</Link>
        </Button>
      </div>

      {otherSlugs.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Outras barbearias:</span>
          {otherSlugs.map((slug) => (
            <Link
              key={slug}
              href={`/${slug}/appointments`}
              className="border-border bg-surface hover:border-primary/60 rounded-md border px-2.5 py-1 font-mono transition-colors"
            >
              {slug}
            </Link>
          ))}
        </div>
      ) : null}

      {query.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-11 w-64" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : isNotFound ? (
        <Card>
          <CardHeader>
            <CardTitle>Barbearia não encontrada</CardTitle>
            <CardDescription>
              Não encontramos uma barbearia ativa para o endereço informado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/profile">Voltar para meu perfil</Link>
            </Button>
          </CardContent>
        </Card>
      ) : query.error ? (
        <Alert variant="destructive" role="alert" className="space-y-3">
          <p>{query.error.message}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void query.refetch()}
          >
            Tentar novamente
          </Button>
        </Alert>
      ) : (
        <div className="space-y-5">
          <div
            role="tablist"
            aria-label="Filtrar agendamentos"
            className="border-border bg-surface inline-flex rounded-lg border p-1"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "min-h-10 rounded-md px-4 text-sm font-medium transition-colors",
                  activeTab === tab.key
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {items.length === 0 ? (
            <Card>
              <CardHeader>
                <div className="text-primary flex items-center gap-2">
                  <Scissors className="size-4" strokeWidth={1.5} />
                  <span className="font-mono text-xs tracking-widest uppercase">
                    {activeTab === "upcoming" ? "Agenda livre" : "Sem registro"}
                  </span>
                </div>
                <CardTitle className="text-lg">
                  {activeTab === "upcoming"
                    ? "Nenhum agendamento próximo"
                    : "Nenhum atendimento no histórico"}
                </CardTitle>
                <CardDescription>
                  {activeTab === "upcoming"
                    ? "Escolha um barbeiro e horário disponível para reservar seu atendimento."
                    : "Seus atendimentos concluídos, cancelados ou expirados aparecerão aqui."}
                </CardDescription>
              </CardHeader>
              {activeTab === "upcoming" ? (
                <CardContent>
                  <Button asChild>
                    <Link href={`/${companySlug}/book`}>Agendar horário</Link>
                  </Button>
                </CardContent>
              ) : null}
            </Card>
          ) : (
            <ul className="space-y-3">
              {items.map((apt) => (
                <li key={apt.id}>
                  <Link
                    href={`/${companySlug}/appointments/${apt.id}`}
                    className="border-border bg-surface hover:border-primary/60 flex flex-col gap-3 rounded-xl border p-5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-lg font-bold tracking-tight">
                          {apt.service_name}
                        </span>
                        <AppointmentStatusBadge status={apt.status} />
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {apt.barber_name}
                      </p>
                      <p className="text-muted-foreground flex flex-wrap items-center gap-4 font-mono text-xs">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="size-3.5" strokeWidth={1.5} />
                          {formatDateBR(apt.appointment_date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="size-3.5" strokeWidth={1.5} />
                          {formatTimeBR(apt.start_time)} –{" "}
                          {formatTimeBR(apt.end_time)}
                        </span>
                      </p>
                    </div>
                    <span className="text-primary inline-flex items-center gap-1.5 text-sm font-medium">
                      Ver detalhes
                      <ArrowRight className="size-4" strokeWidth={1.5} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
