import { useState, type FormEvent } from 'react';
import { useCreateAppointment } from '../api/hooks';
import { ApiError } from '../api/client';
import type { AppointmentFormState, Doctor } from '../common/types';
import { EMPTY_APPOINTMENT_FORM } from '../common/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/common/ui/card';
import { Label } from '@/common/ui/label';
import { Input } from '@/common/ui/input';
import { Button } from '@/common/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/ui/select';
import { cn } from '@/common/lib/utils';

export function AppointmentForm({ doctors }: { doctors: Doctor[] }) {
  const [form, setForm] = useState<AppointmentFormState>(EMPTY_APPOINTMENT_FORM);
  const createAppointment = useCreateAppointment();

  function update<K extends keyof AppointmentFormState>(key: K, value: AppointmentFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await createAppointment.mutateAsync({
        patientName: form.patientName,
        doctorId: form.doctorId,
        startsAt: `${form.startsAt}:00.000Z`,
        durationMinutes: Number(form.durationMinutes),
        reason: form.reason || undefined,
      });
      setForm(EMPTY_APPOINTMENT_FORM);
    } catch {
      // Error state is derived from createAppointment.error below;
      // form values are intentionally left untouched so the user can fix and resubmit.
    }
  }

  const error = createAppointment.error;
  const isConflict = error instanceof ApiError && error.code === 'APPOINTMENT_CONFLICT';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create appointment</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="flex max-w-md flex-col gap-3" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="form-patient-name">Patient name</Label>
            <Input
              id="form-patient-name"
              required
              type="text"
              value={form.patientName}
              onChange={(e) => update('patientName', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="form-doctor">Doctor</Label>
            <Select required value={form.doctorId} onValueChange={(value) => update('doctorId', value)}>
              <SelectTrigger id="form-doctor" className="w-full">
                <SelectValue placeholder="Select a doctor" />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="form-starts-at">Starts at</Label>
            <Input
              id="form-starts-at"
              required
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => update('startsAt', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="form-duration">Duration (minutes)</Label>
            <Input
              id="form-duration"
              required
              type="number"
              min={1}
              step={1}
              value={form.durationMinutes}
              onChange={(e) => update('durationMinutes', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="form-reason">Reason</Label>
            <Input
              id="form-reason"
              type="text"
              value={form.reason}
              onChange={(e) => update('reason', e.target.value)}
            />
          </div>

          <Button type="submit" disabled={createAppointment.isPending}>
            {createAppointment.isPending ? 'Creating…' : 'Create appointment'}
          </Button>

          {error && (
            <p
              role="alert"
              className={cn(
                'text-sm text-destructive',
                isConflict && 'rounded-md border border-destructive p-2',
              )}
            >
              {isConflict
                ? `Scheduling conflict: ${error.message} Pick a different time or doctor — your entries above are unchanged.`
                : error instanceof ApiError
                  ? error.message
                  : 'Something went wrong. Please try again.'}
            </p>
          )}
          {createAppointment.isSuccess && !error && (
            <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">
              Appointment created.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
