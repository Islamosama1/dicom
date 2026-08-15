import { DateTime } from 'luxon';
import { badRequest } from './exceptions';

// Converts a clinic-local calendar date (YYYY-MM-DD) into the UTC instant
// range [start, end) that covers that whole day in the given IANA zone.
export function localDateToUtcRange(date: string, timeZone: string): { start: Date; end: Date } {
  const start = DateTime.fromISO(date, { zone: timeZone }).startOf('day');
  if (!start.isValid) {
    throw badRequest('VALIDATION_ERROR', `Invalid date "${date}" for time zone "${timeZone}"`);
  }
  const end = start.plus({ days: 1 });
  return { start: start.toJSDate(), end: end.toJSDate() };
}
