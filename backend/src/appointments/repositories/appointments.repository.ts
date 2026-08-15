import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../entities/appointment.entity';
import { ImagingStudy } from '../../imaging-studies/entities/imaging-study.entity';
import { badRequest, conflict } from '../../common/exceptions';
import { POSTGRES_EXCLUSION_VIOLATION, POSTGRES_FOREIGN_KEY_VIOLATION } from '../utils/constants';
import {
  CreateAppointmentData,
  AppointmentFilters,
  AppointmentWithStudyFlag,
} from './appointments.repository.interfaces';

@Injectable()
export class AppointmentsRepository {
  constructor(
    @InjectRepository(Appointment)
    private readonly repo: Repository<Appointment>,
  ) {}

  async create(data: CreateAppointmentData): Promise<Appointment> {
    const entity = this.repo.create(data);
    try {
      return await this.repo.save(entity);
    } catch (err: any) {
      if (err?.code === POSTGRES_EXCLUSION_VIOLATION) {
        throw conflict(
          'APPOINTMENT_CONFLICT',
          'This doctor already has a non-cancelled appointment overlapping that time range.',
        );
      }
      if (err?.code === POSTGRES_FOREIGN_KEY_VIOLATION) {
        throw badRequest('VALIDATION_ERROR', `Doctor "${data.doctorId}" does not exist.`);
      }
      throw err;
    }
  }

  findById(id: string): Promise<Appointment | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAllFiltered(filters: AppointmentFilters): Promise<AppointmentWithStudyFlag[]> {
    const qb = this.repo
      .createQueryBuilder('appointment')
      .addSelect(
        (sq) =>
          sq.select('1').from(ImagingStudy, 'study').where('study.appointmentId = appointment.id'),
        'has_study',
      )
      .orderBy('appointment.startsAt', 'ASC');

    if (filters.start && filters.end) {
      qb.andWhere('appointment.startsAt >= :start', { start: filters.start }).andWhere(
        'appointment.startsAt < :end',
        { end: filters.end },
      );
    }
    if (filters.doctorId) {
      qb.andWhere('appointment.doctorId = :doctorId', { doctorId: filters.doctorId });
    }
    if (filters.status) {
      qb.andWhere('appointment.status = :status', { status: filters.status });
    }

    const { entities, raw } = await qb.getRawAndEntities();
    return entities.map((entity, i) => ({
      ...entity,
      hasImagingStudy: raw[i].has_study !== null,
    }));
  }

  async save(appointment: Appointment): Promise<Appointment> {
    try {
      return await this.repo.save(appointment);
    } catch (err: any) {
      if (err?.code === POSTGRES_EXCLUSION_VIOLATION) {
        throw conflict(
          'APPOINTMENT_CONFLICT',
          'This status change would overlap another non-cancelled appointment for the same doctor.',
        );
      }
      throw err;
    }
  }
}
