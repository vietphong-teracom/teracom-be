import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import {
  Product,
  ProductSection,
  ProductSectionItem,
  ProductSectionItemTranslation,
  ProductSectionTranslation,
  ProductTranslation,
} from './product.entity';
import {
  CreateProductDto,
  CreateProductSectionDto,
  CreateProductSectionItemDto,
  ProductFilterDto,
  PublicProductFilterDto,
  UpdateProductDto,
  UpdateProductSectionDto,
  UpdateProductSectionItemDto,
} from './product.dto';
import { ProductSectionItemType, ProductStatus } from './product.enum';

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
    @InjectRepository(ProductSectionItem)
    private readonly itemRepo: Repository<ProductSectionItem>,
    @InjectRepository(ProductSectionItemTranslation)
    private readonly itemTransRepo: Repository<ProductSectionItemTranslation>,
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
      .leftJoinAndSelect('s.items', 'i')
      .leftJoinAndSelect('i.translations', 'it')
      .where('p.id = :id', { id })
      .andWhere('p.siteId = :siteId', { siteId })
      .andWhere('p.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .addOrderBy('i.order', 'ASC')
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

    const section = this.sectionRepo.create({
      productId,
      key: dto.key,
      order: dto.order ?? 0,
      image: dto.image,
      images: dto.images,
    });
    const saved = await this.sectionRepo.save(section);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.sectionTransRepo.create({ ...t, sectionId: saved.id }),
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
      image: dto.image !== undefined ? dto.image : section.image,
      images: dto.images !== undefined ? dto.images : section.images,
    });
    await this.sectionRepo.save(section);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.sectionTransRepo.upsert({ ...t, sectionId }, { conflictPaths: ['sectionId', 'lang'] });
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

  // ─── Admin: Items ───────────────────────────────────────────────────────────

  async createItem(productId: number, sectionId: number, dto: CreateProductSectionItemDto, lang: string, siteId: number): Promise<Product> {
    const section = await this.sectionRepo
      .createQueryBuilder('s')
      .innerJoin('s.product', 'p', 'p.siteId = :siteId AND p.deletedAt IS NULL', { siteId })
      .where('s.id = :sectionId', { sectionId })
      .andWhere('s.productId = :productId', { productId })
      .getOne();

    if (!section) throw new NotFoundException(transMessage(lang, 'PRODUCTS.SECTION_NOT_FOUND'));

    const item = this.itemRepo.create({
      sectionId,
      type: dto.type,
      order: dto.order ?? 0,
      icon: dto.icon,
      statValue: dto.statValue,
      statPrefix: dto.statPrefix,
      url: dto.url,
      groupKey: dto.groupKey,
    });
    const saved = await this.itemRepo.save(item);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.itemTransRepo.create({ ...t, itemId: saved.id }),
      );
      await this.itemTransRepo.save(translations);
    }

    return this.findOne(productId, lang, siteId);
  }

  async updateItem(productId: number, sectionId: number, itemId: number, dto: UpdateProductSectionItemDto, lang: string, siteId: number): Promise<Product> {
    const item = await this.itemRepo
      .createQueryBuilder('i')
      .innerJoin('i.section', 's', 's.productId = :productId', { productId })
      .innerJoin('s.product', 'p', 'p.siteId = :siteId AND p.deletedAt IS NULL', { siteId })
      .where('i.id = :itemId', { itemId })
      .andWhere('i.sectionId = :sectionId', { sectionId })
      .getOne();

    if (!item) throw new NotFoundException(transMessage(lang, 'PRODUCTS.ITEM_NOT_FOUND'));

    Object.assign(item, {
      type: dto.type ?? item.type,
      order: dto.order ?? item.order,
      icon: dto.icon !== undefined ? dto.icon : item.icon,
      statValue: dto.statValue !== undefined ? dto.statValue : item.statValue,
      statPrefix: dto.statPrefix !== undefined ? dto.statPrefix : item.statPrefix,
      url: dto.url !== undefined ? dto.url : item.url,
      groupKey: dto.groupKey !== undefined ? dto.groupKey : item.groupKey,
    });
    await this.itemRepo.save(item);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.itemTransRepo.upsert({ ...t, itemId }, { conflictPaths: ['itemId', 'lang'] });
      }
    }

    return this.findOne(productId, lang, siteId);
  }

  async deleteItem(productId: number, sectionId: number, itemId: number, lang: string, siteId: number): Promise<void> {
    const item = await this.itemRepo
      .createQueryBuilder('i')
      .innerJoin('i.section', 's', 's.productId = :productId', { productId })
      .innerJoin('s.product', 'p', 'p.siteId = :siteId AND p.deletedAt IS NULL', { siteId })
      .where('i.id = :itemId', { itemId })
      .andWhere('i.sectionId = :sectionId', { sectionId })
      .getOne();

    if (!item) throw new NotFoundException(transMessage(lang, 'PRODUCTS.ITEM_NOT_FOUND'));
    await this.itemRepo.delete(itemId);
  }

  // ─── Public ─────────────────────────────────────────────────────────────────

  async findPublicList(filter: PublicProductFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<Product>> {
    lang = filter.lang ?? lang;
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', 't.lang = :lang', { lang })
      .where('p.siteId = :siteId', { siteId })
      .andWhere('p.status = :status', { status: ProductStatus.PUBLISHED })
      .andWhere('p.deletedAt IS NULL')
      .orderBy('p.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 20))
      .take(filter.limit ?? 20);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit ?? 20);
  }

  async findPublicBySlug(slug: string, lang: string, siteId: number): Promise<any> {
    const product = await this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('p.sections', 's')
      .leftJoinAndSelect('s.translations', 'st', 'st.lang = :lang', { lang })
      .leftJoinAndSelect('s.items', 'i')
      .leftJoinAndSelect('i.translations', 'it', 'it.lang = :lang', { lang })
      .where('p.slug = :slug', { slug })
      .andWhere('p.siteId = :siteId', { siteId })
      .andWhere('p.status = :status', { status: ProductStatus.PUBLISHED })
      .andWhere('p.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .addOrderBy('i.order', 'ASC')
      .getOne();

    if (!product) throw new NotFoundException(transMessage(lang, 'PRODUCTS.NOT_FOUND'));

    const trans = product.translations?.[0];

    return {
      id: product.id,
      slug: product.slug,
      thumbnail: product.thumbnail,
      name: trans?.name ?? null,
      metaTitle: trans?.metaTitle ?? null,
      metaDescription: trans?.metaDescription ?? null,
      sections: (product.sections ?? []).map((s) => this.transformPublicSection(s)),
    };
  }

  private transformPublicSection(section: ProductSection): any {
    const trans = section.translations?.[0];
    const base = {
      key: section.key,
      order: section.order,
      image: section.image ?? null,
      images: section.images ?? null,
      tag: trans?.tag ?? null,
      heading: trans?.heading ?? null,
      subheading: trans?.subheading ?? null,
      body: trans?.body ?? null,
      ctaLabel: trans?.ctaLabel ?? null,
      ctaUrl: trans?.ctaUrl ?? null,
    };

    if (section.key === 'solution') {
      const bullets = (section.items ?? [])
        .filter((i) => i.type === ProductSectionItemType.BULLET)
        .map((i) => this.transformPublicBullet(i));

      const linkItems = (section.items ?? []).filter((i) => i.type === ProductSectionItemType.LINK);

      return {
        ...base,
        bullets,
        panel: {
          heading: trans?.panelHeading ?? null,
          groups: this.groupLinkItems(linkItems),
        },
      };
    }

    return {
      ...base,
      items: (section.items ?? []).map((i) => this.transformPublicItem(i)),
    };
  }

  private transformPublicBullet(item: ProductSectionItem): any {
    const trans = item.translations?.[0];
    return { id: item.id, order: item.order, heading: trans?.heading ?? null };
  }

  private transformPublicItem(item: ProductSectionItem): any {
    const trans = item.translations?.[0];
    return {
      id: item.id,
      type: item.type,
      order: item.order,
      icon: item.icon ?? null,
      statValue: item.statValue ?? null,
      statPrefix: item.statPrefix ?? null,
      heading: trans?.heading ?? null,
      description: trans?.description ?? null,
      label: trans?.label ?? null,
    };
  }

  private groupLinkItems(items: ProductSectionItem[]): any[] {
    const groupMap = new Map<string, { key: string; label: string | null; items: any[] }>();
    const ungrouped: any[] = [];

    for (const item of items) {
      const trans = item.translations?.[0];
      const itemData = {
        id: item.id,
        order: item.order,
        heading: trans?.heading ?? null,
        description: trans?.description ?? null,
        url: item.url ?? null,
      };

      if (item.groupKey) {
        if (!groupMap.has(item.groupKey)) {
          groupMap.set(item.groupKey, {
            key: item.groupKey,
            label: trans?.groupLabel ?? null,
            items: [],
          });
        }
        groupMap.get(item.groupKey).items.push(itemData);
      } else {
        ungrouped.push(itemData);
      }
    }

    const groups = [...groupMap.values()];
    if (ungrouped.length) {
      groups.push({ key: '__ungrouped', label: null, items: ungrouped });
    }
    return groups;
  }
}
