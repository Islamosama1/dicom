import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AppointmentsService } from '../services/appointments.service';
import { CreateAppointmentDto } from '../dto/create-appointment.dto';
import { QueryAppointmentsDto } from '../dto/query-appointments.dto';
import { UpdateStatusDto } from '../dto/update-status.dto';
import { RoleGuard } from '../../common/guards/role.guard';
import { ImagingStudiesService } from '../../imaging-studies/services/imaging-studies.service';

@Controller('appointments')
export class AppointmentsController {
  constructor(
    private readonly appointmentsService: AppointmentsService,
    private readonly imagingStudiesService: ImagingStudiesService,
  ) {}

  @Get()
  findAll(@Query() query: QueryAppointmentsDto) {
    return this.appointmentsService.findAll(query);
  }

  @Get(':id/imaging-study')
  findImagingStudy(@Param('id', ParseUUIDPipe) id: string) {
    return this.imagingStudiesService.findByAppointmentId(id);
  }

  @Post()
  @UseGuards(RoleGuard)
  create(@Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(dto);
  }

  @Patch(':id/status')
  @UseGuards(RoleGuard)
  updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto) {
    return this.appointmentsService.updateStatus(id, dto);
  }
}
