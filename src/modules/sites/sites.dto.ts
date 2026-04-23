import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';

// ─── Site ─────────────────────────────────────────────────────────────────────

export class CreateSiteDto {
  @ApiProperty({ example: 'Teracom' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ example: 'teracom', description: 'Slug định danh duy nhất' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  slug: string;

  @ApiProperty({ required: false, example: 'teracom.vn' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  domain?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false, description: 'Cấu hình mở rộng dạng JSON (logo, màu sắc, ...)' })
  @IsOptional()
  config?: Record<string, any>;
}

export class UpdateSiteDto extends PartialType(CreateSiteDto) {}

export class SiteFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// ─── UserSite ─────────────────────────────────────────────────────────────────

export class AssignUserDto {
  @ApiProperty({ description: 'ID của user cần thêm vào site' })
  @Type(() => Number)
  @IsInt()
  userId: number;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class SiteResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty() slug: string;
  @ApiProperty({ nullable: true }) domain: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ nullable: true, type: 'object' }) config: Record<string, any>;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class SiteUserResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() email: string;
  @ApiProperty() fullName: string;
  @ApiProperty({ nullable: true }) avatar: string;
  @ApiProperty() isActive: boolean;
}
