import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  Matches,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PaginationDto } from '../../base/base.dto';

export class PageSectionItemDto {
  @ApiPropertyOptional({ description: 'UUID do BE sinh, FE giữ lại khi update' })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiPropertyOptional({ example: 'benefits', description: 'Nhóm: benefits | development' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ example: 'https://data-minio.teracom.vn/icon/shield.svg' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({
    example: 'https://data-minio.teracom.vn/hitex/home/services/web-development.jpg',
    description: 'Ảnh đại diện của item, dùng cho các thẻ dịch vụ trang chủ',
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ example: '/services/web-development', description: 'Đường dẫn khi chọn item' })
  @IsOptional()
  @IsString()
  href?: string;

  @ApiPropertyOptional({ example: 'Bảo hiểm đầy đủ' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'Mô tả ngắn' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '500+', description: 'Giá trị thống kê của Hero section' })
  @IsOptional()
  @IsString()
  value?: string;
}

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

  @ApiPropertyOptional({ description: 'Nội dung HTML dài (Life at TERACOM body)' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ type: [PageSectionItemDto], description: 'Items có icon + title, phân nhóm qua group' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PageSectionItemDto)
  items?: PageSectionItemDto[];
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

  @ApiPropertyOptional({ example: 'https://data-minio.teracom.vn/teracom/home/hero.png', description: 'Ảnh banner chính (không phụ thuộc ngôn ngữ)' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ example: '#FFFFFF', description: 'Màu nền dạng hex #RRGGBB; dùng khi không có ảnh nền' })
  @IsOptional()
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'backgroundColor must be a 6-digit hex color' })
  backgroundColor?: string | null;

  @ApiPropertyOptional({ type: [String], description: 'Danh sách link ảnh phụ' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string'
      ? (() => {
          try {
            return JSON.parse(value);
          } catch {
            return value;
          }
        })()
      : value,
  )
  @IsArray()
  @IsString({ each: true })
  images?: string[];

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

export class PageSectionItemResponseDto {
  @ApiProperty({ nullable: true }) id: string;
  @ApiProperty({ nullable: true }) group: string;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ nullable: true }) href: string;
  @ApiProperty({ nullable: true }) title: string;
  @ApiProperty({ nullable: true }) description: string;
  @ApiProperty({ nullable: true, example: '500+' }) value: string;
}

export class PageSectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() tag: string;
  @ApiProperty() heading: string;
  @ApiProperty({ nullable: true }) subheading: string;
  @ApiProperty({ nullable: true }) content: string;
  @ApiProperty({ type: [PageSectionItemResponseDto], nullable: true }) items: PageSectionItemResponseDto[];
}

export class PageSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() sectionKey: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ nullable: true, example: '#FFFFFF' }) backgroundColor: string | null;
  @ApiProperty({ type: [String], nullable: true }) images: string[];
  @ApiProperty({ type: [PageSectionTranslationResponseDto] }) translations: PageSectionTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
