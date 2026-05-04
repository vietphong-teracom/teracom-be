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
import { PageSectionsService } from './page-sections.service';
import {
  CreatePageSectionDto,
  PageSectionFilterDto,
  PageSectionResponseDto,
  PublicPageSectionFilterDto,
  UpdatePageSectionDto,
} from './page-sections.dto';

// ─── Admin ─────────────────────────────────────────────────────────────────────

@Controller('home-sections')
@ApiTags('Home Sections')
@ApiBearerAuth()
export class PageSectionsController {
  constructor(private readonly service: PageSectionsService) {}

  @Get()
  @RequirePermission('home-sections:read')
  @ApiOperation({ summary: 'Danh sách page sections' })
  @ApiOkResponse({ type: PaginateOf(PageSectionResponseDto) })
  async findAll(
    @Query() filter: PageSectionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('home-sections:read')
  @ApiOperation({ summary: 'Lấy page section theo ID' })
  @ApiOkResponse({ type: SuccessOf(PageSectionResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('home-sections:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo page section mới' })
  @ApiCreatedResponse({ type: SuccessOf(PageSectionResponseDto) })
  async create(
    @Body() body: CreatePageSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('home-sections:update')
  @ApiOperation({ summary: 'Cập nhật page section' })
  @ApiOkResponse({ type: SuccessOf(PageSectionResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdatePageSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('home-sections:delete')
  @ApiOperation({ summary: 'Xóa mềm page section' })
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

// ─── Public ────────────────────────────────────────────────────────────────────

@Controller('public/home-sections')
@ApiTags('Public Home Sections')
export class PublicPageSectionsController {
  constructor(private readonly service: PageSectionsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Tất cả active sections (dành cho website)' })
  @ApiOkResponse({ type: SuccessOf(PageSectionResponseDto) })
  async findAll(
    @Query() filter: PublicPageSectionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicList(lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':key')
  @Public()
  @ApiOperation({ summary: 'Lấy section theo section_key' })
  @ApiOkResponse({ type: SuccessOf(PageSectionResponseDto) })
  async findByKey(
    @Param('key') key: string,
    @Query() filter: PublicPageSectionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicByKey(key, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
