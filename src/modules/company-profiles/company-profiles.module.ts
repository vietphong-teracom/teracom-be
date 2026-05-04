import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyProfile, CompanyProfileTranslation } from './company-profiles.entity';
import { CompanyProfilesService } from './company-profiles.service';
import {
  CompanyProfilesController,
  PublicCompanyProfilesController,
} from './company-profiles.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyProfile, CompanyProfileTranslation]),
  ],
  controllers: [CompanyProfilesController, PublicCompanyProfilesController],
  providers: [CompanyProfilesService],
  exports: [CompanyProfilesService],
})
export class CompanyProfilesModule {}
