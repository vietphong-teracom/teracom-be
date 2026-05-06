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
import { CompanyProfile, CompanyProfileTranslation, ProfileDownloadLog } from './company-profiles.entity';
import {
  CompanyProfileFilterDto,
  CreateCompanyProfileDto,
  ProfileDownloadLogFilterDto,
  PublicCompanyProfileFilterDto,
  RequestDownloadDto,
  UpdateCompanyProfileDto,
} from './company-profiles.dto';

@Injectable()
export class CompanyProfilesService extends BaseService {
  constructor(
    @InjectRepository(CompanyProfile)
    private readonly repo: Repository<CompanyProfile>,
    @InjectRepository(CompanyProfileTranslation)
    private readonly translationRepo: Repository<CompanyProfileTranslation>,
    @InjectRepository(ProfileDownloadLog)
    private readonly downloadLogRepo: Repository<ProfileDownloadLog>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(
    filter: CompanyProfileFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<CompanyProfile>> {
    const lang = filter.lang;
    const query = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('p.siteId = :siteId', { siteId });

    if (filter.type) {
      query.andWhere('p.type = :type', { type: filter.type });
    }

    if (filter.isActive !== undefined) {
      query.andWhere('p.isActive = :isActive', { isActive: filter.isActive });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('p.order', 'ASC')
      .addOrderBy('p.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<CompanyProfile> {
    const item = await this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't')
      .where('p.id = :id', { id })
      .andWhere('p.siteId = :siteId', { siteId })
      .getOne();

    if (!item) {
      throw new NotFoundException(transMessage(lang, 'COMPANY_PROFILES.NOT_FOUND'));
    }
    return item;
  }

  async create(
    dto: CreateCompanyProfileDto,
    lang: string,
    siteId: number,
  ): Promise<CompanyProfile> {
    const item = this.repo.create({
      siteId,
      type: dto.type,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.repo.save(item);

    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(
          transMessage(lang, 'COMPANY_PROFILES.DUPLICATE_LANG'),
        );
      }
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, companyProfileId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(
    id: number,
    dto: UpdateCompanyProfileDto,
    lang: string,
    siteId: number,
  ): Promise<CompanyProfile> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'COMPANY_PROFILES.NOT_FOUND'));
    }

    Object.assign(item, {
      type: dto.type ?? item.type,
      order: dto.order ?? item.order,
      isActive: dto.isActive ?? item.isActive,
    });
    await this.repo.save(item);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, companyProfileId: id },
          { conflictPaths: ['companyProfileId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'COMPANY_PROFILES.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(
    id: number,
    order: number,
    lang: string,
    siteId: number,
  ): Promise<CompanyProfile> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'COMPANY_PROFILES.NOT_FOUND'));
    }
    item.order = order;
    await this.repo.save(item);
    return this.findOne(id, lang, siteId);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async getDownloadUrl(type: string | undefined, lang: string, siteId: number): Promise<string> {
    const query = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', 't.lang = :lang', { lang })
      .where('p.siteId = :siteId', { siteId })
      .andWhere('p.isActive = true');

    if (type) {
      query.andWhere('p.type = :type', { type });
    }

    query.orderBy('p.order', 'ASC').addOrderBy('p.createdAt', 'ASC');

    const item = await query.getOne();

    if (!item) {
      throw new NotFoundException(transMessage(lang, 'COMPANY_PROFILES.NOT_FOUND'));
    }

    const fileUrl = item.translations?.[0]?.fileUrl;
    if (!fileUrl) {
      throw new NotFoundException(transMessage(lang, 'COMPANY_PROFILES.FILE_NOT_FOUND'));
    }

    return fileUrl;
  }


  async requestDownload(
    dto: RequestDownloadDto,
    lang: string,
    siteId: number,
  ): Promise<{ url: string }> {
    const resolvedLang = dto.lang ?? lang;
    const fileUrl = await this.getDownloadUrl(dto.type, resolvedLang, siteId);

    const log = this.downloadLogRepo.create({
      siteId,
      fullName: dto.fullName,
      companyName: dto.companyName,
      phone: dto.phone,
      email: dto.email,
      profileType: dto.type,
      lang: resolvedLang,
      fileUrl,
    });
    await this.downloadLogRepo.save(log);

    return { url: fileUrl };
  }

  async findAllDownloadLogs(
    filter: ProfileDownloadLogFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<ProfileDownloadLog>> {
    const qb = this.downloadLogRepo
      .createQueryBuilder('l')
      .where('l.siteId = :siteId', { siteId });

    if (filter.search) {
      qb.andWhere(
        '(l.fullName ILIKE :s OR l.email ILIKE :s OR l.phone ILIKE :s OR l.companyName ILIKE :s)',
        { s: `%${filter.search}%` },
      );
    }

    if (filter.profileType) {
      qb.andWhere('l.profileType = :profileType', { profileType: filter.profileType });
    }

    if (filter.lang) {
      qb.andWhere('l.lang = :lang', { lang: filter.lang });
    }

    qb
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('l.createdAt', 'DESC');

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findPublicList(
    filter: PublicCompanyProfileFilterDto,
    lang: string,
    siteId: number,
  ): Promise<PaginationResponseDto<CompanyProfile>> {
    lang = filter.lang ?? lang;
    const query = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.translations', 't', 't.lang = :lang', { lang })
      .where('p.siteId = :siteId', { siteId })
      .andWhere('p.isActive = true');

    if (filter.type) {
      query.andWhere('p.type = :type', { type: filter.type });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 100))
      .take(filter.limit ?? 100)
      .orderBy('p.order', 'ASC')
      .addOrderBy('p.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit ?? 100);
  }
}
