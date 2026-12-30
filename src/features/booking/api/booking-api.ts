import type { components } from "@/generated/openapi";
import { apiClient, unwrapApiResult } from "@/shared/api/client";

export type AvailabilitySlot = components["schemas"]["AvailabilitySlot"];
export type AppointmentItem = components["schemas"]["Appointment"];
export type AppointmentCreateInput = components["schemas"]["AppointmentCreate"];

export interface AvailabilityParams {
  readonly companySlug: string;
  readonly barberId: string;
  readonly serviceId: string;
  readonly date: string;
}

export function fetchAvailability({
  companySlug,
  barberId,
  serviceId,
  date,
}: AvailabilityParams): Promise<AvailabilitySlot[]> {
  return unwrapApiResult(
    apiClient.GET("/api/v1/companies/{company_slug}/scheduling/availability/", {
      params: {
        path: { company_slug: companySlug },
        query: { barber_id: barberId, service_id: serviceId, date },
      },
    }),
  );
}

export async function createAppointment(
  companySlug: string,
  body: AppointmentCreateInput,
): Promise<AppointmentItem> {
  const result = await unwrapApiResult(
    apiClient.POST("/api/v1/companies/{company_slug}/appointments/", {
      params: { path: { company_slug: companySlug } },
      body,
    }),
  );
  const created = Array.isArray(result) ? result[0] : result;
  if (!created) {
    throw new Error("Não foi possível confirmar o agendamento.");
  }
  return created;
}

export function buildBookingReturnPath(
  companySlug: string,
  selection: {
    readonly barber?: string;
    readonly service?: string;
    readonly date?: string;
    readonly time?: string;
  },
): string {
  const params = new URLSearchParams();
  if (selection.barber) params.set("barber", selection.barber);
  if (selection.service) params.set("service", selection.service);
  if (selection.date) params.set("date", selection.date);
  if (selection.time) params.set("time", selection.time);
  const qs = params.toString();
  return qs ? `/${companySlug}/book?${qs}` : `/${companySlug}/book`;
}

const SAO_PAULO_DATE_FMT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getTodayIsoDate(): string {
  const formatted = SAO_PAULO_DATE_FMT.format(new Date());
  if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
    return formatted;
  }
  return new Date().toISOString().slice(0, 10);
}
