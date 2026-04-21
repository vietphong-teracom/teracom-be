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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Language } from '../../decorators/language.decorator';
import { Public } from '../../decorators/public.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { NewsService } from './news.service';
import { PageSectionsService } from '../page-sections/page-sections.service';
import {
  CreateNewsCategoryDto,
  CreateNewsDto,
  CreateNewsTagDto,
  NewsCategoryFilterDto,
  NewsFilterDto,
  NewsTagFilterDto,
  PublicNewsFilterDto,
  UpdateNewsCategoryDto,
  UpdateNewsDto,
  UpdateNewsTagDto,
} from './news.dto';

// ─── News ──────────────────────────────────────────────────────────────────────

@Controller('news')
@ApiTags('News')
@ApiBearerAuth()
export class NewsController {
  constructor(private readonly service: NewsService) { }

  @Get()
  @ApiOperation({ summary: 'Danh sách bài viết (có phân trang, lọc)' })
  async findAll(
    @Query() filter: NewsFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get('by-slug/:slug')
  @ApiOperation({ summary: 'Lấy bài viết theo slug (SEO URL)' })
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
  @ApiOperation({ summary: 'Lấy bài viết theo ID' })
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
  @ApiOperation({ summary: 'Tạo bài viết mới' })
  async create(
    @Body() body: CreateNewsDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật bài viết' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNewsDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm bài viết' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Category ──────────────────────────────────────────────────────────────────

@Controller('news-categories')
@ApiTags('News Categories')
@ApiBearerAuth()
export class NewsCategoryController {
  constructor(private readonly service: NewsService) { }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách danh mục' })
  async findAll(
    @Query() filter: NewsCategoryFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllCategories(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Lấy danh mục theo ID' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo danh mục mới' })
  async create(
    @Body() body: CreateNewsCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createCategory(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật danh mục' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNewsCategoryDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateCategory(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm danh mục' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteCategory(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Tag ───────────────────────────────────────────────────────────────────────

@Controller('news-tags')
@ApiTags('News Tags')
@ApiBearerAuth()
export class NewsTagController {
  constructor(private readonly service: NewsService) { }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách thẻ' })
  async findAll(
    @Query() filter: NewsTagFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAllTags(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Lấy thẻ theo ID' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOneTag(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo thẻ mới' })
  async create(
    @Body() body: CreateNewsTagDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.createTag(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thẻ' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNewsTagDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.updateTag(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm thẻ' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteTag(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public (website) ──────────────────────────────────────────────────────────

@Controller('public/news')
@ApiTags('Public News')
export class PublicNewsController {
  constructor(
    private readonly service: NewsService,
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách bài viết đã xuất bản (dành cho website)' })
  async findAll(
    @Query() filter: PublicNewsFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [pagination, section] = await Promise.all([
      this.service.findPublishedList(filter, siteId),
      this.pageSectionsService.findPublicByKeyOrNull('news', lang, siteId),
    ]);
    return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết bài viết theo slug (dành cho website)' })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublishedBySlug(slug, lang, siteId);
    await this.service.incrementViewCount(data.id);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Chi tiết bài viết theo ID (dành cho website)' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findPublishedOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
