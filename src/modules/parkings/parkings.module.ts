import { Module } from '@nestjs/common';
import { ParkingsController } from './parkings.controller.js';
import { ParkingsService } from './parkings.service.js';

@Module({
  controllers: [ParkingsController],
  providers: [ParkingsService],
  exports: [ParkingsService],
})
export class ParkingsModule {}
