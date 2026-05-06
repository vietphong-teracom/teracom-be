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
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Language } from '../../decorators/language.decorator';
import { Public } from '../../decorators/public.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { PaginateOf, SuccessOf } from '../../base/swagger.helper';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { DomainsService } from './domains.service';
import { PageSectionsService } from '../page-sections/page-sections.service';
import {
  CreateDomainDto,
  UpdateDomainDto,
  DomainFilterDto,
  DomainResponseDto,
  PublicDomainFilterDto,
  PublicDomainItemDto,
} from './domains.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('domains')
@ApiTags('Domains')
@ApiBearerAuth()
export class DomainsController {
  constructor(private readonly service: DomainsService) {}

  @Get()
  @RequirePermission('domains:read')
  @ApiOperation({ summary: 'Danh sách lĩnh vực (admin)' })
  @ApiOkResponse({ type: PaginateOf(DomainResponseDto) })
  async findAll(
    @Query() filter: DomainFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('domains:read')
  @ApiOperation({ summary: 'Chi tiết lĩnh vực (admin)' })
  @ApiOkResponse({ type: SuccessOf(DomainResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('domains:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm lĩnh vực mới' })
  @ApiCreatedResponse({ type: SuccessOf(DomainResponseDto) })
  async create(
    @Body() body: CreateDomainDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('domains:update')
  @ApiOperation({ summary: 'Cập nhật thông tin lĩnh vực' })
  @ApiOkResponse({ type: SuccessOf(DomainResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateDomainDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('domains:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự hiển thị lĩnh vực' })
  @ApiOkResponse({ type: SuccessOf(DomainResponseDto) })
  async updateOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body('order', ParseIntPipe) order: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateOrder(id, order, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('domains:delete')
  @ApiOperation({ summary: 'Xóa mềm lĩnh vực' })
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

// ─── Public (website) ─────────────────────────────────────────────────────────

@Controller('public/domains')
@ApiTags('Public Domains')
export class PublicDomainsController {
  constructor(
    private readonly service: DomainsService,
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách lĩnh vực (website) – chỉ active, sắp theo order, kèm section metadata' })
  @ApiOkResponse({ type: PaginateOf(PublicDomainItemDto) })
  async findAll(
    @Query() filter: PublicDomainFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [pagination, section] = await Promise.all([
      this.service.findPublicList(filter, lang, siteId),
      this.pageSectionsService.findPublicByKeyOrNull('domains', lang, siteId),
    ]);
    return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
  }
}
