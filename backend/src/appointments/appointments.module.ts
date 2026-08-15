import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './entities/appointment.entity';
import { AppointmentsService } from './services/appointments.service';
import { AppointmentsRepository } from './repositories/appointments.repository';
import { AppointmentsController } from './controllers/appointments.controller';
import { ImagingStudiesModule } from '../imaging-studies/imaging-studies.module';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment]), ImagingStudiesModule],
  providers: [AppointmentsService, AppointmentsRepository],
  controllers: [AppointmentsController],
})
export class AppointmentsModule {}
