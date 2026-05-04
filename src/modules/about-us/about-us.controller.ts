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
import { AboutUsService } from './about-us.service';
import {
  AboutSectionFilterDto,
  AboutSectionResponseDto,
  CreateAboutSectionDto,
  UpdateAboutSectionDto,
} from './about-us.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('about-us')
@ApiTags('About Us')
@ApiBearerAuth()
export class AboutUsController {
  constructor(private readonly service: AboutUsService) {}

  @Get()
  @RequirePermission('about-us:read')
  @ApiOperation({ summary: 'Danh sách sections trang About Us (admin)' })
  @ApiOkResponse({ type: PaginateOf(AboutSectionResponseDto) })
  async findAll(
    @Query() filter: AboutSectionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('about-us:read')
  @ApiOperation({ summary: 'Chi tiết section (admin) – kèm tất cả translations' })
  @ApiOkResponse({ type: SuccessOf(AboutSectionResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('about-us:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo section mới' })
  @ApiCreatedResponse({ type: SuccessOf(AboutSectionResponseDto) })
  async create(
    @Body() body: CreateAboutSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('about-us:update')
  @ApiOperation({ summary: 'Cập nhật section' })
  @ApiOkResponse({ type: SuccessOf(AboutSectionResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateAboutSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('about-us:delete')
  @ApiOperation({ summary: 'Xóa mềm section' })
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

@Controller('public/about-us')
@ApiTags('Public About Us')
export class PublicAboutUsController {
  constructor(private readonly service: AboutUsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Tất cả active sections trang About Us (website)' })
  @ApiOkResponse({ type: SuccessOf(AboutSectionResponseDto) })
  async findAll(
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicList(lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':key')
  @Public()
  @ApiOperation({ summary: 'Lấy section theo key (who-we-are | values | corporate-locations)' })
  @ApiOkResponse({ type: SuccessOf(AboutSectionResponseDto) })
  async findByKey(
    @Param('key') key: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicByKey(key, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
