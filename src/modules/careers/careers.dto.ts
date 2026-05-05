import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../base/base.dto';
import { ApplicationStatus, CareerBlockType, CareerStatus, JobType } from './careers.enum';

// ─── Category ─────────────────────────────────────────────────────────────────

export class CareerCategoryTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'backend-developer' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Backend Developer' })
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class CreateCareerCategoryDto {
  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiProperty({ type: [CareerCategoryTranslationDto] })
  @IsArray()
  @Type(() => CareerCategoryTranslationDto)
  translations: CareerCategoryTranslationDto[];
}

export class UpdateCareerCategoryDto extends PartialType(CreateCareerCategoryDto) {}

// ─── Career Translation ───────────────────────────────────────────────────────

export class CareerTranslationDto {
  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 'backend-developer-teracom' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Backend Developer' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ required: false, example: 'Hà Nội' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false, maxLength: 70 })
  @IsOptional()
  @IsString()
  @MaxLength(70)
  metaTitle?: string;

  @ApiProperty({ required: false, maxLength: 160 })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  metaDescription?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  metaKeywords?: string;
}

// ─── Career Block ─────────────────────────────────────────────────────────────

export class CareerBlockDto {
  @ApiProperty({ enum: CareerBlockType, example: CareerBlockType.RICHTEXT })
  @IsEnum(CareerBlockType)
  type: CareerBlockType;

  @ApiProperty({ example: 'vi' })
  @IsString()
  @IsNotEmpty()
  lang: string;

  @ApiProperty({ example: 0 })
  @IsInt()
  @Min(0)
  order: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  caption?: string;

  @ApiProperty({ required: false, type: Object })
  @IsOptional()
  metadata?: Record<string, any>;
}

// ─── Career CRUD ──────────────────────────────────────────────────────────────

export class CreateCareerDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiProperty({ enum: CareerStatus, default: CareerStatus.ACTIVE, required: false })
  @IsOptional()
  @IsEnum(CareerStatus)
  status?: CareerStatus;

  @ApiProperty({ enum: JobType, default: JobType.FULL_TIME, required: false })
  @IsOptional()
  @IsEnum(JobType)
  jobType?: JobType;

  @ApiProperty({ required: false, example: 500, description: 'Lương tối thiểu (USD)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  salaryMin?: number;

  @ApiProperty({ required: false, example: 1000, description: 'Lương tối đa (USD)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  salaryMax?: number;

  @ApiProperty({ required: false, default: 'USD' })
  @IsOptional()
  @IsString()
  salaryCurrency?: string;

  @ApiProperty({ required: false, default: 1, description: 'Số lượng tuyển dụng' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  openings?: number;

  @ApiProperty({ required: false, example: '2026-06-30' })
  @IsOptional()
  deadline?: Date;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ type: [CareerTranslationDto] })
  @IsArray()
  @Type(() => CareerTranslationDto)
  translations: CareerTranslationDto[];

  @ApiProperty({ type: [CareerBlockDto], required: false })
  @IsOptional()
  @IsArray()
  @Type(() => CareerBlockDto)
  blocks?: CareerBlockDto[];
}

export class UpdateCareerDto extends PartialType(CreateCareerDto) {}

export class CareerCategoryFilterDto {
  @ApiProperty({ required: false, example: 'vi', description: 'vi | en | ja' })
  @IsOptional()
  @IsString()
  lang?: string;
}

export class CareerFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ enum: CareerStatus, required: false })
  @IsOptional()
  @IsEnum(CareerStatus)
  status?: CareerStatus;

  @ApiProperty({ enum: JobType, required: false })
  @IsOptional()
  @IsEnum(JobType)
  jobType?: JobType;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ required: false, example: 'vi' })
  @IsOptional()
  @IsString()
  lang?: string;
}

// ─── Job Application ──────────────────────────────────────────────────────────

