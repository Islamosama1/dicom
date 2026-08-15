import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Appointment } from '../../appointments/entities/appointment.entity';

@Entity('imaging_studies')
export class ImagingStudy {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  appointmentId!: string;

  @OneToOne(() => Appointment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'appointmentId' })
  appointment!: Appointment;

  @Column()
  modality!: string;

  @Column({ nullable: true })
  description?: string;

  @Column()
  dicomFilePath!: string;
}
