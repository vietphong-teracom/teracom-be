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
import { SolutionSectionKey, SolutionStatus } from './solutions.enum';

export class SolutionGroupTranslationDto {
  @ApiProperty({ example: 'vi' }) @IsString() @IsNotEmpty() lang: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class CreateSolutionGroupDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) slug: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) icon?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Type(() => Number) order?: number;
  @ApiProperty({ type: [SolutionGroupTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SolutionGroupTranslationDto)
  translations: SolutionGroupTranslationDto[];
}

export class UpdateSolutionGroupDto extends PartialType(CreateSolutionGroupDto) {}

export class SolutionBlockItemDto {
  @ApiPropertyOptional() @IsOptional() @IsString() id?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() type?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() content?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() link?: string;
}

export class SolutionBlockTranslationDto {
  @ApiProperty({ example: 'vi' }) @IsString() @IsNotEmpty() lang: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) tag?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(255) title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() content?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) ctaLabel?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) ctaUrl?: string;
  @ApiPropertyOptional({ type: [SolutionBlockItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SolutionBlockItemDto)
  items?: SolutionBlockItemDto[];
}

export class CreateSolutionBlockDto {
  @ApiProperty({ enum: SolutionSectionKey })
  @IsEnum(SolutionSectionKey)
  @IsNotEmpty()
  blockKey: SolutionSectionKey;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Type(() => Number) order?: number;
  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() video?: string;
  @ApiPropertyOptional({ type: [SolutionBlockTranslationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SolutionBlockTranslationDto)
  translations?: SolutionBlockTranslationDto[];
}

export class UpdateSolutionBlockDto extends PartialType(CreateSolutionBlockDto) {}

export class SolutionTranslationDto {
  @ApiProperty({ example: 'vi' }) @IsString() @IsNotEmpty() lang: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) shortDescription?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(70) metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(160) metaDescription?: string;
}

export class CreateSolutionDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(255) slug: string;
  @ApiProperty() @IsInt() @Type(() => Number) groupId: number;
  @ApiPropertyOptional() @IsOptional() @IsString() thumbnail?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Type(() => Number) order?: number;
  @ApiPropertyOptional({ enum: SolutionStatus, default: SolutionStatus.DRAFT })
  @IsOptional()
  @IsEnum(SolutionStatus)
  status?: SolutionStatus;
  @ApiPropertyOptional({ type: [SolutionTranslationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SolutionTranslationDto)
  translations?: SolutionTranslationDto[];
}

export class UpdateSolutionDto extends PartialType(OmitType(CreateSolutionDto, ['slug'] as const)) {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(255) slug?: string;
}

export class SolutionFilterDto extends PaginationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() lang?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Type(() => Number) groupId?: number;
  @ApiPropertyOptional({ enum: SolutionStatus })
  @IsOptional()
  @IsEnum(SolutionStatus)
  status?: SolutionStatus;
}

export class PublicSolutionFilterDto extends PaginationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() lang?: string;
}
