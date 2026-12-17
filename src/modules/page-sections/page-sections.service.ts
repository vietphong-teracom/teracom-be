import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { PageSection, PageSectionTranslation } from './page-sections.entity';
import {
  CreatePageSectionDto,
  PageSectionFilterDto,
  UpdatePageSectionDto,
} from './page-sections.dto';

@Injectable()
export class PageSectionsService extends BaseService {
  constructor(
    @InjectRepository(PageSection)
    private readonly sectionRepo: Repository<PageSection>,
    @InjectRepository(PageSectionTranslation)
    private readonly translationRepo: Repository<PageSectionTranslation>,
  ) {
    super();
  }

  async findAll(
    filter: PageSectionFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<PageSection>> {
    const lang = filter.lang;
    const query = this.sectionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('s.siteId = :siteId', { siteId });

    if (filter.isActive !== undefined) {
      query.andWhere('s.isActive = :isActive', { isActive: filter.isActive });
    }
    if (filter.search) {
      query.andWhere('t.heading ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('s.order', 'ASC')
      .addOrderBy('s.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<PageSection> {
    const section = await this.sectionRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['translations'],
    });
    if (!section) {
      throw new NotFoundException(transMessage(lang, 'PAGE_SECTIONS.NOT_FOUND'));
    }
    return section;
  }

  async create(dto: CreatePageSectionDto, lang: string, siteId: number): Promise<PageSection> {
    const existing = await this.sectionRepo.findOne({
      where: { siteId, sectionKey: dto.sectionKey, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(transMessage(lang, 'PAGE_SECTIONS.DUPLICATE_KEY'));
    }

    const langs = dto.translations.map((t) => t.lang);
    if (new Set(langs).size !== langs.length) {
      throw new BadRequestException(transMessage(lang, 'PAGE_SECTIONS.DUPLICATE_LANG'));
    }

    const section = this.sectionRepo.create({
      siteId,
      sectionKey: dto.sectionKey,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
      image: dto.image ?? null,
      backgroundColor: dto.backgroundColor ?? null,
      images: this.normalizeImages(dto.images),
    });
    const saved = await this.sectionRepo.save(section);

    const translations = dto.translations.map((t) =>
      this.translationRepo.create({ ...t, items: this.assignItemIds(t.items), sectionId: saved.id }),
    );
    await this.translationRepo.save(translations);

    return this.findOne(saved.id, lang, siteId);
  }

  async update(
    id: number,
    dto: UpdatePageSectionDto,
    lang: string,
    siteId: number,
  ): Promise<PageSection> {
    const section = await this.sectionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!section) {
      throw new NotFoundException(transMessage(lang, 'PAGE_SECTIONS.NOT_FOUND'));
    }

    Object.assign(section, {
      order: dto.order ?? section.order,
      isActive: dto.isActive ?? section.isActive,
      image: dto.image !== undefined ? dto.image : section.image,
      backgroundColor:
        dto.backgroundColor !== undefined ? dto.backgroundColor : section.backgroundColor,
      images: dto.images !== undefined ? this.normalizeImages(dto.images) : section.images,
    });
    await this.sectionRepo.save(section);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.translationRepo.findOne({ where: { sectionId: id, lang: t.lang } });
        await this.translationRepo.upsert(
          { ...t, items: this.assignItemIds(t.items, existing?.items), sectionId: id },
          { conflictPaths: ['sectionId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const section = await this.sectionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!section) {
      throw new NotFoundException(transMessage(lang, 'PAGE_SECTIONS.NOT_FOUND'));
    }
    await this.sectionRepo.softDelete(id);
  }

  // ─── Public ────────────────────────────────────────────────────────────────

  private flattenTranslation(section: PageSection) {
    const t = section.translations?.[0];
    return {
      id: section.id,
      sectionKey: section.sectionKey,
      order: section.order,
      image: section.image ?? null,
      backgroundColor: section.backgroundColor ?? null,
      images: section.images ?? [],
      tag: t?.tag ?? null,
      heading: t?.heading ?? null,
      subheading: t?.subheading ?? null,
      content: t?.content ?? null,
      items: t?.items ?? [],
    };
  }

  private normalizeImages(incoming: unknown): string[] | undefined {
    if (incoming === undefined || incoming === null) return undefined;
    const parsed = typeof incoming === 'string' ? this.tryParseJson(incoming) : incoming;
    if (!Array.isArray(parsed)) return undefined;

    return parsed.filter((image): image is string => typeof image === 'string');
  }

  private tryParseJson(value: string): unknown {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  private assignItemIds(
    incoming: { id?: string; [key: string]: any }[] | undefined,
    existing: { id?: string; [key: string]: any }[] = [],
  ) {
    if (!incoming) return undefined;
    const existingIds = new Set(existing.map((e) => e.id).filter(Boolean));
    return incoming.map((item) => ({
      ...item,
      id: item.id && existingIds.has(item.id) ? item.id : randomUUID(),
    }));
  }

  async findPublicList(lang: string, siteId: number) {
    const sections = await this.sectionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.isActive = true')
      .andWhere('s.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .getMany();
    return sections.map((s) => this.flattenTranslation(s));
  }

  async findPublicByKeyOrNull(sectionKey: string, lang: string, siteId: number) {
    const section = await this.sectionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.sectionKey = :sectionKey', { sectionKey })
      .andWhere('s.isActive = true')
      .andWhere('s.deletedAt IS NULL')
      .getOne();
    return section ? this.flattenTranslation(section) : null;
  }

  async findPublicByKey(sectionKey: string, lang: string, siteId: number) {
    const section = await this.sectionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.sectionKey = :sectionKey', { sectionKey })
      .andWhere('s.isActive = true')
      .andWhere('s.deletedAt IS NULL')
      .getOne();

    if (!section) {
      throw new NotFoundException(transMessage(lang, 'PAGE_SECTIONS.NOT_FOUND'));
    }
    return this.flattenTranslation(section);
  }
}
