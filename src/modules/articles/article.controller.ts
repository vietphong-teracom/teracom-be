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
import { ArticleService } from './article.service';
import {
  ArticleCategoryFilterDto,
  ArticleCategoryResponseDto,
  ArticleFilterDto,
  ArticleResponseDto,
  ArticleTagFilterDto,
  ArticleTagResponseDto,
  CreateArticleCategoryDto,
  CreateArticleDto,
  CreateArticleTagDto,
  PublicArticleCategoryDto,
  PublicArticleDetailDto,
  PublicArticleFilterDto,
  PublicArticleItemDto,
  UpdateArticleCategoryDto,
  UpdateArticleDto,
  UpdateArticleTagDto,
} from './article.dto';

// ─── Article ──────────────────────────────────────────────────────────────────

@Controller('articles')
@ApiTags('Articles')
@ApiBearerAuth()
export class ArticleController {
  constructor(private readonly service: ArticleService) {}

  @Get()
  @RequirePermission('articles:read')
  @ApiOperation({ summary: 'Danh sách bài viết (có phân trang, lọc)' })
  @ApiOkResponse({ type: PaginateOf(ArticleResponseDto) })
  async findAll(
    @Query() filter: ArticleFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get('by-slug/:slug')
  @RequirePermission('articles:read')
  @ApiOperation({ summary: 'Lấy bài viết theo slug (SEO URL)' })
  @ApiOkResponse({ type: SuccessOf(ArticleResponseDto) })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findBySlug(slug, lang, siteId);
    await this.service.incrementViewCount(data.id);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @RequirePermission('articles:read')
  @ApiOperation({ summary: 'Lấy bài viết theo ID' })
  @ApiOkResponse({ type: SuccessOf(ArticleResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('articles:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo bài viết mới' })
  @ApiCreatedResponse({ type: SuccessOf(ArticleResponseDto) })
  async create(
    @Body() body: CreateArticleDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('articles:update')
  @ApiOperation({ summary: 'Cập nhật bài viết' })
  @ApiOkResponse({ type: SuccessOf(ArticleResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateArticleDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('articles:delete')
  @ApiOperation({ summary: 'Xóa mềm bài viết' })
  @ApiOkResponse({ description: 'Xóa bài viết thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Category ─────────────────────────────────────────────────────────────────

@Controller('article-categories')
@ApiTags('Article Categories')
@ApiBearerAuth()
export class ArticleCategoryController {
  constructor(private readonly service: ArticleService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách danh mục bài viết' })
  @ApiOkResponse({ type: PaginateOf(ArticleCategoryResponseDto) })
  async findAll(
    @Query() filter: ArticleCategoryFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllCategories(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Lấy danh mục theo ID' })
  @ApiOkResponse({ type: SuccessOf(ArticleCategoryResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('article-categories:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo danh mục mới' })
  @ApiCreatedResponse({ type: SuccessOf(ArticleCategoryResponseDto) })
  async create(
    @Body() body: CreateArticleCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createCategory(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('article-categories:update')
  @ApiOperation({ summary: 'Cập nhật danh mục' })
  @ApiOkResponse({ type: SuccessOf(ArticleCategoryResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateArticleCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateCategory(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('article-categories:delete')
  @ApiOperation({ summary: 'Xóa mềm danh mục' })
  @ApiOkResponse({ description: 'Xóa danh mục thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Tag ──────────────────────────────────────────────────────────────────────

@Controller('article-tags')
@ApiTags('Article Tags')
@ApiBearerAuth()
export class ArticleTagController {
  constructor(private readonly service: ArticleService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách thẻ bài viết' })
  @ApiOkResponse({ type: PaginateOf(ArticleTagResponseDto) })
  async findAll(
    @Query() filter: ArticleTagFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllTags(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Lấy thẻ theo ID' })
  @ApiOkResponse({ type: SuccessOf(ArticleTagResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneTag(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('article-tags:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo thẻ mới' })
  @ApiCreatedResponse({ type: SuccessOf(ArticleTagResponseDto) })
  async create(
    @Body() body: CreateArticleTagDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createTag(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('article-tags:update')
  @ApiOperation({ summary: 'Cập nhật thẻ' })
  @ApiOkResponse({ type: SuccessOf(ArticleTagResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateArticleTagDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateTag(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('article-tags:delete')
  @ApiOperation({ summary: 'Xóa mềm thẻ' })
  @ApiOkResponse({ description: 'Xóa thẻ thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteTag(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public Category (website) ────────────────────────────────────────────────

@Controller('public/article-categories')
@ApiTags('Public Article Categories')
export class PublicArticleCategoryController {
  constructor(private readonly service: ArticleService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách danh mục bài viết (dành cho website)' })
  @ApiOkResponse({ description: 'Trả về array flat categories [{ id, slug, name, icon, order }]' })
  async findAll(@Language() lang: string, @CurrentSite() siteId: number) {
    const data = await this.service.findPublicCategories(lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết danh mục theo slug (dành cho website)' })
  @ApiOkResponse({ type: SuccessOf(PublicArticleCategoryDto) })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublicCategoryBySlug(slug, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}

// ─── Public (website) ─────────────────────────────────────────────────────────

@Controller('public/articles')
@ApiTags('Public Articles')
export class PublicArticleController {
  constructor(private readonly service: ArticleService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách bài viết đã xuất bản (dành cho website)' })
  @ApiOkResponse({ type: PaginateOf(PublicArticleItemDto) })
  async findAll(
    @Query() filter: PublicArticleFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findPublishedListMapped(filter, lang, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết bài viết theo slug (dành cho website)' })
  @ApiOkResponse({ type: SuccessOf(PublicArticleDetailDto) })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublishedBySlugMapped(slug, lang, siteId);
    await this.service.incrementViewCount(data.id);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Chi tiết bài viết theo ID (dành cho website)' })
  @ApiOkResponse({ type: SuccessOf(PublicArticleDetailDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublishedOneMapped(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
