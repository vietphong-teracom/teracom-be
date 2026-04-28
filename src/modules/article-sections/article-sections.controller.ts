import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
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
import { ArticleSectionsService } from './article-sections.service';
import {
  ArticleSectionFilterDto,
  ArticleSectionResponseDto,
  CreateArticleSectionDto,
  UpdateArticleSectionDto,
} from './article-sections.dto';

@Controller('article-sections')
@ApiTags('Article Sections')
@ApiBearerAuth()
export class ArticleSectionsController {
  constructor(private readonly service: ArticleSectionsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách article sections' })
  @ApiOkResponse({ type: PaginateOf(ArticleSectionResponseDto) })
  async findAll(
    @Query() filter: ArticleSectionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết article section' })
  @ApiOkResponse({ type: SuccessOf(ArticleSectionResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Tạo article section mới',
    description: 'Section keys: `articles-banner` (hero), `articles-featured` (Featured News), `articles-news` (tin tức), `articles-blog` (Life at TERACOM)',
  })
  @ApiCreatedResponse({ type: SuccessOf(ArticleSectionResponseDto) })
  async create(
    @Body() body: CreateArticleSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật article section' })
  @ApiOkResponse({ type: SuccessOf(ArticleSectionResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateArticleSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa article section' })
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

@Controller('public/article-sections')
@ApiTags('Public Article Sections')
export class PublicArticleSectionsController {
  constructor(private readonly service: ArticleSectionsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách tất cả sections đang active (dành cho website)' })
  @ApiOkResponse({ type: SuccessOf(ArticleSectionResponseDto), isArray: true })
  async findAll(
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicList(lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':key')
  @Public()
  @ApiOperation({
    summary: 'Lấy section theo key (dành cho website)',
    description: 'Keys: `articles-banner`, `articles-featured`, `articles-news`, `articles-blog`',
  })
  @ApiOkResponse({ type: SuccessOf(ArticleSectionResponseDto) })
  async findByKey(
    @Param('key') key: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const section = await this.service.findPublicByKeyOrNull(key, lang, siteId);
    if (!section) throw new NotFoundException(transMessage(lang, 'ARTICLE_SECTIONS.NOT_FOUND'));
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), section);
  }
}
