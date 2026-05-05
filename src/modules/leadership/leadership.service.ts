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
import { Leadership, LeadershipTranslation } from './leadership.entity';
import { LeadershipStatus } from './leadership.enum';
import {
  CreateLeadershipDto,
  UpdateLeadershipDto,
  LeadershipFilterDto,
  PublicLeadershipFilterDto,
} from './leadership.dto';

@Injectable()
export class LeadershipService extends BaseService {
  constructor(
    @InjectRepository(Leadership)
    private readonly repo: Repository<Leadership>,
    @InjectRepository(LeadershipTranslation)
    private readonly translationRepo: Repository<LeadershipTranslation>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: LeadershipFilterDto, siteId: number): Promise<PaginationResponseDto<Leadership>> {
    const lang = filter.lang;
    const query = this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('l.siteId = :siteId', { siteId });

    if (filter.status) {
      query.andWhere('l.status = :status', { status: filter.status });
    }
    if (filter.isFeature !== undefined) {
      query.andWhere('l.isFeature = :isFeature', { isFeature: filter.isFeature });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('l.order', 'ASC')
      .addOrderBy('l.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Leadership> {
    const member = await this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.translations', 't')
      .where('l.id = :id', { id })
      .andWhere('l.siteId = :siteId', { siteId })
      .getOne();

    if (!member) {
      throw new NotFoundException(transMessage(lang, 'LEADERSHIP.NOT_FOUND'));
    }
    return member;
  }

  async create(dto: CreateLeadershipDto, lang: string, siteId: number): Promise<Leadership> {
    const member = this.repo.create({
      siteId,
      avatar: dto.avatar,
      order: dto.order ?? 0,
      isFeature: dto.isFeature ?? false,
      status: dto.status ?? LeadershipStatus.ACTIVE,
    });
    const saved = await this.repo.save(member);

    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(transMessage(lang, 'LEADERSHIP.ALREADY_EXISTS'));
      }

      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, leadershipId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateLeadershipDto, lang: string, siteId: number): Promise<Leadership> {
    const member = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!member) {
      throw new NotFoundException(transMessage(lang, 'LEADERSHIP.NOT_FOUND'));
    }

    Object.assign(member, {
      avatar: dto.avatar ?? member.avatar,
      order: dto.order ?? member.order,
      isFeature: dto.isFeature ?? member.isFeature,
      status: dto.status ?? member.status,
    });
    await this.repo.save(member);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, leadershipId: id },
          { conflictPaths: ['leadershipId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const member = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!member) {
      throw new NotFoundException(transMessage(lang, 'LEADERSHIP.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(id: number, order: number, lang: string, siteId: number): Promise<Leadership> {
    const member = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!member) {
      throw new NotFoundException(transMessage(lang, 'LEADERSHIP.NOT_FOUND'));
    }
    member.order = order;
    await this.repo.save(member);
    return this.findOne(id, lang, siteId);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async findPublicList(filter: PublicLeadershipFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<Leadership>> {
    lang = filter.lang ?? lang;
    const query = this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.translations', 't', 't.lang = :lang', { lang })
      .where('l.siteId = :siteId', { siteId })
      .andWhere('l.status = :status', { status: LeadershipStatus.ACTIVE });

    if (filter.isFeature !== undefined) {
      query.andWhere('l.isFeature = :isFeature', { isFeature: filter.isFeature });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 100))
      .take(filter.limit ?? 100)
      .orderBy('l.order', 'ASC')
      .addOrderBy('l.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit ?? 100);
  }

  async findPublicOne(id: number, lang: string, siteId: number): Promise<Leadership> {
    const member = await this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.translations', 't', 't.lang = :lang', { lang })
      .where('l.id = :id', { id })
      .andWhere('l.siteId = :siteId', { siteId })
      .andWhere('l.status = :status', { status: LeadershipStatus.ACTIVE })
      .getOne();

    if (!member) {
      throw new NotFoundException(transMessage(lang, 'LEADERSHIP.NOT_FOUND'));
    }
    return member;
  }
}
