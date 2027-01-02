"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { AppointmentItem } from "@/features/appointments/api/appointments-api";
import { useRescheduleAppointment } from "@/features/appointments/hooks/use-appointments";
import { getTodayIsoDate } from "@/features/booking/api/booking-api";
import { useAvailability } from "@/features/booking/hooks/use-booking";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { cn } from "@/shared/lib/cn";
import { formatDateBR, formatTimeBR } from "@/shared/lib/formatters";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";

export function RescheduleAppointmentDialog({
  companySlug,
  appointment,
  open,
  onOpenChange,
}: {
  readonly companySlug: string;
  readonly appointment: AppointmentItem;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const [date, setDate] = useState(appointment.appointment_date);
  const [time, setTime] = useState("");
  const mutation = useRescheduleAppointment(companySlug, appointment.id);
  const availability = useAvailability({
    companySlug: open ? companySlug : "",
    barberId: appointment.barber,
    serviceId: appointment.service,
    date,
  });

  const slots = availability.data ?? [];
  const isConflict =
    isApiClientError(mutation.error) && mutation.error.status === 409;
  const isSame =
    time !== "" &&
    date === appointment.appointment_date &&
    formatTimeBR(time) === formatTimeBR(appointment.start_time);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDate(appointment.appointment_date);
      setTime("");
    }
    mutation.reset();
    onOpenChange(next);
  };
  const reloadSlots = () => {
    setTime("");
    mutation.reset();
    void availability.refetch();
  };
  const confirm = async () => {
    if (!date || !time || isSame) return;
    try {
      await mutation.mutateAsync({ appointment_date: date, start_time: time });
      toast.success("Agendamento reagendado com sucesso.");
      onOpenChange(false);
    } catch {
      // Erro exibido via mutation.error com mensagem segura por status HTTP.
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reagendar horário</DialogTitle>
          <DialogDescription>
            Nova data para{" "}
            <span className="text-foreground font-medium">
              {appointment.service_name}
            </span>{" "}
            com {appointment.barber_name}.
          </DialogDescription>
        </DialogHeader>
        <p className="text-muted-foreground font-mono text-xs">
          Atual: {formatDateBR(appointment.appointment_date)} ·{" "}
          {formatTimeBR(appointment.start_time)}
        </p>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reschedule-date">Nova data</Label>
            <Input
              id="reschedule-date"
              type="date"
              min={getTodayIsoDate()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTime("");
                mutation.reset();
              }}
            />
          </div>
          <div className="space-y-2">
            <Label>Horários disponíveis</Label>
            {availability.isLoading ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
              </div>
            ) : availability.error ? (
              <Alert variant="destructive" role="alert">
                {availability.error.message}
              </Alert>
            ) : slots.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Nenhum horário livre para esta data.
              </p>
            ) : (
              <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {slots.map((s) => (
                  <button
                    key={s.start_time}
                    type="button"
                    aria-pressed={s.start_time === time}
                    onClick={() => {
                      setTime(s.start_time);
                      mutation.reset();
                    }}
                    className={cn(
                      "min-h-11 rounded-md border px-3 py-2 font-mono text-sm transition-colors",
                      s.start_time === time
                        ? "border-primary bg-primary text-primary-foreground font-semibold"
                        : "border-border bg-background hover:border-primary/50",
                    )}
                  >
                    {formatTimeBR(s.start_time)}
                  </button>
                ))}
              </div>
            )}
          </div>
          {isSame ? (
            <Alert variant="warning" role="alert">
              Escolha uma data ou horário diferente do agendamento atual.
            </Alert>
          ) : null}
          {isConflict ? (
            <Alert variant="warning" role="alert" className="space-y-3">
              <p>
                Este horário acabou de ser ocupado. Atualize os horários para
                escolher outra opção.
              </p>
              <Button variant="secondary" size="sm" onClick={reloadSlots}>
                <RefreshCw className="size-4" strokeWidth={1.5} />
                Recarregar horários
              </Button>
            </Alert>
          ) : mutation.error ? (
            <Alert variant="destructive" role="alert">
              {mutation.error.message}
            </Alert>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={mutation.isPending}>
              Cancelar
            </Button>
          </DialogClose>
          <Button
            disabled={!date || !time || isSame || mutation.isPending}
            onClick={confirm}
          >
            {mutation.isPending ? "Reagendando..." : "Confirmar reagendamento"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
