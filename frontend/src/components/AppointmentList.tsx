import { useUpdateAppointmentStatus } from '../api/hooks';
import { ApiError } from '../api/client';
import type { Appointment, Doctor } from '../common/types';
import { APPOINTMENT_STATUSES } from '../common/constants';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/common/ui/table';
import { Button } from '@/common/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/ui/select';

function StatusControl({ appointment }: { appointment: Appointment }) {
  const updateStatus = useUpdateAppointmentStatus();

  return (
    <div className="flex flex-col gap-1">
      <label>
        <span className="sr-only">Status for {appointment.patientName}</span>
        <Select
          value={appointment.status}
          disabled={updateStatus.isPending}
          onValueChange={(value) =>
            updateStatus.mutate({
              id: appointment.id,
              status: value as Appointment['status'],
            })
          }
        >
          <SelectTrigger size="sm" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {APPOINTMENT_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s.replace('_', ' ')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      {updateStatus.isError && (
        <span role="alert" className="text-sm text-destructive">
          {updateStatus.error instanceof ApiError
            ? updateStatus.error.message
            : 'Could not update status.'}
        </span>
      )}
    </div>
  );
}

export function AppointmentList({
  appointments,
  doctors,
  onViewScan,
}: {
  appointments: Appointment[];
  doctors: Doctor[];
  onViewScan: (appointmentId: string) => void;
}) {
  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? 'Unknown';

  if (appointments.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-4 text-center text-muted-foreground">
        No appointments match these filters.
      </p>
    );
  }

  return (
    <Table>
      <TableCaption className="sr-only">Appointments</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Time</TableHead>
          <TableHead>Patient</TableHead>
          <TableHead>Doctor</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Scan</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.map((appointment) => (
          <TableRow key={appointment.id}>
            <TableCell>
              {new Date(appointment.startsAt).toLocaleString(undefined, {
                hour: '2-digit',
                minute: '2-digit',
                month: 'short',
                day: 'numeric',
              })}{' '}
              · {appointment.durationMinutes} min
            </TableCell>
            <TableCell>{appointment.patientName}</TableCell>
            <TableCell>{doctorName(appointment.doctorId)}</TableCell>
            <TableCell>{appointment.reason ?? '—'}</TableCell>
            <TableCell>
              <StatusControl appointment={appointment} />
            </TableCell>
            <TableCell>
              {appointment.hasImagingStudy ? (
                <Button type="button" variant="outline" size="sm" onClick={() => onViewScan(appointment.id)}>
                  View scan
                </Button>
              ) : (
                <span className="sr-only">No scan</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
