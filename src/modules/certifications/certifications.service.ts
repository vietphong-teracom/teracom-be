import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import {
  Certification,
  CertificationCategory,
  CertificationCategoryTranslation,
  CertificationTranslation,
} from './certifications.entity';
import {
  CertificationCategoryFilterDto,
  CertificationFilterDto,
  CreateCertificationCategoryDto,
  CreateCertificationDto,
  PublicCertificationFilterDto,
  UpdateCertificationCategoryDto,
  UpdateCertificationDto,
} from './certifications.dto';

@Injectable()
export class CertificationsService extends BaseService {
  constructor(
    @InjectRepository(CertificationCategory)
    private readonly categoryRepo: Repository<CertificationCategory>,
    @InjectRepository(CertificationCategoryTranslation)
    private readonly categoryTranslationRepo: Repository<CertificationCategoryTranslation>,
    @InjectRepository(Certification)
    private readonly certificationRepo: Repository<Certification>,
    @InjectRepository(CertificationTranslation)
    private readonly translationRepo: Repository<CertificationTranslation>,
  ) {
    super();
  }

  // ─── Category ──────────────────────────────────────────────────────────────

  async findAllCategories(
    filter: CertificationCategoryFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<CertificationCategory>> {
    const lang = filter.lang;
    const query = this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('c.siteId = :siteId', { siteId });

    if (filter.isActive !== undefined) {
      query.andWhere('c.isActive = :isActive', { isActive: filter.isActive });
    }
    if (filter.search) {
      query.andWhere('t.name ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('c.order', 'ASC')
      .addOrderBy('c.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneCategory(id: number, lang: string, siteId: number): Promise<CertificationCategory> {
    const category = await this.categoryRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['translations'],
    });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'CERTIFICATIONS.CATEGORY_NOT_FOUND'));
    }
    return category;
  }

  async createCategory(
    dto: CreateCertificationCategoryDto,
    lang: string,
    siteId: number,
  ): Promise<CertificationCategory> {
    const category = this.categoryRepo.create({
      siteId,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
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
    dto: UpdateCertificationCategoryDto,
    lang: string,
    siteId: number,
  ): Promise<CertificationCategory> {
    const category = await this.categoryRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'CERTIFICATIONS.CATEGORY_NOT_FOUND'));
    }

    Object.assign(category, {
      order: dto.order ?? category.order,
      isActive: dto.isActive ?? category.isActive,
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
      throw new NotFoundException(transMessage(lang, 'CERTIFICATIONS.CATEGORY_NOT_FOUND'));
    }
    await this.categoryRepo.softDelete(id);
  }

  // ─── Certification ─────────────────────────────────────────────────────────

  async findAll(
    filter: CertificationFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<Certification>> {
    const lang = filter.lang;
    const query = this.certificationRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .leftJoinAndSelect('c.category', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', lang ? 'ct.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('c.siteId = :siteId', { siteId });

    if (filter.categoryId) {
      query.andWhere('c.categoryId = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.isActive !== undefined) {
      query.andWhere('c.isActive = :isActive', { isActive: filter.isActive });
    }
    if (filter.search) {
      query.andWhere('t.name ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('c.order', 'ASC')
      .addOrderBy('c.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Certification> {
    const certification = await this.certificationRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't')
      .leftJoinAndSelect('c.category', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct')
      .where('c.id = :id', { id })
      .andWhere('c.siteId = :siteId', { siteId })
      .getOne();

    if (!certification) {
      throw new NotFoundException(transMessage(lang, 'CERTIFICATIONS.NOT_FOUND'));
    }
    return certification;
  }

  async create(dto: CreateCertificationDto, lang: string, siteId: number): Promise<Certification> {
    const category = await this.categoryRepo.findOne({
      where: { id: dto.categoryId, siteId, deletedAt: null },
    });
    if (!category) {
      throw new BadRequestException(transMessage(lang, 'CERTIFICATIONS.CATEGORY_NOT_FOUND'));
    }

    const certification = this.certificationRepo.create({
      siteId,
      categoryId: dto.categoryId,
      logo: dto.logo,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.certificationRepo.save(certification);

    const translations = dto.translations.map((t) =>
      this.translationRepo.create({ ...t, certificationId: saved.id }),
    );
    await this.translationRepo.save(translations);

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateCertificationDto, lang: string, siteId: number): Promise<Certification> {
    const certification = await this.certificationRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!certification) {
      throw new NotFoundException(transMessage(lang, 'CERTIFICATIONS.NOT_FOUND'));
    }

    if (dto.categoryId && dto.categoryId !== certification.categoryId) {
      const category = await this.categoryRepo.findOne({
        where: { id: dto.categoryId, siteId, deletedAt: null },
      });
      if (!category) {
        throw new BadRequestException(transMessage(lang, 'CERTIFICATIONS.CATEGORY_NOT_FOUND'));
      }
    }

    Object.assign(certification, {
      categoryId: dto.categoryId ?? certification.categoryId,
      logo: dto.logo ?? certification.logo,
      order: dto.order ?? certification.order,
      isActive: dto.isActive ?? certification.isActive,
    });
    await this.certificationRepo.save(certification);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, certificationId: id },
          { conflictPaths: ['certificationId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const certification = await this.certificationRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!certification) {
      throw new NotFoundException(transMessage(lang, 'CERTIFICATIONS.NOT_FOUND'));
    }
    await this.certificationRepo.softDelete(id);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async findPublicGroupedByCategory(
    filter: PublicCertificationFilterDto,
    lang: string,
    siteId: number,
  ): Promise<CertificationCategory[]> {
    lang = filter.lang ?? lang;
    const query = this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 'ct', 'ct.lang = :lang', { lang })
      .leftJoinAndSelect('c.certifications', 'cert', 'cert.isActive = true AND cert.deletedAt IS NULL AND cert.siteId = :siteId', { siteId })
      .leftJoinAndSelect('cert.translations', 't', 't.lang = :lang', { lang })
      .where('c.siteId = :siteId', { siteId })
      .andWhere('c.isActive = true')
      .andWhere('c.deletedAt IS NULL');

    if (filter.categoryId) {
      query.andWhere('c.id = :categoryId', { categoryId: filter.categoryId });
    }

    query
      .orderBy('c.order', 'ASC')
      .addOrderBy('cert.order', 'ASC');

    return query.getMany();
  }
}
