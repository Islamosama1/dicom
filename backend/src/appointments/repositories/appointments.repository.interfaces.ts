import { AppointmentStatus } from '../enums/appointment-status.enum';
import { Appointment } from '../entities/appointment.entity';

export interface AppointmentWithStudyFlag extends Appointment {
  hasImagingStudy: boolean;
}

export interface CreateAppointmentData {
  patientName: string;
  doctorId: string;
  startsAt: Date;
  durationMinutes: number;
  reason?: string;
}

export interface AppointmentFilters {
  start?: Date;
  end?: Date;
  doctorId?: string;
  status?: AppointmentStatus;
}
