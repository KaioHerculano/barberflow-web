"use client";

import { Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  buildBookingReturnPath,
  getTodayIsoDate,
  type AppointmentItem,
} from "@/features/booking/api/booking-api";
import { BookingConfirmation } from "@/features/booking/components/booking-confirmation";
import { BookingReviewCard } from "@/features/booking/components/booking-review-card";
import {
  useAvailability,
  useCreateAppointment,
} from "@/features/booking/hooks/use-booking";
import {
  useBarberServices,
  useCompanyBarbers,
} from "@/features/catalog/hooks/use-catalog";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { cn } from "@/shared/lib/cn";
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
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";

interface BookingWizardProps {
  readonly companySlug: string;
  readonly initialBarberId?: string | undefined;
  readonly initialServiceId?: string | undefined;
  readonly initialDate?: string | undefined;
  readonly initialTime?: string | undefined;
}

export function BookingWizard({
  companySlug,
  initialBarberId = "",
  initialServiceId = "",
  initialDate,
  initialTime = "",
}: BookingWizardProps) {
  const today = getTodayIsoDate();
  const [selectedBarberId, setSelectedBarberId] = useState(initialBarberId);
  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId);
  const [selectedDate, setSelectedDate] = useState(initialDate || today);
  const [selectedTime, setSelectedTime] = useState(initialTime);
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState<AppointmentItem | null>(null);

  const barbersQuery = useCompanyBarbers(companySlug);
  const barberServicesQuery = useBarberServices(
    companySlug,
    selectedBarberId || null,
  );
  const availabilityQuery = useAvailability({
    companySlug,
    barberId: selectedBarberId,
    serviceId: selectedServiceId,
    date: selectedDate,
  });
  const sessionQuery = useCurrentUser();
  const createAppointment = useCreateAppointment(companySlug);

  if (barbersQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (
    isApiClientError(barbersQuery.error) &&
    barbersQuery.error.status === 404
  ) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Barbearia não encontrada</CardTitle>
          <CardDescription>
            Não encontramos uma barbearia ativa para este endereço.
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

  if (barbersQuery.error) {
    return (
      <Alert variant="destructive" role="alert">
        {barbersQuery.error.message}
      </Alert>
    );
  }

  const barbers = barbersQuery.data ?? [];
  if (barbers.length === 0) {
    return (
      <Card>
        <CardContent className="text-muted-foreground py-10 text-center text-sm">
          Nenhum barbeiro disponível para agendamento no momento.
        </CardContent>
      </Card>
    );
  }

  if (confirmed) {
    return (
      <BookingConfirmation
        companySlug={companySlug}
        appointment={confirmed}
        onReset={() => {
          setConfirmed(null);
          setSelectedTime("");
          setNotes("");
        }}
      />
    );
  }

  const orderedBarbers = selectedServiceId
    ? [...barbers].sort((a, b) => {
        const aHas = a.services.some((s) => s.id === selectedServiceId) ? 0 : 1;
        const bHas = b.services.some((s) => s.id === selectedServiceId) ? 0 : 1;
        return aHas - bHas;
      })
    : barbers;

  const services = barberServicesQuery.data ?? [];
  const selectedBarber = barbers.find((b) => b.id === selectedBarberId);
  const selectedService = services.find((s) => s.id === selectedServiceId);
  const slots = availabilityQuery.data ?? [];
  const isSlotUnavailable = Boolean(
    selectedTime &&
    availabilityQuery.isSuccess &&
    !slots.some((s) => s.start_time === selectedTime),
  );

  const handleSelectBarber = (barberId: string) => {
    setSelectedBarberId(barberId);
    setSelectedTime("");
    createAppointment.reset();
    const targetBarber = barbers.find((b) => b.id === barberId);
    if (
      targetBarber &&
      selectedServiceId &&
      !targetBarber.services.some((s) => s.id === selectedServiceId)
    ) {
      setSelectedServiceId("");
    }
  };

  const handleConfirm = () => {
    createAppointment.mutate(
      {
        barber_id: selectedBarberId,
        service_id: selectedServiceId,
        appointment_date: selectedDate,
        start_time: selectedTime,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      },
      {
        onSuccess: (created) => {
          setConfirmed(created);
          toast.success("Agendamento confirmado com sucesso.");
        },
      },
    );
  };

  const returnPath = buildBookingReturnPath(companySlug, {
    barber: selectedBarberId,
    service: selectedServiceId,
    date: selectedDate,
    time: selectedTime,
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">1. Escolha o barbeiro</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {orderedBarbers.map((barber) => {
            const active = barber.id === selectedBarberId;
            const offersPreselected = Boolean(
              selectedServiceId &&
              barber.services.some((s) => s.id === selectedServiceId),
            );
            return (
              <button
                key={barber.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectBarber(barber.id)}
                className={cn(
                  "min-h-11 rounded-lg border px-4 py-3 text-left transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-background hover:border-primary/50",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{barber.full_name}</p>
                  {offersPreselected ? (
                    <Badge variant="primary">Atende o serviço escolhido</Badge>
                  ) : null}
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  {selectedServiceId && !offersPreselected
                    ? "Não realiza o serviço selecionado"
                    : `${barber.services.length} serviço(s) habilitado(s)`}
                </p>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {selectedBarberId ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">2. Escolha o serviço</CardTitle>
          </CardHeader>
          <CardContent>
            {barberServicesQuery.isLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : barberServicesQuery.error ? (
              <Alert variant="destructive" role="alert">
                {barberServicesQuery.error.message}
              </Alert>
            ) : services.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Este barbeiro não possui serviços habilitados no momento.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {services.map((svc) => {
                  const active = svc.id === selectedServiceId;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedServiceId(svc.id);
                        setSelectedTime("");
                        createAppointment.reset();
                      }}
                      className={cn(
                        "min-h-11 rounded-lg border px-4 py-3 text-left transition-colors",
                        active
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background hover:border-primary/50",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{svc.name}</span>
                        <span className="text-primary font-mono text-sm font-semibold">
                          {formatCurrencyBRL(svc.price)}
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1 inline-flex items-center gap-1 font-mono text-xs">
                        <Clock className="size-3.5" strokeWidth={1.5} />
                        {svc.duration_minutes} min
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      {selectedBarberId && selectedServiceId ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              3. Escolha a data e o horário
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="booking-date">Data do atendimento</Label>
              <Input
                id="booking-date"
                type="date"
                min={today}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTime("");
                  createAppointment.reset();
                }}
              />
            </div>

            {availabilityQuery.isLoading ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            ) : availabilityQuery.error ? (
              <Alert variant="destructive" role="alert">
                {availabilityQuery.error.message}
              </Alert>
            ) : slots.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Nenhum horário livre para esta data. Tente outro dia.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {slots.map((slot) => {
                  const active = slot.start_time === selectedTime;
                  return (
                    <button
                      key={slot.start_time}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedTime(slot.start_time);
                        createAppointment.reset();
                      }}
                      className={cn(
                        "min-h-11 rounded-md border px-3 py-2 font-mono text-sm transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground font-semibold"
                          : "border-border bg-background hover:border-primary/50",
                      )}
                    >
                      {formatTimeBR(slot.start_time)}
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      {selectedBarber && selectedService && selectedDate && selectedTime ? (
        <BookingReviewCard
          barberName={selectedBarber.full_name}
          serviceName={selectedService.name}
          servicePrice={selectedService.price}
          date={selectedDate}
          time={selectedTime}
          notes={notes}
          onNotesChange={setNotes}
          isAuthenticated={Boolean(sessionQuery.data?.authenticated)}
          isSlotUnavailable={isSlotUnavailable}
          isPending={createAppointment.isPending}
          error={createAppointment.error}
          returnPath={returnPath}
          onConfirm={handleConfirm}
          onReloadSlots={() => {
            setSelectedTime("");
            createAppointment.reset();
            void availabilityQuery.refetch();
          }}
        />
      ) : null}
    </div>
  );
}
