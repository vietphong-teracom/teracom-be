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
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { NewsService } from './news.service';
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
  async findAll(@Query() filter: NewsFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get('by-slug/:slug')
  @ApiOperation({ summary: 'Lấy bài viết theo slug (SEO URL)' })
  async findBySlug(@Param('slug') slug: string, @Language() lang: string) {
    const data = await this.service.findBySlug(slug, lang);
    await this.service.incrementViewCount(data.id);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy bài viết theo ID' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo bài viết mới' })
  async create(@Body() body: CreateNewsDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật bài viết' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNewsDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm bài viết' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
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
  async findAll(@Query() filter: NewsCategoryFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAllCategories(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Lấy danh mục theo ID' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOneCategory(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo danh mục mới' })
  async create(@Body() body: CreateNewsCategoryDto, @Language() lang: string) {
    const data = await this.service.createCategory(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật danh mục' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNewsCategoryDto,
    @Language() lang: string,
  ) {
    const data = await this.service.updateCategory(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm danh mục' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDeleteCategory(id, lang);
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
  async findAll(@Query() filter: NewsTagFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAllTags(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Lấy thẻ theo ID' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOneTag(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo thẻ mới' })
  async create(@Body() body: CreateNewsTagDto, @Language() lang: string) {
    const data = await this.service.createTag(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thẻ' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateNewsTagDto,
    @Language() lang: string,
  ) {
    const data = await this.service.updateTag(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm thẻ' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDeleteTag(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public (website) ──────────────────────────────────────────────────────────

@Controller('public/news')
@ApiTags('Public News')
export class PublicNewsController {
  constructor(private readonly service: NewsService) { }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách bài viết đã xuất bản (dành cho website)' })
  async findAll(@Query() filter: PublicNewsFilterDto, @Language() lang: string) {
    const pagination = await this.service.findPublishedList(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết bài viết theo slug (dành cho website)' })
  async findBySlug(@Param('slug') slug: string, @Language() lang: string) {
    const data = await this.service.findPublishedBySlug(slug, lang);
    await this.service.incrementViewCount(data.id);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Chi tiết bài viết theo ID (dành cho website)' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findPublishedOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}
