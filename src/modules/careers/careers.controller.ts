import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../../decorators/public.decorator';
import { Language } from '../../decorators/language.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { CareersService } from './careers.service';
import {
  CareerCategoryResponseDto,
  CareerFilterDto,
  CareerResponseDto,
  CreateCareerCategoryDto,
  CreateCareerDto,
  CreateJobApplicationDto,
  JobApplicationFilterDto,
  JobApplicationResponseDto,
  PresignCvDto,
  UpdateCareerCategoryDto,
  UpdateCareerDto,
  UpdateJobApplicationDto,
} from './careers.dto';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { UploadsService } from '../uploads/uploads.service';
import { SuccessOf, PaginateOf } from '../../base/swagger.helper';

// ─── Career Category ───────────────────────────────────────────────────────────

@Controller('career-categories')
@ApiTags('Career Categories')
export class CareerCategoryController {
  constructor(private readonly service: CareersService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách danh mục tuyển dụng (public)' })
  @ApiOkResponse({ type: SuccessOf(CareerCategoryResponseDto) })
  async findAll(
    @Query('lang') langQuery: string | undefined,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const effectiveLang = langQuery ?? lang;
    const data = await this.service.findAllCategories(effectiveLang, siteId);
    return buildSuccess(transMessage(effectiveLang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @RequirePermission('career-categories:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Chi tiết danh mục' })
  @ApiOkResponse({ type: SuccessOf(CareerCategoryResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('career-categories:create')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo danh mục tuyển dụng (admin)' })
  @ApiCreatedResponse({ type: SuccessOf(CareerCategoryResponseDto) })
  async create(
    @Body() body: CreateCareerCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createCategory(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('career-categories:update')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật danh mục (admin)' })
  @ApiOkResponse({ type: SuccessOf(CareerCategoryResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCareerCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateCategory(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('career-categories:delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa mềm danh mục (admin)' })
  @ApiOkResponse({ description: 'Xóa danh mục thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Career ────────────────────────────────────────────────────────────────────

@Controller('careers')
@ApiTags('Careers')
export class CareersController {
  constructor(private readonly service: CareersService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách vị trí tuyển dụng (public)' })
  @ApiOkResponse({ type: PaginateOf(CareerResponseDto) })
  async findAll(
    @Query() filter: CareerFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, lang, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get('by-slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Lấy vị trí tuyển dụng theo slug (public)' })
  @ApiOkResponse({ type: SuccessOf(CareerResponseDto) })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findBySlug(slug, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @RequirePermission('careers:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lấy vị trí tuyển dụng theo ID (admin)' })
  @ApiOkResponse({ type: SuccessOf(CareerResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('careers:create')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo vị trí tuyển dụng (admin)' })
  @ApiCreatedResponse({ type: SuccessOf(CareerResponseDto) })
  async create(
    @Body() body: CreateCareerDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('careers:update')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật vị trí tuyển dụng (admin)' })
  @ApiOkResponse({ type: SuccessOf(CareerResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCareerDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('careers:delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa mềm vị trí tuyển dụng (admin)' })
  @ApiOkResponse({ description: 'Xóa vị trí tuyển dụng thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Job Application ───────────────────────────────────────────────────────────

@Controller('job-applications')
@ApiTags('Job Applications')
export class JobApplicationController {
  constructor(
    private readonly service: CareersService,
    private readonly uploadsService: UploadsService,
  ) {}

  @Post('presign-cv')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Lấy presigned PUT URL để upload CV (public)',
    description: `
**Chỉ chấp nhận:** .pdf, .doc, .docx, .xls, .xlsx

**Flow:**
1. Gọi endpoint này để lấy \`uploadUrl\`, \`fileKey\`, \`publicUrl\`
2. Client PUT file binary trực tiếp lên \`uploadUrl\` (không qua backend)
3. Khi submit form, gửi \`fileKey\`, \`publicUrl\`, \`fileName\` trong body \`POST /job-applications\`
    `,
  })
  @ApiOkResponse({ description: 'Presigned URL thông tin upload CV' })
  async presignCv(@Body() body: PresignCvDto, @Language() lang: string) {
    const data = await this.uploadsService.presignDocument(
      body.fileName,
      body.contentType,
      'careers',
    );
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Nộp hồ sơ ứng tuyển (public)' })
  @ApiCreatedResponse({ type: SuccessOf(JobApplicationResponseDto) })
  async create(
    @Body() body: CreateJobApplicationDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createApplication(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'CAREERS.APPLICATION_SUBMITTED'), data);
  }

  @Get()
  @RequirePermission('job-applications:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Danh sách hồ sơ ứng tuyển (admin)' })
  @ApiOkResponse({ type: PaginateOf(JobApplicationResponseDto) })
  async findAll(
    @Query() filter: JobApplicationFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllApplications(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('job-applications:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Chi tiết hồ sơ ứng tuyển (admin)' })
  @ApiOkResponse({ type: SuccessOf(JobApplicationResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneApplication(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Patch(':id')
  @RequirePermission('job-applications:update')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật trạng thái hồ sơ (admin)' })
  @ApiOkResponse({ type: SuccessOf(JobApplicationResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateJobApplicationDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateApplication(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('job-applications:delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa mềm hồ sơ (admin)' })
  @ApiOkResponse({ description: 'Xóa hồ sơ ứng tuyển thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteApplication(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}
