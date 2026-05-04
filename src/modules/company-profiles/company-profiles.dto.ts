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
import { CompanyProfileType } from './company-profiles.enum';

// ─── Translation ──────────────────────────────────────────────────────────────

export class CompanyProfileTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'Download Profile', description: 'Nhãn nút tải xuống' })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty({ example: 'https://cdn.teracom.vn/profiles/company-vi.pdf', description: 'URL file tải xuống' })
  @IsOptional()
  @IsString()
  fileUrl?: string;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateCompanyProfileDto {
  @ApiProperty({
    enum: CompanyProfileType,
    default: CompanyProfileType.COMPANY,
    description: 'Loại profile: company | product | technical | other',
  })
  @IsEnum(CompanyProfileType)
  type: CompanyProfileType;

  @ApiProperty({ required: false, default: 0, description: 'Thứ tự hiển thị (nhỏ hơn = ưu tiên hơn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ required: false, default: true, description: 'Hiển thị trên website' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [CompanyProfileTranslationDto], description: 'Bản dịch theo ngôn ngữ (vi/en/ja)' })
  @IsArray()
  @Type(() => CompanyProfileTranslationDto)
  translations: CompanyProfileTranslationDto[];
}

export class UpdateCompanyProfileDto extends PartialType(CreateCompanyProfileDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class CompanyProfileFilterDto extends PaginationDto {
  @ApiProperty({ required: false, enum: CompanyProfileType })
  @IsOptional()
  @IsEnum(CompanyProfileType)
  type?: CompanyProfileType;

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

export class PublicCompanyProfileFilterDto extends PaginationDto {
  @ApiProperty({ required: false, enum: CompanyProfileType })
  @IsOptional()
  @IsEnum(CompanyProfileType)
  type?: CompanyProfileType;

  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class CompanyProfileTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) label: string;
  @ApiProperty({ nullable: true }) fileUrl: string;
}

export class CompanyProfileResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ enum: CompanyProfileType }) type: CompanyProfileType;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [CompanyProfileTranslationResponseDto] }) translations: CompanyProfileTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
