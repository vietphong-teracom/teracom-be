import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';

// ─── Translation ──────────────────────────────────────────────────────────────

export class BranchTranslationDto {
  @ApiProperty({ example: 'vi', description: 'vi | en | ja' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'TERACOM_JSC', description: 'Tên công ty / chi nhánh', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiProperty({ example: '03rd & 06th Floor, ATS Building, 252 Hoang Quoc Viet Street', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @ApiProperty({ example: 'CEO Khúc Duyệt', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  ceoName?: string;

  @ApiProperty({ example: 'Phát triển phần mềm, dịch vụ và sản phẩm liên quan AI...', required: false })
  @IsOptional()
  @IsString()
  businessAreas?: string;

  @ApiProperty({ example: ['No.25T2, Hoang Dao Thuy Street, Thanh Xuan Ward, Ha Noi'], type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  subBranch?: string[];
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export class CreateBranchDto {
  @ApiProperty({ example: 'vi', description: 'Mã quốc gia/khu vực để group trên FE: vi | ja | ...' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  country: string;

  @ApiProperty({ example: '12/2019', description: 'Năm/tháng thành lập', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  foundedAt?: string;

  @ApiProperty({ example: 200, description: 'Số lượng nhân viên', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  employeeCount?: number;

  @ApiProperty({ default: 0, description: 'Thứ tự hiển thị', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ default: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ type: [BranchTranslationDto] })
  @IsArray()
  @Type(() => BranchTranslationDto)
  translations: BranchTranslationDto[];
}

export class UpdateBranchDto extends PartialType(CreateBranchDto) {}

// ─── Filter ───────────────────────────────────────────────────────────────────

export class BranchFilterDto extends PaginationDto {
  @ApiProperty({ required: false, example: 'vi', description: 'Filter theo quốc gia' })
  @IsOptional()
  @IsString()
  country?: string;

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

export class PublicBranchFilterDto {
  @ApiProperty({ required: false, description: 'vi | en | ja', example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class BranchTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty({ nullable: true }) name: string;
  @ApiProperty({ nullable: true }) address: string;
  @ApiProperty({ nullable: true }) ceoName: string;
  @ApiProperty({ nullable: true }) businessAreas: string;
  @ApiProperty({ nullable: true, type: [String] }) subBranch: string[] | null;
}

export class BranchResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() country: string;
  @ApiProperty({ nullable: true }) foundedAt: string;
  @ApiProperty({ nullable: true }) employeeCount: number;
  @ApiProperty() order: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty({ type: [BranchTranslationResponseDto] }) translations: BranchTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class PublicBranchGroupDto {
  @ApiProperty({ description: 'Mã quốc gia (vi | ja | ...)' }) country: string;
  @ApiProperty({ type: [BranchResponseDto] }) branches: BranchResponseDto[];
}
