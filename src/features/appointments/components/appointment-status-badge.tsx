import {
  APPOINTMENT_STATUS_META,
  type AppointmentStatus,
} from "@/features/appointments/api/appointments-api";
import { Badge } from "@/shared/ui/badge";

interface AppointmentStatusBadgeProps {
  readonly status: AppointmentStatus;
}

export function AppointmentStatusBadge({
  status,
}: AppointmentStatusBadgeProps) {
  const meta = APPOINTMENT_STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
