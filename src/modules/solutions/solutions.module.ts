import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  PublicSolutionGroupsController,
  PublicSolutionsController,
  SolutionGroupsController,
  SolutionsController,
} from './solutions.controller';
import {
  Solution,
  SolutionBlock,
  SolutionBlockTranslation,
  SolutionGroup,
  SolutionGroupTranslation,
  SolutionTranslation,
} from './solutions.entity';
import { SolutionsService } from './solutions.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Solution,
      SolutionTranslation,
      SolutionBlock,
      SolutionBlockTranslation,
      SolutionGroup,
      SolutionGroupTranslation,
    ]),
  ],
  controllers: [
    SolutionsController,
    PublicSolutionsController,
    SolutionGroupsController,
    PublicSolutionGroupsController,
  ],
  providers: [SolutionsService],
  exports: [SolutionsService],
})
export class SolutionsModule {}
