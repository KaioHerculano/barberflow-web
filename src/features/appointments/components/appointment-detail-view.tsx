"use client";

import { ArrowLeft, Calendar, Clock, Scissors, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { isAppointmentMutable } from "@/features/appointments/api/appointments-api";
import { AppointmentStatusBadge } from "@/features/appointments/components/appointment-status-badge";
import { CancelAppointmentDialog } from "@/features/appointments/components/cancel-appointment-dialog";
import { RescheduleAppointmentDialog } from "@/features/appointments/components/reschedule-appointment-dialog";
import { useAppointmentDetail } from "@/features/appointments/hooks/use-appointments";
import { isApiClientError } from "@/shared/api/error-normalizer";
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

export function AppointmentDetailView({
  companySlug,
  appointmentId,
}: {
  readonly companySlug: string;
  readonly appointmentId: string;
}) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const query = useAppointmentDetail(companySlug, appointmentId);
  const apt = query.data;
  const isNotFound =
    isApiClientError(query.error) && query.error.status === 404;

  const info = apt
    ? [
        { label: "Serviço", value: apt.service_name, Icon: Scissors },
        { label: "Barbeiro", value: apt.barber_name, Icon: User },
        {
          label: "Data",
          value: formatDateBR(apt.appointment_date),
          Icon: Calendar,
          mono: true,
        },
        {
          label: "Horário",
          value: `${formatTimeBR(apt.start_time)} – ${formatTimeBR(apt.end_time)}`,
          Icon: Clock,
          mono: true,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href={`/${companySlug}/appointments`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          Voltar para meus agendamentos
        </Link>
        <p className="text-primary font-mono text-xs tracking-widest uppercase">
          {companySlug}
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Detalhes do agendamento
        </h1>
      </div>

      {query.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isNotFound ? (
        <Card>
          <CardHeader>
            <CardTitle>Agendamento não encontrado</CardTitle>
            <CardDescription>
              Este agendamento não existe ou não pertence à sua conta.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href={`/${companySlug}/appointments`}>
                Voltar para a lista
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : query.error || !apt ? (
        <Alert variant="destructive" role="alert" className="space-y-3">
          <p>
            {query.error?.message ?? "Não foi possível carregar o agendamento."}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void query.refetch()}
          >
            Tentar novamente
          </Button>
        </Alert>
      ) : (
        <>
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>{apt.service_name}</CardTitle>
                <CardDescription>
                  Protocolo{" "}
                  <span className="font-mono text-xs">
                    {apt.id.slice(0, 8)}
                  </span>
                </CardDescription>
              </div>
              <AppointmentStatusBadge status={apt.status} />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="border-border bg-background grid gap-4 rounded-lg border p-4 text-sm sm:grid-cols-2">
                {info.map(({ label, value, Icon, mono }) => (
                  <div key={label} className="flex items-start gap-3">
                    <Icon
                      className="text-primary mt-0.5 size-4 shrink-0"
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="text-muted-foreground text-xs">{label}</p>
                      <p className={mono ? "font-mono" : "font-medium"}>
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {apt.notes ? (
                <p className="border-border bg-background rounded-lg border px-4 py-3 text-sm">
                  {apt.notes}
                </p>
              ) : null}
              {apt.cancelled_at ? (
                <p className="text-muted-foreground font-mono text-xs">
                  Cancelado em {formatDateBR(apt.cancelled_at)}
                </p>
              ) : apt.completed_at ? (
                <p className="text-muted-foreground font-mono text-xs">
                  Concluído em {formatDateBR(apt.completed_at)}
                </p>
              ) : null}
              {isAppointmentMutable(apt.status) ? (
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => setRescheduleOpen(true)}
                  >
                    Reagendar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setCancelOpen(true)}
                  >
                    Cancelar agendamento
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
          <RescheduleAppointmentDialog
            companySlug={companySlug}
            appointment={apt}
            open={rescheduleOpen}
            onOpenChange={setRescheduleOpen}
          />
          <CancelAppointmentDialog
            companySlug={companySlug}
            appointment={apt}
            open={cancelOpen}
            onOpenChange={setCancelOpen}
          />
        </>
      )}
    </div>
  );
}
