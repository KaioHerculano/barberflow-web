import type { Metadata } from "next";
import { AppointmentsListView } from "@/features/appointments/components/appointments-list-view";

export const metadata: Metadata = {
  title: "Meus Agendamentos | BarberFlow",
};

export default async function AppointmentsPage({
  params,
}: {
  readonly params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  return <AppointmentsListView companySlug={companySlug} />;
}
