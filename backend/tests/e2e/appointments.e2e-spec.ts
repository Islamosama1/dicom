import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { AllExceptionsFilter } from '../../src/common/filters/http-exception.filter';
import { Doctor } from '../../src/doctors/entities/doctor.entity';

describe('Appointments (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let doctorId: string;
  const staffHeaders = { 'x-user-role': 'staff' };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: (errors) => {
          const message = errors
            .map((e) => Object.values(e.constraints ?? {}).join(', '))
            .join('; ');
          return new BadRequestException({
            code: 'VALIDATION_ERROR',
            message: message || 'Validation failed',
          });
        },
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    dataSource = moduleRef.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE imaging_studies, appointments, doctors CASCADE');
    const doctor = await dataSource.getRepository(Doctor).save({ name: 'Dr. Test' });
    doctorId = doctor.id;
  });

  const baseAppointment = () => ({
    patientName: 'Jane Doe',
    doctorId,
    startsAt: '2026-08-17T10:00:00.000Z',
    durationMinutes: 30,
    reason: 'Checkup',
  });

  it('creates an appointment and rejects an overlapping one with 409 APPOINTMENT_CONFLICT', async () => {
    const first = await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send(baseAppointment());
    expect(first.status).toBe(201);

    const overlapping = await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send({
        ...baseAppointment(),
        startsAt: '2026-08-17T10:15:00.000Z',
      });
    expect(overlapping.status).toBe(409);
    expect(overlapping.body.code).toBe('APPOINTMENT_CONFLICT');
  });

  it('allows an adjacent appointment with no conflict', async () => {
    await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send(baseAppointment())
      .expect(201);

    const adjacent = await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send({
        ...baseAppointment(),
        startsAt: '2026-08-17T10:30:00.000Z',
      });
    expect(adjacent.status).toBe(201);
  });

  it('rejects requests without the staff role header', async () => {
    const res = await request(app.getHttpServer()).post('/appointments').send(baseAppointment());
    expect(res.status).toBe(403);
  });

  it('rejects unknown status values with 400', async () => {
    const created = await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send(baseAppointment());

    const res = await request(app.getHttpServer())
      .patch(`/appointments/${created.body.id}/status`)
      .set(staffHeaders)
      .send({ status: 'not_a_real_status' });
    expect(res.status).toBe(400);
  });

  it('handles two concurrent overlapping POSTs: exactly one 201 and one 409', async () => {
    const payloadA = baseAppointment();
    const payloadB = { ...baseAppointment(), startsAt: '2026-08-17T10:10:00.000Z' };

    const [resA, resB] = await Promise.all([
      request(app.getHttpServer()).post('/appointments').set(staffHeaders).send(payloadA),
      request(app.getHttpServer()).post('/appointments').set(staffHeaders).send(payloadB),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('updates status and reflects it in the list', async () => {
    const created = await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send(baseAppointment());

    await request(app.getHttpServer())
      .patch(`/appointments/${created.body.id}/status`)
      .set(staffHeaders)
      .send({ status: 'checked_in' })
      .expect(200);

    const list = await request(app.getHttpServer()).get('/appointments').query({ doctorId });
    const updated = list.body.find((a: any) => a.id === created.body.id);
    expect(updated.status).toBe('checked_in');
  });

  it('combines date, doctor, and status filters', async () => {
    await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send(baseAppointment())
      .expect(201);

    await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send({ ...baseAppointment(), startsAt: '2026-08-18T10:00:00.000Z' })
      .expect(201);

    const res = await request(app.getHttpServer())
      .get('/appointments')
      .query({ date: '2026-08-17', doctorId, status: 'scheduled' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].startsAt).toContain('2026-08-17');
  });

  it('serves the imaging study file with application/dicom content-type', async () => {
    const created = await request(app.getHttpServer())
      .post('/appointments')
      .set(staffHeaders)
      .send(baseAppointment());

    const studyRepo = dataSource.getRepository('imaging_studies');
    const study = await studyRepo.save({
      appointmentId: created.body.id,
      modality: 'XA',
      description: 'test study',
      dicomFilePath: '0002.DCM',
    });

    const res = await request(app.getHttpServer()).get(`/imaging-studies/${study.id}/file`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/dicom');
  });
});
