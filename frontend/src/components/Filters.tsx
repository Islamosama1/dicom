import type { AppointmentFilters, AppointmentStatus, Doctor } from '../common/types';
import { ALL_DOCTORS_VALUE, ALL_STATUSES_VALUE, APPOINTMENT_STATUSES } from '../common/constants';
import { Card, CardContent } from '@/common/ui/card';
import { Label } from '@/common/ui/label';
import { Input } from '@/common/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/common/ui/select';

export function Filters({
  filters,
  onChange,
  doctors,
}: {
  filters: AppointmentFilters;
  onChange: (filters: AppointmentFilters) => void;
  doctors: Doctor[];
}) {
  return (
    <Card>
      <CardContent>
        <fieldset className="flex flex-wrap gap-4">
          <legend className="mb-2 text-sm font-medium">Filters</legend>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filter-date">Date</Label>
            <Input
              id="filter-date"
              type="date"
              value={filters.date ?? ''}
              onChange={(e) => onChange({ ...filters, date: e.target.value || undefined })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filter-doctor">Doctor</Label>
            <Select
              value={filters.doctorId ?? ALL_DOCTORS_VALUE}
              onValueChange={(value) =>
                onChange({ ...filters, doctorId: value === ALL_DOCTORS_VALUE ? undefined : value })
              }
            >
              <SelectTrigger id="filter-doctor" className="w-48">
                <SelectValue placeholder="All doctors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_DOCTORS_VALUE}>All doctors</SelectItem>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filter-status">Status</Label>
            <Select
              value={filters.status ?? ALL_STATUSES_VALUE}
              onValueChange={(value) =>
                onChange({
                  ...filters,
                  status: value === ALL_STATUSES_VALUE ? undefined : (value as AppointmentStatus),
                })
              }
            >
              <SelectTrigger id="filter-status" className="w-48">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_STATUSES_VALUE}>All statuses</SelectItem>
                {APPOINTMENT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.replace('_', ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </fieldset>
      </CardContent>
    </Card>
  );
}
