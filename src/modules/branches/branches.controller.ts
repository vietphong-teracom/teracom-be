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
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { PaginateOf, SuccessOf } from '../../base/swagger.helper';
import { BranchesService } from './branches.service';
import {
  BranchFilterDto,
  BranchResponseDto,
  CreateBranchDto,
  PublicBranchFilterDto,
  PublicBranchGroupDto,
  UpdateBranchDto,
} from './branches.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('branches')
@ApiTags('Branches')
@ApiBearerAuth()
export class BranchesController {
  constructor(private readonly service: BranchesService) {}

  @Get()
  @RequirePermission('branches:read')
  @ApiOperation({ summary: 'Danh sách chi nhánh (admin)' })
  @ApiOkResponse({ type: PaginateOf(BranchResponseDto) })
  async findAll(
    @Query() filter: BranchFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('branches:read')
  @ApiOperation({ summary: 'Chi tiết chi nhánh (admin) – kèm tất cả translations' })
  @ApiOkResponse({ type: SuccessOf(BranchResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('branches:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm chi nhánh mới' })
  @ApiCreatedResponse({ type: SuccessOf(BranchResponseDto) })
  async create(
    @Body() body: CreateBranchDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('branches:update')
  @ApiOperation({ summary: 'Cập nhật chi nhánh' })
  @ApiOkResponse({ type: SuccessOf(BranchResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateBranchDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('branches:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự hiển thị' })
  @ApiOkResponse({ type: SuccessOf(BranchResponseDto) })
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
  @RequirePermission('branches:delete')
  @ApiOperation({ summary: 'Xóa mềm chi nhánh' })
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

@Controller('public/branches')
@ApiTags('Public Branches')
export class PublicBranchesController {
  constructor(private readonly service: BranchesService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Danh sách chi nhánh (website) – group theo country; filter ?lang=vi',
  })
  @ApiOkResponse({ type: [PublicBranchGroupDto] })
  async findAll(
    @Query() filter: PublicBranchFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicGrouped(filter, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
