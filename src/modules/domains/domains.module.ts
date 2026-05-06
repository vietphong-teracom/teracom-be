import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Domain, DomainTranslation } from './domains.entity';
import { DomainsService } from './domains.service';
import { DomainsController, PublicDomainsController } from './domains.controller';
import { PageSectionsModule } from '../page-sections/page-sections.module';

@Module({
  imports: [TypeOrmModule.forFeature([Domain, DomainTranslation]), PageSectionsModule],
  controllers: [DomainsController, PublicDomainsController],
  providers: [DomainsService],
  exports: [DomainsService],
})
export class DomainsModule {}
