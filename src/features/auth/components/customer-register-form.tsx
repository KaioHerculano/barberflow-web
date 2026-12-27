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
import { useRegisterCustomer } from "@/features/auth/hooks/use-auth";
import {
  customerRegisterSchema,
  type CustomerRegisterInput,
} from "@/features/auth/schemas/auth-schemas";
import { isApiClientError } from "@/shared/api/error-normalizer";
import { Alert } from "@/shared/ui/alert";

const CUSTOMER_FIELDS = [
  "full_name",
  "email",
  "phone",
  "password",
  "password_confirmation",
] as const;

const FIELDS = [
  {
    name: "full_name",
    label: "Nome completo",
    autoComplete: "name",
    placeholder: "João Silva",
    required: true,
  },
  {
    name: "email",
    label: "E-mail",
    type: "email",
    autoComplete: "email",
    placeholder: "joao@exemplo.com",
    required: true,
  },
  {
    name: "phone",
    label: "Telefone",
    type: "tel",
    autoComplete: "tel",
    placeholder: "(11) 99999-9999",
    hint: "Opcional — usado para lembretes.",
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "new-password",
    hint: "Mínimo de 8 caracteres.",
    required: true,
  },
  {
    name: "password_confirmation",
    label: "Confirmar senha",
    type: "password",
    autoComplete: "new-password",
    required: true,
  },
] as const;

export function CustomerRegisterForm() {
  const router = useRouter();
  const registerMutation = useRegisterCustomer();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CustomerRegisterInput>({
    resolver: zodResolver(customerRegisterSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      password: "",
      password_confirmation: "",
    },
  });

  const onSubmit = (values: CustomerRegisterInput) => {
    registerMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Conta criada com sucesso. Faça login para continuar.");
        router.push("/login?registered=1");
      },
      onError: (err) => applyFieldErrors(err, setError, CUSTOMER_FIELDS),
    });
  };

  const errorMessage = registerMutation.error
    ? isApiClientError(registerMutation.error) &&
      registerMutation.error.status === 409
      ? "Já existe uma conta cadastrada com este e-mail."
      : registerMutation.error.message
    : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {errorMessage ? (
        <Alert variant="destructive" role="alert">
          {errorMessage}
        </Alert>
      ) : null}

      {FIELDS.map((f) => (
        <AuthTextField
          key={f.name}
          id={`customer-${f.name}`}
          label={f.label}
          type={"type" in f ? f.type : "text"}
          autoComplete={f.autoComplete}
          placeholder={"placeholder" in f ? f.placeholder : undefined}
          hint={"hint" in f ? f.hint : undefined}
          error={errors[f.name]?.message}
          required={"required" in f ? f.required : undefined}
          registration={register(f.name)}
        />
      ))}

      <AuthSubmitButton
        isPending={registerMutation.isPending}
        label="Criar conta"
        pendingLabel="Criando conta..."
      />
    </form>
  );
}
