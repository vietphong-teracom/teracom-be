import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { ProductStatus, ProductSectionItemType } from './product.enum';

// ─── Translation DTOs ─────────────────────────────────────────────────────────

export class ProductTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  lang: string;

  @ApiProperty({ example: 'AI Box' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  metaDescription?: string;
}

export class SectionTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  lang: string;

  @ApiPropertyOptional({ example: 'Giới thiệu' })
  @IsString()
  @IsOptional()
  tag?: string;

  @ApiPropertyOptional({ example: 'Hiểu Biết Về AI Box' })
  @IsString()
  @IsOptional()
  heading?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  subheading?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  body?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ctaLabel?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ctaUrl?: string;

  @ApiPropertyOptional({ description: 'Tiêu đề utility card — chỉ dùng ở solution section' })
  @IsString()
  @IsOptional()
  panelHeading?: string;
}

export class ItemTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  lang: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  heading?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Nhãn phụ của stat item' })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiPropertyOptional({ description: 'Tên hiển thị của nhóm trong utility card' })
  @IsString()
  @IsOptional()
  groupLabel?: string;
}

// ─── Product DTOs ─────────────────────────────────────────────────────────────

export class CreateProductDto {
  @ApiProperty({ example: 'ai-box' })
  @IsString()
  slug: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  thumbnail?: string;

  @ApiPropertyOptional({ enum: ProductStatus, default: ProductStatus.DRAFT })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({ default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiProperty({ type: [ProductTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductTranslationDto)
  translations: ProductTranslationDto[];
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class ProductFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: ProductStatus })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  lang?: string;
}

export class PublicProductFilterDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'vi' })
  @IsString()
  @IsOptional()
  lang?: string;
}

// ─── Section DTOs ─────────────────────────────────────────────────────────────

export class CreateProductSectionDto {
  @ApiProperty({ example: 'intro', description: 'hero | intro | challenges | solution | value' })
  @IsString()
  key: string;

  @ApiPropertyOptional({ default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiPropertyOptional({ description: 'Ảnh đơn — hero, value section' })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiPropertyOptional({ type: [String], description: 'Danh sách ảnh — intro collage, solution gallery' })
  @IsArray()
  @IsOptional()
  images?: string[];

  @ApiProperty({ type: [SectionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionTranslationDto)
  translations: SectionTranslationDto[];
}

export class UpdateProductSectionDto extends PartialType(CreateProductSectionDto) {}

// ─── Item DTOs ────────────────────────────────────────────────────────────────

export class CreateProductSectionItemDto {
  @ApiProperty({ enum: ProductSectionItemType })
  @IsEnum(ProductSectionItemType)
  type: ProductSectionItemType;

  @ApiPropertyOptional({ default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiPropertyOptional({ description: 'URL icon — dùng cho card type' })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiPropertyOptional({ description: 'Giá trị số — stat type (VD: "30-50%")' })
  @IsString()
  @IsOptional()
  statValue?: string;

  @ApiPropertyOptional({ description: 'Prefix ký tự — stat type (VD: "↑", "↓", "⏱")' })
  @IsString()
  @IsOptional()
  statPrefix?: string;

  @ApiPropertyOptional({ description: 'URL đích — link type (không i18n)' })
  @IsString()
  @IsOptional()
  url?: string;

  @ApiPropertyOptional({ description: 'Key nhóm — link type (VD: "di-kem", "cho-phep")' })
  @IsString()
  @IsOptional()
  groupKey?: string;

  @ApiProperty({ type: [ItemTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemTranslationDto)
  translations: ItemTranslationDto[];
}

export class UpdateProductSectionItemDto extends PartialType(CreateProductSectionItemDto) {}

export class ReorderDto {
  @ApiProperty()
  @IsNumber()
  order: number;
}

// ─── Response DTOs ────────────────────────────────────────────────────────────

export class ProductTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiPropertyOptional() metaTitle: string;
  @ApiPropertyOptional() metaDescription: string;
}

export class ProductResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() slug: string;
  @ApiPropertyOptional() thumbnail: string;
  @ApiProperty({ enum: ProductStatus }) status: ProductStatus;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ProductTranslationResponseDto] }) translations: ProductTranslationResponseDto[];
}

export class ItemTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiPropertyOptional() heading: string;
  @ApiPropertyOptional() description: string;
  @ApiPropertyOptional() label: string;
  @ApiPropertyOptional() groupLabel: string;
}

export class ProductSectionItemResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() type: string;
  @ApiProperty() order: number;
  @ApiPropertyOptional() icon: string;
  @ApiPropertyOptional() statValue: string;
  @ApiPropertyOptional() statPrefix: string;
  @ApiPropertyOptional() url: string;
  @ApiPropertyOptional() groupKey: string;
  @ApiProperty({ type: [ItemTranslationResponseDto] }) translations: ItemTranslationResponseDto[];
}

export class SectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiPropertyOptional() tag: string;
  @ApiPropertyOptional() heading: string;
  @ApiPropertyOptional() subheading: string;
  @ApiPropertyOptional() body: string;
  @ApiPropertyOptional() ctaLabel: string;
  @ApiPropertyOptional() ctaUrl: string;
  @ApiPropertyOptional() panelHeading: string;
}

export class ProductSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() key: string;
  @ApiProperty() order: number;
  @ApiPropertyOptional() image: string;
  @ApiPropertyOptional({ type: [String] }) images: string[];
  @ApiProperty({ type: [SectionTranslationResponseDto] }) translations: SectionTranslationResponseDto[];
  @ApiProperty({ type: [ProductSectionItemResponseDto] }) items: ProductSectionItemResponseDto[];
}
