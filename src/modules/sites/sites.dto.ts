import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';

// ─── Config sub-DTO ───────────────────────────────────────────────────────────

export class SiteContactConfigDto {
  @ApiProperty({ required: false, example: '0123456789' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, example: 'info@teracom.vn' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ required: false, example: 'https://facebook.com/teracom' })
  @IsOptional()
  @IsUrl()
  facebook?: string;

  @ApiProperty({ required: false, example: 'https://linkedin.com/company/teracom' })
  @IsOptional()
  @IsUrl()
  linkedin?: string;

  @ApiProperty({ required: false, example: 'https://youtube.com/@teracom' })
  @IsOptional()
  @IsUrl()
  youtube?: string;

  @ApiProperty({ required: false, example: 'teracom@gmail.com' })
  @IsOptional()
  @IsString()
  gmail?: string;
}

export class SiteRecruitmentConfigDto {
  @ApiProperty({ required: false, example: '0987654321' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, example: 'tuyendung@teracom.vn' })
  @IsOptional()
  @IsString()
  email?: string;
}

export class SiteConfigDto {
  @ApiProperty({ required: false, type: () => SiteContactConfigDto })
  @IsOptional()
  contact?: SiteContactConfigDto;

  @ApiProperty({ required: false, type: () => SiteRecruitmentConfigDto })
  @IsOptional()
  recruitment?: SiteRecruitmentConfigDto;
}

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

  @ApiProperty({ required: false, type: () => SiteConfigDto })
  @IsOptional()
  config?: SiteConfigDto;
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
  @ApiProperty({ nullable: true, type: () => SiteConfigDto }) config: SiteConfigDto;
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
