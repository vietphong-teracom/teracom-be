import { randomUUID } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import {
  Service,
  ServiceBlock,
  ServiceBlockTranslation,
  ServiceTranslation,
  ServiceGroup,
  ServiceGroupTranslation,
} from './services.entity';
import {
  CreateServiceBlockDto,
  CreateServiceDto,
  CreateServiceGroupDto,
  PublicServiceFilterDto,
  ServiceBlockItemDto,
  ServiceFilterDto,
  UpdateServiceBlockDto,
  UpdateServiceDto,
  UpdateServiceGroupDto,
} from './services.dto';
import { ServiceStatus } from './services.enum';
import { ServiceBlockItem } from './services.interface';

@Injectable()
export class ServicesService extends BaseService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepo: Repository<Service>,
    @InjectRepository(ServiceTranslation)
    private readonly translationRepo: Repository<ServiceTranslation>,
    @InjectRepository(ServiceBlock)
    private readonly blockRepo: Repository<ServiceBlock>,
    @InjectRepository(ServiceBlockTranslation)
    private readonly blockTransRepo: Repository<ServiceBlockTranslation>,
    @InjectRepository(ServiceGroup)
    private readonly groupRepo: Repository<ServiceGroup>,
    @InjectRepository(ServiceGroupTranslation)
    private readonly groupTransRepo: Repository<ServiceGroupTranslation>,
  ) {
    super();
  }

  // ─── Admin: Service Groups ──────────────────────────────────────────────────

  async findAllGroups(siteId: number): Promise<ServiceGroup[]> {
    return this.groupRepo
      .createQueryBuilder('g')
      .leftJoinAndSelect('g.translations', 't')
      .where('g.siteId = :siteId', { siteId })
      .andWhere('g.deletedAt IS NULL')
      .orderBy('g.order', 'ASC')
      .getMany();
  }

  // Public: get groups with translations filtered by lang
  async findPublicGroups(lang: string, siteId: number): Promise<any[]> {
    const qb = this.groupRepo
      .createQueryBuilder('g')
      .leftJoinAndSelect('g.translations', 't', 't.lang = :lang', { lang })
      .where('g.siteId = :siteId', { siteId })
      .andWhere('g.deletedAt IS NULL')
      .orderBy('g.order', 'ASC');

    const groups = await qb.getMany();

    if (!groups.length) return [];

    // Fetch published services that belong to these groups (filtered by lang)
    const groupIds = groups.map((g) => g.id);
    const services = await this.serviceRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('s.blocks', 'b', 'b.isActive = true')
      .leftJoinAndSelect('b.translations', 'bt', 'bt.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.status = :status', { status: ServiceStatus.PUBLISHED })
      .andWhere('s.deletedAt IS NULL')
      .andWhere('s.groupId IN (:...groupIds)', { groupIds })
      .orderBy('s.order', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .getMany();

    // Group services by groupId
    const servicesByGroup = new Map<number, any[]>();
    for (const s of services) {
      const item = {
        id: s.id,
        slug: s.slug,
        thumbnail: s.thumbnail ?? null,
        icon: s.icon ?? null,
        name: s.translations?.[0]?.name ?? null,
        shortDescription: s.translations?.[0]?.shortDescription ?? null,
        order: s.order,
        blocks: (s.blocks ?? []).map((b) => this.transformPublicBlock(b)),
      };
      const list = servicesByGroup.get(s.groupId) ?? [];
      list.push(item);
      servicesByGroup.set(s.groupId, list);
    }

    return groups.map((g) => ({
      id: g.id,
      slug: g.slug,
      icon: g.icon ?? null,
      order: g.order,
      name: g.translations?.[0]?.name ?? null,
      description: g.translations?.[0]?.description ?? null,
      services: servicesByGroup.get(g.id) ?? [],
    }));
  }

  async findOneGroup(id: number, siteId: number): Promise<ServiceGroup> {
    const group = await this.groupRepo
      .createQueryBuilder('g')
      .leftJoinAndSelect('g.translations', 't')
      .where('g.id = :id', { id })
      .andWhere('g.siteId = :siteId', { siteId })
      .andWhere('g.deletedAt IS NULL')
      .getOne();

    if (!group) throw new NotFoundException(transMessage('vi', 'SERVICES.GROUP_NOT_FOUND'));
    return group;
  }

  async createGroup(dto: CreateServiceGroupDto, lang: string, siteId: number): Promise<ServiceGroup> {
    const exists = await this.groupRepo.findOne({ where: { siteId, slug: dto.slug, deletedAt: null } });
    if (exists) throw new BadRequestException(transMessage(lang, 'SERVICES.SLUG_ALREADY_EXISTS'));

    const group = this.groupRepo.create({
      siteId,
      slug: dto.slug,
      icon: dto.icon ?? null,
      order: dto.order ?? 0,
    });
    const saved = await this.groupRepo.save(group);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.groupTransRepo.create({ ...t, groupId: saved.id }),
      );
      await this.groupTransRepo.save(translations);
    }

    return this.findOneGroup(saved.id, siteId);
  }

  async updateGroup(id: number, dto: UpdateServiceGroupDto, lang: string, siteId: number): Promise<ServiceGroup> {
    const group = await this.groupRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!group) throw new NotFoundException(transMessage(lang, 'SERVICES.GROUP_NOT_FOUND'));

    if (dto.slug && dto.slug !== group.slug) {
      const exists = await this.groupRepo.findOne({ where: { siteId, slug: dto.slug, deletedAt: null } });
      if (exists) throw new BadRequestException(transMessage(lang, 'SERVICES.SLUG_ALREADY_EXISTS'));
    }

    Object.assign(group, {
      slug: dto.slug ?? group.slug,
      icon: dto.icon !== undefined ? dto.icon : group.icon,
      order: dto.order ?? group.order,
    });
    await this.groupRepo.save(group);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.groupTransRepo.upsert({ ...t, groupId: id }, { conflictPaths: ['groupId', 'lang'] });
      }
    }

    return this.findOneGroup(id, siteId);
  }

  async softDeleteGroup(id: number, lang: string, siteId: number): Promise<void> {
    const group = await this.groupRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!group) throw new NotFoundException(transMessage(lang, 'SERVICES.GROUP_NOT_FOUND'));
    await this.groupRepo.softDelete(id);
  }

  // ─── Admin: Services ────────────────────────────────────────────────────────

  async findAll(filter: ServiceFilterDto, siteId: number): Promise<PaginationResponseDto<Service>> {
    const lang = filter.lang;
    const qb = this.serviceRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .leftJoinAndSelect('s.blocks', 'b')
      .leftJoinAndSelect('b.translations', 'bt', lang ? 'bt.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.deletedAt IS NULL');

    if (filter.status) {
      qb.andWhere('s.status = :status', { status: filter.status });
    }

    if (filter.groupId) {
      qb.andWhere('s.groupId = :groupId', { groupId: filter.groupId });
    }

    qb.orderBy('s.order', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .addOrderBy('s.createdAt', 'DESC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);

    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Service> {
    const service = await this.serviceRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't')
      .leftJoinAndSelect('s.group', 'g')
      .leftJoinAndSelect('g.translations', 'gt')
      .leftJoinAndSelect('s.blocks', 'b')
      .leftJoinAndSelect('b.translations', 'bt')
      .where('s.id = :id', { id })
      .andWhere('s.siteId = :siteId', { siteId })
      .andWhere('s.deletedAt IS NULL')
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!service) throw new NotFoundException(transMessage(lang, 'SERVICES.NOT_FOUND'));
    return service;
  }

  async create(dto: CreateServiceDto, lang: string, siteId: number): Promise<Service> {
    const exists = await this.serviceRepo.findOne({ where: { siteId, slug: dto.slug, deletedAt: null } });
    if (exists) throw new BadRequestException(transMessage(lang, 'SERVICES.SLUG_ALREADY_EXISTS'));

    if (dto.groupId) {
      const group = await this.groupRepo.findOne({ where: { id: dto.groupId, siteId, deletedAt: null } });
      if (!group) throw new NotFoundException(transMessage(lang, 'SERVICES.GROUP_NOT_FOUND'));
    }

    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(transMessage(lang, 'SERVICES.DUPLICATE_LANG'));
      }
    }

    const service = this.serviceRepo.create({
      siteId,
      groupId: dto.groupId ?? null,
      slug: dto.slug,
      thumbnail: dto.thumbnail ?? null,
      icon: dto.icon ?? null,
      order: dto.order ?? 0,
      status: dto.status ?? ServiceStatus.DRAFT,
    });
    const saved = await this.serviceRepo.save(service);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, serviceId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateServiceDto, lang: string, siteId: number): Promise<Service> {
    const service = await this.serviceRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!service) throw new NotFoundException(transMessage(lang, 'SERVICES.NOT_FOUND'));

    if (dto.slug && dto.slug !== service.slug) {
      const exists = await this.serviceRepo.findOne({ where: { siteId, slug: dto.slug, deletedAt: null } });
      if (exists) throw new BadRequestException(transMessage(lang, 'SERVICES.SLUG_ALREADY_EXISTS'));
    }

    if (dto.groupId !== undefined) {
      if (dto.groupId === null) {
        service.groupId = null;
      } else {
        const group = await this.groupRepo.findOne({ where: { id: dto.groupId, siteId, deletedAt: null } });
        if (!group) throw new NotFoundException(transMessage(lang, 'SERVICES.GROUP_NOT_FOUND'));
        service.groupId = dto.groupId;
      }
    }

    Object.assign(service, {
      slug: dto.slug ?? service.slug,
      thumbnail: dto.thumbnail !== undefined ? dto.thumbnail : service.thumbnail,
      icon: dto.icon !== undefined ? dto.icon : service.icon,
      order: dto.order ?? service.order,
      status: dto.status ?? service.status,
    });
    await this.serviceRepo.save(service);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert({ ...t, serviceId: id }, { conflictPaths: ['serviceId', 'lang'] });
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const service = await this.serviceRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!service) throw new NotFoundException(transMessage(lang, 'SERVICES.NOT_FOUND'));
    await this.serviceRepo.softDelete(id);
  }

  // ─── Admin: Blocks ──────────────────────────────────────────────────────────

  async createBlock(serviceId: number, dto: CreateServiceBlockDto, lang: string, siteId: number): Promise<Service> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId, siteId, deletedAt: null } });
    if (!service) throw new NotFoundException(transMessage(lang, 'SERVICES.NOT_FOUND'));

    const duplicate = await this.blockRepo.findOne({
      where: { serviceId, blockKey: dto.blockKey },
    });
    if (duplicate) throw new BadRequestException(transMessage(lang, 'SERVICE_SECTIONS.DUPLICATE_KEY'));

    const block = this.blockRepo.create({
      serviceId,
      blockKey: dto.blockKey,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
      image: dto.image ?? null,
      images: dto.images ?? null,
      video: dto.video ?? null,
    });
    const saved = await this.blockRepo.save(block);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.blockTransRepo.create({
          ...t,
          blockId: saved.id,
          items: this.assignItemIds(t.items ?? []),
        }),
      );
      await this.blockTransRepo.save(translations);
    }

    return this.findOne(serviceId, lang, siteId);
  }

  async updateBlock(serviceId: number, sectionId: number, dto: UpdateServiceBlockDto, lang: string, siteId: number): Promise<Service> {
    const block = await this.blockRepo
      .createQueryBuilder('b')
      .innerJoin('b.service', 'svc', 'svc.siteId = :siteId AND svc.deletedAt IS NULL', { siteId })
      .where('b.id = :sectionId', { sectionId })
      .andWhere('b.serviceId = :serviceId', { serviceId })
      .getOne();

    if (!block) throw new NotFoundException(transMessage(lang, 'SERVICES.BLOCK_NOT_FOUND'));

    Object.assign(block, {
      blockKey: dto.blockKey ?? block.blockKey,
      order: dto.order ?? block.order,
      isActive: dto.isActive !== undefined ? dto.isActive : block.isActive,
      image: dto.image !== undefined ? dto.image : block.image,
      images: dto.images !== undefined ? dto.images : block.images,
      video: dto.video !== undefined ? dto.video : block.video,
    });
    await this.blockRepo.save(block);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        const existing = await this.blockTransRepo.findOne({ where: { blockId: sectionId, lang: t.lang } });
        await this.blockTransRepo.upsert(
          {
            ...t,
            blockId: sectionId,
            items: this.assignItemIds(t.items ?? [], existing?.items),
          },
          { conflictPaths: ['blockId', 'lang'] },
        );
      }
    }

    return this.findOne(serviceId, lang, siteId);
  }

  async deleteBlock(serviceId: number, sectionId: number, lang: string, siteId: number): Promise<void> {
    const block = await this.blockRepo
      .createQueryBuilder('b')
      .innerJoin('b.service', 'svc', 'svc.siteId = :siteId AND svc.deletedAt IS NULL', { siteId })
      .where('b.id = :sectionId', { sectionId })
      .andWhere('b.serviceId = :serviceId', { serviceId })
      .getOne();

    if (!block) throw new NotFoundException(transMessage(lang, 'SERVICES.BLOCK_NOT_FOUND'));
    await this.blockRepo.delete(sectionId);
  }

  // ─── Public ─────────────────────────────────────────────────────────────────

  async findPublicList(filter: PublicServiceFilterDto, lang: string, siteId: number): Promise<PaginationResponseDto<any>> {
    lang = filter.lang ?? lang;
    const qb = this.serviceRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('s.group', 'g')
      .leftJoinAndSelect('g.translations', 'gt', 'gt.lang = :lang', { lang })
      .leftJoinAndSelect('s.blocks', 'b', 'b.isActive = true')
      .leftJoinAndSelect('b.translations', 'bt', 'bt.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.status = :status', { status: ServiceStatus.PUBLISHED })
      .andWhere('s.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 20))
      .take(filter.limit ?? 20);

    const [data, total] = await qb.getManyAndCount();
    const mapped = data.map((s) => this.mapPublicServiceItem(s));
    return this.paginate(mapped, total, filter.page, filter.limit ?? 20);
  }

  async findPublicBySlug(slug: string, lang: string, siteId: number): Promise<any> {
    const service = await this.serviceRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('s.blocks', 'b', 'b.isActive = true')
      .leftJoinAndSelect('b.translations', 'bt', 'bt.lang = :lang', { lang })
      .where('s.slug = :slug', { slug })
      .andWhere('s.siteId = :siteId', { siteId })
      .andWhere('s.status = :status', { status: ServiceStatus.PUBLISHED })
      .andWhere('s.deletedAt IS NULL')
      .orderBy('b.order', 'ASC')
      .getOne();

    if (!service) throw new NotFoundException(transMessage(lang, 'SERVICES.NOT_FOUND'));

    const trans = service.translations?.[0];
    return {
      id: service.id,
      slug: service.slug,
      thumbnail: service.thumbnail ?? null,
      icon: service.icon ?? null,
      name: trans?.name ?? null,
      shortDescription: trans?.shortDescription ?? null,
      metaTitle: trans?.metaTitle ?? null,
      metaDescription: trans?.metaDescription ?? null,
      order: service.order,
      blocks: (service.blocks ?? []).map((b) => this.transformPublicBlock(b)),
      group: service.group
        ? {
            id: service.group.id,
            slug: service.group.slug,
            name: service.group.translations?.[0]?.name ?? null,
          }
        : null,
    };
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private assignItemIds(incoming: ServiceBlockItemDto[], existing: ServiceBlockItem[] = []): ServiceBlockItem[] {
    const existingIds = new Set(existing.map((i) => i.id));
    return incoming.map((item) => ({
      id: item.id && existingIds.has(item.id) ? item.id : randomUUID(),
      ...(item.type !== undefined && { type: item.type }),
      ...(item.icon !== undefined && { icon: item.icon }),
      ...(item.title !== undefined && { title: item.title }),
      ...(item.description !== undefined && { description: item.description }),
      ...(item.content !== undefined && { content: item.content }),
      ...(item.link !== undefined && { link: item.link }),
    }));
  }

  private mapPublicServiceItem(service: Service) {
    const trans = service.translations?.[0];
    return {
      id: service.id,
      slug: service.slug,
      thumbnail: service.thumbnail ?? null,
      icon: service.icon ?? null,
      name: trans?.name ?? null,
      shortDescription: trans?.shortDescription ?? null,
      order: service.order,
      blocks: (service.blocks ?? []).map((b) => this.transformPublicBlock(b)),
      group: service.group
        ? {
            id: service.group.id,
            slug: service.group.slug,
            name: service.group.translations?.[0]?.name ?? null,
          }
        : null,
    };
  }

  private transformPublicBlock(block: ServiceBlock): any {
    const trans = block.translations?.[0];
    return {
      key: block.blockKey,
      order: block.order,
      isActive: block.isActive,
      image: block.image ?? null,
      images: block.images ?? null,
      video: block.video ?? null,
      tag: trans?.tag ?? null,
      title: trans?.title ?? null,
      description: trans?.description ?? null,
      content: trans?.content ?? null,
      ctaLabel: trans?.ctaLabel ?? null,
      ctaUrl: trans?.ctaUrl ?? null,
      items: trans?.items ?? [],
    };
  }
}
