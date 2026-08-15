import {
  IsInt,
  IsISO8601,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class CreateAppointmentDto {
  @IsString()
  @MinLength(1)
  patientName!: string;

  @IsUUID()
  doctorId!: string;

  @IsISO8601()
  startsAt!: string;

  @IsInt()
  @IsPositive()
  durationMinutes!: number;

  @IsOptional()
  @IsString()
  reason?: string;
}
