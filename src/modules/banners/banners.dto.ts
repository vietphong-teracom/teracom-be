import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { BannerStatus } from './banners.enum';

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateBannerDto {
  @ApiProperty({ required: false, example: 'Sản phẩm nổi bật', description: 'Tiêu đề banner' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false, example: 'Khuyến mãi tháng 4', description: 'Phụ đề banner' })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiProperty({ example: 'banners/uuid.jpg', description: 'Object key ảnh banner (từ MinIO)' })
  @IsString()
  @IsNotEmpty()
  image: string;

  @ApiProperty({ required: false, example: '/products/123', description: 'URL khi click vào banner' })
  @IsOptional()
  @IsString()
  link?: string;

  @ApiProperty({ required: false, default: 0, description: 'Thứ tự hiển thị (nhỏ hơn = ưu tiên hơn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ enum: BannerStatus, default: BannerStatus.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(BannerStatus)
  status?: BannerStatus;
}

export class UpdateBannerDto extends PartialType(CreateBannerDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class BannerFilterDto extends PaginationDto {
  @ApiProperty({ enum: BannerStatus, required: false })
  @IsOptional()
  @IsEnum(BannerStatus)
  status?: BannerStatus;
}

export class PublicBannerFilterDto extends PaginationDto {}
