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
import { PaginateOf, SuccessOf } from '../../base/swagger.helper';
import { ServicesService } from './services.service';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import {
  CreateServiceBlockDto,
  CreateServiceDto,
  CreateServiceGroupDto,
  PublicServiceFilterDto,
  ServiceFilterDto,
  ServiceResponseDto,
  UpdateServiceBlockDto,
  UpdateServiceDto,
  UpdateServiceGroupDto,
  ServiceGroupResponseDto,
} from './services.dto';

// ─── Admin: Service Groups ─────────────────────────────────────────────────────

@Controller('service-groups')
@ApiTags('Service Groups')
@ApiBearerAuth()
export class ServiceGroupsController {
  constructor(private readonly service: ServicesService) {}

  @Get()
  @RequirePermission('services:read')
  @ApiOperation({ summary: 'Danh sách nhóm dịch vụ' })
  @ApiOkResponse({ type: [ServiceGroupResponseDto] })
  async findAll(
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findAllGroups(siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @RequirePermission('services:read')
  @ApiOperation({ summary: 'Chi tiết nhóm dịch vụ' })
  @ApiOkResponse({ type: SuccessOf(ServiceGroupResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneGroup(id, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('services:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo nhóm dịch vụ mới' })
  @ApiCreatedResponse({ type: SuccessOf(ServiceGroupResponseDto) })
  async create(
    @Body() body: CreateServiceGroupDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createGroup(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('services:update')
  @ApiOperation({ summary: 'Cập nhật nhóm dịch vụ' })
  @ApiOkResponse({ type: SuccessOf(ServiceGroupResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateServiceGroupDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateGroup(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('services:delete')
  @ApiOperation({ summary: 'Xóa mềm nhóm dịch vụ' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteGroup(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Admin: Services ───────────────────────────────────────────────────────────

@Controller('services')
@ApiTags('Services')
@ApiBearerAuth()
export class ServicesController {
  constructor(private readonly service: ServicesService) {}

  @Get()
  @RequirePermission('services:read')
  @ApiOperation({ summary: 'Danh sách dịch vụ' })
  @ApiOkResponse({ type: PaginateOf(ServiceResponseDto) })
  async findAll(
    @Query() filter: ServiceFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('services:read')
  @ApiOperation({ summary: 'Chi tiết dịch vụ' })
  @ApiOkResponse({ type: SuccessOf(ServiceResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('services:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo dịch vụ mới' })
  @ApiCreatedResponse({ type: SuccessOf(ServiceResponseDto) })
  async create(
    @Body() body: CreateServiceDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('services:update')
  @ApiOperation({ summary: 'Cập nhật dịch vụ' })
  @ApiOkResponse({ type: SuccessOf(ServiceResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateServiceDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('services:delete')
  @ApiOperation({ summary: 'Xóa mềm dịch vụ' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  // ─── Blocks ─────────────────────────────────────────────────────────────────

  @Post(':id/sections')
  @RequirePermission('services:update')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Thêm section nội dung cho dịch vụ',
    description:
      'Section keys: hero | feature-cards | intro | service-highlight-labo | process-timeline | capabilities-grid | capabilities-accordion | value-props | contact-cta | comprehensive-dev | odc-capabilities',
  })
  @ApiCreatedResponse({ type: SuccessOf(ServiceResponseDto) })
  async createBlock(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateServiceBlockDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createBlock(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id/sections/:sectionId')
  @RequirePermission('services:update')
  @ApiOperation({ summary: 'Cập nhật block nội dung' })
  @ApiOkResponse({ type: SuccessOf(ServiceResponseDto) })
  async updateBlock(
    @Param('id', ParseIntPipe) id: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() body: UpdateServiceBlockDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateBlock(id, sectionId, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id/sections/:sectionId')
  @RequirePermission('services:update')
  @ApiOperation({ summary: 'Xóa block nội dung' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async deleteBlock(
    @Param('id', ParseIntPipe) id: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.deleteBlock(id, sectionId, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public ────────────────────────────────────────────────────────────────────

@Controller('public/services')
@ApiTags('Public Services')
export class PublicServicesController {
  constructor(private readonly service: ServicesService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách dịch vụ đang published (dành cho website)' })
  @ApiOkResponse({ description: 'Trả về { data[], total, page, limit }' })
  async findAll(
    @Query() filter: PublicServiceFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findPublicList(filter, lang, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết dịch vụ theo slug (dành cho website)' })
  @ApiOkResponse({ description: 'Trả về { id, slug, thumbnail, name, blocks[] }' })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicBySlug(slug, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}

// Public: Service Groups
@Controller('public/service-groups')
@ApiTags('Public Service Groups')
export class PublicServiceGroupsController {
  constructor(private readonly service: ServicesService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách nhóm dịch vụ (public)' })
  @ApiOkResponse({ description: 'Trả về danh sách groups' })
  async findAll(@Language() lang: string, @CurrentSite() siteId: number) {
    const data = await this.service.findPublicGroups(lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
