import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Partner } from './partners.entity';
import { PartnerStatus } from './partners.enum';
import {
  CreatePartnerDto,
  UpdatePartnerDto,
  PartnerFilterDto,
  PublicPartnerFilterDto,
} from './partners.dto';

@Injectable()
export class PartnersService extends BaseService {
  constructor(
    @InjectRepository(Partner)
    private readonly repo: Repository<Partner>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: PartnerFilterDto, siteId: number): Promise<PaginationResponseDto<Partner>> {
    const query = this.repo
      .createQueryBuilder('p')
      .where('p.siteId = :siteId', { siteId });

    if (filter.status) {
      query.andWhere('p.status = :status', { status: filter.status });
    }
    if (filter.search) {
      query.andWhere('p.name ILIKE :search', { search: `%${filter.search}%` });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('p.order', 'ASC')
      .addOrderBy('p.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Partner> {
    const partner = await this.repo.findOne({ where: { id, siteId } });
    if (!partner) {
      throw new NotFoundException(transMessage(lang, 'PARTNERS.NOT_FOUND'));
    }
    return partner;
  }

  async create(dto: CreatePartnerDto, lang: string, siteId: number): Promise<Partner> {
    const partner = this.repo.create({
      siteId,
      name: dto.name,
      logo: dto.logo,
      website: dto.website,
      order: dto.order ?? 0,
      status: dto.status ?? PartnerStatus.ACTIVE,
    });
    return this.repo.save(partner);
  }

  async update(id: number, dto: UpdatePartnerDto, lang: string, siteId: number): Promise<Partner> {
    const partner = await this.repo.findOne({ where: { id, siteId } });
    if (!partner) {
      throw new NotFoundException(transMessage(lang, 'PARTNERS.NOT_FOUND'));
    }

    Object.assign(partner, {
      name: dto.name ?? partner.name,
      logo: dto.logo ?? partner.logo,
      website: dto.website !== undefined ? dto.website : partner.website,
      order: dto.order ?? partner.order,
      status: dto.status ?? partner.status,
    });

    return this.repo.save(partner);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const partner = await this.repo.findOne({ where: { id, siteId } });
    if (!partner) {
      throw new NotFoundException(transMessage(lang, 'PARTNERS.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(id: number, order: number, lang: string, siteId: number): Promise<Partner> {
    const partner = await this.repo.findOne({ where: { id, siteId } });
    if (!partner) {
      throw new NotFoundException(transMessage(lang, 'PARTNERS.NOT_FOUND'));
    }
    partner.order = order;
    return this.repo.save(partner);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  async findPublicList(filter: PublicPartnerFilterDto, siteId: number): Promise<PaginationResponseDto<Partner>> {
    const limit = filter.limit ?? 100;
    const query = this.repo
      .createQueryBuilder('p')
      .where('p.siteId = :siteId', { siteId })
      .andWhere('p.status = :status', { status: PartnerStatus.ACTIVE })
      .skip(((filter.page ?? 1) - 1) * limit)
      .take(limit)
      .orderBy('p.order', 'ASC')
      .addOrderBy('p.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, limit);
  }
}
