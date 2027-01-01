"use client";

import { toast } from "sonner";
import type { AppointmentItem } from "@/features/appointments/api/appointments-api";
import { useCancelAppointment } from "@/features/appointments/hooks/use-appointments";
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

export function CancelAppointmentDialog({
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
  const mutation = useCancelAppointment(companySlug, appointment.id);
  const close = (next: boolean) => {
    if (!next) mutation.reset();
    onOpenChange(next);
  };
  const confirm = async () => {
    try {
      await mutation.mutateAsync();
      toast.success("Agendamento cancelado.");
      onOpenChange(false);
    } catch {
      // Erro exibido via mutation.error com mensagem segura por status HTTP.
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancelar agendamento</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja cancelar este horário? Esta ação não pode ser
            desfeita.
          </DialogDescription>
        </DialogHeader>
        <div className="border-border bg-background space-y-1 rounded-lg border p-4 text-sm">
          <p className="font-medium">{appointment.service_name}</p>
          <p className="text-muted-foreground">{appointment.barber_name}</p>
          <p className="font-mono text-xs">
            {formatDateBR(appointment.appointment_date)} ·{" "}
            {formatTimeBR(appointment.start_time)} –{" "}
            {formatTimeBR(appointment.end_time)}
          </p>
        </div>
        {mutation.error ? (
          <Alert variant="destructive" role="alert">
            {mutation.error.message}
          </Alert>
        ) : null}
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={mutation.isPending}>
              Manter horário
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={confirm}
          >
            {mutation.isPending ? "Cancelando..." : "Confirmar cancelamento"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
