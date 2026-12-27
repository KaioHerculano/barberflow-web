"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  AuthSubmitButton,
  AuthTextField,
} from "@/features/auth/components/auth-shell";
import { usePasswordResetRequest } from "@/features/auth/hooks/use-auth";
import {
  passwordResetRequestSchema,
  type PasswordResetRequestInput,
} from "@/features/auth/schemas/auth-schemas";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";

export function PasswordResetForm() {
  const mutation = usePasswordResetRequest();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordResetRequestInput>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: "" },
  });

  if (mutation.isSuccess) {
    return (
      <div className="space-y-4">
        <Alert variant="success">
          Se existir uma conta associada a este e-mail, enviaremos as instruções
          de recuperação.
        </Alert>
        <Button variant="secondary" className="w-full" asChild>
          <Link href="/login">Voltar para o login</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
      className="space-y-4"
      noValidate
    >
      {mutation.error ? (
        <Alert variant="destructive" role="alert">
          {mutation.error.message}
        </Alert>
      ) : null}

      <AuthTextField
        id="reset-email"
        label="E-mail da conta"
        type="email"
        autoComplete="email"
        placeholder="voce@exemplo.com"
        error={errors.email?.message}
        required
        registration={register("email")}
      />

      <AuthSubmitButton
        isPending={mutation.isPending}
        label="Enviar instruções"
        pendingLabel="Enviando..."
      />
    </form>
  );
}
