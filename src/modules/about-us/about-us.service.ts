import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { AboutSection, AboutSectionTranslation } from './about-us.entity';
import {
  AboutSectionFilterDto,
  CreateAboutSectionDto,
  UpdateAboutSectionDto,
} from './about-us.dto';

@Injectable()
export class AboutUsService extends BaseService {
  constructor(
    @InjectRepository(AboutSection)
    private readonly repo: Repository<AboutSection>,
    @InjectRepository(AboutSectionTranslation)
    private readonly translationRepo: Repository<AboutSectionTranslation>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: AboutSectionFilterDto, siteId: number): Promise<PaginationResponseDto<AboutSection>> {
    const lang = filter.lang;
    const query = this.repo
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

  async findOne(id: number, lang: string, siteId: number): Promise<AboutSection> {
    const item = await this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't')
      .where('s.id = :id', { id })
      .andWhere('s.siteId = :siteId', { siteId })
      .andWhere('s.deletedAt IS NULL')
      .getOne();

    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ABOUT_US.NOT_FOUND'));
    }
    return item;
  }

  async create(dto: CreateAboutSectionDto, lang: string, siteId: number): Promise<AboutSection> {
    const existing = await this.repo.findOne({
      where: { siteId, sectionKey: dto.sectionKey, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(transMessage(lang, 'ABOUT_US.DUPLICATE_KEY'));
    }

    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(transMessage(lang, 'ABOUT_US.DUPLICATE_LANG'));
      }
    }

    const item = this.repo.create({
      siteId,
      sectionKey: dto.sectionKey,
      image: dto.image ?? null,
      images: this.normalizeImages(dto.images),
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.repo.save(item);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, sectionId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateAboutSectionDto, lang: string, siteId: number): Promise<AboutSection> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ABOUT_US.NOT_FOUND'));
    }

    Object.assign(item, {
      image: dto.image !== undefined ? dto.image : item.image,
      images: dto.images !== undefined ? this.normalizeImages(dto.images) : item.images,
      order: dto.order ?? item.order,
      isActive: dto.isActive ?? item.isActive,
    });
    await this.repo.save(item);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, sectionId: id },
          { conflictPaths: ['sectionId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ABOUT_US.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  // ─── Public ────────────────────────────────────────────────────────────────

  private flattenTranslation(section: AboutSection) {
    const t = section.translations?.[0];
    const images = Array.isArray(section.images) ? section.images : [];

    return {
      id: section.id,
      sectionKey: section.sectionKey,
      order: section.order,
      image: section.image ?? null,
      images,
      tag: t?.tag ?? null,
      heading: t?.heading ?? null,
      ...(t?.subheading ? { subheading: t.subheading } : {}),
      ...(t?.body ? { body: t.body } : {}),
      ...(t?.items ? { items: t.items } : {}),
    };
  }

  private normalizeImages(images: unknown): string[] | null {
    if (images === undefined || images === null) return null;

    const parsed = typeof images === 'string' ? this.tryParseJson(images) : images;
    if (!Array.isArray(parsed)) return null;

    return parsed.filter((image): image is string => typeof image === 'string');
  }

  private tryParseJson(value: string): unknown {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  async findPublicList(lang: string, siteId: number) {
    const sections = await this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.isActive = true')
      .andWhere('s.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .getMany();
    return sections.map((s) => this.flattenTranslation(s));
  }

  async findPublicByKey(sectionKey: string, lang: string, siteId: number) {
    const section = await this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.sectionKey = :sectionKey', { sectionKey })
      .andWhere('s.isActive = true')
      .andWhere('s.deletedAt IS NULL')
      .getOne();

    if (!section) {
      throw new NotFoundException(transMessage(lang, 'ABOUT_US.NOT_FOUND'));
    }
    return this.flattenTranslation(section);
  }
}
