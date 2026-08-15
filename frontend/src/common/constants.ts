import type { AppointmentFormState, AppointmentStatus } from './types';

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'scheduled',
  'checked_in',
  'completed',
  'cancelled',
];

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

// Auth stub: staff identity sent via header, matching the backend's RoleGuard. See README.
export const STAFF_ROLE_HEADER = { 'x-user-role': 'staff' };

export const MS_PER_MINUTE = 60_000;

export const DICOM_VIEWPORT_ID = 'dicom-viewport';

export const ALL_DOCTORS_VALUE = '__all__';
export const ALL_STATUSES_VALUE = '__all__';

export const EMPTY_APPOINTMENT_FORM: AppointmentFormState = {
  patientName: '',
  doctorId: '',
  startsAt: '',
  durationMinutes: '30',
  reason: '',
};
