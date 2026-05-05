import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Career, CareerBlock, CareerTranslation, JobApplication } from './careers.entity';
import { CareerCategory, CareerCategoryTranslation } from './career-category.entity';
import {
  CareerFilterDto,
  CreateCareerCategoryDto,
  CreateCareerDto,
  CreateJobApplicationDto,
  JobApplicationFilterDto,
  UpdateCareerCategoryDto,
  UpdateCareerDto,
  UpdateJobApplicationDto,
} from './careers.dto';

@Injectable()
export class CareersService extends BaseService {
  constructor(
    @InjectRepository(Career)
    private readonly careerRepo: Repository<Career>,
    @InjectRepository(CareerTranslation)
    private readonly translationRepo: Repository<CareerTranslation>,
    @InjectRepository(CareerBlock)
    private readonly blockRepo: Repository<CareerBlock>,
    @InjectRepository(CareerCategory)
    private readonly categoryRepo: Repository<CareerCategory>,
    @InjectRepository(CareerCategoryTranslation)
    private readonly categoryTranslationRepo: Repository<CareerCategoryTranslation>,
    @InjectRepository(JobApplication)
    private readonly applicationRepo: Repository<JobApplication>,
  ) {
    super();
  }

  // ─── Career Category ───────────────────────────────────────────────────────

  async findAllCategories(lang: string | undefined, siteId: number): Promise<CareerCategory[]> {
    return this.categoryRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('c.siteId = :siteId', { siteId })
      .andWhere('c.deleted_at IS NULL')
      .orderBy('c.order', 'ASC')
      .getMany();
  }

