import type { components } from "@/generated/openapi";
import { apiClient, unwrapApiResult } from "@/shared/api/client";
import type { BadgeProps } from "@/shared/ui/badge";

export type AppointmentItem = components["schemas"]["Appointment"];
export type AppointmentStatus = components["schemas"]["AppointmentStatusEnum"];
export type AppointmentRescheduleInput = Required<
  components["schemas"]["PatchedAppointmentReschedule"]
>;

export const APPOINTMENT_STATUS_META: Record<
  AppointmentStatus,
  {
    readonly label: string;
    readonly variant: NonNullable<BadgeProps["variant"]>;
  }
> = {
  pending: { label: "Pendente", variant: "primary" },
  confirmed: { label: "Confirmado", variant: "success" },
  cancelled: { label: "Cancelado", variant: "destructive" },
  completed: { label: "Concluído", variant: "outline" },
  expired: { label: "Expirado", variant: "default" },
};

export const isAppointmentMutable = (status: AppointmentStatus) =>
  status === "pending" || status === "confirmed";

export function splitAppointments(items: readonly AppointmentItem[]) {
  const key = (i: AppointmentItem) => `${i.appointment_date}T${i.start_time}`;
  const upcoming = items
    .filter((i) => isAppointmentMutable(i.status))
    .sort((a, b) => key(a).localeCompare(key(b)));
  const history = items
    .filter((i) => !isAppointmentMutable(i.status))
    .sort((a, b) => key(b).localeCompare(key(a)));
  return { upcoming, history };
}

export const fetchAppointments = (companySlug: string) =>
  unwrapApiResult(
    apiClient.GET("/api/v1/companies/{company_slug}/appointments/", {
      params: { path: { company_slug: companySlug } },
    }),
  );

export const fetchAppointmentDetail = (
  companySlug: string,
  appointmentId: string,
) =>
  unwrapApiResult(
    apiClient.GET(
      "/api/v1/companies/{company_slug}/appointments/{appointment_id}/",
      {
        params: {
          path: { company_slug: companySlug, appointment_id: appointmentId },
        },
      },
    ),
  );

export const cancelAppointment = (companySlug: string, appointmentId: string) =>
  unwrapApiResult(
    apiClient.PATCH(
      "/api/v1/companies/{company_slug}/appointments/{appointment_id}/cancel/",
      {
        params: {
          path: { company_slug: companySlug, appointment_id: appointmentId },
        },
        body: {},
      },
    ),
  );

export const rescheduleAppointment = (
  companySlug: string,
  appointmentId: string,
  body: AppointmentRescheduleInput,
) =>
  unwrapApiResult(
    apiClient.PATCH(
      "/api/v1/companies/{company_slug}/appointments/{appointment_id}/reschedule/",
      {
        params: {
          path: { company_slug: companySlug, appointment_id: appointmentId },
        },
        body,
      },
    ),
  );
