import { IsEnum } from 'class-validator';
import { AppointmentStatus } from '../enums/appointment-status.enum';

export class UpdateStatusDto {
  @IsEnum(AppointmentStatus, {
    message: `status must be one of: ${Object.values(AppointmentStatus).join(', ')}`,
  })
  status!: AppointmentStatus;
}
