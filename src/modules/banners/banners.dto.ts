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
import { BannerStatus } from './banners.enum';

// ─── Translation ──────────────────────────────────────────────────────────────

export class BannerTranslationDto {
  @ApiProperty({ example: 'vi', description: 'Ngôn ngữ: vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ required: false, example: 'Sản phẩm nổi bật' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false, example: 'Khuyến mãi tháng 4' })
  @IsOptional()
  @IsString()
  subtitle?: string;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateBannerDto {
  @ApiProperty({ example: 'banners/uuid.jpg', description: 'Object key ảnh banner (từ MinIO)' })
  @IsString()
  @IsNotEmpty()
  image: string;

  @ApiProperty({ required: false, example: '/products/123', description: 'URL khi click vào banner' })
  @IsOptional()
  @IsString()
  link?: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ enum: BannerStatus, default: BannerStatus.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(BannerStatus)
  status?: BannerStatus;

  @ApiProperty({ type: [BannerTranslationDto], description: 'Bản dịch title/subtitle theo ngôn ngữ' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BannerTranslationDto)
  translations: BannerTranslationDto[];
}

export class UpdateBannerDto extends PartialType(CreateBannerDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class BannerFilterDto extends PaginationDto {
  @ApiProperty({ enum: BannerStatus, required: false })
  @IsOptional()
  @IsEnum(BannerStatus)
  status?: BannerStatus;

  @ApiProperty({ required: false, example: 'vi', description: 'Ngôn ngữ hiển thị translation' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class PublicBannerFilterDto extends PaginationDto {}

// ─── Response ─────────────────────────────────────────────────────────────────

export class BannerTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) title: string;
  @ApiProperty({ nullable: true }) subtitle: string;
}

export class BannerResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() image: string;
  @ApiProperty({ nullable: true }) link: string;
  @ApiProperty() order: number;
  @ApiProperty({ enum: BannerStatus }) status: BannerStatus;
  @ApiProperty({ type: [BannerTranslationResponseDto] }) translations: BannerTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
