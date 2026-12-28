import type { components } from "@/generated/openapi";
import { apiClient, unwrapApiResult } from "@/shared/api/client";

export type ServiceItem = components["schemas"]["Service"];
export type BarberItem = components["schemas"]["Barber"];
export type WorkingHourItem = components["schemas"]["WorkingHour"];

export const WEEKDAY_LABELS: Readonly<Record<number, string>> = {
  0: "Segunda-feira",
  1: "Terça-feira",
  2: "Quarta-feira",
  3: "Quinta-feira",
  4: "Sexta-feira",
  5: "Sábado",
  6: "Domingo",
};

export function formatCompanySlugTitle(slug: string): string {
  return slug
    .trim()
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function fetchCompanyServices(
  companySlug: string,
): Promise<ServiceItem[]> {
  return unwrapApiResult(
    apiClient.GET("/api/v1/companies/{company_slug}/services/", {
      params: { path: { company_slug: companySlug } },
    }),
  );
}

export function fetchCompanyBarbers(
  companySlug: string,
): Promise<BarberItem[]> {
  return unwrapApiResult(
    apiClient.GET("/api/v1/companies/{company_slug}/barbers/", {
      params: { path: { company_slug: companySlug } },
    }),
  );
}

export function fetchBarberServices(
  companySlug: string,
  barberId: string,
): Promise<ServiceItem[]> {
  return unwrapApiResult(
    apiClient.GET(
      "/api/v1/companies/{company_slug}/barbers/{barber_id}/services/",
      {
        params: { path: { company_slug: companySlug, barber_id: barberId } },
      },
    ),
  );
}

export function fetchCompanyWorkingHours(
  companySlug: string,
): Promise<WorkingHourItem[]> {
  return unwrapApiResult(
    apiClient.GET("/api/v1/companies/{company_slug}/working-hours/", {
      params: { path: { company_slug: companySlug } },
    }),
  );
}
