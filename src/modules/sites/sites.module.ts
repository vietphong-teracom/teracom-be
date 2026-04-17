import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Site, UserSite } from './sites.entity';
import { SitesService } from './sites.service';
import { SitesController } from './sites.controller';
import { SiteAccessGuard } from './guards/site-access.guard';
import { redisProvider } from '../../shared/redis.provider';

@Module({
  imports: [TypeOrmModule.forFeature([Site, UserSite])],
  controllers: [SitesController],
  providers: [SitesService, SiteAccessGuard, redisProvider],
  exports: [SitesService, SiteAccessGuard, TypeOrmModule],
})
export class SitesModule {}
