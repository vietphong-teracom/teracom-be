import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { LeadershipStatus } from './leadership.enum';

// ─── Translation ──────────────────────────────────────────────────────────────

export class LeadershipTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Chủ tịch Hội đồng Quản trị' })
  @IsString()
  @IsNotEmpty()
  position: string;

  @ApiProperty({ required: false, description: 'Thông điệp / mô tả dài (dùng cho phần nổi bật)' })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ required: false, description: 'Câu trích dẫn ngắn hiển thị dưới profile (tối đa 500 ký tự)' })
  @IsOptional()
  @IsString()
  quote?: string;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateLeadershipDto {
  @ApiProperty({ required: false, example: '/uploads/leaders/avatar.jpg' })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({ required: false, default: 0, description: 'Thứ tự hiển thị (nhỏ hơn = ưu tiên hơn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ required: false, default: false, description: 'Hiển thị ở mục Leadership Message' })
  @IsOptional()
  @IsBoolean()
  isFeature?: boolean;

  @ApiProperty({ enum: LeadershipStatus, default: LeadershipStatus.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(LeadershipStatus)
  status?: LeadershipStatus;

  @ApiProperty({ type: [LeadershipTranslationDto] })
  @IsArray()
  @Type(() => LeadershipTranslationDto)
  translations: LeadershipTranslationDto[];
}

export class UpdateLeadershipDto extends PartialType(CreateLeadershipDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class LeadershipFilterDto extends PaginationDto {
  @ApiProperty({ enum: LeadershipStatus, required: false })
  @IsOptional()
  @IsEnum(LeadershipStatus)
  status?: LeadershipStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isFeature?: boolean;

  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class PublicLeadershipFilterDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiProperty({ required: false, description: 'Chỉ lấy thành viên nổi bật' })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isFeature?: boolean;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class LeadershipTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() name: string;
  @ApiProperty() position: string;
  @ApiProperty({ nullable: true }) message: string;
  @ApiProperty({ nullable: true }) quote: string;
}

export class LeadershipResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) avatar: string;
  @ApiProperty() order: number;
  @ApiProperty() isFeature: boolean;
  @ApiProperty() status: string;
  @ApiProperty({ type: [LeadershipTranslationResponseDto] }) translations: LeadershipTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
