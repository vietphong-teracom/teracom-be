import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { News, NewsTranslation, NewsBlock } from './news.entity';
import { NewsCategory, NewsCategoryTranslation } from './news-category.entity';
import { NewsTag } from './news-tag.entity';
import {
  CreateNewsDto,
  UpdateNewsDto,
  NewsFilterDto,
  CreateNewsCategoryDto,
  UpdateNewsCategoryDto,
  NewsCategoryFilterDto,
  CreateNewsTagDto,
  UpdateNewsTagDto,
  NewsTagFilterDto,
  PublicNewsFilterDto,
} from './news.dto';
import { NewsStatus } from './news.enum';

@Injectable()
export class NewsService extends BaseService {
  constructor(
    @InjectRepository(News)
    private readonly newsRepo: Repository<News>,
    @InjectRepository(NewsTranslation)
    private readonly translationRepo: Repository<NewsTranslation>,
    @InjectRepository(NewsBlock)
    private readonly blockRepo: Repository<NewsBlock>,
    @InjectRepository(NewsCategory)
    private readonly categoryRepo: Repository<NewsCategory>,
    @InjectRepository(NewsCategoryTranslation)
    private readonly categoryTranslationRepo: Repository<NewsCategoryTranslation>,
    @InjectRepository(NewsTag)
    private readonly tagRepo: Repository<NewsTag>,
  ) {
    super();
  }

  // ─── News ──────────────────────────────────────────────────────────────────

  async findAll(filter: NewsFilterDto, siteId: number): Promise<PaginationResponseDto<News>> {
    const lang = filter.lang ?? 'vi';
    const query = this.newsRepo
      .createQueryBuilder('n')
      .leftJoinAndSelect('n.translations', 't', 't.lang = :lang', { lang })
      .where('n.siteId = :siteId', { siteId });

    if (filter.status) {
      query.andWhere('n.status = :status', { status: filter.status });
    }
    if (filter.isFeatured !== undefined) {
      query.andWhere('n.isFeatured = :isFeatured', { isFeatured: filter.isFeatured });
    }
    if (filter.categoryId) {
      query
        .innerJoin('n.categories', 'cat')
        .andWhere('cat.id = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.search) {
      query.andWhere('t.title ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('n.publishedAt', 'DESC')
      .addOrderBy('n.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<News> {
    const news = await this.newsRepo
      .createQueryBuilder('n')
      .leftJoinAndSelect('n.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('n.blocks', 'b', 'b.lang = :lang', { lang })
      .leftJoinAndSelect('n.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('n.tags', 'tag')
      .where('n.id = :id', { id })
      .andWhere('n.siteId = :siteId', { siteId })
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!news) {
      throw new NotFoundException(transMessage(lang, 'NEWS.NOT_FOUND'));
    }
    return news;
  }

  async findBySlug(slug: string, lang: string, siteId: number): Promise<News> {
    const translation = await this.translationRepo.findOne({
      where: { slug },
      relations: ['news'],
    });
    if (!translation || !translation.news) {
      throw new NotFoundException(transMessage(lang, 'NEWS.NOT_FOUND'));
    }
    return this.findOne(translation.news.id, lang, siteId);
  }

  async create(dto: CreateNewsDto, lang: string, siteId: number): Promise<News> {
    for (const t of dto.translations) {
      const exists = await this.translationRepo.findOne({ where: { slug: t.slug } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'NEWS.ALREADY_EXISTS'));
      }
    }

    const news = this.newsRepo.create({
      siteId,
      thumbnail: dto.thumbnail,
      status: dto.status,
      publishedAt: dto.publishedAt,
      isFeatured: dto.isFeatured ?? false,
    });

    if (dto.categoryIds?.length) {
      news.categories = await this.categoryRepo.find({
        where: { id: In(dto.categoryIds), siteId },
      });
    }
    if (dto.tagIds?.length) {
      news.tags = await this.tagRepo.find({
        where: { id: In(dto.tagIds), siteId },
      });
    }

    const saved = await this.newsRepo.save(news);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, newsId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    if (dto.blocks?.length) {
      const blocks = dto.blocks.map((b) =>
        this.blockRepo.create({ ...b, newsId: saved.id }),
      );
      await this.blockRepo.save(blocks);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateNewsDto, lang: string, siteId: number): Promise<News> {
    const news = await this.newsRepo.findOne({
      where: { id, siteId, deletedAt: null },
    });
    if (!news) {
      throw new NotFoundException(transMessage(lang, 'NEWS.NOT_FOUND'));
    }

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.translationRepo.findOne({ where: { slug: t.slug } });
        if (existing && existing.newsId !== id) {
          throw new BadRequestException(transMessage(lang, 'NEWS.ALREADY_EXISTS'));
        }
      }
    }

    Object.assign(news, {
      thumbnail: dto.thumbnail ?? news.thumbnail,
      status: dto.status ?? news.status,
      publishedAt: dto.publishedAt ?? news.publishedAt,
      isFeatured: dto.isFeatured ?? news.isFeatured,
    });

    if (dto.categoryIds !== undefined) {
      news.categories = dto.categoryIds.length
        ? await this.categoryRepo.find({ where: { id: In(dto.categoryIds), siteId } })
        : [];
    }
    if (dto.tagIds !== undefined) {
      news.tags = dto.tagIds.length
        ? await this.tagRepo.find({ where: { id: In(dto.tagIds), siteId } })
        : [];
    }

    await this.newsRepo.save(news);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, newsId: id },
          { conflictPaths: ['newsId', 'lang'] },
        );
      }
    }

