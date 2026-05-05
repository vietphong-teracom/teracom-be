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
import { Language } from '../../decorators/language.decorator';
import { Public } from '../../decorators/public.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { CertificationsService } from './certifications.service';
import { PageSectionsService } from '../page-sections/page-sections.service';
import {
  CertificationCategoryFilterDto,
  CertificationCategoryResponseDto,
  CertificationFilterDto,
  CertificationResponseDto,
  CreateCertificationCategoryDto,
  CreateCertificationDto,
  PublicCertificationFilterDto,
  UpdateCertificationCategoryDto,
  UpdateCertificationDto,
} from './certifications.dto';
import { SuccessOf, PaginateOf } from '../../base/swagger.helper';
import { RequirePermission } from '../../decorators/require-permission.decorator';

// ─── Category ──────────────────────────────────────────────────────────────────

@Controller('certification-categories')
@ApiTags('Certification Categories')
@ApiBearerAuth()
export class CertificationCategoryController {
  constructor(private readonly service: CertificationsService) {}

  @Get()
  @RequirePermission('certification-categories:read')
  @ApiOperation({ summary: 'Danh sách danh mục chứng chỉ' })
  @ApiOkResponse({ type: PaginateOf(CertificationCategoryResponseDto) })
  async findAll(
    @Query() filter: CertificationCategoryFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllCategories(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('certification-categories:read')
  @ApiOperation({ summary: 'Lấy danh mục theo ID' })
  @ApiOkResponse({ type: SuccessOf(CertificationCategoryResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('certification-categories:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo danh mục mới' })
  @ApiCreatedResponse({ type: SuccessOf(CertificationCategoryResponseDto) })
  async create(
    @Body() body: CreateCertificationCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createCategory(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('certification-categories:update')
  @ApiOperation({ summary: 'Cập nhật danh mục' })
  @ApiOkResponse({ type: SuccessOf(CertificationCategoryResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCertificationCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateCategory(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('certification-categories:delete')
  @ApiOperation({ summary: 'Xóa mềm danh mục' })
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

// ─── Certification ─────────────────────────────────────────────────────────────

@Controller('certifications')
@ApiTags('Certifications')
@ApiBearerAuth()
export class CertificationsController {
  constructor(private readonly service: CertificationsService) {}

  @Get()
  @RequirePermission('certifications:read')
  @ApiOperation({ summary: 'Danh sách chứng chỉ (có phân trang, lọc)' })
  @ApiOkResponse({ type: PaginateOf(CertificationResponseDto) })
  async findAll(
    @Query() filter: CertificationFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('certifications:read')
  @ApiOperation({ summary: 'Lấy chứng chỉ theo ID' })
  @ApiOkResponse({ type: SuccessOf(CertificationResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('certifications:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo chứng chỉ mới' })
  @ApiCreatedResponse({ type: SuccessOf(CertificationResponseDto) })
  async create(
    @Body() body: CreateCertificationDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('certifications:update')
  @ApiOperation({ summary: 'Cập nhật chứng chỉ' })
  @ApiOkResponse({ type: SuccessOf(CertificationResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCertificationDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('certifications:delete')
  @ApiOperation({ summary: 'Xóa mềm chứng chỉ' })
  @ApiOkResponse({ description: 'Xóa chứng chỉ thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public (website) ──────────────────────────────────────────────────────────

@Controller('public/certifications')
@ApiTags('Public Certifications')
export class PublicCertificationsController {
  constructor(
    private readonly service: CertificationsService,
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách chứng chỉ nhóm theo danh mục (dành cho website)' })
  @ApiOkResponse({ description: 'Danh sách chứng chỉ theo category kèm section metadata' })
  async findGrouped(
    @Query() filter: PublicCertificationFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [data, section] = await Promise.all([
      this.service.findPublicGroupedByCategory(filter, lang, siteId),
      this.pageSectionsService.findPublicByKeyOrNull('certifications', lang, siteId),
    ]);
    return { ...buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data), section };
  }
}
