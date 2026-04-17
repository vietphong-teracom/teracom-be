import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { REDIS_CLIENT } from '../../shared/redis.provider';
import { Site, UserSite } from './sites.entity';
import { AssignUserDto, CreateSiteDto, SiteFilterDto, UpdateSiteDto } from './sites.dto';

const USER_SITES_CACHE_TTL = 300; // 5 phút

@Injectable()
export class SitesService extends BaseService {
  constructor(
    @InjectRepository(Site)
    private readonly siteRepo: Repository<Site>,
    @InjectRepository(UserSite)
    private readonly userSiteRepo: Repository<UserSite>,
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {
    super();
  }

  // ─── Site CRUD ─────────────────────────────────────────────────────────────

  async findAll(filter: SiteFilterDto): Promise<PaginationResponseDto<Site>> {
    const query = this.siteRepo.createQueryBuilder('s');

    if (filter.isActive !== undefined) {
      query.andWhere('s.isActive = :isActive', { isActive: filter.isActive });
    }
    if (filter.search) {
      query.andWhere(
        '(s.name ILIKE :search OR s.slug ILIKE :search OR s.domain ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('s.id', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string): Promise<Site> {
    const site = await this.siteRepo.findOne({ where: { id, deletedAt: null } });
    if (!site) {
      throw new NotFoundException(transMessage(lang, 'SITES.NOT_FOUND'));
    }
    return site;
  }

  async create(dto: CreateSiteDto, lang: string): Promise<Site> {
    const exists = await this.siteRepo.findOne({ where: { slug: dto.slug } });
    if (exists) {
      throw new BadRequestException(transMessage(lang, 'SITES.SLUG_EXISTS'));
    }
    const site = this.siteRepo.create({
      name: dto.name,
      slug: dto.slug,
      domain: dto.domain,
      isActive: dto.isActive ?? true,
      config: dto.config,
    });
    return this.siteRepo.save(site);
  }

  async update(id: number, dto: UpdateSiteDto, lang: string): Promise<Site> {
    const site = await this.findOne(id, lang);

    if (dto.slug && dto.slug !== site.slug) {
      const exists = await this.siteRepo.findOne({ where: { slug: dto.slug } });
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'SITES.SLUG_EXISTS'));
      }
    }

    Object.assign(site, {
      name: dto.name ?? site.name,
      slug: dto.slug ?? site.slug,
      domain: dto.domain !== undefined ? dto.domain : site.domain,
      isActive: dto.isActive ?? site.isActive,
      config: dto.config !== undefined ? dto.config : site.config,
    });

    return this.siteRepo.save(site);
  }

  async softDelete(id: number, lang: string): Promise<void> {
    await this.findOne(id, lang);
    await this.siteRepo.softDelete(id);
  }

  // ─── UserSite management ───────────────────────────────────────────────────

  async findUsersOfSite(siteId: number, lang: string): Promise<UserSite[]> {
    await this.findOne(siteId, lang);
    return this.userSiteRepo.find({
      where: { siteId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async assignUser(siteId: number, dto: AssignUserDto, lang: string): Promise<UserSite> {
    await this.findOne(siteId, lang);

    const existing = await this.userSiteRepo.findOne({
      where: { userId: dto.userId, siteId },
    });
    if (existing) {
      throw new BadRequestException(transMessage(lang, 'SITES.USER_ALREADY_ASSIGNED'));
    }

    const userSite = this.userSiteRepo.create({ userId: dto.userId, siteId });
    const saved = await this.userSiteRepo.save(userSite);

    // Invalidate user_sites cache
    await this._invalidateUserSitesCache(dto.userId);

    return saved;
  }

  async removeUser(siteId: number, userId: number, lang: string): Promise<void> {
    await this.findOne(siteId, lang);

    const userSite = await this.userSiteRepo.findOne({
      where: { userId, siteId },
    });
    if (!userSite) {
      throw new NotFoundException(transMessage(lang, 'SITES.USER_NOT_ASSIGNED'));
    }

    await this.userSiteRepo.remove(userSite);

    // Invalidate user_sites cache
    await this._invalidateUserSitesCache(userId);
  }

  async findSitesOfUser(userId: number): Promise<Site[]> {
    const userSites = await this.userSiteRepo.find({
      where: { userId },
      relations: ['site'],
      order: { createdAt: 'ASC' },
    });
    return userSites.map((us) => us.site).filter((s) => s?.isActive);
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  async getAccessibleSiteIds(userId: number): Promise<number[]> {
    const cacheKey = `user_sites:${userId}`;
    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) return JSON.parse(cached) as number[];
    } catch {
      // Redis unavailable
    }

    const userSites = await this.userSiteRepo.find({
      where: { userId },
      select: ['siteId'],
    });
    const siteIds = userSites.map((us) => us.siteId);

    try {
      await this.redis.set(cacheKey, JSON.stringify(siteIds), 'EX', USER_SITES_CACHE_TTL);
    } catch {
      // Redis unavailable
    }

    return siteIds;
  }

  private async _invalidateUserSitesCache(userId: number): Promise<void> {
    try {
      await this.redis.del(`user_sites:${userId}`);
    } catch {
      // Redis unavailable
    }
  }
}
