import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { OwnerRegisterForm } from "@/features/auth/components/owner-register-form";

export const metadata: Metadata = {
  title: "Criar Barbearia | Fenix BarberShop",
};

export default function OwnerRegisterPage() {
  return (
    <AuthShell
      eyebrow="Para proprietários"
      title="Criar barbearia"
      subtitle="Configure sua barbearia e comece a receber agendamentos com Pix."
      footer={
        <p>
          Já possui barbearia cadastrada?{" "}
          <Link
            href="/login"
            className="text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <OwnerRegisterForm />
    </AuthShell>
  );
}