export class CreateJobApplicationDto {
  @ApiProperty({ required: false, description: 'ID vị trí ứng tuyển (có thể null nếu ứng tuyển chung)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  careerId?: number;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: 'example@email.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ required: false, example: '0912345678' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, example: 'https://linkedin.com/in/example' })
  @IsOptional()
  @IsString()
  profileLink?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ required: false, description: 'fileKey trả về từ POST /job-applications/presign-cv' })
  @IsOptional()
  @IsString()
  cvFileKey?: string;

  @ApiProperty({ required: false, description: 'Public URL file CV (publicUrl từ presign-cv)' })
  @IsOptional()
  @IsString()
  cvFileUrl?: string;

  @ApiProperty({ required: false, description: 'Tên file CV gốc' })
  @IsOptional()
  @IsString()
  cvFileName?: string;
}

export class UpdateJobApplicationDto {
  @ApiProperty({ enum: ApplicationStatus, required: false })
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @ApiProperty({ required: false, description: 'Ghi chú nội bộ của admin' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class PresignCvDto {
  @ApiProperty({
    example: 'my-cv.pdf',
    description: 'Tên file CV gốc (hỗ trợ: .pdf, .doc, .docx, .xls, .xlsx)',
  })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({
    example: 'application/pdf',
    description: 'MIME type: application/pdf | application/msword | application/vnd.openxmlformats-officedocument.wordprocessingml.document | application/vnd.ms-excel | application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  @IsString()
  @IsNotEmpty()
  contentType: string;
}

export class JobApplicationFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ enum: ApplicationStatus, required: false })
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  careerId?: number;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export class CareerCategoryTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() slug: string;
  @ApiProperty() name: string;
}

export class CareerCategoryResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty() order: number;
  @ApiProperty({ type: [CareerCategoryTranslationResponseDto] }) translations: CareerCategoryTranslationResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class CareerTranslationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() lang: string;
  @ApiProperty() slug: string;
  @ApiProperty() title: string;
  @ApiProperty({ nullable: true }) location: string;
  @ApiProperty({ nullable: true }) metaTitle: string;
  @ApiProperty({ nullable: true }) metaDescription: string;
  @ApiProperty({ nullable: true }) metaKeywords: string;
}

export class CareerBlockResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ enum: CareerBlockType }) type: CareerBlockType;
  @ApiProperty() lang: string;
  @ApiProperty() order: number;
  @ApiProperty({ nullable: true }) content: string;
  @ApiProperty({ nullable: true }) caption: string;
  @ApiProperty({ nullable: true, type: Object }) metadata: Record<string, any>;
}

export class CareerResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) categoryId: number;
  @ApiProperty() status: string;
  @ApiProperty() jobType: string;
  @ApiProperty({ nullable: true }) salaryMin: number;
  @ApiProperty({ nullable: true }) salaryMax: number;
  @ApiProperty() salaryCurrency: string;
  @ApiProperty() openings: number;
  @ApiProperty({ nullable: true }) deadline: Date;
  @ApiProperty() isFeatured: boolean;
  @ApiProperty({ type: [CareerTranslationResponseDto] }) translations: CareerTranslationResponseDto[];
  @ApiProperty({ type: [CareerBlockResponseDto] }) blocks: CareerBlockResponseDto[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class JobApplicationResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() siteId: number;
  @ApiProperty({ nullable: true }) careerId: number;
  @ApiProperty() fullName: string;
  @ApiProperty() email: string;
  @ApiProperty({ nullable: true }) phone: string;
  @ApiProperty({ nullable: true }) profileLink: string;
  @ApiProperty({ nullable: true }) message: string;
  @ApiProperty({ nullable: true }) cvFileKey: string;
  @ApiProperty({ nullable: true }) cvFileUrl: string;
  @ApiProperty({ nullable: true }) cvFileName: string;
  @ApiProperty() status: string;
  @ApiProperty({ nullable: true }) note: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
