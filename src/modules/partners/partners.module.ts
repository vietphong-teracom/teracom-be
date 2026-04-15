import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Partner } from './partners.entity';
import { PartnersService } from './partners.service';
import { PartnersController, PublicPartnersController } from './partners.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Partner])],
  controllers: [PartnersController, PublicPartnersController],
  providers: [PartnersService],
  exports: [PartnersService],
})
export class PartnersModule {}
