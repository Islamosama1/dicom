import { Controller, Get, Param, ParseUUIDPipe, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { createReadStream } from 'fs';
import { basename, join } from 'path';
import { ImagingStudiesService } from '../services/imaging-studies.service';

@Controller('imaging-studies')
export class ImagingStudiesController {
  constructor(
    private readonly imagingStudiesService: ImagingStudiesService,
    private readonly config: ConfigService,
  ) {}

  @Get(':id/file')
  async getFile(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const study = await this.imagingStudiesService.findOne(id);
    const storageDir = this.config.get<string>('DICOM_STORAGE_DIR') ?? './storage';
    // basename() strips any path segments so a stored filename can't escape storageDir.
    const fileName = basename(study.dicomFilePath);
    const filePath = join(storageDir, fileName);

    const stream = createReadStream(filePath);
    // Without this, a missing/unreadable file throws an unhandled stream
    // error and can crash the process instead of returning a clean 404.
    stream.on('error', () => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      res.status(404).json({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: `DICOM file for imaging study "${id}" not found on disk.`,
      });
    });

    res.setHeader('Content-Type', 'application/dicom');
    res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
    stream.pipe(res);
  }
}
