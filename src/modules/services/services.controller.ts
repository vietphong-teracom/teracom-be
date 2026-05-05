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
import { ServiceSectionsService } from '../service-sections/service-sections.service';
import {
  CreateServiceBlockDto,
  CreateServiceDto,
  PublicServiceFilterDto,
  ServiceFilterDto,
  ServiceResponseDto,
  UpdateServiceBlockDto,
  UpdateServiceDto,
} from './services.dto';

// ─── Admin ─────────────────────────────────────────────────────────────────────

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

  @Post(':id/blocks')
  @RequirePermission('services:update')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Thêm block nội dung cho dịch vụ',
    description: 'Block keys: hero | overview | features | process | why-us | technologies',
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

  @Patch(':id/blocks/:blockId')
  @RequirePermission('services:update')
  @ApiOperation({ summary: 'Cập nhật block nội dung' })
  @ApiOkResponse({ type: SuccessOf(ServiceResponseDto) })
  async updateBlock(
    @Param('id', ParseIntPipe) id: number,
    @Param('blockId', ParseIntPipe) blockId: number,
    @Body() body: UpdateServiceBlockDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateBlock(id, blockId, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id/blocks/:blockId')
  @RequirePermission('services:update')
  @ApiOperation({ summary: 'Xóa block nội dung' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async deleteBlock(
    @Param('id', ParseIntPipe) id: number,
    @Param('blockId', ParseIntPipe) blockId: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.deleteBlock(id, blockId, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public ────────────────────────────────────────────────────────────────────

@Controller('public/services')
@ApiTags('Public Services')
export class PublicServicesController {
  constructor(
    private readonly service: ServicesService,
    private readonly serviceSectionsService: ServiceSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách dịch vụ đang published (dành cho website)' })
  @ApiOkResponse({ description: 'Trả về { section, data[], total, page, limit }' })
  async findAll(
    @Query() filter: PublicServiceFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [pagination, section] = await Promise.all([
      this.service.findPublicList(filter, lang, siteId),
      this.serviceSectionsService.findPublicByKeyOrNull('services-banner', lang, siteId),
    ]);
    return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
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
