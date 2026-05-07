import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Product,
  ProductSection,
  ProductSectionTranslation,
  ProductTranslation,
} from './product.entity';
import { ProductService } from './product.service';
import { ProductController, PublicProductController } from './product.controller';
import { PageSectionsModule } from '../page-sections/page-sections.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductTranslation,
      ProductSection,
      ProductSectionTranslation,
    ]),
    PageSectionsModule,
  ],
  controllers: [ProductController, PublicProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
