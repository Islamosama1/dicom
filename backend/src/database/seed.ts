import 'reflect-metadata';
import { config } from 'dotenv';
import { copyFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { AppDataSource } from './data-source';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { ImagingStudy } from '../imaging-studies/entities/imaging-study.entity';
import { AppointmentStatus } from '../appointments/enums/appointment-status.enum';

config();

async function seed() {
  await AppDataSource.initialize();

  const storageDir = process.env.DICOM_STORAGE_DIR ?? './storage';
  mkdirSync(storageDir, { recursive: true });
  const sourceFile = join(__dirname, '../../../0002.DCM');
  const destFile = join(storageDir, '0002.DCM');
  if (existsSync(sourceFile)) {
    copyFileSync(sourceFile, destFile);
  } else if (!existsSync(destFile)) {
    throw new Error(`Seed DICOM file not found at ${sourceFile}`);
  }

  const doctorRepo = AppDataSource.getRepository(Doctor);
  const appointmentRepo = AppDataSource.getRepository(Appointment);
  const studyRepo = AppDataSource.getRepository(ImagingStudy);

  // Reset so seeding is repeatable.
  await AppDataSource.query('TRUNCATE TABLE imaging_studies, appointments, doctors CASCADE');

  const doctor = await doctorRepo.save(doctorRepo.create({ name: 'Dr. Ada Okafor' }));

  const day = '2026-08-17'; // a Monday, clinic-local date for seed data
  const at = (hhmm: string) => new Date(`${day}T${hhmm}:00.000Z`);

  const appointments = await appointmentRepo.save([
    appointmentRepo.create({
      patientName: 'Maria Gomez',
      doctorId: doctor.id,
      startsAt: at('09:00'),
      durationMinutes: 30,
      status: AppointmentStatus.SCHEDULED,
      reason: 'Annual checkup',
    }),
    appointmentRepo.create({
      patientName: 'James Chen',
      doctorId: doctor.id,
      startsAt: at('09:30'),
      durationMinutes: 30,
      status: AppointmentStatus.CHECKED_IN,
      reason: 'Follow-up',
    }),
    appointmentRepo.create({
      patientName: 'Priya Nair',
      doctorId: doctor.id,
      startsAt: at('10:15'),
      durationMinutes: 45,
      status: AppointmentStatus.SCHEDULED,
      reason: 'Imaging review',
    }),
    appointmentRepo.create({
      patientName: 'Tom Baker',
      doctorId: doctor.id,
      startsAt: at('11:00'),
      durationMinutes: 30,
      status: AppointmentStatus.COMPLETED,
      reason: 'Consultation',
    }),
    appointmentRepo.create({
      // Overlaps Priya Nair's 10:15-11:00 slot, but it's cancelled so the
      // exclusion constraint allows it — proves cancelled rows don't block.
      patientName: 'Lee Park',
      doctorId: doctor.id,
      startsAt: at('10:30'),
      durationMinutes: 30,
      status: AppointmentStatus.CANCELLED,
      reason: 'Rescheduled',
    }),
  ]);

  const imagingAppointment = appointments[2]; // Priya Nair
  await studyRepo.save(
    studyRepo.create({
      appointmentId: imagingAppointment.id,
      modality: 'XA',
      description: 'Seeded sample study',
      dicomFilePath: '0002.DCM',
    }),
  );

  console.log('Seed complete.');
  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
