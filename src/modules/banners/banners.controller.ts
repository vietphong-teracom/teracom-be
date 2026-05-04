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
import { BannersService } from './banners.service';
import {
  BannerFilterDto,
  BannerResponseDto,
  CreateBannerDto,
  PublicBannerFilterDto,
  UpdateBannerDto,
} from './banners.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('banners')
@ApiTags('Banners')
@ApiBearerAuth()
export class BannersController {
  constructor(private readonly service: BannersService) {}

  @Get()
  @RequirePermission('banners:read')
  @ApiOperation({ summary: 'Danh sách banner (admin)' })
  @ApiOkResponse({ type: PaginateOf(BannerResponseDto) })
  async findAll(
    @Query() filter: BannerFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('banners:read')
  @ApiOperation({ summary: 'Chi tiết banner (admin)' })
  @ApiOkResponse({ type: SuccessOf(BannerResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('banners:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm banner mới' })
  @ApiCreatedResponse({ type: SuccessOf(BannerResponseDto) })
  async create(
    @Body() body: CreateBannerDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('banners:update')
  @ApiOperation({ summary: 'Cập nhật banner' })
  @ApiOkResponse({ type: SuccessOf(BannerResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateBannerDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('banners:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự hiển thị banner' })
  @ApiOkResponse({ type: SuccessOf(BannerResponseDto) })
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
  @RequirePermission('banners:delete')
  @ApiOperation({ summary: 'Xóa mềm banner' })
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

@Controller('public/banners')
@ApiTags('Public Banners')
export class PublicBannersController {
  constructor(private readonly service: BannersService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách banner (website) – chỉ active, sắp theo order' })
  @ApiOkResponse({ type: PaginateOf(BannerResponseDto) })
  async findAll(
    @Query() filter: PublicBannerFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findPublicList(filter, lang, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }
}
