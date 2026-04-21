import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PageSection, PageSectionTranslation } from './page-sections.entity';
import { PageSectionsService } from './page-sections.service';
import { PageSectionsController, PublicPageSectionsController } from './page-sections.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PageSection, PageSectionTranslation])],
  controllers: [PageSectionsController, PublicPageSectionsController],
  providers: [PageSectionsService],
  exports: [PageSectionsService],
})
export class PageSectionsModule {}
