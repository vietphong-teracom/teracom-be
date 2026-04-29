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

export class ServiceSectionTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiPropertyOptional({ example: 'DỊCH VỤ' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  tag?: string;

  @ApiPropertyOptional({ example: 'Dịch vụ của chúng tôi' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  heading?: string;

  @ApiPropertyOptional({ example: 'Khám phá các giải pháp công nghệ từ Teracom' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subheading?: string;
}

export class CreateServiceSectionDto {
  @ApiProperty({
    example: 'services-banner',
    description: 'Khóa định danh section: services-banner | services-intro',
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

  @ApiPropertyOptional({ description: 'Ảnh banner (không phụ thuộc ngôn ngữ)' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ type: [ServiceSectionTranslationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceSectionTranslationDto)
  translations: ServiceSectionTranslationDto[];
}

export class UpdateServiceSectionDto extends PartialType(
  OmitType(CreateServiceSectionDto, ['sectionKey'] as const),
) {}

export class ServiceSectionFilterDto extends PaginationDto {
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

export class ServiceSectionTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) tag: string;
  @ApiProperty({ nullable: true }) heading: string;
  @ApiProperty({ nullable: true }) subheading: string;
}

export class ServiceSectionResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() sectionKey: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty({ type: [ServiceSectionTranslationResponseDto] }) translations: ServiceSectionTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
