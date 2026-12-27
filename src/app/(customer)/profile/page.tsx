import type { Metadata } from "next";
import { ProfileForm } from "@/features/auth/components/profile-form";

export const metadata: Metadata = {
  title: "Meu Perfil | Fenix BarberShop",
};

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-primary font-mono text-xs tracking-widest uppercase">
          Minha conta
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Perfil do usuário
        </h1>
      </div>

      <ProfileForm />
    </div>
  );
}
