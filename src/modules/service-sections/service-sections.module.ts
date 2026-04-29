import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceSection, ServiceSectionTranslation } from './service-sections.entity';
import { ServiceSectionsService } from './service-sections.service';
import { ServiceSectionsController, PublicServiceSectionsController } from './service-sections.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceSection, ServiceSectionTranslation])],
  controllers: [ServiceSectionsController, PublicServiceSectionsController],
  providers: [ServiceSectionsService],
  exports: [ServiceSectionsService],
})
export class ServiceSectionsModule {}
