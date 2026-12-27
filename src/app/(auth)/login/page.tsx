import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { sanitizeNextPath } from "@/features/auth/lib/redirect";

export const metadata: Metadata = {
  title: "Entrar | Fenix BarberShop",
};

interface LoginPageProps {
  readonly searchParams: Promise<{
    next?: string;
    registered?: string;
    reset?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);
  const notice =
    params.registered === "1"
      ? "Cadastro realizado com sucesso. Entre com suas credenciais."
      : params.reset === "1"
        ? "Senha redefinida com sucesso. Entre com sua nova senha."
        : undefined;

  return (
    <AuthShell
      eyebrow="Acesso à plataforma"
      title="Entrar na conta"
      subtitle="Acesse seus agendamentos, histórico de pontos ou painel da barbearia."
      footer={
        <div className="space-y-2">
          <p>
            Novo por aqui?{" "}
            <Link
              href="/register/customer"
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Criar conta de cliente
            </Link>
          </p>
          <p>
            Tem uma barbearia?{" "}
            <Link
              href="/register/owner"
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Cadastrar barbearia
            </Link>
          </p>
        </div>
      }
    >
      <LoginForm nextPath={nextPath} notice={notice} />
    </AuthShell>
  );
}
