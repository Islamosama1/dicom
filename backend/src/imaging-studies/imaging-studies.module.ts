import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImagingStudy } from './entities/imaging-study.entity';
import { ImagingStudiesService } from './services/imaging-studies.service';
import { ImagingStudiesController } from './controllers/imaging-studies.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ImagingStudy])],
  providers: [ImagingStudiesService],
  controllers: [ImagingStudiesController],
  exports: [ImagingStudiesService],
})
export class ImagingStudiesModule {}
