import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from '../entities/doctor.entity';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctors: Repository<Doctor>,
  ) {}

  findAll(): Promise<Doctor[]> {
    return this.doctors.find({ order: { name: 'ASC' } });
  }
}
