import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AboutSection, AboutSectionTranslation } from './about-us.entity';
import { AboutUsService } from './about-us.service';
import { AboutUsController, PublicAboutUsController } from './about-us.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AboutSection, AboutSectionTranslation])],
  controllers: [AboutUsController, PublicAboutUsController],
  providers: [AboutUsService],
  exports: [AboutUsService],
})
export class AboutUsModule {}
