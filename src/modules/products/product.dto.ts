import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';

// ─── Shared ───────────────────────────────────────────────────────────────────

export class IntroImageDto {
  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ required: false, example: 'Mô tả hình ảnh' })
  @IsOptional()
  @IsString()
  alt?: string;
}

export class ReorderDto {
  @ApiProperty({ example: 1, description: 'Vị trí mới (bắt đầu từ 0)' })
  @IsInt()
  @Min(0)
  order: number;
}

// ─── Product Translation ──────────────────────────────────────────────────────

export class ProductTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ required: false, example: 'Computer Vision' })
  @IsOptional()
  @IsString()
  bannerTitle?: string;

  @ApiProperty({ required: false, example: 'Giải pháp thị giác máy tính tiên tiến' })
  @IsOptional()
  @IsString()
  bannerSubtitle?: string;

  @ApiProperty({ required: false, example: 'Tìm hiểu thêm' })
  @IsOptional()
  @IsString()
  bannerButtonText?: string;

  @ApiProperty({ required: false, example: 'Giới thiệu sản phẩm' })
  @IsOptional()
  @IsString()
  introTitle?: string;

  @ApiProperty({ required: false, description: 'Nội dung giới thiệu (HTML)' })
  @IsOptional()
  @IsString()
  introContent?: string;

  @ApiProperty({ required: false, type: [IntroImageDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IntroImageDto)
  introImages?: IntroImageDto[];

  @ApiProperty({ required: false, example: 'Các thách thức doanh nghiệp' })
  @IsOptional()
  @IsString()
  challengesSectionTitle?: string;

  @ApiProperty({ required: false, example: 'Giải pháp của chúng tôi' })
  @IsOptional()
  @IsString()
  solutionsSectionTitle?: string;

  @ApiProperty({ required: false, example: 'Giá trị mang lại' })
  @IsOptional()
  @IsString()
  valuesSectionTitle?: string;
}

// ─── Product CRUD ─────────────────────────────────────────────────────────────

export class CreateProductDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bannerImageUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bannerButtonLink?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [ProductTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductTranslationDto)
  translations: ProductTranslationDto[];
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class ProductFilterDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'vi | en | ja' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;
}

export class PublicProductFilterDto {
  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Challenge Translation ────────────────────────────────────────────────────

export class ProductChallengeTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ required: false, example: 'Khó khăn trong nhận diện hình ảnh' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false, example: 'Mô tả chi tiết thách thức...' })
  @IsOptional()
  @IsString()
  description?: string;
}

// ─── Challenge CRUD ───────────────────────────────────────────────────────────

export class CreateProductChallengeDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Type(() => Number)
  productId: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  iconUrl?: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty({ type: [ProductChallengeTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductChallengeTranslationDto)
  translations: ProductChallengeTranslationDto[];
}

export class UpdateProductChallengeDto extends PartialType(CreateProductChallengeDto) {}

export class ProductChallengeFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  productId?: number;

  @ApiProperty({ required: false, description: 'vi | en | ja' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Solution Translation ─────────────────────────────────────────────────────

export class ProductSolutionTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ required: false, example: 'Phân tích hành vi khách hàng' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false, description: 'Nội dung giải pháp (HTML)' })
  @IsOptional()
  @IsString()
  content?: string;
}

// ─── Solution CRUD ────────────────────────────────────────────────────────────

export class CreateProductSolutionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Type(() => Number)
  productId: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ required: false, enum: ['left', 'right'], default: 'left' })
  @IsOptional()
  @IsIn(['left', 'right'])
  imagePosition?: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty({ type: [ProductSolutionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductSolutionTranslationDto)
  translations: ProductSolutionTranslationDto[];
}

export class UpdateProductSolutionDto extends PartialType(CreateProductSolutionDto) {}

export class ProductSolutionFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  productId?: number;

  @ApiProperty({ required: false, description: 'vi | en | ja' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Value Translation ────────────────────────────────────────────────────────

export class ProductValueTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ required: false, example: 'Tăng hiệu suất vận hành' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false, example: 'Mô tả giá trị mang lại...' })
  @IsOptional()
  @IsString()
  description?: string;
}

// ─── Value CRUD ───────────────────────────────────────────────────────────────

export class CreateProductValueDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Type(() => Number)
  productId: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiProperty({ type: [ProductValueTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductValueTranslationDto)
  translations: ProductValueTranslationDto[];
}

export class UpdateProductValueDto extends PartialType(CreateProductValueDto) {}

export class ProductValueFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  productId?: number;

  @ApiProperty({ required: false, description: 'vi | en | ja' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class ProductTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) bannerTitle: string;
  @ApiProperty({ nullable: true }) bannerSubtitle: string;
  @ApiProperty({ nullable: true }) bannerButtonText: string;
  @ApiProperty({ nullable: true }) introTitle: string;
  @ApiProperty({ nullable: true }) introContent: string;
  @ApiProperty({ nullable: true, type: 'array', items: { type: 'object', properties: { url: { type: 'string' }, alt: { type: 'string' } } } }) introImages: any[];
  @ApiProperty({ nullable: true }) challengesSectionTitle: string;
  @ApiProperty({ nullable: true }) solutionsSectionTitle: string;
  @ApiProperty({ nullable: true }) valuesSectionTitle: string;
}

export class ProductResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) bannerImageUrl: string;
  @ApiProperty({ nullable: true }) bannerButtonLink: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [ProductTranslationResponseDto] }) translations: ProductTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class ProductChallengeTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) title: string;
  @ApiProperty({ nullable: true }) description: string;
}

export class ProductChallengeResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() productId: number;
  @ApiProperty({ nullable: true }) iconUrl: string;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ProductChallengeTranslationResponseDto] }) translations: ProductChallengeTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class ProductSolutionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) title: string;
  @ApiProperty({ nullable: true }) content: string;
}

export class ProductSolutionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() productId: number;
  @ApiProperty({ nullable: true }) imageUrl: string;
  @ApiProperty() imagePosition: string;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ProductSolutionTranslationResponseDto] }) translations: ProductSolutionTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class ProductValueTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) title: string;
  @ApiProperty({ nullable: true }) description: string;
}

export class ProductValueResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() productId: number;
  @ApiProperty({ nullable: true }) imageUrl: string;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ProductValueTranslationResponseDto] }) translations: ProductValueTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
