import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PageSectionsModule } from '../page-sections/page-sections.module';
import {
  Certification,
  CertificationCategory,
  CertificationCategoryTranslation,
  CertificationTranslation,
} from './certifications.entity';
import { CertificationsService } from './certifications.service';
import {
  CertificationCategoryController,
  CertificationsController,
  PublicCertificationsController,
} from './certifications.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CertificationCategory,
      CertificationCategoryTranslation,
      Certification,
      CertificationTranslation,
    ]),
    PageSectionsModule,
  ],
  controllers: [
    CertificationCategoryController,
    CertificationsController,
    PublicCertificationsController,
  ],
  providers: [CertificationsService],
  exports: [CertificationsService],
})
export class CertificationsModule {}
