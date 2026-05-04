import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Career, CareerBlock, CareerTranslation, JobApplication } from './careers.entity';
import { CareerCategory, CareerCategoryTranslation } from './career-category.entity';
import { CareersService } from './careers.service';
import {
  CareerCategoryController,
  CareersController,
  JobApplicationController,
} from './careers.controller';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Career,
      CareerTranslation,
      CareerBlock,
      CareerCategory,
      CareerCategoryTranslation,
      JobApplication,
    ]),
    UploadsModule,
  ],
  controllers: [CareerCategoryController, CareersController, JobApplicationController],
  providers: [CareersService],
  exports: [CareersService],
})
export class CareersModule {}
