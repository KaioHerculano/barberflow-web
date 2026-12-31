"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAppointment,
  fetchAvailability,
  type AppointmentCreateInput,
  type AvailabilityParams,
} from "@/features/booking/api/booking-api";

export const bookingKeys = {
  availabilityRoot: (slug: string) =>
    ["booking", slug, "availability"] as const,
  availability: ({
    companySlug,
    barberId,
    serviceId,
    date,
  }: AvailabilityParams) =>
    [
      "booking",
      companySlug,
      "availability",
      barberId,
      serviceId,
      date,
    ] as const,
};

export function useAvailability(params: AvailabilityParams) {
  return useQuery({
    queryKey: bookingKeys.availability(params),
    queryFn: () => fetchAvailability(params),
    enabled: Boolean(
      params.companySlug && params.barberId && params.serviceId && params.date,
    ),
    staleTime: 15_000,
  });
}

export function useCreateAppointment(companySlug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AppointmentCreateInput) =>
      createAppointment(companySlug, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: bookingKeys.availabilityRoot(companySlug),
      });
    },
  });
}
