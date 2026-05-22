import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { ProductStatus } from './product.enum';

// ─── GenericItem ──────────────────────────────────────────────────────────────

export class GenericItemDto {
  @ApiPropertyOptional({ description: 'ID do BE cấp; bỏ trống khi tạo mới' })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiPropertyOptional({ description: 'Loại item để FE render (card, stat, bullet...)' })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Nội dung HTML' })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ description: 'Link điều hướng của item' })
  @IsString()
  @IsOptional()
  link?: string;
}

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

  @ApiPropertyOptional({ description: 'Mô tả hiển thị trên home theo ngôn ngữ' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Link điều hướng theo ngôn ngữ' })
  @IsString()
  @IsOptional()
  link?: string;
}

export class SectionTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  lang: string;

  @ApiPropertyOptional({ example: 'TÍNH NĂNG' })
  @IsString()
  @IsOptional()
  tag?: string;

  @ApiPropertyOptional({ example: 'Hiểu Biết Về AI Box' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ctaLabel?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ctaUrl?: string;

  @ApiPropertyOptional({ description: 'Nội dung HTML' })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ type: [GenericItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GenericItemDto)
  @IsOptional()
  items?: GenericItemDto[];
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

  @ApiPropertyOptional({ type: [String], description: 'Danh sách ảnh hiển thị ở màn home' })
  @IsArray()
  @IsOptional()
  images?: string[];

  @ApiPropertyOptional({ default: true, description: 'Bật/tắt hiển thị trên màn home' })
  @IsBoolean()
  @IsOptional()
  isHomeActive?: boolean;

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

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Ảnh đơn — hero, value section' })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiPropertyOptional({ type: [String], description: 'Danh sách ảnh — intro collage' })
  @IsArray()
  @IsOptional()
  images?: string[];

  @ApiPropertyOptional({ description: 'URL video (YouTube/Vimeo/mp4)' })
  @IsString()
  @IsOptional()
  video?: string;

  @ApiProperty({ type: [SectionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionTranslationDto)
  translations: SectionTranslationDto[];
}

export class UpdateProductSectionDto extends PartialType(CreateProductSectionDto) {}

// ─── Response DTOs ────────────────────────────────────────────────────────────

export class ProductTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiPropertyOptional() metaTitle: string;
  @ApiPropertyOptional() metaDescription: string;
  @ApiPropertyOptional() description: string;
  @ApiPropertyOptional() link: string;
}

export class ProductResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() slug: string;
  @ApiPropertyOptional() thumbnail: string;
  @ApiPropertyOptional({ type: [String] }) images: string[];
  @ApiProperty() isHomeActive: boolean;
  @ApiProperty({ enum: ProductStatus }) status: ProductStatus;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ProductTranslationResponseDto] }) translations: ProductTranslationResponseDto[];
}

export class GenericItemResponseDto {
  @ApiPropertyOptional() id: string;
  @ApiPropertyOptional() type: string;
  @ApiPropertyOptional() icon: string;
  @ApiPropertyOptional() title: string;
  @ApiPropertyOptional() description: string;
  @ApiPropertyOptional() content: string;
  @ApiPropertyOptional() link: string;
}

export class SectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiPropertyOptional() tag: string;
  @ApiPropertyOptional() title: string;
  @ApiPropertyOptional() description: string;
  @ApiPropertyOptional() ctaLabel: string;
  @ApiPropertyOptional() ctaUrl: string;
  @ApiPropertyOptional() content: string;
  @ApiProperty({ type: [GenericItemResponseDto] }) items: GenericItemResponseDto[];
}

export class ProductSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() key: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiPropertyOptional() image: string;
  @ApiPropertyOptional({ type: [String] }) images: string[];
  @ApiPropertyOptional() video: string;
  @ApiProperty({ type: [SectionTranslationResponseDto] }) translations: SectionTranslationResponseDto[];
}
