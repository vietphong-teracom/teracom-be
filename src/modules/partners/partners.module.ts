import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Partner } from './partners.entity';
import { PartnersService } from './partners.service';
import { PartnersController, PublicPartnersController } from './partners.controller';
import { PageSectionsModule } from '../page-sections/page-sections.module';

@Module({
  imports: [TypeOrmModule.forFeature([Partner]), PageSectionsModule],
  controllers: [PartnersController, PublicPartnersController],
  providers: [PartnersService],
  exports: [PartnersService],
})
export class PartnersModule {}
