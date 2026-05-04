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
import { PartnersService } from './partners.service';
import { PageSectionsService } from '../page-sections/page-sections.service';
import {
  CreatePartnerDto,
  UpdatePartnerDto,
  PartnerFilterDto,
  PartnerResponseDto,
  PublicPartnerFilterDto,
} from './partners.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('partners')
@ApiTags('Partners')
@ApiBearerAuth()
export class PartnersController {
  constructor(private readonly service: PartnersService) {}

  @Get()
  @RequirePermission('partners:read')
  @ApiOperation({ summary: 'Danh sách đối tác (admin)' })
  @ApiOkResponse({ type: PaginateOf(PartnerResponseDto) })
  async findAll(
    @Query() filter: PartnerFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('partners:read')
  @ApiOperation({ summary: 'Chi tiết đối tác (admin)' })
  @ApiOkResponse({ type: SuccessOf(PartnerResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('partners:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm đối tác mới' })
  @ApiCreatedResponse({ type: SuccessOf(PartnerResponseDto) })
  async create(
    @Body() body: CreatePartnerDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('partners:update')
  @ApiOperation({ summary: 'Cập nhật thông tin đối tác' })
  @ApiOkResponse({ type: SuccessOf(PartnerResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdatePartnerDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('partners:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự hiển thị đối tác' })
  @ApiOkResponse({ type: SuccessOf(PartnerResponseDto) })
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
  @RequirePermission('partners:delete')
  @ApiOperation({ summary: 'Xóa mềm đối tác' })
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

@Controller('public/partners')
@ApiTags('Public Partners')
export class PublicPartnersController {
  constructor(
    private readonly service: PartnersService,
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách đối tác (website) – chỉ active, sắp theo order' })
  @ApiOkResponse({ type: PaginateOf(PartnerResponseDto) })
  async findAll(
    @Query() filter: PublicPartnerFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [pagination, section] = await Promise.all([
      this.service.findPublicList(filter, siteId),
      this.pageSectionsService.findPublicByKeyOrNull('partners', lang, siteId),
    ]);
    return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
  }
}