    if (dto.blocks?.length) {
      await this.blockRepo.delete({ newsId: id });
      const blocks = dto.blocks.map((b) =>
        this.blockRepo.create({ ...b, newsId: id }),
      );
      await this.blockRepo.save(blocks);
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const news = await this.newsRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!news) {
      throw new NotFoundException(transMessage(lang, 'NEWS.NOT_FOUND'));
    }
    await this.newsRepo.softDelete(id);
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.newsRepo.increment({ id }, 'viewCount', 1);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async findPublishedList(
    filter: PublicNewsFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<News>> {
    const lang = filter.lang ?? 'vi';
    const query = this.newsRepo
      .createQueryBuilder('n')
      .leftJoinAndSelect('n.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('n.categories', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('n.tags', 'tag')
      .where('n.siteId = :siteId', { siteId })
      .andWhere('n.status = :status', { status: NewsStatus.PUBLISHED });

    if (filter.isFeatured !== undefined) {
      query.andWhere('n.isFeatured = :isFeatured', { isFeatured: filter.isFeatured });
    }
    if (filter.categoryId) {
      query.andWhere('cat.id = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.search) {
      query.andWhere('t.title ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('n.publishedAt', 'DESC')
      .addOrderBy('n.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findPublishedOne(id: number, lang: string, siteId: number): Promise<News> {
    const news = await this.findOne(id, lang, siteId);
    if (news.status !== NewsStatus.PUBLISHED) {
      throw new NotFoundException(transMessage(lang, 'NEWS.NOT_FOUND'));
    }
    return news;
  }

  async findPublishedBySlug(slug: string, lang: string, siteId: number): Promise<News> {
    const translation = await this.translationRepo.findOne({
      where: { slug },
      relations: ['news'],
    });
    if (!translation?.news) {
      throw new NotFoundException(transMessage(lang, 'NEWS.NOT_FOUND'));
    }
    return this.findPublishedOne(translation.news.id, lang, siteId);
  }

  // ─── Category ──────────────────────────────────────────────────────────────

  async findAllCategories(
    filter: NewsCategoryFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<NewsCategory>> {
    const lang = filter.lang ?? 'vi';
    const query = this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', 't.lang = :lang', { lang })
      .where('c.siteId = :siteId', { siteId });

    if (filter.parentId !== undefined) {
      query.andWhere('c.parentId = :parentId', { parentId: filter.parentId });
    }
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

  async findOneCategory(id: number, lang: string, siteId: number): Promise<NewsCategory> {
    const category = await this.categoryRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['translations', 'children', 'parent'],
    });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'NEWS.CATEGORY_NOT_FOUND'));
    }
    return category;
  }

  async createCategory(dto: CreateNewsCategoryDto, lang: string, siteId: number): Promise<NewsCategory> {
    for (const t of dto.translations) {
      const exists = await this.categoryTranslationRepo.findOne({ where: { slug: t.slug } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'NEWS.CATEGORY_ALREADY_EXISTS'));
      }
    }

    const category = this.categoryRepo.create({
      siteId,
      parentId: dto.parentId,
      order: dto.order ?? 0,
    });
    const saved = await this.categoryRepo.save(category);

    const translations = dto.translations.map((t) =>
      this.categoryTranslationRepo.create({ ...t, categoryId: saved.id }),
    );
    await this.categoryTranslationRepo.save(translations);

    return this.findOneCategory(saved.id, lang, siteId);
  }

  async updateCategory(
    id: number,
    dto: UpdateNewsCategoryDto,
    lang: string,
    siteId: number,
  ): Promise<NewsCategory> {
    const category = await this.categoryRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'NEWS.CATEGORY_NOT_FOUND'));
    }

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.categoryTranslationRepo.findOne({ where: { slug: t.slug } });
        if (existing && existing.categoryId !== id) {
          throw new BadRequestException(transMessage(lang, 'NEWS.CATEGORY_ALREADY_EXISTS'));
        }
      }
    }

    Object.assign(category, {
      parentId: dto.parentId ?? category.parentId,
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
      throw new NotFoundException(transMessage(lang, 'NEWS.CATEGORY_NOT_FOUND'));
    }
    await this.categoryRepo.softDelete(id);
  }

  // ─── Tag ───────────────────────────────────────────────────────────────────

  async findAllTags(filter: NewsTagFilterDto, siteId: number): Promise<PaginationResponseDto<NewsTag>> {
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

  async findOneTag(id: number, lang: string, siteId: number): Promise<NewsTag> {
    const tag = await this.tagRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!tag) {
      throw new NotFoundException(transMessage(lang, 'NEWS.TAG_NOT_FOUND'));
    }
    return tag;
  }

  async createTag(dto: CreateNewsTagDto, lang: string, siteId: number): Promise<NewsTag> {
    const exists = await this.tagRepo.findOne({ where: { slug: dto.slug, siteId, deletedAt: null } });
    if (exists) {
      throw new BadRequestException(transMessage(lang, 'NEWS.TAG_ALREADY_EXISTS'));
    }
    const tag = this.tagRepo.create({ ...dto, siteId });
    return this.tagRepo.save(tag);
  }

  async updateTag(id: number, dto: UpdateNewsTagDto, lang: string, siteId: number): Promise<NewsTag> {
    const tag = await this.findOneTag(id, lang, siteId);
    if (dto.slug && dto.slug !== tag.slug) {
      const exists = await this.tagRepo.findOne({ where: { slug: dto.slug, siteId, deletedAt: null } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'NEWS.TAG_ALREADY_EXISTS'));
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
