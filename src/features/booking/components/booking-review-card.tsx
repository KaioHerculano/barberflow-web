import { Calendar, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { isApiClientError } from "@/shared/api/error-normalizer";
import {
  formatCurrencyBRL,
  formatDateBR,
  formatTimeBR,
} from "@/shared/lib/formatters";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

interface BookingReviewCardProps {
  readonly barberName: string;
  readonly serviceName: string;
  readonly servicePrice: string;
  readonly date: string;
  readonly time: string;
  readonly notes: string;
  readonly onNotesChange: (value: string) => void;
  readonly isAuthenticated: boolean;
  readonly isSlotUnavailable: boolean;
  readonly isPending: boolean;
  readonly error: Error | null;
  readonly returnPath: string;
  readonly onConfirm: () => void;
  readonly onReloadSlots: () => void;
}

export function BookingReviewCard({
  barberName,
  serviceName,
  servicePrice,
  date,
  time,
  notes,
  onNotesChange,
  isAuthenticated,
  isSlotUnavailable,
  isPending,
  error,
  returnPath,
  onConfirm,
  onReloadSlots,
}: BookingReviewCardProps) {
  const isConflict = isApiClientError(error) && error.status === 409;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">4. Revisão e confirmação</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-border bg-background space-y-1.5 rounded-lg border p-4 text-sm">
          <p>
            <span className="text-muted-foreground">Barbeiro: </span>
            <span className="font-medium">{barberName}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Serviço: </span>
            <span className="font-medium">
              {serviceName} ({formatCurrencyBRL(servicePrice)})
            </span>
          </p>
          <p className="font-mono">
            <span className="text-muted-foreground font-sans">Quando: </span>
            {formatDateBR(date)} às {formatTimeBR(time)}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="booking-notes">Observações (opcional)</Label>
          <Input
            id="booking-notes"
            maxLength={240}
            placeholder="Alguma preferência para o corte?"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
          />
        </div>

        {isSlotUnavailable ? (
          <Alert variant="warning" role="alert">
            O horário selecionado não está mais disponível. Escolha outro
            horário acima.
          </Alert>
        ) : null}

        {error ? (
          isConflict ? (
            <Alert variant="warning" role="alert" className="space-y-3">
              <p>
                Este horário acabou de ser ocupado. Atualize os horários para
                escolher outro.
              </p>
              <Button variant="secondary" size="sm" onClick={onReloadSlots}>
                <RefreshCw className="size-4" strokeWidth={1.5} />
                <span>Recarregar horários</span>
              </Button>
            </Alert>
          ) : (
            <Alert variant="destructive" role="alert">
              {error.message}
            </Alert>
          )
        ) : null}

        {!isAuthenticated ? (
          <div className="space-y-3">
            <Alert variant="default">
              Faça login para confirmar seu agendamento — sua seleção será
              preservada.
            </Alert>
            <Button className="w-full" asChild>
              <Link href={`/login?next=${encodeURIComponent(returnPath)}`}>
                <Calendar className="size-4" strokeWidth={1.5} />
                <span>Entrar para confirmar</span>
              </Link>
            </Button>
          </div>
        ) : (
          <Button
            className="w-full"
            disabled={isPending || isSlotUnavailable}
            onClick={onConfirm}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
            ) : (
              <Calendar className="size-4" strokeWidth={1.5} />
            )}
            <span>
              {isPending ? "Confirmando..." : "Confirmar agendamento"}
            </span>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
