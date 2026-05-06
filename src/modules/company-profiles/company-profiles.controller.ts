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
import { CompanyProfilesService } from './company-profiles.service';
import {
  CompanyProfileFilterDto,
  CompanyProfileResponseDto,
  CreateCompanyProfileDto,
  ProfileDownloadLogFilterDto,
  ProfileDownloadLogResponseDto,
  PublicCompanyProfileFilterDto,
  RequestDownloadDto,
  RequestDownloadResponseDto,
  UpdateCompanyProfileDto,
} from './company-profiles.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('company-profiles')
@ApiTags('Company Profiles')
@ApiBearerAuth()
export class CompanyProfilesController {
  constructor(private readonly service: CompanyProfilesService) {}

  @Get()
  @RequirePermission('company-profiles:read')
  @ApiOperation({ summary: 'Danh sách company profile (admin)' })
  @ApiOkResponse({ type: PaginateOf(CompanyProfileResponseDto) })
  async findAll(
    @Query() filter: CompanyProfileFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('company-profiles:read')
  @ApiOperation({ summary: 'Chi tiết company profile (admin)' })
  @ApiOkResponse({ type: SuccessOf(CompanyProfileResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('company-profiles:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm company profile mới' })
  @ApiCreatedResponse({ type: SuccessOf(CompanyProfileResponseDto) })
  async create(
    @Body() body: CreateCompanyProfileDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('company-profiles:update')
  @ApiOperation({ summary: 'Cập nhật company profile' })
  @ApiOkResponse({ type: SuccessOf(CompanyProfileResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCompanyProfileDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @RequirePermission('company-profiles:update')
  @ApiOperation({ summary: 'Cập nhật thứ tự hiển thị' })
  @ApiOkResponse({ type: SuccessOf(CompanyProfileResponseDto) })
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
  @RequirePermission('company-profiles:delete')
  @ApiOperation({ summary: 'Xóa mềm company profile' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  @Get('download-logs')
  @RequirePermission('profile-download-logs:read')
  @ApiOperation({ summary: 'Danh sách lượt tải profile (CMS)' })
  @ApiOkResponse({ type: PaginateOf(ProfileDownloadLogResponseDto) })
  async findDownloadLogs(
    @Query() filter: ProfileDownloadLogFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllDownloadLogs(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }
}

// ─── Public (website) ─────────────────────────────────────────────────────────

@Controller('public/company-profiles')
@ApiTags('Public Company Profiles')
export class PublicCompanyProfilesController {
  constructor(private readonly service: CompanyProfilesService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Danh sách company profile (website) – chỉ active, sắp theo order; filter ?type=company&lang=vi',
  })
  @ApiOkResponse({ type: PaginateOf(CompanyProfileResponseDto) })
  async findAll(
    @Query() filter: PublicCompanyProfileFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findPublicList(filter, lang, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Post('download')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Yêu cầu tải profile — nhập thông tin cá nhân, nhận URL file PDF',
  })
  @ApiOkResponse({ type: SuccessOf(RequestDownloadResponseDto) })
  async requestDownload(
    @Body() body: RequestDownloadDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.requestDownload(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
