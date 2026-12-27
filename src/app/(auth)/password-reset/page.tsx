import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { PasswordResetForm } from "@/features/auth/components/password-reset-form";

export const metadata: Metadata = {
  title: "Recuperar Senha | Fenix BarberShop",
};

export default function PasswordResetPage() {
  return (
    <AuthShell
      eyebrow="Recuperação de acesso"
      title="Esqueceu sua senha?"
      subtitle="Informe seu e-mail cadastrado para receber as instruções de redefinição."
      footer={
        <p>
          Lembrou a senha?{" "}
          <Link
            href="/login"
            className="text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Voltar para o login
          </Link>
        </p>
      }
    >
      <PasswordResetForm />
    </AuthShell>
  );
}
