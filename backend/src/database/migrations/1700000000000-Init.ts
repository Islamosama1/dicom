import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1700000000000 implements MigrationInterface {
  name = 'Init1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS btree_gist`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await queryRunner.query(
      `CREATE TYPE "appointments_status_enum" AS ENUM ('scheduled', 'checked_in', 'completed', 'cancelled')`,
    );

    await queryRunner.query(`
      CREATE TABLE "doctors" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" character varying NOT NULL,
        CONSTRAINT "PK_doctors" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "appointments" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "patientName" character varying NOT NULL,
        "doctorId" uuid NOT NULL,
        "startsAt" TIMESTAMPTZ NOT NULL,
        "durationMinutes" integer NOT NULL,
        "status" "appointments_status_enum" NOT NULL DEFAULT 'scheduled',
        "reason" character varying,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_appointments" PRIMARY KEY ("id"),
        CONSTRAINT "FK_appointments_doctor" FOREIGN KEY ("doctorId") REFERENCES "doctors"("id") ON DELETE CASCADE,
        CONSTRAINT "CHK_duration_positive" CHECK ("durationMinutes" > 0)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_appointments_doctorId" ON "appointments" ("doctorId")`,
    );

    // timestamptz + interval is only STABLE in Postgres (conservatively, in case the
    // interval has day/month components affected by DST). A GiST index expression must
    // be IMMUTABLE, so wrap it: a fixed number of minutes is always DST-safe in practice.
    await queryRunner.query(`
      CREATE FUNCTION "appointment_range"("startsAt" TIMESTAMPTZ, "durationMinutes" integer)
      RETURNS tstzrange AS $$
        SELECT tstzrange($1, $1 + ($2 * interval '1 minute'), '[)')
      $$ LANGUAGE sql IMMUTABLE
    `);

    // Prevents overlapping non-cancelled appointments for the same doctor,
    // enforced by Postgres itself so it holds under concurrent inserts.
    await queryRunner.query(`
      ALTER TABLE "appointments"
      ADD CONSTRAINT "EXCL_appointments_no_overlap"
      EXCLUDE USING gist (
        "doctorId" WITH =,
        "appointment_range"("startsAt", "durationMinutes") WITH &&
      )
      WHERE ("status" <> 'cancelled')
    `);

    await queryRunner.query(`
      CREATE TABLE "imaging_studies" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "appointmentId" uuid NOT NULL,
        "modality" character varying NOT NULL,
        "description" character varying,
        "dicomFilePath" character varying NOT NULL,
        CONSTRAINT "PK_imaging_studies" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_imaging_studies_appointmentId" UNIQUE ("appointmentId"),
        CONSTRAINT "FK_imaging_studies_appointment" FOREIGN KEY ("appointmentId") REFERENCES "appointments"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "imaging_studies"`);
    await queryRunner.query(`DROP TABLE "appointments"`);
    await queryRunner.query(`DROP FUNCTION "appointment_range"`);
    await queryRunner.query(`DROP TABLE "doctors"`);
    await queryRunner.query(`DROP TYPE "appointments_status_enum"`);
  }
}
