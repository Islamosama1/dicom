import { hasConflict, rangesOverlap } from '../../src/appointments/utils/overlap';
import { AppointmentStatus } from '../../src/appointments/enums/appointment-status.enum';

const range = (hhmm: string, durationMinutes: number, status = AppointmentStatus.SCHEDULED) => ({
  startsAt: new Date(`2026-08-17T${hhmm}:00.000Z`),
  durationMinutes,
  status,
});

describe('rangesOverlap', () => {
  it('rejects overlapping ranges', () => {
    expect(rangesOverlap(range('10:00', 30), range('10:15', 30))).toBe(true);
  });

  it('allows adjacent ranges (end === start)', () => {
    expect(rangesOverlap(range('10:00', 30), range('10:30', 30))).toBe(false);
  });

  it('allows fully separate ranges', () => {
    expect(rangesOverlap(range('09:00', 30), range('11:00', 30))).toBe(false);
  });
});

describe('hasConflict', () => {
  it('flags a conflict against an existing scheduled appointment', () => {
    const existing = [range('10:00', 30)];
    expect(hasConflict(existing, range('10:15', 30))).toBe(true);
  });

  it('ignores cancelled appointments', () => {
    const existing = [range('10:00', 30, AppointmentStatus.CANCELLED)];
    expect(hasConflict(existing, range('10:15', 30))).toBe(false);
  });

  it('allows an adjacent appointment', () => {
    const existing = [range('10:00', 30)];
    expect(hasConflict(existing, range('10:30', 30))).toBe(false);
  });
});
