import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { PasswordResetConfirmForm } from "@/features/auth/components/password-reset-confirm-form";

export const metadata: Metadata = {
  title: "Redefinir Senha | Fenix BarberShop",
};

interface PasswordResetConfirmPageProps {
  readonly searchParams: Promise<{
    uid?: string;
    uidb64?: string;
    token?: string;
  }>;
}

export default async function PasswordResetConfirmPage({
  searchParams,
}: PasswordResetConfirmPageProps) {
  const params = await searchParams;
  const initialUid = params.uidb64 ?? params.uid;
  const initialToken = params.token;

  return (
    <AuthShell
      eyebrow="Nova senha"
      title="Redefinir senha"
      subtitle="Defina uma nova senha segura para acessar sua conta."
      footer={
        <p>
          <Link
            href="/login"
            className="text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Voltar para o login
          </Link>
        </p>
      }
    >
      <PasswordResetConfirmForm
        initialUid={initialUid}
        initialToken={initialToken}
      />
    </AuthShell>
  );
}
