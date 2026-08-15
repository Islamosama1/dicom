import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { ImagingStudy } from '../imaging-studies/entities/imaging-study.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? 'dicom',
  password: process.env.DB_PASSWORD ?? 'dicom',
  database: process.env.DB_NAME ?? 'dicom',
  entities: [Doctor, Appointment, ImagingStudy],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  synchronize: false,
});
