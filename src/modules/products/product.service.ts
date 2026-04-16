import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import {
  Product,
  ProductChallenge,
  ProductChallengeTranslation,
  ProductSolution,
  ProductSolutionTranslation,
  ProductTranslation,
  ProductValue,
  ProductValueTranslation,
} from './product.entity';
import {
  CreateProductChallengeDto,
  CreateProductDto,
  CreateProductSolutionDto,
  CreateProductValueDto,
  ProductChallengeFilterDto,
  ProductFilterDto,
  ProductSolutionFilterDto,
  ProductValueFilterDto,
  UpdateProductChallengeDto,
  UpdateProductDto,
  UpdateProductSolutionDto,
  UpdateProductValueDto,
} from './product.dto';

@Injectable()
export class ProductService extends BaseService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductTranslation)
    private readonly translationRepo: Repository<ProductTranslation>,
    @InjectRepository(ProductChallenge)
    private readonly challengeRepo: Repository<ProductChallenge>,
    @InjectRepository(ProductChallengeTranslation)
    private readonly challengeTransRepo: Repository<ProductChallengeTranslation>,
    @InjectRepository(ProductSolution)
    private readonly solutionRepo: Repository<ProductSolution>,
    @InjectRepository(ProductSolutionTranslation)
    private readonly solutionTransRepo: Repository<ProductSolutionTranslation>,
    @InjectRepository(ProductValue)
    private readonly valueRepo: Repository<ProductValue>,
    @InjectRepository(ProductValueTranslation)
    private readonly valueTransRepo: Repository<ProductValueTranslation>,
  ) {
    super();
  }

  // ─── Product ────────────────────────────────────────────────────────────────

  async findAll(filter: ProductFilterDto): Promise<PaginationResponseDto<Product>> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', filter.lang ? 't.lang = :lang' : '1=1', {
        lang: filter.lang,
      });

    if (filter.isActive !== undefined) {
      qb.andWhere('p.is_active = :isActive', { isActive: filter.isActive });
    }

    qb.orderBy('p.id', 'DESC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang?: string): Promise<Product> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't')
      .leftJoinAndSelect('p.challenges', 'c', 'c.deleted_at IS NULL')
      .leftJoinAndSelect('c.translations', 'ct')
      .leftJoinAndSelect('p.solutions', 's', 's.deleted_at IS NULL')
      .leftJoinAndSelect('s.translations', 'st')
      .leftJoinAndSelect('p.values', 'v', 'v.deleted_at IS NULL')
      .leftJoinAndSelect('v.translations', 'vt')
      .where('p.id = :id', { id })
      .andWhere('p.deleted_at IS NULL')
      .orderBy('c.order', 'ASC')
      .addOrderBy('s.order', 'ASC')
      .addOrderBy('v.order', 'ASC');

    const product = await qb.getOne();
    if (!product) {
      throw new NotFoundException(transMessage(lang ?? 'vi', 'PRODUCTS.NOT_FOUND'));
    }
    return product;
  }

  async findActive(lang?: string): Promise<Product> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't')
      .leftJoinAndSelect('p.challenges', 'c', 'c.deleted_at IS NULL')
      .leftJoinAndSelect('c.translations', 'ct')
      .leftJoinAndSelect('p.solutions', 's', 's.deleted_at IS NULL')
      .leftJoinAndSelect('s.translations', 'st')
      .leftJoinAndSelect('p.values', 'v', 'v.deleted_at IS NULL')
      .leftJoinAndSelect('v.translations', 'vt')
      .where('p.is_active = true')
      .andWhere('p.deleted_at IS NULL')
      .orderBy('p.id', 'ASC')
      .addOrderBy('c.order', 'ASC')
      .addOrderBy('s.order', 'ASC')
      .addOrderBy('v.order', 'ASC');

    const product = await qb.getOne();
    if (!product) {
      throw new NotFoundException(transMessage(lang ?? 'vi', 'PRODUCTS.NOT_FOUND'));
    }
    return product;
  }

  async create(dto: CreateProductDto, lang: string): Promise<Product> {
    const product = this.productRepo.create({
      bannerImageUrl: dto.bannerImageUrl,
      bannerButtonLink: dto.bannerButtonLink,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.productRepo.save(product);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, productId: saved.id }));
      await this.translationRepo.upsert(translations, {
        conflictPaths: ['productId', 'lang'],
      });
    }

    return this.findOne(saved.id, lang);
  }

  async update(id: number, dto: UpdateProductDto, lang: string): Promise<Product> {
    const product = await this.findOne(id, lang);

    if (dto.bannerImageUrl !== undefined) product.bannerImageUrl = dto.bannerImageUrl;
    if (dto.bannerButtonLink !== undefined) product.bannerButtonLink = dto.bannerButtonLink;
    if (dto.isActive !== undefined) product.isActive = dto.isActive;

    await this.productRepo.save(product);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, productId: id }));
      await this.translationRepo.upsert(translations, {
        conflictPaths: ['productId', 'lang'],
      });
    }

    return this.findOne(id, lang);
  }

  async softDelete(id: number, lang: string): Promise<void> {
    await this.findOne(id, lang);
    await this.productRepo.softDelete(id);
  }

  // ─── Challenges ─────────────────────────────────────────────────────────────

  async findAllChallenges(filter: ProductChallengeFilterDto): Promise<PaginationResponseDto<ProductChallenge>> {
    const qb = this.challengeRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', filter.lang ? 't.lang = :lang' : '1=1', {
        lang: filter.lang,
      })
      .where('c.deleted_at IS NULL');

    if (filter.productId) {
      qb.andWhere('c.product_id = :productId', { productId: filter.productId });
    }

    qb.orderBy('c.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneChallenge(id: number, lang?: string): Promise<ProductChallenge> {
    const challenge = await this.challengeRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't')
      .where('c.id = :id', { id })
      .andWhere('c.deleted_at IS NULL')
      .getOne();

    if (!challenge) {
      throw new NotFoundException(transMessage(lang ?? 'vi', 'PRODUCTS.CHALLENGE_NOT_FOUND'));
    }
    return challenge;
  }

  async createChallenge(dto: CreateProductChallengeDto, lang: string): Promise<ProductChallenge> {
    await this.findOne(dto.productId, lang);

    const challenge = this.challengeRepo.create({
      productId: dto.productId,
      iconUrl: dto.iconUrl,
      order: dto.order ?? 0,
    });
    const saved = await this.challengeRepo.save(challenge);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, challengeId: saved.id }));
      await this.challengeTransRepo.upsert(translations, {
        conflictPaths: ['challengeId', 'lang'],
      });
    }

    return this.findOneChallenge(saved.id, lang);
  }

  async updateChallenge(id: number, dto: UpdateProductChallengeDto, lang: string): Promise<ProductChallenge> {
    const challenge = await this.findOneChallenge(id, lang);

    if (dto.iconUrl !== undefined) challenge.iconUrl = dto.iconUrl;
    if (dto.order !== undefined) challenge.order = dto.order;

    await this.challengeRepo.save(challenge);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, challengeId: id }));
      await this.challengeTransRepo.upsert(translations, {
        conflictPaths: ['challengeId', 'lang'],
      });
    }

    return this.findOneChallenge(id, lang);
  }

  async updateChallengeOrder(id: number, order: number, lang: string): Promise<ProductChallenge> {
    const challenge = await this.findOneChallenge(id, lang);
    challenge.order = order;
    await this.challengeRepo.save(challenge);
    return this.findOneChallenge(id, lang);
  }

  async softDeleteChallenge(id: number, lang: string): Promise<void> {
    await this.findOneChallenge(id, lang);
    await this.challengeRepo.softDelete(id);
  }

  // ─── Solutions ───────────────────────────────────────────────────────────────

  async findAllSolutions(filter: ProductSolutionFilterDto): Promise<PaginationResponseDto<ProductSolution>> {
    const qb = this.solutionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', filter.lang ? 't.lang = :lang' : '1=1', {
        lang: filter.lang,
      })
      .where('s.deleted_at IS NULL');

    if (filter.productId) {
      qb.andWhere('s.product_id = :productId', { productId: filter.productId });
    }

    qb.orderBy('s.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneSolution(id: number, lang?: string): Promise<ProductSolution> {
    const solution = await this.solutionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't')
      .where('s.id = :id', { id })
      .andWhere('s.deleted_at IS NULL')
      .getOne();

    if (!solution) {
      throw new NotFoundException(transMessage(lang ?? 'vi', 'PRODUCTS.SOLUTION_NOT_FOUND'));
    }
    return solution;
  }

  async createSolution(dto: CreateProductSolutionDto, lang: string): Promise<ProductSolution> {
    await this.findOne(dto.productId, lang);

    const solution = this.solutionRepo.create({
      productId: dto.productId,
      imageUrl: dto.imageUrl,
      imagePosition: dto.imagePosition ?? 'left',
      order: dto.order ?? 0,
    });
    const saved = await this.solutionRepo.save(solution);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, solutionId: saved.id }));
      await this.solutionTransRepo.upsert(translations, {
        conflictPaths: ['solutionId', 'lang'],
      });
    }

    return this.findOneSolution(saved.id, lang);
  }

  async updateSolution(id: number, dto: UpdateProductSolutionDto, lang: string): Promise<ProductSolution> {
    const solution = await this.findOneSolution(id, lang);

    if (dto.imageUrl !== undefined) solution.imageUrl = dto.imageUrl;
    if (dto.imagePosition !== undefined) solution.imagePosition = dto.imagePosition;
    if (dto.order !== undefined) solution.order = dto.order;

    await this.solutionRepo.save(solution);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, solutionId: id }));
      await this.solutionTransRepo.upsert(translations, {
        conflictPaths: ['solutionId', 'lang'],
      });
    }

    return this.findOneSolution(id, lang);
  }

  async updateSolutionOrder(id: number, order: number, lang: string): Promise<ProductSolution> {
    const solution = await this.findOneSolution(id, lang);
    solution.order = order;
    await this.solutionRepo.save(solution);
    return this.findOneSolution(id, lang);
  }

  async softDeleteSolution(id: number, lang: string): Promise<void> {
    await this.findOneSolution(id, lang);
    await this.solutionRepo.softDelete(id);
  }

  // ─── Values ──────────────────────────────────────────────────────────────────

  async findAllValues(filter: ProductValueFilterDto): Promise<PaginationResponseDto<ProductValue>> {
    const qb = this.valueRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.translations', 't', filter.lang ? 't.lang = :lang' : '1=1', {
        lang: filter.lang,
      })
      .where('v.deleted_at IS NULL');

    if (filter.productId) {
      qb.andWhere('v.product_id = :productId', { productId: filter.productId });
    }

    qb.orderBy('v.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneValue(id: number, lang?: string): Promise<ProductValue> {
    const value = await this.valueRepo
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.translations', 't')
      .where('v.id = :id', { id })
      .andWhere('v.deleted_at IS NULL')
      .getOne();

    if (!value) {
      throw new NotFoundException(transMessage(lang ?? 'vi', 'PRODUCTS.VALUE_NOT_FOUND'));
    }
    return value;
  }

  async createValue(dto: CreateProductValueDto, lang: string): Promise<ProductValue> {
    await this.findOne(dto.productId, lang);

    const value = this.valueRepo.create({
      productId: dto.productId,
      imageUrl: dto.imageUrl,
      order: dto.order ?? 0,
    });
    const saved = await this.valueRepo.save(value);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, valueId: saved.id }));
      await this.valueTransRepo.upsert(translations, {
        conflictPaths: ['valueId', 'lang'],
      });
    }

    return this.findOneValue(saved.id, lang);
  }

  async updateValue(id: number, dto: UpdateProductValueDto, lang: string): Promise<ProductValue> {
    const value = await this.findOneValue(id, lang);

    if (dto.imageUrl !== undefined) value.imageUrl = dto.imageUrl;
    if (dto.order !== undefined) value.order = dto.order;

    await this.valueRepo.save(value);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => ({ ...t, valueId: id }));
      await this.valueTransRepo.upsert(translations, {
        conflictPaths: ['valueId', 'lang'],
      });
    }

    return this.findOneValue(id, lang);
  }

  async updateValueOrder(id: number, order: number, lang: string): Promise<ProductValue> {
    const value = await this.findOneValue(id, lang);
    value.order = order;
    await this.valueRepo.save(value);
    return this.findOneValue(id, lang);
  }

  async softDeleteValue(id: number, lang: string): Promise<void> {
    await this.findOneValue(id, lang);
    await this.valueRepo.softDelete(id);
  }
}
