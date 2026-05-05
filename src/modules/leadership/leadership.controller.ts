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
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { LeadershipService } from './leadership.service';
import { PageSectionsService } from '../page-sections/page-sections.service';
import {
  CreateLeadershipDto,
  LeadershipFilterDto,
  LeadershipResponseDto,
  PublicLeadershipFilterDto,
  UpdateLeadershipDto,
} from './leadership.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('leadership')
@ApiTags('Leadership')
@ApiBearerAuth()
export class LeadershipController {
  constructor(private readonly service: LeadershipService) {}

  @Get()
  @RequirePermission('leadership:read')
  @ApiOperation({ summary: 'Danh sách ban lãnh đạo (admin)' })
  @ApiOkResponse({ type: PaginateOf(LeadershipResponseDto) })
  async findAll(
    @Query() filter: LeadershipFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('leadership:read')
  @ApiOperation({ summary: 'Chi tiết thành viên lãnh đạo (admin)' })
  @ApiOkResponse({ type: SuccessOf(LeadershipResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('leadership:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm thành viên ban lãnh đạo' })
  @ApiCreatedResponse({ type: SuccessOf(LeadershipResponseDto) })
  async create(
    @Body() body: CreateLeadershipDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('leadership:update')
  @ApiOperation({ summary: 'Cập nhật thông tin thành viên' })
  @ApiOkResponse({ type: SuccessOf(LeadershipResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateLeadershipDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('leadership:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự ưu tiên hiển thị' })
  @ApiOkResponse({ type: SuccessOf(LeadershipResponseDto) })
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
  @RequirePermission('leadership:delete')
  @ApiOperation({ summary: 'Xóa mềm thành viên' })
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

@Controller('public/leadership')
@ApiTags('Public Leadership')
export class PublicLeadershipController {
  constructor(
    private readonly service: LeadershipService,
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách ban lãnh đạo (website) – chỉ trả active, sắp theo order' })
  @ApiOkResponse({ description: 'Danh sách ban lãnh đạo kèm section metadata' })
  async findAll(
    @Query() filter: PublicLeadershipFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [pagination, section] = await Promise.all([
      this.service.findPublicList(filter, lang, siteId),
      this.pageSectionsService.findPublicByKeyOrNull('leadership', lang, siteId),
    ]);
    return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Chi tiết thành viên lãnh đạo (website)' })
  @ApiOkResponse({ type: SuccessOf(LeadershipResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
