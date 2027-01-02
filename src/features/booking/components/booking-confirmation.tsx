import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { AppointmentItem } from "@/features/booking/api/booking-api";
import { formatDateBR, formatTimeBR } from "@/shared/lib/formatters";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";

interface BookingConfirmationProps {
  readonly companySlug: string;
  readonly appointment: AppointmentItem;
  readonly onReset: () => void;
}

export function BookingConfirmation({
  companySlug,
  appointment,
  onReset,
}: BookingConfirmationProps) {
  return (
    <Card>
      <CardHeader>
        <div className="text-primary flex items-center gap-2">
          <CheckCircle2 className="size-5" strokeWidth={1.5} />
          <span className="font-mono text-xs tracking-widest uppercase">
            Reserva confirmada
          </span>
        </div>
        <CardTitle>Agendamento confirmado</CardTitle>
        <CardDescription>
          Seu horário está reservado. Confira os detalhes abaixo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-border bg-background space-y-2 rounded-lg border p-4 text-sm">
          <p>
            <span className="text-muted-foreground">Serviço: </span>
            <span className="font-medium">{appointment.service_name}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Barbeiro: </span>
            <span className="font-medium">{appointment.barber_name}</span>
          </p>
          <p className="font-mono">
            <span className="text-muted-foreground font-sans">
              Data e horário:{" "}
            </span>
            {formatDateBR(appointment.appointment_date)} ·{" "}
            {formatTimeBR(appointment.start_time)} –{" "}
            {formatTimeBR(appointment.end_time)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href={`/${companySlug}/appointments`}>
              Ver meus agendamentos
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href={`/${companySlug}`}>Voltar para a barbearia</Link>
          </Button>
          <Button variant="outline" onClick={onReset}>
            Novo agendamento
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
