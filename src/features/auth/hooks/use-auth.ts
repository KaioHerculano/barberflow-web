"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  confirmPasswordReset,
  fetchSession,
  loginWithPassword,
  logoutSession,
  registerCustomer,
  registerOwner,
  requestPasswordReset,
  updateProfile,
  type SessionData,
} from "@/features/auth/api/auth-api";

export const AUTH_SESSION_QUERY_KEY = ["auth", "session"] as const;

export function useCurrentUser() {
  return useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: fetchSession,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loginWithPassword,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: logoutSession,
    onSuccess: () => {
      queryClient.clear();
      router.push("/login");
      router.refresh();
    },
  });
}

export function useRegisterCustomer() {
  return useMutation({ mutationFn: registerCustomer });
}

export function useRegisterOwner() {
  return useMutation({ mutationFn: registerOwner });
}

export function usePasswordResetRequest() {
  return useMutation({ mutationFn: requestPasswordReset });
}

export function usePasswordResetConfirm() {
  return useMutation({ mutationFn: confirmPasswordReset });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData<SessionData>(AUTH_SESSION_QUERY_KEY, {
        authenticated: true,
        user,
      });
    },
  });
}
