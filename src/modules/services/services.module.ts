import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service, ServiceBlock, ServiceBlockTranslation, ServiceTranslation } from './services.entity';
import { ServicesService } from './services.service';
import { ServicesController, PublicServicesController } from './services.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service, ServiceTranslation, ServiceBlock, ServiceBlockTranslation]),
  ],
  controllers: [ServicesController, PublicServicesController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}
