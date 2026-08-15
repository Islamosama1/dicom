import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Doctor } from './doctors/entities/doctor.entity';
import { Appointment } from './appointments/entities/appointment.entity';
import { ImagingStudy } from './imaging-studies/entities/imaging-study.entity';
import { DoctorsModule } from './doctors/doctors.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ImagingStudiesModule } from './imaging-studies/imaging-studies.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USER', 'dicom'),
        password: config.get<string>('DB_PASSWORD', 'dicom'),
        database: config.get<string>('DB_NAME', 'dicom'),
        entities: [Doctor, Appointment, ImagingStudy],
        synchronize: false,
      }),
    }),
    DoctorsModule,
    AppointmentsModule,
    ImagingStudiesModule,
  ],
})
export class AppModule {}
