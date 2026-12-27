"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { applyFieldErrors } from "@/features/auth/api/auth-api";
import {
  AuthSubmitButton,
  AuthTextField,
} from "@/features/auth/components/auth-shell";
import {
  useCurrentUser,
  useUpdateProfile,
} from "@/features/auth/hooks/use-auth";
import {
  profileUpdateSchema,
  type ProfileUpdateInput,
} from "@/features/auth/schemas/auth-schemas";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { FormField } from "@/shared/ui/form-field";
import { Input } from "@/shared/ui/input";
import { Skeleton } from "@/shared/ui/skeleton";

const PROFILE_FIELDS = ["full_name", "phone"] as const;

export function ProfileForm() {
  const { data, isLoading, error: sessionError } = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: { full_name: "", phone: "" },
  });

  useEffect(() => {
    if (data?.authenticated && data.user) {
      reset({ full_name: data.user.full_name, phone: data.user.phone ?? "" });
    }
  }, [data, reset]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-32" />
        </CardContent>
      </Card>
    );
  }

  if (sessionError) {
    return (
      <Alert variant="destructive" role="alert">
        {sessionError.message}
      </Alert>
    );
  }

  if (!data?.authenticated || !data.user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sessão necessária</CardTitle>
          <CardDescription>
            Faça login para visualizar e editar os dados da sua conta.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login?next=/profile">Ir para o login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const onSubmit = (values: ProfileUpdateInput) => {
    updateProfile.mutate(values, {
      onSuccess: () => toast.success("Perfil atualizado com sucesso."),
      onError: (err) => applyFieldErrors(err, setError, PROFILE_FIELDS),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dados da conta</CardTitle>
        <CardDescription>
          Mantenha seu nome e telefone atualizados para agilizar seus
          agendamentos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          {updateProfile.error ? (
            <Alert variant="destructive" role="alert">
              {updateProfile.error.message}
            </Alert>
          ) : null}

          <FormField id="profile-email" label="E-mail">
            {(aria) => (
              <Input
                {...aria}
                type="email"
                value={data.user?.email ?? ""}
                disabled
                readOnly
              />
            )}
          </FormField>

          <AuthTextField
            id="profile-full-name"
            label="Nome completo"
            autoComplete="name"
            error={errors.full_name?.message}
            required
            registration={register("full_name")}
          />

          <AuthTextField
            id="profile-phone"
            label="Telefone"
            type="tel"
            autoComplete="tel"
            placeholder="(11) 99999-9999"
            error={errors.phone?.message}
            registration={register("phone")}
          />

          <div className="pt-2">
            <AuthSubmitButton
              isPending={updateProfile.isPending}
              label="Salvar alterações"
              pendingLabel="Salvando..."
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
