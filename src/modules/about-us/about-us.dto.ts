import { ApiProperty, PartialType } from '@nestjs/swagger';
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
import { AboutSectionItem } from './about-us.interface';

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
    description: 'Danh sách động (mission bullets / values / stats)',
    example: [{ type: 'mission', heading: 'Sứ mệnh', image: '', points: ['bullet1'] }],
  })
  @IsOptional()
  @IsArray()
  items?: AboutSectionItem[];
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateAboutSectionDto {
  @ApiProperty({ example: 'who-we-are', description: 'Unique key per site: who-we-are | values | corporate-locations' })
  @IsString()
  @IsNotEmpty()
  sectionKey: string;

  @ApiProperty({ required: false, type: [String], example: ['https://cdn.teracom.vn/about/img1.jpg'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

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
  @ApiProperty({ nullable: true, type: 'array', items: { type: 'object' } }) items: any[];
}

export class AboutSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() sectionKey: string;
  @ApiProperty({ nullable: true, type: [String] }) images: string[];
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
