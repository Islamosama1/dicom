import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ImagingStudy } from '../entities/imaging-study.entity';
import { notFound } from '../../common/exceptions';

@Injectable()
export class ImagingStudiesService {
  constructor(
    @InjectRepository(ImagingStudy)
    private readonly imagingStudies: Repository<ImagingStudy>,
  ) {}

  async findByAppointmentId(appointmentId: string): Promise<ImagingStudy> {
    const study = await this.imagingStudies.findOne({
      where: { appointmentId },
    });
    if (!study) {
      throw notFound(`No imaging study linked to appointment "${appointmentId}".`);
    }
    return study;
  }

  async findOne(id: string): Promise<ImagingStudy> {
    const study = await this.imagingStudies.findOne({ where: { id } });
    if (!study) {
      throw notFound(`Imaging study "${id}" not found.`);
    }
    return study;
  }
}
