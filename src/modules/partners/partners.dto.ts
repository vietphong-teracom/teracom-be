import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { PartnerStatus } from './partners.enum';

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreatePartnerDto {
  @ApiProperty({ example: 'SEIKO', description: 'Tên đối tác' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'general/uuid.png', description: 'Object key logo (từ MinIO presign upload)' })
  @IsString()
  @IsNotEmpty()
  logo: string;

  @ApiProperty({ required: false, example: 'https://seiko.com', description: 'Website đối tác (dùng để link logo)' })
  @IsOptional()
  @Transform(({ value }) => value || undefined)
  @IsUrl()
  website?: string;

  @ApiProperty({ required: false, default: 0, description: 'Thứ tự hiển thị (nhỏ hơn = ưu tiên hơn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ enum: PartnerStatus, default: PartnerStatus.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(PartnerStatus)
  status?: PartnerStatus;
}

export class UpdatePartnerDto extends PartialType(CreatePartnerDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class PartnerFilterDto extends PaginationDto {
  @ApiProperty({ enum: PartnerStatus, required: false })
  @IsOptional()
  @IsEnum(PartnerStatus)
  status?: PartnerStatus;

  @ApiProperty({ required: false, description: 'Tìm theo tên đối tác' })
  @IsOptional()
  @IsString()
  search?: string;
}

export class PublicPartnerFilterDto extends PaginationDto {
  // Giữ PaginationDto để client có thể phân trang nếu cần,
  // nhưng mặc định limit=100 để load toàn bộ logo trong 1 request
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class PartnerResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() name: string;
  @ApiProperty() logo: string;
  @ApiProperty({ nullable: true }) website: string;
  @ApiProperty() order: number;
  @ApiProperty({ enum: PartnerStatus }) status: PartnerStatus;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
