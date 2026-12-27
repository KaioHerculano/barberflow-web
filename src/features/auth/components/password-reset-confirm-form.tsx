"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { applyFieldErrors } from "@/features/auth/api/auth-api";
import {
  AuthSubmitButton,
  AuthTextField,
} from "@/features/auth/components/auth-shell";
import { usePasswordResetConfirm } from "@/features/auth/hooks/use-auth";
import {
  passwordResetConfirmSchema,
  type PasswordResetConfirmInput,
} from "@/features/auth/schemas/auth-schemas";
import { Alert } from "@/shared/ui/alert";

interface PasswordResetConfirmFormProps {
  readonly initialUid?: string | undefined;
  readonly initialToken?: string | undefined;
}

const CONFIRM_FIELDS = [
  "uidb64",
  "token",
  "new_password",
  "new_password_confirmation",
] as const;

export function PasswordResetConfirmForm({
  initialUid = "",
  initialToken = "",
}: PasswordResetConfirmFormProps) {
  const router = useRouter();
  const mutation = usePasswordResetConfirm();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PasswordResetConfirmInput>({
    resolver: zodResolver(passwordResetConfirmSchema),
    defaultValues: {
      uidb64: initialUid,
      token: initialToken,
      new_password: "",
      new_password_confirmation: "",
    },
  });

  const onSubmit = (values: PasswordResetConfirmInput) => {
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success("Senha redefinida com sucesso.");
        router.push("/login?reset=1");
      },
      onError: (err) => applyFieldErrors(err, setError, CONFIRM_FIELDS),
    });
  };

  const hasPrefilledTokens = Boolean(initialUid && initialToken);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {mutation.error ? (
        <Alert variant="destructive" role="alert">
          {mutation.error.message}
        </Alert>
      ) : null}

      {!hasPrefilledTokens ? (
        <>
          <AuthTextField
            id="confirm-uid"
            label="Código de usuário (uid)"
            className="font-mono text-xs"
            error={errors.uidb64?.message}
            required
            registration={register("uidb64")}
          />
          <AuthTextField
            id="confirm-token"
            label="Token de recuperação"
            className="font-mono text-xs"
            error={errors.token?.message}
            required
            registration={register("token")}
          />
        </>
      ) : null}

      <AuthTextField
        id="confirm-new-password"
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        hint="Mínimo de 8 caracteres."
        error={errors.new_password?.message}
        required
        registration={register("new_password")}
      />

      <AuthTextField
        id="confirm-new-password-repeat"
        label="Confirmar nova senha"
        type="password"
        autoComplete="new-password"
        error={errors.new_password_confirmation?.message}
        required
        registration={register("new_password_confirmation")}
      />

      <AuthSubmitButton
        isPending={mutation.isPending}
        label="Redefinir senha"
        pendingLabel="Salvando..."
      />
    </form>
  );
}
