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
import { ProductService } from './product.service';
import {
  CreateProductDto,
  CreateProductSectionDto,
  ProductFilterDto,
  ProductResponseDto,
  ProductSectionResponseDto,
  PublicProductFilterDto,
  UpdateProductDto,
  UpdateProductSectionDto,
} from './product.dto';
import { Language } from '../../decorators/language.decorator';
import { Public } from '../../decorators/public.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { SuccessOf, PaginateOf } from '../../base/swagger.helper';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { PageSectionsService } from '../page-sections/page-sections.service';

// ─── CMS: Products ────────────────────────────────────────────────────────────

@Controller('products')
@ApiTags('Products')
@ApiBearerAuth()
export class ProductController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @RequirePermission('products:read')
  @ApiOperation({ summary: 'Danh sách sản phẩm' })
  @ApiOkResponse({ type: PaginateOf(ProductResponseDto) })
  async findAll(
    @Query() filter: ProductFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), result);
  }

  @Get(':id')
  @RequirePermission('products:read')
  @ApiOperation({ summary: 'Chi tiết sản phẩm (kèm sections & items)' })
  @ApiOkResponse({ type: SuccessOf(ProductResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), result);
  }

  @Post()
  @RequirePermission('products:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo sản phẩm mới' })
  @ApiCreatedResponse({ type: SuccessOf(ProductResponseDto) })
  async create(
    @Body() body: CreateProductDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.create(body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), result);
  }

  @Patch(':id')
  @RequirePermission('products:update')
  @ApiOperation({ summary: 'Cập nhật sản phẩm' })
  @ApiOkResponse({ type: SuccessOf(ProductResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), result);
  }

  @Delete(':id')
  @RequirePermission('products:delete')
  @ApiOperation({ summary: 'Xóa sản phẩm' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'));
  }

  // ─── Sections ──────────────────────────────────────────────────────────────

  @Post(':id/sections')
  @RequirePermission('products:update')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm section vào sản phẩm (kèm items trong translations)' })
  @ApiCreatedResponse({ type: SuccessOf(ProductResponseDto) })
  async createSection(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateProductSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createSection(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), result);
  }

  @Patch(':id/sections/:sectionId')
  @RequirePermission('products:update')
  @ApiOperation({ summary: 'Cập nhật section (kèm items trong translations)' })
  @ApiOkResponse({ type: SuccessOf(ProductSectionResponseDto) })
  async updateSection(
    @Param('id', ParseIntPipe) id: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() body: UpdateProductSectionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateSection(id, sectionId, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), result);
  }

  @Delete(':id/sections/:sectionId')
  @RequirePermission('products:update')
  @ApiOperation({ summary: 'Xóa section' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async deleteSection(
    @Param('id', ParseIntPipe) id: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.deleteSection(id, sectionId, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'));
  }
}

// ─── Public ───────────────────────────────────────────────────────────────────

@Controller('public/products')
@ApiTags('Public Products')
export class PublicProductController {
  constructor(
    private readonly service: ProductService,
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách sản phẩm published + section metadata' })
  @ApiOkResponse({ description: 'Danh sách sản phẩm kèm section (tag, title, image)' })
  async findAll(
    @Query() filter: PublicProductFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const [pagination, section] = await Promise.all([
      this.service.findPublicList(filter, lang, siteId),
      this.pageSectionsService.findPublicByKeyOrNull('products', lang, siteId),
    ]);
    return { ...buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination), section };
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết sản phẩm theo slug (sections & items đầy đủ)' })
  @ApiOkResponse({ description: 'Chi tiết sản phẩm với sections đã flatten theo lang' })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findPublicBySlug(slug, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), result);
  }
}
