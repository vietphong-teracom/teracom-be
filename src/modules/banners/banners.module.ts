import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Banner, BannerTranslation } from './banners.entity';
import { BannersService } from './banners.service';
import { BannersController, PublicBannersController } from './banners.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Banner, BannerTranslation])],
  controllers: [BannersController, PublicBannersController],
  providers: [BannersService],
  exports: [BannersService],
})
export class BannersModule {}
