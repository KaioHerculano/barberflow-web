import type { Metadata } from "next";
import { AppointmentDetailView } from "@/features/appointments/components/appointment-detail-view";

export const metadata: Metadata = {
  title: "Detalhes do Agendamento | BarberFlow",
};

export default async function AppointmentDetailPage({
  params,
}: {
  readonly params: Promise<{ companySlug: string; appointmentId: string }>;
}) {
  const { companySlug, appointmentId } = await params;
  return (
    <AppointmentDetailView
      companySlug={companySlug}
      appointmentId={appointmentId}
    />
  );
}
