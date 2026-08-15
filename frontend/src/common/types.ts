export type AppointmentStatus = 'scheduled' | 'checked_in' | 'completed' | 'cancelled';

export interface Doctor {
  id: string;
  name: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  doctorId: string;
  startsAt: string;
  durationMinutes: number;
  status: AppointmentStatus;
  reason?: string;
  createdAt: string;
  updatedAt: string;
  hasImagingStudy: boolean;
}

export interface ImagingStudy {
  id: string;
  appointmentId: string;
  modality: string;
  description?: string;
  dicomFilePath: string;
}

export interface CreateAppointmentInput {
  patientName: string;
  doctorId: string;
  startsAt: string;
  durationMinutes: number;
  reason?: string;
}

export interface AppointmentFilters {
  date?: string;
  doctorId?: string;
  status?: AppointmentStatus;
}

export interface AppointmentFormState {
  patientName: string;
  doctorId: string;
  startsAt: string; // datetime-local value: YYYY-MM-DDTHH:mm
  durationMinutes: string;
  reason: string;
}

export interface DicomMeta {
  modality: string;
  studyDate?: string;
  rows?: number;
  columns?: number;
}

export type DicomViewerPhase = 'loading' | 'ready' | 'error';
