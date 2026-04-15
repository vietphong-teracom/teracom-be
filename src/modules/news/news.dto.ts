import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { NewsBlockType, NewsStatus } from './news.enum';

// ─── Translation ──────────────────────────────────────────────────────────────

export class NewsTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'tin-tuc-cong-ty-teracom' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Tin tức công ty Teracom' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ required: false, example: 'Tóm tắt ngắn về bài viết...' })
  @IsOptional()
  @IsString()
  excerpt?: string;

  @ApiProperty({ required: false, maxLength: 70 })
  @IsOptional()
  @IsString()
  @MaxLength(70)
  metaTitle?: string;

  @ApiProperty({ required: false, maxLength: 160 })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  metaDescription?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  metaKeywords?: string;

  @ApiProperty({ required: false, maxLength: 70 })
  @IsOptional()
  @IsString()
  @MaxLength(70)
  ogTitle?: string;

  @ApiProperty({ required: false, maxLength: 300 })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  ogDescription?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  ogImage?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  canonicalUrl?: string;
}

// ─── Block ────────────────────────────────────────────────────────────────────

export class NewsBlockDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ enum: NewsBlockType, example: NewsBlockType.RICHTEXT })
  @IsEnum(NewsBlockType)
  type: NewsBlockType;

  @ApiProperty({ example: 1, description: 'Thứ tự hiển thị (bắt đầu từ 1)' })
  @IsInt()
  order: number;

  @ApiProperty({ required: false, description: 'HTML content hoặc URL tùy type' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  caption?: string;

  @ApiProperty({ required: false, description: 'Metadata mở rộng dạng JSON' })
  @IsOptional()
  metadata?: Record<string, any>;
}

// ─── News CRUD ────────────────────────────────────────────────────────────────

export class CreateNewsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  thumbnail?: string;

  @ApiProperty({ enum: NewsStatus, default: NewsStatus.DRAFT, required: false })
  @IsOptional()
  @IsEnum(NewsStatus)
  status?: NewsStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  publishedAt?: Date;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ type: [NewsTranslationDto] })
  @IsArray()
  @Type(() => NewsTranslationDto)
  translations: NewsTranslationDto[];

  @ApiProperty({ type: [NewsBlockDto], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => NewsBlockDto)
  blocks?: NewsBlockDto[];

  @ApiProperty({ type: [Number], required: false, example: [1, 2] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  categoryIds?: number[];

  @ApiProperty({ type: [Number], required: false, example: [1, 2] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  tagIds?: number[];
}

export class UpdateNewsDto extends PartialType(CreateNewsDto) {}

export class NewsFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ enum: NewsStatus, required: false })
  @IsOptional()
  @IsEnum(NewsStatus)
  status?: NewsStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class PublicNewsFilterDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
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
  isFeatured?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}

// ─── Category ─────────────────────────────────────────────────────────────────

export class NewsCategoryTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'cong-nghe' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Công nghệ' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false, maxLength: 70 })
  @IsOptional()
  @IsString()
  @MaxLength(70)
  metaTitle?: string;

  @ApiProperty({ required: false, maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  metaDescription?: string;
}

export class CreateNewsCategoryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  parentId?: number;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ type: [NewsCategoryTranslationDto] })
  @IsArray()
  @Type(() => NewsCategoryTranslationDto)
  translations: NewsCategoryTranslationDto[];
}

export class UpdateNewsCategoryDto extends PartialType(CreateNewsCategoryDto) {}

export class NewsCategoryFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  parentId?: number;

  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Tag ──────────────────────────────────────────────────────────────────────

export class CreateNewsTagDto {
  @ApiProperty({ example: 'cong-nghe-ai' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Công nghệ AI' })
  @IsString()
  @IsNotEmpty()
  nameVi: string;

  @ApiProperty({ required: false, example: 'AI Technology' })
  @IsOptional()
  @IsString()
  nameEn?: string;

  @ApiProperty({ required: false, example: 'AI技術' })
  @IsOptional()
  @IsString()
  nameJa?: string;
}

export class UpdateNewsTagDto extends PartialType(CreateNewsTagDto) {}

export class NewsTagFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}
