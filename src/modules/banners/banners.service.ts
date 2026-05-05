import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Banner, BannerTranslation } from './banners.entity';
import { BannerStatus } from './banners.enum';
import {
  CreateBannerDto,
  UpdateBannerDto,
  BannerFilterDto,
  PublicBannerFilterDto,
} from './banners.dto';

@Injectable()
export class BannersService extends BaseService {
  constructor(
    @InjectRepository(Banner)
    private readonly repo: Repository<Banner>,
    @InjectRepository(BannerTranslation)
    private readonly translationRepo: Repository<BannerTranslation>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: BannerFilterDto, siteId: number): Promise<PaginationResponseDto<Banner>> {
    const lang = filter.lang;
    const query = this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('b.siteId = :siteId', { siteId });

    if (filter.status) {
      query.andWhere('b.status = :status', { status: filter.status });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('b.order', 'ASC')
      .addOrderBy('b.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Banner> {
    const banner = await this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.translations', 't')
      .where('b.id = :id', { id })
      .andWhere('b.siteId = :siteId', { siteId })
      .getOne();
    if (!banner) {
      throw new NotFoundException(transMessage(lang, 'BANNERS.NOT_FOUND'));
    }
    return banner;
  }

  async create(dto: CreateBannerDto, lang: string, siteId: number): Promise<Banner> {
    const banner = this.repo.create({
      siteId,
      image: dto.image,
      link: dto.link,
      order: dto.order ?? 0,
      status: dto.status ?? BannerStatus.ACTIVE,
    });
    const saved = await this.repo.save(banner);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, bannerId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateBannerDto, lang: string, siteId: number): Promise<Banner> {
    const banner = await this.repo.findOne({ where: { id, siteId } });
    if (!banner) {
      throw new NotFoundException(transMessage(lang, 'BANNERS.NOT_FOUND'));
    }

    Object.assign(banner, {
      image: dto.image ?? banner.image,
      link: dto.link !== undefined ? dto.link : banner.link,
      order: dto.order ?? banner.order,
      status: dto.status ?? banner.status,
    });
    await this.repo.save(banner);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, bannerId: id },
          { conflictPaths: ['bannerId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const banner = await this.repo.findOne({ where: { id, siteId } });
    if (!banner) {
      throw new NotFoundException(transMessage(lang, 'BANNERS.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(id: number, order: number, lang: string, siteId: number): Promise<Banner> {
    const banner = await this.repo.findOne({ where: { id, siteId } });
    if (!banner) {
      throw new NotFoundException(transMessage(lang, 'BANNERS.NOT_FOUND'));
    }
    banner.order = order;
    await this.repo.save(banner);
    return this.findOne(id, lang, siteId);
  }

  // ─── Public ────────────────────────────────────────────────────────────────

  async findPublicList(filter: PublicBannerFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<Banner>> {
    const limit = filter.limit ?? 20;
    const query = this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.translations', 't', 't.lang = :lang', { lang })
      .where('b.siteId = :siteId', { siteId })
      .andWhere('b.status = :status', { status: BannerStatus.ACTIVE })
      .skip(((filter.page ?? 1) - 1) * limit)
      .take(limit)
      .orderBy('b.order', 'ASC')
      .addOrderBy('b.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, limit);
  }
}
