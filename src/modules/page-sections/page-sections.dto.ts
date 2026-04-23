import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PaginationDto } from '../../base/base.dto';

export class PageSectionTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'News' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  tag: string;

  @ApiProperty({ example: 'The Highlights of Our Journey' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  heading: string;

  @ApiPropertyOptional({ example: 'Discover our latest stories' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subheading?: string;
}

export class CreatePageSectionDto {
  @ApiProperty({ example: 'news' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  sectionKey: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'https://data-minio.teracom.vn/teracom/home/hero.png', description: 'Ảnh minh hoạ cho section (không phụ thuộc ngôn ngữ)' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ type: [PageSectionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PageSectionTranslationDto)
  translations: PageSectionTranslationDto[];
}

export class UpdatePageSectionDto extends PartialType(
  OmitType(CreatePageSectionDto, ['sectionKey'] as const),
) {}

export class PageSectionFilterDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}

export class PublicPageSectionFilterDto {
  @ApiPropertyOptional({ example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class PageSectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() tag: string;
  @ApiProperty() heading: string;
  @ApiProperty({ nullable: true }) subheading: string;
}

export class PageSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() sectionKey: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ type: [PageSectionTranslationResponseDto] }) translations: PageSectionTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
