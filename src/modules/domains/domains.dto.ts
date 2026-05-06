import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { DomainStatus } from './domains.enum';

// ─── Translation ───────────────────────────────────────────────────────────────

export class DomainTranslationDto {
  @ApiProperty({ example: 'vi', description: 'Mã ngôn ngữ: vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'Ngân hàng', description: 'Tên lĩnh vực' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false, example: 'Giải pháp công nghệ cho ngành ngân hàng', description: 'Mô tả ngắn' })
  @IsOptional()
  @IsString()
  description?: string;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateDomainDto {
  @ApiProperty({ required: false, example: 'general/uuid.png', description: 'Object key ảnh (từ MinIO presign upload)' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ required: false, default: 0, description: 'Thứ tự hiển thị (nhỏ hơn = ưu tiên hơn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ enum: DomainStatus, default: DomainStatus.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(DomainStatus)
  status?: DomainStatus;

  @ApiProperty({ type: [DomainTranslationDto], description: 'Danh sách bản dịch (vi, en, ja)' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DomainTranslationDto)
  translations: DomainTranslationDto[];
}

export class UpdateDomainDto extends PartialType(CreateDomainDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class DomainFilterDto extends PaginationDto {
  @ApiProperty({ enum: DomainStatus, required: false })
  @IsOptional()
  @IsEnum(DomainStatus)
  status?: DomainStatus;

  @ApiProperty({ required: false, description: 'Tìm theo tên lĩnh vực' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: 'Lọc theo ngôn ngữ (vi | en | ja)' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class PublicDomainFilterDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'Ngôn ngữ (vi | en | ja) — ưu tiên hơn Accept-Language header' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class DomainTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true }) description: string;
}

export class DomainResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty() order: number;
  @ApiProperty({ enum: DomainStatus }) status: DomainStatus;
  @ApiProperty({ type: [DomainTranslationResponseDto] }) translations: DomainTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class PublicDomainItemDto {
  @ApiProperty() id: number;
  @ApiProperty({ nullable: true }) image: string;
  @ApiProperty() order: number;
  @ApiProperty({ nullable: true }) name: string;
  @ApiProperty({ nullable: true }) description: string;
}
