import { AppointmentStatus } from '../enums/appointment-status.enum';

export interface TimeRange {
  startsAt: Date;
  durationMinutes: number;
  status: AppointmentStatus;
}

// Half-open interval [start, end): an appointment ending at 10:30 does not
// overlap one starting at 10:30. Mirrors the DB's tstzrange '[)' semantics.
export function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  const aStart = a.startsAt.getTime();
  const aEnd = aStart + a.durationMinutes * 60_000;
  const bStart = b.startsAt.getTime();
  const bEnd = bStart + b.durationMinutes * 60_000;
  return aStart < bEnd && bStart < aEnd;
}

export function hasConflict(existing: TimeRange[], candidate: TimeRange): boolean {
  return existing
    .filter((a) => a.status !== AppointmentStatus.CANCELLED)
    .some((a) => rangesOverlap(a, candidate));
}
