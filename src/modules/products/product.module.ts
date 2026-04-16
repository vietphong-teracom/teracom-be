import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Product,
  ProductChallenge,
  ProductChallengeTranslation,
  ProductSolution,
  ProductSolutionTranslation,
  ProductTranslation,
  ProductValue,
  ProductValueTranslation,
} from './product.entity';
import { ProductService } from './product.service';
import {
  ProductChallengeController,
  ProductController,
  ProductSolutionController,
  ProductValueController,
  PublicProductController,
} from './product.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductTranslation,
      ProductChallenge,
      ProductChallengeTranslation,
      ProductSolution,
      ProductSolutionTranslation,
      ProductValue,
      ProductValueTranslation,
    ]),
  ],
  controllers: [
    ProductController,
    ProductChallengeController,
    ProductSolutionController,
    ProductValueController,
    PublicProductController,
  ],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
