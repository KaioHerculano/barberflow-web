import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, "Informe seu e-mail.")
  .email("Informe um e-mail válido.");

const passwordField = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres.");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Informe sua senha."),
});

export const customerRegisterSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo.")
      .max(255, "Nome muito longo."),
    email: emailField,
    phone: z
      .string()
      .trim()
      .max(20, "Telefone deve ter no máximo 20 caracteres.")
      .optional(),
    password: passwordField,
    password_confirmation: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "As senhas não coincidem.",
    path: ["password_confirmation"],
  });

export const ownerRegisterSchema = z
  .object({
    company_name: z
      .string()
      .trim()
      .min(2, "Informe o nome da barbearia.")
      .max(255, "Nome da barbearia muito longo."),
    company_slug: z
      .string()
      .trim()
      .min(2, "Informe o identificador da barbearia.")
      .max(100, "Identificador deve ter no máximo 100 caracteres.")
      .regex(
        /^[-a-zA-Z0-9_]+$/,
        "Use apenas letras, números, hífen (-) ou underscore (_).",
      ),
    full_name: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo.")
      .max(255, "Nome muito longo."),
    email: emailField,
    password: passwordField,
    password_confirmation: z.string().min(1, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "As senhas não coincidem.",
    path: ["password_confirmation"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type OwnerRegisterInput = z.infer<typeof ownerRegisterSchema>;
