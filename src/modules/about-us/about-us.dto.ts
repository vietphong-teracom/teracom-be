import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { AboutSectionImage, AboutSectionItem } from './about-us.interface';

export class AboutSectionImageDto {
  @ApiPropertyOptional({ description: 'UUID do BE sinh, FE giữ lại khi update' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: 'https://data-minio.teracom.vn/teracom/about/banner.jpg' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  order: number;
}

export class AboutSectionItemDto {
  @ApiPropertyOptional({ description: 'UUID do BE sinh, FE giữ lại khi update' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ example: 'benefits', description: 'Nhóm item: benefits | development' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ example: 'https://data-minio.teracom.vn/icon/shield.svg' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ example: 'Bảo hiểm đầy đủ' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'Mô tả ngắn' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'mission', description: 'Chỉ dùng cho who-we-are' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'Sứ mệnh', description: 'Chỉ dùng cho who-we-are' })
  @IsOptional()
  @IsString()
  heading?: string;

  @ApiPropertyOptional({ example: 'https://data-minio.teracom.vn/about/mission.png' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ type: [String], example: ['bullet1', 'bullet2'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  points?: string[];

  @ApiPropertyOptional({ example: '200+' })
  @IsOptional()
  @IsString()
  number?: string;

  @ApiPropertyOptional({ example: 'Chuyên gia' })
  @IsOptional()
  @IsString()
  label?: string;
}

// ─── Translation ──────────────────────────────────────────────────────────────

export class AboutSectionTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ required: false, example: 'TERACOM' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiProperty({ required: false, example: 'Who We Are' })
  @IsOptional()
  @IsString()
  heading?: string;

  @ApiProperty({ required: false, example: 'Mô tả phụ' })
  @IsOptional()
  @IsString()
  subheading?: string;

  @ApiProperty({ required: false, example: 'Nội dung mô tả dài...' })
  @IsOptional()
  @IsString()
  body?: string;

  @ApiProperty({
    required: false,
    description: 'Danh sách động (mission bullets / values / stats / benefits / development)',
    type: [AboutSectionItemDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AboutSectionItemDto)
  items?: AboutSectionItem[];
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateAboutSectionDto {
  @ApiProperty({ example: 'who-we-are', description: 'Unique key per site: who-we-are | values | corporate-locations' })
  @IsString()
  @IsNotEmpty()
  sectionKey: string;

  @ApiProperty({ required: false, example: 'https://cdn.teracom.vn/about/banner.jpg' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ required: false, type: [AboutSectionImageDto], example: [{ id: 'uuid', url: 'https://cdn.teracom.vn/about/img1.jpg', order: 1 }] })
  @IsOptional()
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((image, index) =>
          typeof image === 'string' ? { url: image, order: index } : image,
        )
      : value,
  )
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AboutSectionImageDto)
  images?: AboutSectionImageDto[];

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [AboutSectionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AboutSectionTranslationDto)
  translations: AboutSectionTranslationDto[];
}

export class UpdateAboutSectionDto extends PartialType(CreateAboutSectionDto) {}

// ─── Response ─────────────────────────────────────────────────────────────────

export class AboutSectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) tag: string;
  @ApiProperty({ nullable: true }) heading: string;
  @ApiProperty({ nullable: true }) subheading: string;
  @ApiProperty({ nullable: true }) body: string;
  @ApiProperty({ nullable: true, type: [AboutSectionItemDto] }) items: AboutSectionItemDto[];
}

export class AboutSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() sectionKey: string;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ nullable: true, type: [AboutSectionImageDto] }) images: AboutSectionImage[];
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [AboutSectionTranslationResponseDto] }) translations: AboutSectionTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class AboutSectionFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}
