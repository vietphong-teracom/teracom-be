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
import { SitesService } from './sites.service';
import {
  AssignUserDto,
  CreateSiteDto,
  SiteFilterDto,
  SiteResponseDto,
  SiteUserResponseDto,
  UpdateSiteDto,
} from './sites.dto';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { UserResponseDto } from '../users/users.dto';
import { BranchesService } from '../branches/branches.service';

@Controller('sites')
@ApiTags('Sites')
@ApiBearerAuth()
export class SitesController {
  constructor(private readonly service: SitesService) {}

  @Get()
  @RequirePermission('sites:read')
  @ApiOperation({ summary: 'Danh sách sites' })
  @ApiOkResponse({ type: PaginateOf(SiteResponseDto) })
  async findAll(@Query() filter: SiteFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('sites:read')
  @ApiOperation({ summary: 'Lấy site theo ID' })
  @ApiOkResponse({ type: SuccessOf(SiteResponseDto) })
  async findOne(@Param('id', ParseIntPipe) id: number, @Language() lang: string) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('sites:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo site mới' })
  @ApiCreatedResponse({ type: SuccessOf(SiteResponseDto) })
  async create(@Body() body: CreateSiteDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('sites:update')
  @ApiOperation({ summary: 'Cập nhật site' })
  @ApiOkResponse({ type: SuccessOf(SiteResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateSiteDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('sites:delete')
  @ApiOperation({ summary: 'Xóa mềm site' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(@Param('id', ParseIntPipe) id: number, @Language() lang: string) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  // ─── User management ───────────────────────────────────────────────────────

  @Get(':id/users')
  @RequirePermission('sites:read')
  @ApiOperation({ summary: 'Danh sách users của site' })
  @ApiOkResponse({ type: SuccessOf(SiteUserResponseDto) })
  async findUsers(@Param('id', ParseIntPipe) id: number, @Language() lang: string) {
    const data = await this.service.findUsersOfSite(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post(':id/users')
  @RequirePermission('sites:update')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm user vào site' })
  @ApiCreatedResponse({ type: SuccessOf(UserResponseDto) })
  async assignUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignUserDto,
    @Language() lang: string,
  ) {
    const data = await this.service.assignUser(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Delete(':id/users/:userId')
  @RequirePermission('sites:update')
  @ApiOperation({ summary: 'Xóa user khỏi site' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async removeUser(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Language() lang: string,
  ) {
    await this.service.removeUser(id, userId, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public ───────────────────────────────────────────────────────────────────

@Controller('public/site')
@ApiTags('Public Site')
export class PublicSiteController {
  constructor(
    private readonly service: SitesService,
    private readonly branchesService: BranchesService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Thông tin site hiện tại — name, domain, config (contact, social links), branches grouped by country' })
  @ApiOkResponse({ type: SuccessOf(SiteResponseDto) })
  async findCurrent(@Language() lang: string, @CurrentSite() siteId: number) {
    const [site, branches] = await Promise.all([
      this.service.findOne(siteId, lang),
      this.branchesService.findPublicGrouped({}, lang, siteId),
    ]);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), { ...site, branches });
  }
}
