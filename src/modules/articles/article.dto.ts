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
import { ArticleBlockType, ArticleStatus } from './article.enum';

// ─── Translation ──────────────────────────────────────────────────────────────

export class ArticleTranslationDto {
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

export class ArticleBlockDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ enum: ArticleBlockType, example: ArticleBlockType.RICHTEXT })
  @IsEnum(ArticleBlockType)
  type: ArticleBlockType;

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

// ─── Article CRUD ─────────────────────────────────────────────────────────────

export class CreateArticleDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  thumbnail?: string;

  @ApiProperty({ required: false, description: 'Ảnh banner hiển thị ở header trang chi tiết bài viết' })
  @IsOptional()
  @IsString()
  banner?: string;

  @ApiProperty({ enum: ArticleStatus, default: ArticleStatus.DRAFT, required: false })
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  publishedAt?: Date;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ type: [ArticleTranslationDto] })
  @IsArray()
  @Type(() => ArticleTranslationDto)
  translations: ArticleTranslationDto[];

  @ApiProperty({ type: [ArticleBlockDto], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => ArticleBlockDto)
  blocks?: ArticleBlockDto[];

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

export class UpdateArticleDto extends PartialType(CreateArticleDto) {}

export class ArticleFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ enum: ArticleStatus, required: false })
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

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
  categoryId?: number;

  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class PublicArticleFilterDto extends PaginationDto {
  @ApiProperty({ required: false, example: 'vi' })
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
  categoryId?: number;

  @ApiProperty({ required: false, description: 'Lọc theo slug của category (vi), vd: tin-tuc, blog, thong-bao' })
  @IsOptional()
  @IsString()
  categorySlug?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}

// ─── Category CRUD ────────────────────────────────────────────────────────────

export class ArticleCategoryTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'tin-tuc' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Tin tức' })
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

export class CreateArticleCategoryDto {
  @ApiProperty({ required: false, description: 'URL hoặc class name của icon' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ required: false, description: 'URL ảnh banner hiển thị ở header trang category' })
  @IsOptional()
  @IsString()
  banner?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ type: [ArticleCategoryTranslationDto] })
  @IsArray()
  @Type(() => ArticleCategoryTranslationDto)
  translations: ArticleCategoryTranslationDto[];
}

export class UpdateArticleCategoryDto extends PartialType(CreateArticleCategoryDto) {}

export class ArticleCategoryFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Tag CRUD ─────────────────────────────────────────────────────────────────

export class CreateArticleTagDto {
  @ApiProperty({ example: 'cong-nghe' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Công nghệ' })
  @IsString()
  @IsNotEmpty()
  nameVi: string;

  @ApiProperty({ required: false, example: 'Technology' })
  @IsOptional()
  @IsString()
  nameEn?: string;

  @ApiProperty({ required: false, example: 'テクノロジー' })
  @IsOptional()
  @IsString()
  nameJa?: string;
}

export class UpdateArticleTagDto extends PartialType(CreateArticleTagDto) {}

export class ArticleTagFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class ArticleTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() slug: string;
  @ApiProperty() title: string;
  @ApiProperty({ nullable: true }) excerpt: string;
  @ApiProperty({ nullable: true }) metaTitle: string;
  @ApiProperty({ nullable: true }) metaDescription: string;
  @ApiProperty({ nullable: true }) metaKeywords: string;
  @ApiProperty({ nullable: true }) ogTitle: string;
  @ApiProperty({ nullable: true }) ogDescription: string;
  @ApiProperty({ nullable: true }) ogImage: string;
  @ApiProperty({ nullable: true }) canonicalUrl: string;
}

export class ArticleBlockResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() type: string;
  @ApiProperty() order: number;
  @ApiProperty({ nullable: true }) content: string;
  @ApiProperty({ nullable: true }) caption: string;
  @ApiProperty({ nullable: true, type: 'object' }) metadata: Record<string, any>;
}

export class ArticleResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) thumbnail: string;
  @ApiProperty({ nullable: true }) banner: string;
  @ApiProperty() status: string;
  @ApiProperty({ nullable: true }) publishedAt: Date;
  @ApiProperty() viewCount: number;
  @ApiProperty() isFeatured: boolean;
  @ApiProperty({ type: [ArticleTranslationResponseDto] }) translations: ArticleTranslationResponseDto[];
  @ApiProperty({ type: [ArticleBlockResponseDto] }) blocks: ArticleBlockResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class ArticleCategoryTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() slug: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true }) metaTitle: string;
  @ApiProperty({ nullable: true }) metaDescription: string;
}

export class ArticleCategoryResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty({ nullable: true }) banner: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ArticleCategoryTranslationResponseDto] }) translations: ArticleCategoryTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class ArticleTagResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() slug: string;
  @ApiProperty() nameVi: string;
  @ApiProperty({ nullable: true }) nameEn: string;
  @ApiProperty({ nullable: true }) nameJa: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

// ─── Public flat response ──────────────────────────────────────────────────────

export class PublicArticleCategoryDto {
  @ApiProperty() id: number;
  @ApiProperty({ nullable: true }) slug: string;
  @ApiProperty({ nullable: true }) name: string;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty({ nullable: true }) banner: string;
  @ApiProperty({ nullable: true }) metaTitle: string;
  @ApiProperty({ nullable: true }) metaDescription: string;
  @ApiProperty() order: number;
}

export class PublicArticleTagDto {
  @ApiProperty() id: number;
  @ApiProperty() slug: string;
  @ApiProperty({ nullable: true }) name: string;
}

export class PublicArticleItemDto {
  @ApiProperty() id: number;
  @ApiProperty({ nullable: true }) thumbnail: string;
  @ApiProperty({ nullable: true }) banner: string;
  @ApiProperty() status: string;
  @ApiProperty({ nullable: true }) publishedAt: Date;
  @ApiProperty() viewCount: number;
  @ApiProperty() isFeatured: boolean;
  @ApiProperty({ nullable: true }) slug: string;
  @ApiProperty({ nullable: true }) title: string;
  @ApiProperty({ nullable: true }) excerpt: string;
  @ApiProperty({ nullable: true }) metaTitle: string;
  @ApiProperty({ nullable: true }) metaDescription: string;
  @ApiProperty({ nullable: true }) metaKeywords: string;
  @ApiProperty({ nullable: true }) ogTitle: string;
  @ApiProperty({ nullable: true }) ogDescription: string;
  @ApiProperty({ nullable: true }) ogImage: string;
  @ApiProperty({ nullable: true }) canonicalUrl: string;
  @ApiProperty({ type: [PublicArticleCategoryDto] }) categories: PublicArticleCategoryDto[];
  @ApiProperty({ type: [PublicArticleTagDto] }) tags: PublicArticleTagDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class PublicArticleDetailDto extends PublicArticleItemDto {
  @ApiProperty({ type: [ArticleBlockResponseDto] }) blocks: ArticleBlockResponseDto[];
}
