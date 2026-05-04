import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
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
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { ServiceSectionsService } from './service-sections.service';
import {
  CreateServiceSectionDto,
  ServiceSectionFilterDto,
  ServiceSectionResponseDto,
  UpdateServiceSectionDto,
} from './service-sections.dto';

@Controller('service-sections')
@ApiTags('Service Sections')
@ApiBearerAuth()
export class ServiceSectionsController {
  constructor(private readonly service: ServiceSectionsService) {}

  @Get()
  @RequirePermission('service-sections:read')
  @ApiOperation({ summary: 'Danh sách service sections' })
  @ApiOkResponse({ type: PaginateOf(ServiceSectionResponseDto) })
  async findAll(
    @Query() filter: ServiceSectionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('service-sections:read')
  @ApiOperation({ summary: 'Chi tiết service section' })
  @ApiOkResponse({ type: SuccessOf(ServiceSectionResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('service-sections:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Tạo service section mới',
    description: 'Section keys: `services-banner` (hero trang listing)',
  })
  @ApiCreatedResponse({ type: SuccessOf(ServiceSectionResponseDto) })
  async create(
    @Body() body: CreateServiceSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('service-sections:update')
  @ApiOperation({ summary: 'Cập nhật service section' })
  @ApiOkResponse({ type: SuccessOf(ServiceSectionResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateServiceSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('service-sections:delete')
  @ApiOperation({ summary: 'Xóa service section' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public ───────────────────────────────────────────────────────────────────

@Controller('public/service-sections')
@ApiTags('Public Service Sections')
export class PublicServiceSectionsController {
  constructor(private readonly service: ServiceSectionsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách tất cả sections đang active (dành cho website)' })
  @ApiOkResponse({ type: SuccessOf(ServiceSectionResponseDto), isArray: true })
  async findAll(
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicList(lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':key')
  @Public()
  @ApiOperation({
    summary: 'Lấy section theo key (dành cho website)',
    description: 'Keys: `services-banner`',
  })
  @ApiOkResponse({ type: SuccessOf(ServiceSectionResponseDto) })
  async findByKey(
    @Param('key') key: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const section = await this.service.findPublicByKeyOrNull(key, lang, siteId);
    if (!section) throw new NotFoundException(transMessage(lang, 'SERVICE_SECTIONS.NOT_FOUND'));
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), section);
  }
}
