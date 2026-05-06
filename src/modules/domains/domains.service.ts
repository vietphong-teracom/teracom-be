import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Domain, DomainTranslation } from './domains.entity';
import { DomainStatus } from './domains.enum';
import {
  CreateDomainDto,
  UpdateDomainDto,
  DomainFilterDto,
  PublicDomainFilterDto,
  PublicDomainItemDto,
} from './domains.dto';

@Injectable()
export class DomainsService extends BaseService {
  constructor(
    @InjectRepository(Domain)
    private readonly repo: Repository<Domain>,
    @InjectRepository(DomainTranslation)
    private readonly translationRepo: Repository<DomainTranslation>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: DomainFilterDto, siteId: number): Promise<PaginationResponseDto<Domain>> {
    const lang = filter.lang;
    const query = this.repo
      .createQueryBuilder('d')
      .leftJoinAndSelect(
        'd.translations',
        't',
        lang ? 't.lang = :lang' : undefined,
        lang ? { lang } : undefined,
      )
      .where('d.siteId = :siteId', { siteId });

    if (filter.status) {
      query.andWhere('d.status = :status', { status: filter.status });
    }
    if (filter.search) {
      query.andWhere('t.name ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('d.order', 'ASC')
      .addOrderBy('d.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Domain> {
    const domain = await this.repo
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.translations', 't')
      .where('d.id = :id', { id })
      .andWhere('d.siteId = :siteId', { siteId })
      .getOne();

    if (!domain) {
      throw new NotFoundException(transMessage(lang, 'DOMAINS.NOT_FOUND'));
    }
    return domain;
  }

  async create(dto: CreateDomainDto, lang: string, siteId: number): Promise<Domain> {
    const domain = this.repo.create({
      siteId,
      image: dto.image,
      order: dto.order ?? 0,
      status: dto.status ?? DomainStatus.ACTIVE,
    });
    await this.repo.save(domain);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({
          domainId: domain.id,
          lang: t.lang,
          name: t.name,
          description: t.description,
        }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(domain.id, lang, siteId);
  }

  async update(id: number, dto: UpdateDomainDto, lang: string, siteId: number): Promise<Domain> {
    const domain = await this.repo.findOne({ where: { id, siteId } });
    if (!domain) {
      throw new NotFoundException(transMessage(lang, 'DOMAINS.NOT_FOUND'));
    }

    Object.assign(domain, {
      image: dto.image !== undefined ? dto.image : domain.image,
      order: dto.order ?? domain.order,
      status: dto.status ?? domain.status,
    });
    await this.repo.save(domain);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          {
            domainId: id,
            lang: t.lang,
            name: t.name,
            description: t.description,
          },
          ['domainId', 'lang'],
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const domain = await this.repo.findOne({ where: { id, siteId } });
    if (!domain) {
      throw new NotFoundException(transMessage(lang, 'DOMAINS.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(id: number, order: number, lang: string, siteId: number): Promise<Domain> {
    const domain = await this.repo.findOne({ where: { id, siteId } });
    if (!domain) {
      throw new NotFoundException(transMessage(lang, 'DOMAINS.NOT_FOUND'));
    }
    domain.order = order;
    await this.repo.save(domain);
    return this.findOne(id, lang, siteId);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async findPublicList(filter: PublicDomainFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<PublicDomainItemDto>> {
    lang = filter.lang ?? lang;
    const limit = filter.limit ?? 100;

    const query = this.repo
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.translations', 't', 't.lang = :lang', { lang })
      .where('d.siteId = :siteId', { siteId })
      .andWhere('d.status = :status', { status: DomainStatus.ACTIVE })
      .skip(((filter.page ?? 1) - 1) * limit)
      .take(limit)
      .orderBy('d.order', 'ASC')
      .addOrderBy('d.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    const mapped: PublicDomainItemDto[] = data.map((d) => {
      const t = d.translations?.[0];
      return {
        id: d.id,
        image: d.image ?? null,
        order: d.order,
        name: t?.name ?? null,
        description: t?.description ?? null,
      };
    });

    return this.paginate(mapped, total, filter.page, limit);
  }
}
