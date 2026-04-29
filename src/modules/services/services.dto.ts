import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PaginationDto } from '../../base/base.dto';
import { ServiceStatus } from './services.enum';

// ─── Block Items ──────────────────────────────────────────────────────────────

export class ServiceBlockItemDto {
  @ApiProperty({ enum: ['card', 'numbered', 'bullet', 'stat'] })
  @IsString()
  @IsNotEmpty()
  type: 'card' | 'numbered' | 'bullet' | 'stat';

  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() heading?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Type(() => Number) step?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() value?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() label?: string;
}

// ─── Block Translations ───────────────────────────────────────────────────────

export class ServiceBlockTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) tag?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(255) heading?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) subheading?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() body?: string;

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
    description: 'Block key: hero | overview | features | process | why-us | technologies',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  blockKey: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  order?: number;

  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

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
  @ApiProperty() type: string;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty({ nullable: true }) heading: string;
  @ApiProperty({ nullable: true }) description: string;
  @ApiProperty({ nullable: true }) step: number;
  @ApiProperty({ nullable: true }) value: string;
  @ApiProperty({ nullable: true }) label: string;
}

export class ServiceBlockTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) tag: string;
  @ApiProperty({ nullable: true }) heading: string;
  @ApiProperty({ nullable: true }) subheading: string;
  @ApiProperty({ nullable: true }) body: string;
  @ApiProperty({ type: [ServiceBlockItemResponseDto], nullable: true }) items: ServiceBlockItemResponseDto[];
}

export class ServiceBlockResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() blockKey: string;
  @ApiProperty() order: number;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ type: [String], nullable: true }) images: string[];
  @ApiProperty({ type: [ServiceBlockTranslationResponseDto] }) translations: ServiceBlockTranslationResponseDto[];
}

export class ServiceTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true }) shortDescription: string;
  @ApiProperty({ nullable: true }) metaTitle: string;
  @ApiProperty({ nullable: true }) metaDescription: string;
}

export class ServiceResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() slug: string;
  @ApiProperty({ nullable: true }) thumbnail: string;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty() order: number;
  @ApiProperty({ enum: ServiceStatus }) status: ServiceStatus;
  @ApiProperty({ type: [ServiceTranslationResponseDto] }) translations: ServiceTranslationResponseDto[];
  @ApiProperty({ type: [ServiceBlockResponseDto] }) blocks: ServiceBlockResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