  async findOneCategory(id: number, lang: string, siteId: number): Promise<CareerCategory> {
    const category = await this.categoryRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['translations'],
    });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.CATEGORY_NOT_FOUND'));
    }
    return category;
  }

  async createCategory(dto: CreateCareerCategoryDto, lang: string, siteId: number): Promise<CareerCategory> {
    for (const t of dto.translations) {
      const exists = await this.categoryTranslationRepo.findOne({ where: { slug: t.slug } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'CAREERS.CATEGORY_ALREADY_EXISTS'));
      }
    }
    const category = this.categoryRepo.create({ siteId, order: dto.order ?? 0 });
    const saved = await this.categoryRepo.save(category);

    const translations = dto.translations.map((t) =>
      this.categoryTranslationRepo.create({ ...t, categoryId: saved.id }),
    );
    await this.categoryTranslationRepo.save(translations);
    return this.findOneCategory(saved.id, lang, siteId);
  }

  async updateCategory(id: number, dto: UpdateCareerCategoryDto, lang: string, siteId: number): Promise<CareerCategory> {
    const category = await this.categoryRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.CATEGORY_NOT_FOUND'));
    }
    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.categoryTranslationRepo.findOne({ where: { slug: t.slug } });
        if (existing && existing.categoryId !== id) {
          throw new BadRequestException(transMessage(lang, 'CAREERS.CATEGORY_ALREADY_EXISTS'));
        }
        await this.categoryTranslationRepo.upsert(
          { ...t, categoryId: id },
          { conflictPaths: ['categoryId', 'lang'] },
        );
      }
    }
    if (dto.order !== undefined) {
      category.order = dto.order;
      await this.categoryRepo.save(category);
    }
    return this.findOneCategory(id, lang, siteId);
  }

  async softDeleteCategory(id: number, lang: string, siteId: number): Promise<void> {
    const category = await this.categoryRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!category) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.CATEGORY_NOT_FOUND'));
    }
    await this.categoryRepo.softDelete(id);
  }

  // ─── Career ────────────────────────────────────────────────────────────────

  async findAll(filter: CareerFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<Career>> {
    const filterLang = filter.lang;
    lang = filter.lang ?? lang;
    const query = this.careerRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't', filterLang ? 't.lang = :lang' : undefined, filterLang ? { lang: filterLang } : undefined)
      .leftJoinAndSelect('c.blocks', 'b', filterLang ? 'b.lang = :lang' : undefined, filterLang ? { lang: filterLang } : undefined)
      .leftJoinAndSelect('c.category', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct', filterLang ? 'ct.lang = :lang' : undefined, filterLang ? { lang: filterLang } : undefined)
      .where('c.siteId = :siteId', { siteId })
      .andWhere('c.deleted_at IS NULL');

    if (filter.status) {
      query.andWhere('c.status = :status', { status: filter.status });
    }
    if (filter.jobType) {
      query.andWhere('c.job_type = :jobType', { jobType: filter.jobType });
    }
    if (filter.categoryId) {
      query.andWhere('c.category_id = :categoryId', { categoryId: filter.categoryId });
    }
    if (filter.isFeatured !== undefined) {
      query.andWhere('c.is_featured = :isFeatured', { isFeatured: filter.isFeatured });
    }
    if (filter.search) {
      query.andWhere('t.title ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('c.isFeatured', 'DESC')
      .addOrderBy('c.createdAt', 'DESC')
      .addOrderBy('b.order', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Career> {
    const career = await this.careerRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.translations', 't')
      .leftJoinAndSelect('c.blocks', 'b')
      .leftJoinAndSelect('c.category', 'cat')
      .leftJoinAndSelect('cat.translations', 'ct')
      .where('c.id = :id', { id })
      .andWhere('c.siteId = :siteId', { siteId })
      .andWhere('c.deleted_at IS NULL')
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!career) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.NOT_FOUND'));
    }
    return career;
  }

  async findBySlug(slug: string, lang: string, siteId: number): Promise<Career> {
    const translation = await this.translationRepo.findOne({
      where: { slug },
      relations: ['career'],
    });
    if (!translation?.career) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.NOT_FOUND'));
    }
    return this.findOne(translation.career.id, lang, siteId);
  }

  async create(dto: CreateCareerDto, lang: string, siteId: number): Promise<Career> {
    for (const t of dto.translations) {
      const exists = await this.translationRepo.findOne({ where: { slug: t.slug } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'CAREERS.ALREADY_EXISTS'));
      }
    }

    if (dto.categoryId) {
      const category = await this.categoryRepo.findOne({
        where: { id: dto.categoryId, siteId, deletedAt: null },
      });
      if (!category) {
        throw new BadRequestException(transMessage(lang, 'CAREERS.CATEGORY_NOT_FOUND'));
      }
    }

    const career = this.careerRepo.create({
      siteId,
      categoryId: dto.categoryId,
      status: dto.status,
      jobType: dto.jobType,
      salaryMin: dto.salaryMin,
      salaryMax: dto.salaryMax,
      salaryCurrency: dto.salaryCurrency ?? 'USD',
      openings: dto.openings ?? 1,
      deadline: dto.deadline,
      isFeatured: dto.isFeatured ?? false,
    });
    const saved = await this.careerRepo.save(career);

    const translations = dto.translations.map((t) =>
      this.translationRepo.create({ ...t, careerId: saved.id }),
    );
    await this.translationRepo.save(translations);

    if (dto.blocks?.length) {
      const blocks = dto.blocks.map((b) =>
        this.blockRepo.create({ ...b, careerId: saved.id }),
      );
      await this.blockRepo.save(blocks);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateCareerDto, lang: string, siteId: number): Promise<Career> {
    const career = await this.careerRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!career) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.NOT_FOUND'));
    }

    if (dto.categoryId && dto.categoryId !== career.categoryId) {
      const category = await this.categoryRepo.findOne({
        where: { id: dto.categoryId, siteId, deletedAt: null },
      });
      if (!category) {
        throw new BadRequestException(transMessage(lang, 'CAREERS.CATEGORY_NOT_FOUND'));
      }
    }

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.translationRepo.findOne({ where: { slug: t.slug } });
        if (existing && existing.careerId !== id) {
          throw new BadRequestException(transMessage(lang, 'CAREERS.ALREADY_EXISTS'));
        }
        await this.translationRepo.upsert(
          { ...t, careerId: id },
          { conflictPaths: ['careerId', 'lang'] },
        );
      }
    }

    Object.assign(career, {
      categoryId: dto.categoryId ?? career.categoryId,
      status: dto.status ?? career.status,
      jobType: dto.jobType ?? career.jobType,
      salaryMin: dto.salaryMin ?? career.salaryMin,
      salaryMax: dto.salaryMax ?? career.salaryMax,
      salaryCurrency: dto.salaryCurrency ?? career.salaryCurrency,
      openings: dto.openings ?? career.openings,
      deadline: dto.deadline ?? career.deadline,
      isFeatured: dto.isFeatured ?? career.isFeatured,
    });
    await this.careerRepo.save(career);

    if (dto.blocks !== undefined) {
      await this.blockRepo.delete({ careerId: id });
      if (dto.blocks.length) {
        const blocks = dto.blocks.map((b) =>
          this.blockRepo.create({ ...b, careerId: id }),
        );
        await this.blockRepo.save(blocks);
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const career = await this.careerRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!career) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.NOT_FOUND'));
    }
    await this.careerRepo.softDelete(id);
  }

  // ─── Job Application ───────────────────────────────────────────────────────

  async findAllApplications(filter: JobApplicationFilterDto, siteId: number): Promise<PaginationResponseDto<JobApplication>> {
    const query = this.applicationRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.career', 'c')
      .leftJoinAndSelect('c.translations', 't', "t.lang = 'vi'")
      .where('a.siteId = :siteId', { siteId })
      .andWhere('a.deleted_at IS NULL');

    if (filter.status) {
      query.andWhere('a.status = :status', { status: filter.status });
    }
    if (filter.careerId) {
      query.andWhere('a.career_id = :careerId', { careerId: filter.careerId });
    }
    if (filter.search) {
      query.andWhere(
        '(a.full_name ILIKE :search OR a.email ILIKE :search OR a.phone ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('a.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOneApplication(id: number, lang: string, siteId: number): Promise<JobApplication> {
    const application = await this.applicationRepo.findOne({
      where: { id, siteId, deletedAt: null },
      relations: ['career', 'career.translations'],
    });
    if (!application) {
      throw new NotFoundException(transMessage(lang, 'CAREERS.APPLICATION_NOT_FOUND'));
    }
    return application;
  }

  async createApplication(dto: CreateJobApplicationDto, lang: string, siteId: number): Promise<JobApplication> {
    if (dto.careerId) {
      const career = await this.careerRepo.findOne({
        where: { id: dto.careerId, siteId, deletedAt: null },
      });
      if (!career) {
        throw new NotFoundException(transMessage(lang, 'CAREERS.NOT_FOUND'));
      }
    }
    const application = this.applicationRepo.create({ ...dto, siteId });
    return this.applicationRepo.save(application);
  }

  async updateApplication(id: number, dto: UpdateJobApplicationDto, lang: string, siteId: number): Promise<JobApplication> {
    const application = await this.findOneApplication(id, lang, siteId);
    Object.assign(application, dto);
    return this.applicationRepo.save(application);
  }

  async softDeleteApplication(id: number, lang: string, siteId: number): Promise<void> {
    await this.findOneApplication(id, lang, siteId);
    await this.applicationRepo.softDelete(id);
  }
}
