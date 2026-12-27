"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchBarberServices,
  fetchCompanyBarbers,
  fetchCompanyServices,
  fetchCompanyWorkingHours,
} from "@/features/catalog/api/catalog-api";

export const catalogKeys = {
  services: (slug: string) => ["catalog", slug, "services"] as const,
  barbers: (slug: string) => ["catalog", slug, "barbers"] as const,
  barberServices: (slug: string, barberId: string) =>
    ["catalog", slug, "barbers", barberId, "services"] as const,
  workingHours: (slug: string) => ["catalog", slug, "working-hours"] as const,
};

export function useCompanyServices(companySlug: string) {
  return useQuery({
    queryKey: catalogKeys.services(companySlug),
    queryFn: () => fetchCompanyServices(companySlug),
    enabled: Boolean(companySlug),
  });
}

export function useCompanyBarbers(companySlug: string) {
  return useQuery({
    queryKey: catalogKeys.barbers(companySlug),
    queryFn: () => fetchCompanyBarbers(companySlug),
    enabled: Boolean(companySlug),
  });
}

export function useBarberServices(
  companySlug: string,
  barberId: string | null,
) {
  return useQuery({
    queryKey: catalogKeys.barberServices(companySlug, barberId ?? ""),
    queryFn: () => fetchBarberServices(companySlug, barberId ?? ""),
    enabled: Boolean(companySlug && barberId),
  });
}

export function useCompanyWorkingHours(companySlug: string) {
  return useQuery({
    queryKey: catalogKeys.workingHours(companySlug),
    queryFn: () => fetchCompanyWorkingHours(companySlug),
    enabled: Boolean(companySlug),
  });
}
