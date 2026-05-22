import { randomUUID } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import {
  Product,
  ProductSection,
  ProductSectionTranslation,
  ProductTranslation,
} from './product.entity';
import {
  CreateProductDto,
  CreateProductSectionDto,
  GenericItemDto,
  ProductFilterDto,
  PublicProductFilterDto,
  UpdateProductDto,
  UpdateProductSectionDto,
} from './product.dto';
import { ProductStatus } from './product.enum';
import { GenericItem } from './product.interface';

@Injectable()
export class ProductService extends BaseService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductTranslation)
    private readonly translationRepo: Repository<ProductTranslation>,
    @InjectRepository(ProductSection)
    private readonly sectionRepo: Repository<ProductSection>,
    @InjectRepository(ProductSectionTranslation)
    private readonly sectionTransRepo: Repository<ProductSectionTranslation>,
  ) {
    super();
  }

  // ─── Admin: Products ────────────────────────────────────────────────────────

  async findAll(filter: ProductFilterDto, siteId: number): Promise<PaginationResponseDto<Product>> {
    const lang = filter.lang;
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('p.siteId = :siteId', { siteId })
      .andWhere('p.deletedAt IS NULL');

    if (filter.status) {
      qb.andWhere('p.status = :status', { status: filter.status });
    }

    qb.orderBy('p.order', 'ASC')
      .addOrderBy('p.createdAt', 'DESC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Product> {
    const product = await this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't')
      .leftJoinAndSelect('p.sections', 's')
      .leftJoinAndSelect('s.translations', 'st')
      .where('p.id = :id', { id })
      .andWhere('p.siteId = :siteId', { siteId })
      .andWhere('p.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .getOne();

    if (!product) throw new NotFoundException(transMessage(lang, 'PRODUCTS.NOT_FOUND'));
    return product;
  }

  async create(dto: CreateProductDto, lang: string, siteId: number): Promise<Product> {
    const exists = await this.productRepo.findOne({ where: { siteId, slug: dto.slug, deletedAt: null } });
    if (exists) throw new BadRequestException(transMessage(lang, 'PRODUCTS.SLUG_ALREADY_EXISTS'));

    const product = this.productRepo.create({
      siteId,
      slug: dto.slug,
      thumbnail: dto.thumbnail,
      images: dto.images,
      isHomeActive: dto.isHomeActive ?? true,
      status: dto.status ?? ProductStatus.DRAFT,
      order: dto.order ?? 0,
    });
    const saved = await this.productRepo.save(product);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) => this.translationRepo.create({ ...t, productId: saved.id }));
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateProductDto, lang: string, siteId: number): Promise<Product> {
    const product = await this.productRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!product) throw new NotFoundException(transMessage(lang, 'PRODUCTS.NOT_FOUND'));

    if (dto.slug && dto.slug !== product.slug) {
      const exists = await this.productRepo.findOne({ where: { siteId, slug: dto.slug, deletedAt: null } });
      if (exists) throw new BadRequestException(transMessage(lang, 'PRODUCTS.SLUG_ALREADY_EXISTS'));
    }

    Object.assign(product, {
      slug: dto.slug ?? product.slug,
      thumbnail: dto.thumbnail ?? product.thumbnail,
      images: dto.images !== undefined ? dto.images : product.images,
      isHomeActive: dto.isHomeActive !== undefined ? dto.isHomeActive : product.isHomeActive,
      status: dto.status ?? product.status,
      order: dto.order ?? product.order,
    });
    await this.productRepo.save(product);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert({ ...t, productId: id }, { conflictPaths: ['productId', 'lang'] });
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const product = await this.productRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!product) throw new NotFoundException(transMessage(lang, 'PRODUCTS.NOT_FOUND'));
    await this.productRepo.softDelete(id);
  }

  // ─── Admin: Sections ────────────────────────────────────────────────────────

  async createSection(productId: number, dto: CreateProductSectionDto, lang: string, siteId: number): Promise<Product> {
    const product = await this.productRepo.findOne({ where: { id: productId, siteId, deletedAt: null } });
    if (!product) throw new NotFoundException(transMessage(lang, 'PRODUCTS.NOT_FOUND'));

    const duplicate = await this.sectionRepo.findOne({ where: { productId, key: dto.key } });
    if (duplicate) throw new BadRequestException(transMessage(lang, 'PRODUCTS.SECTION_KEY_EXISTS'));

    const section = this.sectionRepo.create({
      productId,
      key: dto.key,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
      image: dto.image,
      images: dto.images,
      video: dto.video,
    });
    const saved = await this.sectionRepo.save(section);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.sectionTransRepo.create({
          ...t,
          sectionId: saved.id,
          items: this.assignItemIds(t.items ?? []),
        }),
      );
      await this.sectionTransRepo.save(translations);
    }

    return this.findOne(productId, lang, siteId);
  }

  async updateSection(productId: number, sectionId: number, dto: UpdateProductSectionDto, lang: string, siteId: number): Promise<Product> {
    const section = await this.sectionRepo
      .createQueryBuilder('s')
      .innerJoin('s.product', 'p', 'p.siteId = :siteId AND p.deletedAt IS NULL', { siteId })
      .where('s.id = :sectionId', { sectionId })
      .andWhere('s.productId = :productId', { productId })
      .getOne();

    if (!section) throw new NotFoundException(transMessage(lang, 'PRODUCTS.SECTION_NOT_FOUND'));

    Object.assign(section, {
      key: dto.key ?? section.key,
      order: dto.order ?? section.order,
      isActive: dto.isActive !== undefined ? dto.isActive : section.isActive,
      image: dto.image !== undefined ? dto.image : section.image,
      images: dto.images !== undefined ? dto.images : section.images,
      video: dto.video !== undefined ? dto.video : section.video,
    });
    await this.sectionRepo.save(section);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.sectionTransRepo.findOne({
          where: { sectionId, lang: t.lang },
        });
        await this.sectionTransRepo.upsert(
          {
            ...t,
            sectionId,
            items: this.assignItemIds(t.items ?? [], existing?.items),
          },
          { conflictPaths: ['sectionId', 'lang'] },
        );
      }
    }

    return this.findOne(productId, lang, siteId);
  }

  async deleteSection(productId: number, sectionId: number, lang: string, siteId: number): Promise<void> {
    const section = await this.sectionRepo
      .createQueryBuilder('s')
      .innerJoin('s.product', 'p', 'p.siteId = :siteId AND p.deletedAt IS NULL', { siteId })
      .where('s.id = :sectionId', { sectionId })
      .andWhere('s.productId = :productId', { productId })
      .getOne();

    if (!section) throw new NotFoundException(transMessage(lang, 'PRODUCTS.SECTION_NOT_FOUND'));
    await this.sectionRepo.delete(sectionId);
  }

  // ─── Public ─────────────────────────────────────────────────────────────────

  async findPublicList(filter: PublicProductFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<Product>> {
    lang = filter.lang ?? lang;
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', 't.lang = :lang', { lang })
      .where('p.siteId = :siteId', { siteId })
      .andWhere('p.status = :status', { status: ProductStatus.PUBLISHED })
      .andWhere('p.isHomeActive = true')
      .andWhere('p.deletedAt IS NULL')
      .orderBy('p.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 20))
      .take(filter.limit ?? 20);

    const [data, total] = await qb.getManyAndCount();
    const localizedData = data.map((product) => this.transformPublicListProduct(product));
    return this.paginate(localizedData as any, total, filter.page, filter.limit ?? 20);
  }

  async findPublicBySlug(slug: string, lang: string, siteId: number): Promise<any> {
    const product = await this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('p.sections', 's', 's.isActive = true')
      .leftJoinAndSelect('s.translations', 'st', 'st.lang = :lang', { lang })
      .where('p.slug = :slug', { slug })
      .andWhere('p.siteId = :siteId', { siteId })
      .andWhere('p.status = :status', { status: ProductStatus.PUBLISHED })
      .andWhere('p.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .getOne();

    if (!product) throw new NotFoundException(transMessage(lang, 'PRODUCTS.NOT_FOUND'));

    const trans = product.translations?.[0];

    return {
      id: product.id,
      slug: product.slug,
      thumbnail: product.thumbnail,
      images: product.images ?? null,
      isHomeActive: product.isHomeActive,
      name: trans?.name ?? null,
      metaTitle: trans?.metaTitle ?? null,
      metaDescription: trans?.metaDescription ?? null,
      description: trans?.description ?? null,
      link: trans?.link ?? null,
      sections: (product.sections ?? []).map((s) => this.transformPublicSection(s)),
    };
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  // items có id hợp lệ (đã tồn tại trong DB) → giữ nguyên; còn lại → sinh UUID mới
  private assignItemIds(incoming: GenericItemDto[], existing: GenericItem[] = []): GenericItem[] {
    const existingIds = new Set(existing.map((i) => i.id));
    return incoming.map((item) => ({
      id: item.id && existingIds.has(item.id) ? item.id : randomUUID(),
      ...(item.type !== undefined && { type: item.type }),
      ...(item.icon !== undefined && { icon: item.icon }),
      ...(item.title !== undefined && { title: item.title }),
      ...(item.description !== undefined && { description: item.description }),
      ...(item.content !== undefined && { content: item.content }),
      ...(item.link !== undefined && { link: item.link }),
    }));
  }

  private transformPublicSection(section: ProductSection): any {
    const trans = section.translations?.[0];
    return {
      key: section.key,
      order: section.order,
      isActive: section.isActive,
      image: section.image ?? null,
      images: section.images ?? null,
      video: section.video ?? null,
      tag: trans?.tag ?? null,
      title: trans?.title ?? null,
      description: trans?.description ?? null,
      ctaLabel: trans?.ctaLabel ?? null,
      ctaUrl: trans?.ctaUrl ?? null,
      content: trans?.content ?? null,
      items: trans?.items ?? [],
    };
  }

  private transformPublicListProduct(product: Product): any {
    const trans = product.translations?.[0];
    return {
      id: product.id,
      slug: product.slug,
      thumbnail: product.thumbnail,
      images: product.images ?? null,
      isHomeActive: product.isHomeActive,
      status: product.status,
      order: product.order,
      name: trans?.name ?? null,
      metaTitle: trans?.metaTitle ?? null,
      metaDescription: trans?.metaDescription ?? null,
      description: trans?.description ?? null,
      link: trans?.link ?? null,
      translations: product.translations ?? [],
    };
  }
}
