"use client";

import { useMutation } from "@tanstack/react-query";
import {
  loginWithPassword,
  registerCustomer,
  registerOwner,
} from "@/features/auth/api/auth-api";

export function useLogin() {
  return useMutation({ mutationFn: loginWithPassword });
}

export function useRegisterCustomer() {
  return useMutation({ mutationFn: registerCustomer });
}

export function useRegisterOwner() {
  return useMutation({ mutationFn: registerOwner });
}
