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
  CreateProductChallengeDto,
  CreateProductDto,
  CreateProductSolutionDto,
  CreateProductValueDto,
  ProductChallengeFilterDto,
  ProductChallengeResponseDto,
  ProductFilterDto,
  ProductResponseDto,
  ProductSolutionFilterDto,
  ProductSolutionResponseDto,
  ProductValueFilterDto,
  ProductValueResponseDto,
  PublicProductFilterDto,
  ReorderDto,
  UpdateProductChallengeDto,
  UpdateProductDto,
  UpdateProductSolutionDto,
  UpdateProductValueDto,
} from './product.dto';
import { Language } from '../../decorators/language.decorator';
import { Public } from '../../decorators/public.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { SuccessOf, PaginateOf } from '../../base/swagger.helper';

// ─── CMS: Product ─────────────────────────────────────────────────────────────

@Controller('products')
@ApiTags('Products')
@ApiBearerAuth()
export class ProductController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách sản phẩm (có phân trang, lọc)' })
  @ApiOkResponse({ type: PaginateOf(ProductResponseDto) })
  async findAll(
    @Query() filter: ProductFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAll(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy sản phẩm theo ID' })
  @ApiOkResponse({ type: SuccessOf(ProductResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findOne(id, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo sản phẩm mới' })
  @ApiCreatedResponse({ type: SuccessOf(ProductResponseDto) })
  async create(
    @Body() body: CreateProductDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.create(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật sản phẩm' })
  @ApiOkResponse({ type: SuccessOf(ProductResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.update(id, body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm sản phẩm' })
  @ApiOkResponse({ description: 'Xóa sản phẩm thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess('OK');
  }
}

// ─── CMS: Challenges ──────────────────────────────────────────────────────────

@Controller('product-challenges')
@ApiTags('Product Challenges')
@ApiBearerAuth()
export class ProductChallengeController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách thách thức sản phẩm' })
  @ApiOkResponse({ type: PaginateOf(ProductChallengeResponseDto) })
  async findAll(
    @Query() filter: ProductChallengeFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAllChallenges(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy thách thức theo ID' })
  @ApiOkResponse({ type: SuccessOf(ProductChallengeResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findOneChallenge(id, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo thách thức mới' })
  @ApiCreatedResponse({ type: SuccessOf(ProductChallengeResponseDto) })
  async create(
    @Body() body: CreateProductChallengeDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createChallenge(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thách thức' })
  @ApiOkResponse({ type: SuccessOf(ProductChallengeResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductChallengeDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateChallenge(id, body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id/order')
  @ApiOperation({ summary: 'Cập nhật thứ tự thách thức' })
  @ApiOkResponse({ type: SuccessOf(ProductChallengeResponseDto) })
  async updateOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ReorderDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateChallengeOrder(id, body.order, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm thách thức' })
  @ApiOkResponse({ description: 'Xóa thách thức thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteChallenge(id, lang, siteId);
    return buildSuccess('OK');
  }
}

// ─── CMS: Solutions ───────────────────────────────────────────────────────────

@Controller('product-solutions')
@ApiTags('Product Solutions')
@ApiBearerAuth()
export class ProductSolutionController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách giải pháp sản phẩm' })
  @ApiOkResponse({ type: PaginateOf(ProductSolutionResponseDto) })
  async findAll(
    @Query() filter: ProductSolutionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAllSolutions(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy giải pháp theo ID' })
  @ApiOkResponse({ type: SuccessOf(ProductSolutionResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findOneSolution(id, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo giải pháp mới' })
  @ApiCreatedResponse({ type: SuccessOf(ProductSolutionResponseDto) })
  async create(
    @Body() body: CreateProductSolutionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createSolution(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật giải pháp' })
  @ApiOkResponse({ type: SuccessOf(ProductSolutionResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductSolutionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateSolution(id, body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id/order')
  @ApiOperation({ summary: 'Cập nhật thứ tự giải pháp' })
  @ApiOkResponse({ type: SuccessOf(ProductSolutionResponseDto) })
  async updateOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ReorderDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateSolutionOrder(id, body.order, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm giải pháp' })
  @ApiOkResponse({ description: 'Xóa giải pháp thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteSolution(id, lang, siteId);
    return buildSuccess('OK');
  }
}

// ─── CMS: Values ──────────────────────────────────────────────────────────────

@Controller('product-values')
@ApiTags('Product Values')
@ApiBearerAuth()
export class ProductValueController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách giá trị sản phẩm' })
  @ApiOkResponse({ type: PaginateOf(ProductValueResponseDto) })
  async findAll(
    @Query() filter: ProductValueFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAllValues(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy giá trị theo ID' })
  @ApiOkResponse({ type: SuccessOf(ProductValueResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findOneValue(id, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo giá trị mới' })
  @ApiCreatedResponse({ type: SuccessOf(ProductValueResponseDto) })
  async create(
    @Body() body: CreateProductValueDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createValue(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật giá trị' })
  @ApiOkResponse({ type: SuccessOf(ProductValueResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductValueDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateValue(id, body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id/order')
  @ApiOperation({ summary: 'Cập nhật thứ tự giá trị' })
  @ApiOkResponse({ type: SuccessOf(ProductValueResponseDto) })
  async updateOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ReorderDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.updateValueOrder(id, body.order, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm giá trị' })
  @ApiOkResponse({ description: 'Xóa giá trị thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDeleteValue(id, lang, siteId);
    return buildSuccess('OK');
  }
}

// ─── Public ───────────────────────────────────────────────────────────────────

@Controller('public/products')
@ApiTags('Public Products')
export class PublicProductController {
  constructor(private readonly service: ProductService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách sản phẩm active (dành cho website)' })
  @ApiOkResponse({ description: 'Danh sách sản phẩm active' })
  async findActive(
    @Query() filter: PublicProductFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findActive(filter.lang ?? lang, siteId);
    return buildSuccess('OK', result);
  }
}
