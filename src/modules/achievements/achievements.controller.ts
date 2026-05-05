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
import { AchievementsService } from './achievements.service';
import {
  AchievementFilterDto,
  AchievementResponseDto,
  CreateAchievementDto,
  PublicAchievementFilterDto,
  UpdateAchievementDto,
} from './achievements.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('achievements')
@ApiTags('Achievements')
@ApiBearerAuth()
export class AchievementsController {
  constructor(private readonly service: AchievementsService) {}

  @Get()
  @RequirePermission('achievements:read')
  @ApiOperation({ summary: 'Danh sách thành tựu (admin)' })
  @ApiOkResponse({ type: PaginateOf(AchievementResponseDto) })
  async findAll(
    @Query() filter: AchievementFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('achievements:read')
  @ApiOperation({ summary: 'Chi tiết thành tựu (admin)' })
  @ApiOkResponse({ type: SuccessOf(AchievementResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('achievements:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm thành tựu mới' })
  @ApiCreatedResponse({ type: SuccessOf(AchievementResponseDto) })
  async create(
    @Body() body: CreateAchievementDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('achievements:update')
  @ApiOperation({ summary: 'Cập nhật thành tựu' })
  @ApiOkResponse({ type: SuccessOf(AchievementResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateAchievementDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('achievements:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự ưu tiên hiển thị' })
  @ApiOkResponse({ type: SuccessOf(AchievementResponseDto) })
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
  @RequirePermission('achievements:delete')
  @ApiOperation({ summary: 'Xóa mềm thành tựu' })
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

@Controller('public/achievements')
@ApiTags('Public Achievements')
export class PublicAchievementsController {
  constructor(private readonly service: AchievementsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách thành tựu (website) – chỉ active, sắp theo order' })
  @ApiOkResponse({ type: PaginateOf(AchievementResponseDto) })
  async findAll(
    @Query() filter: PublicAchievementFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findPublicList(filter, lang, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }
}
