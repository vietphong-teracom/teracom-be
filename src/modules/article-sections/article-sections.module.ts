import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleSection, ArticleSectionTranslation } from './article-sections.entity';
import { ArticleSectionsService } from './article-sections.service';
import { ArticleSectionsController, PublicArticleSectionsController } from './article-sections.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ArticleSection, ArticleSectionTranslation])],
  controllers: [ArticleSectionsController, PublicArticleSectionsController],
  providers: [ArticleSectionsService],
  exports: [ArticleSectionsService],
})
export class ArticleSectionsModule {}
