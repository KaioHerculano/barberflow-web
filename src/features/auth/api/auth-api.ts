import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { apiClient, unwrapApiResult } from "@/shared/api/client";
import {
  isApiClientError,
  normalizeApiError,
} from "@/shared/api/error-normalizer";
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE } from "@/shared/auth/csrf";
import type {
  CustomerRegisterInput,
  LoginInput,
  OwnerRegisterInput,
} from "@/features/auth/schemas/auth-schemas";

export async function loginWithPassword(
  input: LoginInput,
): Promise<{ readonly authenticated: boolean }> {
  const url =
    typeof window !== "undefined"
      ? new URL("/api/auth/login", window.location.origin).toString()
      : "/api/auth/login";

  const response = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE,
    },
    body: JSON.stringify(input),
  });

  let parsedBody: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      parsedBody = JSON.parse(text) as unknown;
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    const requestId = response.headers.get("x-request-id") ?? undefined;
    throw normalizeApiError(response.status, parsedBody, requestId);
  }

  return parsedBody as { readonly authenticated: boolean };
}

export function registerCustomer(input: CustomerRegisterInput) {
  const phone = input.phone?.trim();
  return unwrapApiResult(
    apiClient.POST("/api/v1/accounts/register/customer/", {
      body: {
        full_name: input.full_name,
        email: input.email,
        password: input.password,
        password_confirmation: input.password_confirmation,
        ...(phone ? { phone } : {}),
      },
    }),
  );
}

export function registerOwner(input: OwnerRegisterInput) {
  return unwrapApiResult(
    apiClient.POST("/api/v1/accounts/register/owner/", {
      body: {
        company_name: input.company_name,
        company_slug: input.company_slug,
        full_name: input.full_name,
        email: input.email,
        password: input.password,
      },
    }),
  );
}

export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  allowedFields: readonly (keyof T & string)[],
): void {
  if (!isApiClientError(error)) return;
  const allowed = new Set<string>(allowedFields);
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    if (allowed.has(field)) {
      setError(field as Path<T>, { type: "server", message });
    }
  }
}
