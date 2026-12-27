import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { components } from "@/generated/openapi";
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
  PasswordResetConfirmInput,
  PasswordResetRequestInput,
  ProfileUpdateInput,
} from "@/features/auth/schemas/auth-schemas";

export type UserMe = components["schemas"]["UserMe"];

export interface SessionData {
  readonly authenticated: boolean;
  readonly user: UserMe | null;
}

async function bffJsonRequest<T>(
  url: string,
  options: { readonly method: "GET" | "POST"; readonly body?: unknown },
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.method === "POST") {
    headers["Content-Type"] = "application/json";
    headers[CSRF_HEADER_NAME] = CSRF_HEADER_VALUE;
  }

  const resolvedUrl =
    typeof window !== "undefined" && url.startsWith("/")
      ? new URL(url, window.location.origin).toString()
      : url;

  const response = await fetch(resolvedUrl, {
    method: options.method,
    credentials: "same-origin",
    headers,
    ...(options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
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

  return parsedBody as T;
}

export function fetchSession(): Promise<SessionData> {
  return bffJsonRequest<SessionData>("/api/auth/session", { method: "GET" });
}

export function loginWithPassword(
  input: LoginInput,
): Promise<{ readonly authenticated: boolean }> {
  return bffJsonRequest<{ readonly authenticated: boolean }>(
    "/api/auth/login",
    { method: "POST", body: input },
  );
}

export function logoutSession(): Promise<{ readonly authenticated: boolean }> {
  return bffJsonRequest<{ readonly authenticated: boolean }>(
    "/api/auth/logout",
    { method: "POST", body: {} },
  );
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

export function requestPasswordReset(input: PasswordResetRequestInput) {
  return unwrapApiResult(
    apiClient.POST("/api/v1/accounts/password-reset/", { body: input }),
  );
}

export function confirmPasswordReset(input: PasswordResetConfirmInput) {
  return unwrapApiResult(
    apiClient.POST("/api/v1/accounts/password-reset/confirm/", { body: input }),
  );
}

export function updateProfile(input: ProfileUpdateInput): Promise<UserMe> {
  const phone = input.phone?.trim();
  return unwrapApiResult(
    apiClient.PATCH("/api/v1/accounts/me/", {
      body: {
        full_name: input.full_name,
        phone: phone || null,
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
