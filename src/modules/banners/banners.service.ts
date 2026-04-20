import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Banner } from './banners.entity';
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
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: BannerFilterDto, siteId: number): Promise<PaginationResponseDto<Banner>> {
    const query = this.repo
      .createQueryBuilder('b')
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
    const banner = await this.repo.findOne({ where: { id, siteId } });
    if (!banner) {
      throw new NotFoundException(transMessage(lang, 'BANNERS.NOT_FOUND'));
    }
    return banner;
  }

  async create(dto: CreateBannerDto, lang: string, siteId: number): Promise<Banner> {
    const banner = this.repo.create({
      siteId,
      title: dto.title,
      subtitle: dto.subtitle,
      image: dto.image,
      link: dto.link,
      order: dto.order ?? 0,
      status: dto.status ?? BannerStatus.ACTIVE,
    });
    return this.repo.save(banner);
  }

  async update(id: number, dto: UpdateBannerDto, lang: string, siteId: number): Promise<Banner> {
    const banner = await this.repo.findOne({ where: { id, siteId } });
    if (!banner) {
      throw new NotFoundException(transMessage(lang, 'BANNERS.NOT_FOUND'));
    }

    Object.assign(banner, {
      title: dto.title !== undefined ? dto.title : banner.title,
      subtitle: dto.subtitle !== undefined ? dto.subtitle : banner.subtitle,
      image: dto.image ?? banner.image,
      link: dto.link !== undefined ? dto.link : banner.link,
      order: dto.order ?? banner.order,
      status: dto.status ?? banner.status,
    });

    return this.repo.save(banner);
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
    return this.repo.save(banner);
  }

  // ─── Public ────────────────────────────────────────────────────────────────

  async findPublicList(filter: PublicBannerFilterDto, siteId: number): Promise<PaginationResponseDto<Banner>> {
    const limit = filter.limit ?? 20;
    const query = this.repo
      .createQueryBuilder('b')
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
