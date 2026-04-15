import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { News, NewsBlock, NewsTranslation } from './news.entity';
import { NewsCategory, NewsCategoryTranslation } from './news-category.entity';
import { NewsTag } from './news-tag.entity';
import { NewsService } from './news.service';
import {
  NewsCategoryController,
  NewsController,
  NewsTagController,
  PublicNewsController,
} from './news.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      News,
      NewsTranslation,
      NewsBlock,
      NewsCategory,
      NewsCategoryTranslation,
      NewsTag,
    ]),
  ],
  controllers: [NewsController, NewsCategoryController, NewsTagController, PublicNewsController],
  providers: [NewsService],
  exports: [NewsService],
})
export class NewsModule {}
