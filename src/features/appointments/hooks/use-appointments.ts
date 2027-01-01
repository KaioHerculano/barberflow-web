"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelAppointment,
  fetchAppointmentDetail,
  fetchAppointments,
  rescheduleAppointment,
  type AppointmentRescheduleInput,
} from "@/features/appointments/api/appointments-api";
import { bookingKeys } from "@/features/booking/hooks/use-booking";

export const appointmentKeys = {
  root: (slug: string) => ["appointments", slug] as const,
  list: (slug: string) => ["appointments", slug, "list"] as const,
  detail: (slug: string, id: string) =>
    ["appointments", slug, "detail", id] as const,
};

export const useAppointments = (companySlug: string) =>
  useQuery({
    queryKey: appointmentKeys.list(companySlug),
    queryFn: () => fetchAppointments(companySlug),
    enabled: Boolean(companySlug),
  });

export const useAppointmentDetail = (
  companySlug: string,
  appointmentId: string,
) =>
  useQuery({
    queryKey: appointmentKeys.detail(companySlug, appointmentId),
    queryFn: () => fetchAppointmentDetail(companySlug, appointmentId),
    enabled: Boolean(companySlug && appointmentId),
  });

function useAppointmentAction<TVars>(
  companySlug: string,
  appointmentId: string,
  mutationFn: (vars: TVars) => Promise<unknown>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: appointmentKeys.list(companySlug) }),
        qc.invalidateQueries({
          queryKey: appointmentKeys.detail(companySlug, appointmentId),
        }),
        qc.invalidateQueries({
          queryKey: bookingKeys.availabilityRoot(companySlug),
        }),
      ]),
  });
}

export const useCancelAppointment = (slug: string, id: string) =>
  useAppointmentAction<void>(slug, id, () => cancelAppointment(slug, id));

export const useRescheduleAppointment = (slug: string, id: string) =>
  useAppointmentAction<AppointmentRescheduleInput>(slug, id, (body) =>
    rescheduleAppointment(slug, id, body),
  );
