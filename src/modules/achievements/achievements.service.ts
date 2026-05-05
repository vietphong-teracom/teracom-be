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
import { Achievement, AchievementTranslation } from './achievements.entity';
import {
  AchievementFilterDto,
  CreateAchievementDto,
  PublicAchievementFilterDto,
  UpdateAchievementDto,
} from './achievements.dto';

@Injectable()
export class AchievementsService extends BaseService {
  constructor(
    @InjectRepository(Achievement)
    private readonly repo: Repository<Achievement>,
    @InjectRepository(AchievementTranslation)
    private readonly translationRepo: Repository<AchievementTranslation>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: AchievementFilterDto, siteId: number): Promise<PaginationResponseDto<Achievement>> {
    const lang = filter.lang;
    const query = this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('a.siteId = :siteId', { siteId });

    if (filter.isActive !== undefined) {
      query.andWhere('a.isActive = :isActive', { isActive: filter.isActive });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('a.order', 'ASC')
      .addOrderBy('a.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Achievement> {
    const item = await this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't')
      .where('a.id = :id', { id })
      .andWhere('a.siteId = :siteId', { siteId })
      .getOne();

    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ACHIEVEMENTS.NOT_FOUND'));
    }
    return item;
  }

  async create(dto: CreateAchievementDto, lang: string, siteId: number): Promise<Achievement> {
    const item = this.repo.create({
      siteId,
      icon: dto.icon,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.repo.save(item);

    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(transMessage(lang, 'ACHIEVEMENTS.DUPLICATE_LANG'));
      }
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, achievementId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateAchievementDto, lang: string, siteId: number): Promise<Achievement> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ACHIEVEMENTS.NOT_FOUND'));
    }

    Object.assign(item, {
      icon: dto.icon ?? item.icon,
      order: dto.order ?? item.order,
      isActive: dto.isActive ?? item.isActive,
    });
    await this.repo.save(item);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, achievementId: id },
          { conflictPaths: ['achievementId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ACHIEVEMENTS.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(id: number, order: number, lang: string, siteId: number): Promise<Achievement> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'ACHIEVEMENTS.NOT_FOUND'));
    }
    item.order = order;
    await this.repo.save(item);
    return this.findOne(id, lang, siteId);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async findPublicList(filter: PublicAchievementFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<Achievement>> {
    lang = filter.lang ?? lang;
    const query = this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.translations', 't', 't.lang = :lang', { lang })
      .where('a.siteId = :siteId', { siteId })
      .andWhere('a.isActive = :isActive', { isActive: true })
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 100))
      .take(filter.limit ?? 100)
      .orderBy('a.order', 'ASC')
      .addOrderBy('a.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit ?? 100);
  }
}
