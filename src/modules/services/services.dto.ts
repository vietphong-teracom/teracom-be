import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PaginationDto } from '../../base/base.dto';
import { ServiceSectionKey, ServiceStatus } from './services.enum';

// ─── Service Group Translations ────────────────────────────────────────────────

export class ServiceGroupTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'Dịch vụ phát triển phần mềm' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ description: 'Mô tả nhóm dịch vụ' })
  @IsOptional()
  @IsString()
  description?: string;
}

// ─── Service Group CRUD ───────────────────────────────────────────────────────

export class CreateServiceGroupDto {
  @ApiProperty({ example: 'software-development', description: 'slug duy nhất trong site' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  slug: string;

  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) icon?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  order?: number;

  @ApiProperty({ type: [ServiceGroupTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceGroupTranslationDto)
  translations: ServiceGroupTranslationDto[];
}

export class UpdateServiceGroupDto extends PartialType(CreateServiceGroupDto) {}

export class ServiceGroupResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() slug: string;
  @ApiPropertyOptional() icon: string;
  @ApiProperty() order: number;
  @ApiProperty({ type: [ServiceGroupTranslationDto] }) translations: ServiceGroupTranslationDto[];
}

// ─── Block Items ──────────────────────────────────────────────────────────────

export class ServiceBlockItemDto {
  @ApiPropertyOptional({ description: 'ID do BE cấp; bỏ trống khi tạo mới' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Loại item để FE render (card, stat, bullet...)' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ description: 'Nội dung HTML' }) @IsOptional() @IsString() content?: string;
  @ApiPropertyOptional({ description: 'Link điều hướng của item' }) @IsOptional() @IsString() link?: string;
}

// ─── Block Translations ───────────────────────────────────────────────────────

export class ServiceBlockTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) tag?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(255) title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ description: 'Nội dung HTML' }) @IsOptional() @IsString() content?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) ctaLabel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) ctaUrl?: string;

  @ApiPropertyOptional({ type: [ServiceBlockItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceBlockItemDto)
  items?: ServiceBlockItemDto[];
}

// ─── Block CRUD ───────────────────────────────────────────────────────────────

export class CreateServiceBlockDto {
  @ApiProperty({
    example: 'hero',
    description:
      'Block key: hero | feature-cards | intro | service-highlight-labo | process-timeline | capabilities-grid | capabilities-accordion | value-props | contact-cta | comprehensive-dev | odc-capabilities',
  })
  @IsEnum(ServiceSectionKey)
  @IsNotEmpty()
  @MaxLength(100)
  blockKey: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({ description: 'URL video (YouTube/Vimeo/mp4)' })
  @IsOptional()
  @IsString()
  video?: string;

  @ApiPropertyOptional({ type: [ServiceBlockTranslationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceBlockTranslationDto)
  translations?: ServiceBlockTranslationDto[];
}

export class UpdateServiceBlockDto extends PartialType(CreateServiceBlockDto) {}

// ─── Service Translations ─────────────────────────────────────────────────────

export class ServiceTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'Application Development' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) shortDescription?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(70) metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(160) metaDescription?: string;
}

// ─── Service CRUD ─────────────────────────────────────────────────────────────

export class CreateServiceDto {
  @ApiProperty({ example: 'application-development' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  slug: string;

  @ApiPropertyOptional({ description: 'ID nhóm dịch vụ' })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  groupId?: number;

  @ApiPropertyOptional() @IsOptional() @IsString() thumbnail?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  order?: number;

  @ApiPropertyOptional({ enum: ServiceStatus, default: ServiceStatus.DRAFT })
  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;

  @ApiPropertyOptional({ type: [ServiceTranslationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceTranslationDto)
  translations?: ServiceTranslationDto[];
}

export class UpdateServiceDto extends PartialType(OmitType(CreateServiceDto, ['slug'] as const)) {
  @ApiPropertyOptional({ example: 'application-development' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  slug?: string;
}

// ─── Filters ──────────────────────────────────────────────────────────────────

export class ServiceFilterDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiPropertyOptional({ description: 'ID nhóm dịch vụ' })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  groupId?: number;

  @ApiPropertyOptional({ enum: ServiceStatus })
  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;
}

export class PublicServiceFilterDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response DTOs ────────────────────────────────────────────────────────────

export class ServiceBlockItemResponseDto {
  @ApiPropertyOptional() id: string;
  @ApiPropertyOptional() type: string;
  @ApiPropertyOptional() icon: string;
  @ApiPropertyOptional() title: string;
  @ApiPropertyOptional() description: string;
  @ApiPropertyOptional() content: string;
  @ApiPropertyOptional() link: string;
}

export class ServiceBlockTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiPropertyOptional() tag: string;
  @ApiPropertyOptional() title: string;
  @ApiPropertyOptional() description: string;
  @ApiPropertyOptional() content: string;
  @ApiPropertyOptional() ctaLabel: string;
  @ApiPropertyOptional() ctaUrl: string;
  @ApiProperty({ type: [ServiceBlockItemResponseDto] }) items: ServiceBlockItemResponseDto[];
}

export class ServiceBlockResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: ServiceSectionKey }) blockKey: ServiceSectionKey;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiPropertyOptional() image: string;
  @ApiPropertyOptional({ type: [String] }) images: string[];
  @ApiPropertyOptional() video: string;
  @ApiProperty({ type: [ServiceBlockTranslationResponseDto] }) translations: ServiceBlockTranslationResponseDto[];
}

export class ServiceTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiPropertyOptional() shortDescription: string;
  @ApiPropertyOptional() metaTitle: string;
  @ApiPropertyOptional() metaDescription: string;
}

export class ServiceResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() slug: string;
  @ApiPropertyOptional() thumbnail: string;
  @ApiPropertyOptional() icon: string;
  @ApiProperty() order: number;
  @ApiProperty({ enum: ServiceStatus }) status: ServiceStatus;
  @ApiProperty({ type: [ServiceTranslationResponseDto] }) translations: ServiceTranslationResponseDto[];
  @ApiProperty({ type: [ServiceBlockResponseDto] }) blocks: ServiceBlockResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
