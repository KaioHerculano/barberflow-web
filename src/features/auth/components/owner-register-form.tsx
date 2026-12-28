"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { applyFieldErrors } from "@/features/auth/api/auth-api";
import {
  AuthSubmitButton,
  AuthTextField,
} from "@/features/auth/components/auth-shell";
import { useRegisterOwner } from "@/features/auth/hooks/use-auth";
import { slugifyCompanyName } from "@/features/auth/lib/redirect";
import {
  ownerRegisterSchema,
  type OwnerRegisterInput,
} from "@/features/auth/schemas/auth-schemas";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { Alert } from "@/shared/ui/alert";

const OWNER_FIELDS = [
  "company_name",
  "company_slug",
  "full_name",
  "email",
  "password",
] as const;

const TAIL_FIELDS = [
  {
    name: "full_name",
    label: "Seu nome completo",
    autoComplete: "name",
    placeholder: "Carlos Mendes",
  },
  {
    name: "email",
    label: "E-mail",
    type: "email",
    autoComplete: "email",
    placeholder: "carlos@barbearia.com",
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "new-password",
    hint: "Mínimo de 8 caracteres.",
  },
  {
    name: "password_confirmation",
    label: "Confirmar senha",
    type: "password",
    autoComplete: "new-password",
  },
] as const;

export function OwnerRegisterForm() {
  const router = useRouter();
  const registerMutation = useRegisterOwner();
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<OwnerRegisterInput>({
    resolver: zodResolver(ownerRegisterSchema),
    defaultValues: {
      company_name: "",
      company_slug: "",
      full_name: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const companyNameReg = register("company_name", {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!slugTouched)
        setValue("company_slug", slugifyCompanyName(event.target.value), {
          shouldValidate: false,
        });
    },
  });
  const companySlugReg = register("company_slug", {
    onChange: () => setSlugTouched(true),
  });

  const onSubmit = (values: OwnerRegisterInput) => {
    registerMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Barbearia criada com sucesso. Faça login para acessar.");
        router.push("/login?registered=1");
      },
      onError: (err) => applyFieldErrors(err, setError, OWNER_FIELDS),
    });
  };

  const errorMessage = registerMutation.error
    ? isApiClientError(registerMutation.error) &&
      registerMutation.error.status === 409
      ? "Já existe uma conta ou barbearia cadastrada com estes dados."
      : registerMutation.error.message
    : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {errorMessage ? (
        <Alert variant="destructive" role="alert">
          {errorMessage}
        </Alert>
      ) : null}

      <AuthTextField
        id="owner-company-name"
        label="Nome da barbearia"
        placeholder="BarberFlow Studio"
        error={errors.company_name?.message}
        required
        registration={companyNameReg}
      />
      <AuthTextField
        id="owner-company-slug"
        label="Identificador na URL (slug)"
        hint="Ex.: barberflow-studio. Usado no link público de agendamento."
        placeholder="barberflow-studio"
        className="font-mono text-xs"
        error={errors.company_slug?.message}
        required
        registration={companySlugReg}
      />

      {TAIL_FIELDS.map((f) => (
        <AuthTextField
          key={f.name}
          id={`owner-${f.name}`}
          label={f.label}
          type={"type" in f ? f.type : "text"}
          autoComplete={f.autoComplete}
          placeholder={"placeholder" in f ? f.placeholder : undefined}
          hint={"hint" in f ? f.hint : undefined}
          error={errors[f.name]?.message}
          required
          registration={register(f.name)}
        />
      ))}

      <AuthSubmitButton
        isPending={registerMutation.isPending}
        label="Criar barbearia"
        pendingLabel="Criando barbearia..."
      />
    </form>
  );
}
