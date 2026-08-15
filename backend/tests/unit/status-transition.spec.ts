import { isValidTransition } from '../../src/appointments/utils/status-transition';
import { AppointmentStatus } from '../../src/appointments/enums/appointment-status.enum';

describe('isValidTransition', () => {
  it('allows scheduled -> checked_in', () => {
    expect(isValidTransition(AppointmentStatus.SCHEDULED, AppointmentStatus.CHECKED_IN)).toBe(true);
  });

  it('allows checked_in -> completed', () => {
    expect(isValidTransition(AppointmentStatus.CHECKED_IN, AppointmentStatus.COMPLETED)).toBe(true);
  });

  it('allows any non-terminal status -> cancelled', () => {
    expect(isValidTransition(AppointmentStatus.SCHEDULED, AppointmentStatus.CANCELLED)).toBe(true);
    expect(isValidTransition(AppointmentStatus.CHECKED_IN, AppointmentStatus.CANCELLED)).toBe(true);
  });

  it('rejects skipping straight to completed from scheduled', () => {
    expect(isValidTransition(AppointmentStatus.SCHEDULED, AppointmentStatus.COMPLETED)).toBe(false);
  });

  it('rejects leaving a terminal status', () => {
    expect(isValidTransition(AppointmentStatus.COMPLETED, AppointmentStatus.SCHEDULED)).toBe(false);
    expect(isValidTransition(AppointmentStatus.CANCELLED, AppointmentStatus.SCHEDULED)).toBe(false);
  });

  it('allows a same-status no-op', () => {
    expect(isValidTransition(AppointmentStatus.SCHEDULED, AppointmentStatus.SCHEDULED)).toBe(true);
  });
});
