import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article, ArticleBlock, ArticleTranslation } from './article.entity';
import { ArticleCategory, ArticleCategoryTranslation } from './article-category.entity';
import { ArticleTag } from './article-tag.entity';
import { ArticleService } from './article.service';
import {
  ArticleCategoryController,
  ArticleController,
  ArticleTagController,
  PublicArticleController,
  PublicArticleCategoryController,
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
  ],
  controllers: [ArticleController, ArticleCategoryController, ArticleTagController, PublicArticleController, PublicArticleCategoryController],
  providers: [ArticleService],
  exports: [ArticleService],
})
export class ArticleModule {}
