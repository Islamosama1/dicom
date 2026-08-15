import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPatch, apiPost } from './client';
import type {
  Appointment,
  AppointmentFilters,
  AppointmentStatus,
  CreateAppointmentInput,
  Doctor,
  ImagingStudy,
} from '../common/types';

export function useDoctors() {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: () => apiGet<Doctor[]>('/doctors'),
  });
}

export function useAppointments(filters: AppointmentFilters) {
  return useQuery({
    queryKey: ['appointments', filters],
    queryFn: () =>
      apiGet<Appointment[]>('/appointments', {
        date: filters.date,
        doctorId: filters.doctorId,
        status: filters.status,
      }),
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAppointmentInput) => apiPost<Appointment>('/appointments', input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      apiPatch<Appointment>(`/appointments/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useImagingStudy(appointmentId: string | null) {
  return useQuery({
    queryKey: ['imaging-study', appointmentId],
    queryFn: () => apiGet<ImagingStudy>(`/appointments/${appointmentId}/imaging-study`),
    enabled: appointmentId !== null,
  });
}
