"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  AuthSubmitButton,
  AuthTextField,
} from "@/features/auth/components/auth-shell";
import { useLogin } from "@/features/auth/hooks/use-auth";
import {
  loginSchema,
  type LoginInput,
} from "@/features/auth/schemas/auth-schemas";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { Alert } from "@/shared/ui/alert";

interface LoginFormProps {
  readonly nextPath: string;
  readonly notice?: string | undefined;
}

export function LoginForm({ nextPath, notice }: LoginFormProps) {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    login.mutate(values, {
      onSuccess: () => {
        router.push(nextPath);
        router.refresh();
      },
    });
  };

  const errorMessage = login.error
    ? isApiClientError(login.error) && login.error.status === 401
      ? "E-mail ou senha inválidos."
      : login.error.message
    : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {notice ? <Alert variant="success">{notice}</Alert> : null}
      {errorMessage ? (
        <Alert variant="destructive" role="alert">
          {errorMessage}
        </Alert>
      ) : null}

      <AuthTextField
        id="login-email"
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="voce@exemplo.com"
        error={errors.email?.message}
        required
        registration={register("email")}
      />

      <AuthTextField
        id="login-password"
        label="Senha"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        error={errors.password?.message}
        required
        registration={register("password")}
      />

      <div className="flex justify-end">
        <Link
          href="/password-reset"
          className="text-primary hover:text-primary/80 text-xs font-medium transition-colors"
        >
          Esqueci minha senha
        </Link>
      </div>

      <AuthSubmitButton
        isPending={login.isPending}
        label="Entrar"
        pendingLabel="Entrando..."
      />
    </form>
  );
}
