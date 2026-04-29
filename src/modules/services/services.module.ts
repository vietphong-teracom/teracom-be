import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service, ServiceBlock, ServiceBlockTranslation, ServiceTranslation } from './services.entity';
import { ServicesService } from './services.service';
import { ServicesController, PublicServicesController } from './services.controller';
import { ServiceSectionsModule } from '../service-sections/service-sections.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service, ServiceTranslation, ServiceBlock, ServiceBlockTranslation]),
    ServiceSectionsModule,
  ],
  controllers: [ServicesController, PublicServicesController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}
