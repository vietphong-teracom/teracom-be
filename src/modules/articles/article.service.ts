import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { TransactionService } from '../../database/transaction.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Article, ArticleTranslation, ArticleBlock } from './article.entity';
import { ArticleCategory, ArticleCategoryTranslation } from './article-category.entity';
import { ArticleTag } from './article-tag.entity';
import {
  CreateArticleDto,
  UpdateArticleDto,
  ArticleFilterDto,
  CreateArticleCategoryDto,
  UpdateArticleCategoryDto,
  ArticleCategoryFilterDto,
  CreateArticleTagDto,
  UpdateArticleTagDto,
  ArticleTagFilterDto,
  PublicArticleFilterDto,
  PublicArticleItemDto,
  PublicArticleDetailDto,
  PublicArticleCategoryDto,
} from './article.dto';
import { ArticleStatus } from './article.enum';

@Injectable()
export class ArticleService extends BaseService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepo: Repository<Article>,
    @InjectRepository(ArticleTranslation)
    private readonly translationRepo: Repository<ArticleTranslation>,
    @InjectRepository(ArticleBlock)
    private readonly blockRepo: Repository<ArticleBlock>,
    @InjectRepository(ArticleCategory)
    private readonly categoryRepo: Repository<ArticleCategory>,
    @InjectRepository(ArticleCategoryTranslation)
    private readonly categoryTranslationRepo: Repository<ArticleCategoryTranslation>,
    @InjectRepository(ArticleTag)
    private readonly tagRepo: Repository<ArticleTag>,
    private readonly transactionService: TransactionService,
  ) {
    super();
  }

  // ─── Article ───────────────────────────────────────────────────────────────

  async findAll(filter: ArticleFilterDto, siteId: number): Promise<PaginationResponseDto<Article>> {
    const lang = filter.lang;
    const query = this.articleRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('a.siteId = :siteId', { siteId });

    if (filter.status) {
      query.andWhere('a.status = :status', { status: filter.status });
    }
    if (filter.isFeatured !== undefined) {
      query.andWhere('a.isFeatured = :isFeatured', { isFeatured: filter.isFeatured });
    }
    if (filter.categoryId) {
      query
        .innerJoin('a.categories', 'cat')
        .andWhere('cat.id = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.search) {
      query.andWhere('t.title ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('a.publishedAt', 'DESC')
      .addOrderBy('a.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Article> {
    const article = await this.articleRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't')
      .leftJoinAndSelect('a.blocks', 'b')
      .leftJoinAndSelect('a.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct')
      .leftJoinAndSelect('a.tags', 'tag')
      .where('a.id = :id', { id })
      .andWhere('a.siteId = :siteId', { siteId })
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!article) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.NOT_FOUND'));
    }
    return article;
  }

  async findBySlug(slug: string, lang: string, siteId: number): Promise<Article> {
    const translation = await this.translationRepo.findOne({
      where: { slug },
      relations: ['article'],
    });
    if (!translation || !translation.article) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.NOT_FOUND'));
    }
    return this.findOne(translation.article.id, lang, siteId);
  }

  async create(dto: CreateArticleDto, lang: string, siteId: number): Promise<Article> {
    const article = this.articleRepo.create({
      siteId,
      thumbnail: dto.thumbnail,
      banner: dto.banner,
      status: dto.status,
      publishedAt: dto.publishedAt,
      isFeatured: dto.isFeatured ?? false,
    });

    if (dto.categoryIds?.length) {
      article.categories = await this.categoryRepo.find({
        where: { id: In(dto.categoryIds), siteId },
      });
    }
    if (dto.tagIds?.length) {
      article.tags = await this.tagRepo.find({
        where: { id: In(dto.tagIds), siteId },
      });
    }

    const saved = await this.articleRepo.save(article);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, articleId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    if (dto.blocks?.length) {
      const blocks = dto.blocks.map((b) =>
        this.blockRepo.create({ ...b, articleId: saved.id }),
      );
      await this.blockRepo.save(blocks);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateArticleDto, lang: string, siteId: number): Promise<Article> {
    const article = await this.articleRepo.findOne({
      where: { id, siteId, deletedAt: null },
    });
    if (!article) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.NOT_FOUND'));
    }

    Object.assign(article, {
      thumbnail: dto.thumbnail ?? article.thumbnail,
      banner: dto.banner !== undefined ? dto.banner : article.banner,
      status: dto.status ?? article.status,
      publishedAt: dto.publishedAt ?? article.publishedAt,
      isFeatured: dto.isFeatured ?? article.isFeatured,
    });

    if (dto.categoryIds !== undefined) {
      article.categories = dto.categoryIds.length
        ? await this.categoryRepo.find({ where: { id: In(dto.categoryIds), siteId } })
        : [];
    }
    if (dto.tagIds !== undefined) {
      article.tags = dto.tagIds.length
        ? await this.tagRepo.find({ where: { id: In(dto.tagIds), siteId } })
        : [];
    }

    await this.articleRepo.save(article);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, articleId: id },
          { conflictPaths: ['articleId', 'lang'] },
        );
      }
    }

    if (dto.blocks?.length) {
      await this.blockRepo.delete({ articleId: id });
      const blocks = dto.blocks.map((b) =>
        this.blockRepo.create({ ...b, articleId: id }),
      );
      await this.blockRepo.save(blocks);
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const article = await this.articleRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!article) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.NOT_FOUND'));
    }
    await this.articleRepo.softDelete(id);
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.articleRepo.increment({ id }, 'viewCount', 1);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  private mapPublicArticle(article: Article): PublicArticleItemDto {
    const t = article.translations?.[0];
    return {
      id: article.id,
      thumbnail: article.thumbnail ?? null,
      banner: article.banner ?? null,
      status: article.status,
      publishedAt: article.publishedAt ?? null,
      viewCount: article.viewCount,
      isFeatured: article.isFeatured,
      slug: t?.slug ?? null,
      title: t?.title ?? null,
      excerpt: t?.excerpt ?? null,
      metaTitle: t?.metaTitle ?? null,
      metaDescription: t?.metaDescription ?? null,
      metaKeywords: t?.metaKeywords ?? null,
      ogTitle: t?.ogTitle ?? null,
      ogDescription: t?.ogDescription ?? null,
      ogImage: t?.ogImage ?? null,
      canonicalUrl: t?.canonicalUrl ?? null,
      categories: (article.categories ?? []).map((c) => {
        const ct = c.translations?.[0];
        return { id: c.id, slug: ct?.slug ?? null, name: ct?.name ?? null, icon: c.icon ?? null, banner: c.banner ?? null, metaTitle: ct?.metaTitle ?? null, metaDescription: ct?.metaDescription ?? null, order: c.order };
      }),
      tags: (article.tags ?? []).map((tag) => ({
        id: tag.id,
        slug: tag.slug,
        name: null,
      })),
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    };
  }

  private mapPublicArticleDetail(article: Article): PublicArticleDetailDto {
    return {
      ...this.mapPublicArticle(article),
      blocks: (article.blocks ?? []).map((b) => ({
        id: b.id,
        lang: b.lang,
        type: b.type,
        order: b.order,
        content: b.content ?? null,
        caption: b.caption ?? null,
        metadata: b.metadata ?? null,
      })),
    };
  }

  async findPublishedList(
    filter: PublicArticleFilterDto,
    lang: string,
    siteId: number,
  ): Promise<PaginationResponseDto<Article>> {
    lang = filter.lang ?? lang;
    const query = this.articleRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('a.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('a.tags', 'tag')
      .where('a.siteId = :siteId', { siteId })
      .andWhere('a.status = :status', { status: ArticleStatus.PUBLISHED });

    if (filter.isFeatured !== undefined) {
      query.andWhere('a.isFeatured = :isFeatured', { isFeatured: filter.isFeatured });
    }
    if (filter.categoryId) {
      query.andWhere('cat.id = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.categorySlug) {
      query
        .innerJoin('a.categories', 'catSlug')
        .innerJoin('catSlug.translations', 'ctSlug', 'ctSlug.slug = :categorySlug', {
          categorySlug: filter.categorySlug,
        });
    }
    if (filter.search) {
      query.andWhere('t.title ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('a.publishedAt', 'DESC')
      .addOrderBy('a.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findFeaturedPublished(siteId: number, lang: string, limit = 6): Promise<Article[]> {
    return this.articleRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('a.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('a.tags', 'tag')
      .where('a.siteId = :siteId', { siteId })
      .andWhere('a.isFeatured = true')
      .andWhere('a.status = :status', { status: ArticleStatus.PUBLISHED })
      .andWhere('a.deletedAt IS NULL')
      .orderBy('a.publishedAt', 'DESC')
      .addOrderBy('a.createdAt', 'DESC')
      .take(limit)
      .getMany();
  }

  async findPublishedOne(id: number, lang: string, siteId: number): Promise<Article> {
    const article = await this.articleRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('a.blocks', 'b', 'b.lang = :lang', { lang })
      .leftJoinAndSelect('a.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('a.tags', 'tag')
      .where('a.id = :id', { id })
      .andWhere('a.siteId = :siteId', { siteId })
      .andWhere('a.status = :status', { status: ArticleStatus.PUBLISHED })
      .andWhere('a.deletedAt IS NULL')
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!article) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.NOT_FOUND'));
    }
    return article;
  }

  async findPublishedBySlug(slug: string, lang: string, siteId: number): Promise<Article> {
    const article = await this.articleRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('a.blocks', 'b', 'b.lang = :lang', { lang })
      .leftJoinAndSelect('a.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('a.tags', 'tag')
      .innerJoin('a.translations', 'slugT', 'slugT.slug = :slug', { slug })
      .where('a.siteId = :siteId', { siteId })
      .andWhere('a.status = :status', { status: ArticleStatus.PUBLISHED })
      .andWhere('a.deletedAt IS NULL')
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!article) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.NOT_FOUND'));
    }
    return article;
  }

  // Public flat-mapped methods (dùng cho public endpoints)
  async findPublishedListMapped(
    filter: PublicArticleFilterDto,
    lang: string,
    siteId: number,
  ): Promise<PaginationResponseDto<PublicArticleItemDto>> {
    const raw = await this.findPublishedList(filter, lang, siteId);
    return { ...raw, data: raw.data.map((a) => this.mapPublicArticle(a)) };
  }

  async findPublishedOneMapped(id: number, lang: string, siteId: number): Promise<PublicArticleDetailDto> {
    const article = await this.findPublishedOne(id, lang, siteId);
    return this.mapPublicArticleDetail(article);
  }

  async findPublishedBySlugMapped(slug: string, lang: string, siteId: number): Promise<PublicArticleDetailDto> {
    const article = await this.findPublishedBySlug(slug, lang, siteId);
    return this.mapPublicArticleDetail(article);
  }

  // ─── Public Category ───────────────────────────────────────────────────────

  async findPublicCategories(lang: string, siteId: number): Promise<PublicArticleCategoryDto[]> {
    const categories = await this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', 't.lang = :lang', { lang })
      .where('c.siteId = :siteId', { siteId })
      .andWhere('c.isActive = true')
      .andWhere('c.deletedAt IS NULL')
      .orderBy('c.order', 'ASC')
      .getMany();

    return categories.map((c) => {
      const t = c.translations?.[0];
      return {
        id: c.id,
        slug: t?.slug ?? null,
        name: t?.name ?? null,
        icon: c.icon ?? null,
        banner: c.banner ?? null,
        metaTitle: t?.metaTitle ?? null,
        metaDescription: t?.metaDescription ?? null,
        order: c.order,
      };
    });
  }

  async findPublicCategoryBySlug(slug: string, lang: string, siteId: number): Promise<PublicArticleCategoryDto> {
    const category = await this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', 't.lang = :lang', { lang })
      .innerJoin('c.translations', 'anyT', 'anyT.slug = :slug', { slug })
      .where('c.siteId = :siteId', { siteId })
      .andWhere('c.isActive = true')
      .andWhere('c.deletedAt IS NULL')
      .getOne();

    if (!category) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.CATEGORY_NOT_FOUND'));
    }

    const t = category.translations?.[0];
    return {
      id: category.id,
      slug: t?.slug ?? null,
      name: t?.name ?? null,
      icon: category.icon ?? null,
      banner: category.banner ?? null,
      metaTitle: t?.metaTitle ?? null,
      metaDescription: t?.metaDescription ?? null,
      order: category.order,
    };
  }

  // ─── Category ──────────────────────────────────────────────────────────────

  async findAllCategories(
    filter: ArticleCategoryFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<ArticleCategory>> {
    const lang = filter.lang;
    const query = this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('c.siteId = :siteId', { siteId });

    if (filter.search) {
      query.andWhere('t.name ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('c.order', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneCategory(id: number, lang: string, siteId: number): Promise<ArticleCategory> {
    const category = await this.categoryRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['translations'],
    });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.CATEGORY_NOT_FOUND'));
    }
    return category;
  }

  async createCategory(dto: CreateArticleCategoryDto, lang: string, siteId: number): Promise<ArticleCategory> {
    const savedId = await this.transactionService.runInTransaction(async (qr) => {
      const category = qr.manager.create(ArticleCategory, {
        siteId,
        icon: dto.icon,
        banner: dto.banner,
        isActive: dto.isActive ?? true,
        order: dto.order ?? 0,
      });
      const saved = await qr.manager.save(ArticleCategory, category);

      const translations = dto.translations.map((t) =>
        qr.manager.create(ArticleCategoryTranslation, { ...t, categoryId: saved.id }),
      );
      await qr.manager.save(ArticleCategoryTranslation, translations);

      return saved.id;
    });

    return this.findOneCategory(savedId, lang, siteId);
  }

  async updateCategory(
    id: number,
    dto: UpdateArticleCategoryDto,
    lang: string,
    siteId: number,
  ): Promise<ArticleCategory> {
    const category = await this.categoryRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.CATEGORY_NOT_FOUND'));
    }

    Object.assign(category, {
      icon: dto.icon !== undefined ? dto.icon : category.icon,
      banner: dto.banner !== undefined ? dto.banner : category.banner,
      isActive: dto.isActive !== undefined ? dto.isActive : category.isActive,
      order: dto.order ?? category.order,
    });
    await this.categoryRepo.save(category);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.categoryTranslationRepo.upsert(
          { ...t, categoryId: id },
          { conflictPaths: ['categoryId', 'lang'] },
        );
      }
    }

    return this.findOneCategory(id, lang, siteId);
  }

  async softDeleteCategory(id: number, lang: string, siteId: number): Promise<void> {
    const category = await this.categoryRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.CATEGORY_NOT_FOUND'));
    }
    await this.categoryRepo.softDelete(id);
  }

  // ─── Tag ───────────────────────────────────────────────────────────────────

  async findAllTags(filter: ArticleTagFilterDto, siteId: number): Promise<PaginationResponseDto<ArticleTag>> {
    const query = this.tagRepo
      .createQueryBuilder('t')
      .where('t.siteId = :siteId', { siteId });

    if (filter.search) {
      query.andWhere(
        '(t.nameVi ILIKE :search OR t.nameEn ILIKE :search OR t.slug ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('t.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneTag(id: number, lang: string, siteId: number): Promise<ArticleTag> {
    const tag = await this.tagRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!tag) {
      throw new NotFoundException(transMessage(lang, 'ARTICLE.TAG_NOT_FOUND'));
    }
    return tag;
  }

  async createTag(dto: CreateArticleTagDto, lang: string, siteId: number): Promise<ArticleTag> {
    const exists = await this.tagRepo.findOne({ where: { slug: dto.slug, siteId, deletedAt: null } });
    if (exists) {
      throw new BadRequestException(transMessage(lang, 'ARTICLE.TAG_ALREADY_EXISTS'));
    }
    const tag = this.tagRepo.create({ ...dto, siteId });
    return this.tagRepo.save(tag);
  }

  async updateTag(id: number, dto: UpdateArticleTagDto, lang: string, siteId: number): Promise<ArticleTag> {
    const tag = await this.findOneTag(id, lang, siteId);
    if (dto.slug && dto.slug !== tag.slug) {
      const exists = await this.tagRepo.findOne({ where: { slug: dto.slug, siteId, deletedAt: null } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'ARTICLE.TAG_ALREADY_EXISTS'));
      }
    }
    Object.assign(tag, dto);
    return this.tagRepo.save(tag);
  }

  async softDeleteTag(id: number, lang: string, siteId: number): Promise<void> {
    await this.findOneTag(id, lang, siteId);
    await this.tagRepo.softDelete(id);
  }
}
