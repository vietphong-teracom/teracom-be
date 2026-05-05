import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { ServiceSection, ServiceSectionTranslation } from './service-sections.entity';
import {
  CreateServiceSectionDto,
  ServiceSectionFilterDto,
  UpdateServiceSectionDto,
} from './service-sections.dto';

@Injectable()
export class ServiceSectionsService extends BaseService {
  constructor(
    @InjectRepository(ServiceSection)
    private readonly sectionRepo: Repository<ServiceSection>,
    @InjectRepository(ServiceSectionTranslation)
    private readonly translationRepo: Repository<ServiceSectionTranslation>,
  ) {
    super();
  }

  async findAll(
    filter: ServiceSectionFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<ServiceSection>> {
    const lang = filter.lang;
    const query = this.sectionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('s.siteId = :siteId', { siteId });

    if (filter.isActive !== undefined) {
      query.andWhere('s.isActive = :isActive', { isActive: filter.isActive });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('s.order', 'ASC')
      .addOrderBy('s.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<ServiceSection> {
    const section = await this.sectionRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['translations'],
    });
    if (!section) {
      throw new NotFoundException(transMessage(lang, 'SERVICE_SECTIONS.NOT_FOUND'));
    }
    return section;
  }

  async create(dto: CreateServiceSectionDto, lang: string, siteId: number): Promise<ServiceSection> {
    const existing = await this.sectionRepo.findOne({
      where: { siteId, sectionKey: dto.sectionKey, deletedAt: null },
    });
    if (existing) {
      throw new BadRequestException(transMessage(lang, 'SERVICE_SECTIONS.DUPLICATE_KEY'));
    }

    const langs = dto.translations.map((t) => t.lang);
    if (new Set(langs).size !== langs.length) {
      throw new BadRequestException(transMessage(lang, 'SERVICE_SECTIONS.DUPLICATE_LANG'));
    }

    const section = this.sectionRepo.create({
      siteId,
      sectionKey: dto.sectionKey,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
      image: dto.image ?? null,
    });
    const saved = await this.sectionRepo.save(section);

    const translations = dto.translations.map((t) =>
      this.translationRepo.create({ ...t, sectionId: saved.id }),
    );
    await this.translationRepo.save(translations);

    return this.findOne(saved.id, lang, siteId);
  }

  async update(
    id: number,
    dto: UpdateServiceSectionDto,
    lang: string,
    siteId: number,
  ): Promise<ServiceSection> {
    const section = await this.sectionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!section) {
      throw new NotFoundException(transMessage(lang, 'SERVICE_SECTIONS.NOT_FOUND'));
    }

    Object.assign(section, {
      order: dto.order ?? section.order,
      isActive: dto.isActive ?? section.isActive,
      image: dto.image !== undefined ? dto.image : section.image,
    });
    await this.sectionRepo.save(section);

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
    const section = await this.sectionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!section) {
      throw new NotFoundException(transMessage(lang, 'SERVICE_SECTIONS.NOT_FOUND'));
    }
    await this.sectionRepo.softDelete(id);
  }

  // ─── Public ────────────────────────────────────────────────────────────────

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

  private flattenTranslation(section: ServiceSection) {
    const t = section.translations?.[0];
    return {
      id: section.id,
      sectionKey: section.sectionKey,
      order: section.order,
      image: section.image ?? null,
      tag: t?.tag ?? null,
      heading: t?.heading ?? null,
      subheading: t?.subheading ?? null,
    };
  }
}
