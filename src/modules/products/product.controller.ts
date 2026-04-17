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
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ProductService } from './product.service';
import {
  CreateProductChallengeDto,
  CreateProductDto,
  CreateProductSolutionDto,
  CreateProductValueDto,
  ProductChallengeFilterDto,
  ProductFilterDto,
  ProductSolutionFilterDto,
  ProductValueFilterDto,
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

// ─── CMS: Product ─────────────────────────────────────────────────────────────

@Controller('products')
@ApiTags('Products')
@ApiBearerAuth()
export class ProductController {
  constructor(private readonly service: ProductService) {}

  @Get()
  async findAll(
    @Query() filter: ProductFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAll(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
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
  async create(
    @Body() body: CreateProductDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.create(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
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
  async findAll(
    @Query() filter: ProductChallengeFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAllChallenges(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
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
  async create(
    @Body() body: CreateProductChallengeDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createChallenge(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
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
  async findAll(
    @Query() filter: ProductSolutionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAllSolutions(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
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
  async create(
    @Body() body: CreateProductSolutionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createSolution(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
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
  async findAll(
    @Query() filter: ProductValueFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findAllValues(filter, siteId);
    return buildPaginate('OK', result);
  }

  @Get(':id')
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
  async create(
    @Body() body: CreateProductValueDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.createValue(body, lang, siteId);
    return buildSuccess('OK', result);
  }

  @Patch(':id')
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
  async findActive(
    @Query() filter: PublicProductFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const result = await this.service.findActive(filter.lang ?? lang, siteId);
    return buildSuccess('OK', result);
  }
}
