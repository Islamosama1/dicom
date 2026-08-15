import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Appointment } from '../entities/appointment.entity';
import { AppointmentsRepository } from '../repositories/appointments.repository';
import { AppointmentWithStudyFlag } from '../repositories/appointments.repository.interfaces';
import { CreateAppointmentDto } from '../dto/create-appointment.dto';
import { QueryAppointmentsDto } from '../dto/query-appointments.dto';
import { UpdateStatusDto } from '../dto/update-status.dto';
import { localDateToUtcRange } from '../../common/timezone';
import { badRequest, notFound } from '../../common/exceptions';
import { isValidTransition } from '../utils/status-transition';

@Injectable()
export class AppointmentsService {
  private readonly clinicTz: string;

  constructor(
    private readonly appointments: AppointmentsRepository,
    config: ConfigService,
  ) {
    this.clinicTz = config.get<string>('CLINIC_TZ') ?? 'UTC';
  }

  create(dto: CreateAppointmentDto): Promise<Appointment> {
    return this.appointments.create({
      patientName: dto.patientName,
      doctorId: dto.doctorId,
      startsAt: new Date(dto.startsAt),
      durationMinutes: dto.durationMinutes,
      reason: dto.reason,
    });
  }

  findAll(query: QueryAppointmentsDto): Promise<AppointmentWithStudyFlag[]> {
    const range = query.date ? localDateToUtcRange(query.date, this.clinicTz) : undefined;

    return this.appointments.findAllFiltered({
      start: range?.start,
      end: range?.end,
      doctorId: query.doctorId,
      status: query.status,
    });
  }

  async updateStatus(id: string, dto: UpdateStatusDto): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment) {
      throw notFound(`Appointment "${id}" not found.`);
    }
    if (!isValidTransition(appointment.status, dto.status)) {
      throw badRequest(
        'INVALID_STATUS_TRANSITION',
        `Cannot change status from "${appointment.status}" to "${dto.status}".`,
      );
    }
    appointment.status = dto.status;

    return this.appointments.save(appointment);
  }

  async findOne(id: string): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment) {
      throw notFound(`Appointment "${id}" not found.`);
    }
    return appointment;
  }
}
