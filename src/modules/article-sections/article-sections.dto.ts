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

export class ArticleSectionTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiPropertyOptional({ example: 'Tin tức' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  tag?: string;

  @ApiPropertyOptional({ example: 'Tin tức nổi bật' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  heading?: string;

  @ApiPropertyOptional({ example: 'Khám phá những câu chuyện mới nhất' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subheading?: string;
}

export class CreateArticleSectionDto {
  @ApiProperty({
    example: 'banner',
    description: 'Khóa định danh section: banner | featured | list',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  sectionKey: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  order?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Ảnh minh hoạ (không phụ thuộc ngôn ngữ)' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ type: [ArticleSectionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArticleSectionTranslationDto)
  translations: ArticleSectionTranslationDto[];
}

export class UpdateArticleSectionDto extends PartialType(
  OmitType(CreateArticleSectionDto, ['sectionKey'] as const),
) {}

export class ArticleSectionFilterDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class ArticleSectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) tag: string;
  @ApiProperty({ nullable: true }) heading: string;
  @ApiProperty({ nullable: true }) subheading: string;
}

export class ArticleSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() sectionKey: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ type: [ArticleSectionTranslationResponseDto] }) translations: ArticleSectionTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
