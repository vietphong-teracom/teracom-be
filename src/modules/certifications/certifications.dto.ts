import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';

// ─── Category ─────────────────────────────────────────────────────────────────

export class CertificationCategoryTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'Chứng chỉ Quy trình Chất lượng' })
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class CreateCertificationCategoryDto {
  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [CertificationCategoryTranslationDto] })
  @IsArray()
  @Type(() => CertificationCategoryTranslationDto)
  translations: CertificationCategoryTranslationDto[];
}

export class UpdateCertificationCategoryDto extends PartialType(CreateCertificationCategoryDto) {}

export class CertificationCategoryFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// ─── Certification ────────────────────────────────────────────────────────────

export class CertificationTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'ISO 9001:2015' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false, example: 'Chứng chỉ Hệ thống Quản lý Chất lượng' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateCertificationDto {
  @ApiProperty({ description: 'ID danh mục chứng chỉ' })
  @Type(() => Number)
  @IsInt()
  categoryId: number;

  @ApiProperty({ required: false, description: 'URL logo/hình ảnh chứng chỉ' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [CertificationTranslationDto] })
  @IsArray()
  @Type(() => CertificationTranslationDto)
  translations: CertificationTranslationDto[];
}

export class UpdateCertificationDto extends PartialType(CreateCertificationDto) {}

export class CertificationFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;
}

export class PublicCertificationFilterDto extends PaginationDto {
  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class CertificationCategoryTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
}

export class CertificationCategoryResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [CertificationCategoryTranslationResponseDto] }) translations: CertificationCategoryTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class CertificationTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true }) description: string;
}

export class CertificationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() categoryId: number;
  @ApiProperty({ nullable: true }) logo: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [CertificationTranslationResponseDto] }) translations: CertificationTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
