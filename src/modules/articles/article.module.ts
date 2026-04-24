import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleSectionsModule } from '../article-sections/article-sections.module';
import { Article, ArticleBlock, ArticleTranslation } from './article.entity';
import { ArticleCategory, ArticleCategoryTranslation } from './article-category.entity';
import { ArticleTag } from './article-tag.entity';
import { ArticleService } from './article.service';
import {
  ArticleCategoryController,
  ArticleController,
  ArticleTagController,
  PublicArticleController,
} from './article.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Article,
      ArticleTranslation,
      ArticleBlock,
      ArticleCategory,
      ArticleCategoryTranslation,
      ArticleTag,
    ]),
    ArticleSectionsModule,
  ],
  controllers: [ArticleController, ArticleCategoryController, ArticleTagController, PublicArticleController],
  providers: [ArticleService],
  exports: [ArticleService],
})
export class ArticleModule {}
