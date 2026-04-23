import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';

// ─── Translation ──────────────────────────────────────────────────────────────

export class AchievementTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: '500+', description: 'Giá trị thống kê (số/phần trăm)' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Dự án thành công', description: 'Nhãn mô tả' })
  @IsString()
  @IsNotEmpty()
  subtitle: string;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateAchievementDto {
  @ApiProperty({ required: false, example: '/uploads/icons/projects.svg', description: 'URL icon minh họa' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ required: false, default: 0, description: 'Thứ tự hiển thị (nhỏ hơn = ưu tiên hơn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ required: false, default: true, description: 'Hiển thị trên website' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [AchievementTranslationDto] })
  @IsArray()
  @Type(() => AchievementTranslationDto)
  translations: AchievementTranslationDto[];
}

export class UpdateAchievementDto extends PartialType(CreateAchievementDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class AchievementFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class PublicAchievementFilterDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class AchievementTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() title: string;
  @ApiProperty() subtitle: string;
}

export class AchievementResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) icon: string;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [AchievementTranslationResponseDto] }) translations: AchievementTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
