import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { CustomerRegisterForm } from "@/features/auth/components/customer-register-form";

export const metadata: Metadata = {
  title: "Cadastro de Cliente | Fenix BarberShop",
};

export default function CustomerRegisterPage() {
  return (
    <AuthShell
      eyebrow="Conta de cliente"
      title="Criar conta"
      subtitle="Agende horários em segundos e acompanhe seus pontos de fidelidade."
      footer={
        <p>
          Já possui conta?{" "}
          <Link
            href="/login"
            className="text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <CustomerRegisterForm />
    </AuthShell>
  );
}
