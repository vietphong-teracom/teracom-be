import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service, ServiceBlock, ServiceBlockTranslation, ServiceTranslation, ServiceGroup, ServiceGroupTranslation } from './services.entity';
import { ServicesService } from './services.service';
import { ServicesController, PublicServicesController, ServiceGroupsController, PublicServiceGroupsController } from './services.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service, ServiceTranslation, ServiceBlock, ServiceBlockTranslation, ServiceGroup, ServiceGroupTranslation]),
  ],
  controllers: [ServicesController, PublicServicesController, ServiceGroupsController, PublicServiceGroupsController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}
