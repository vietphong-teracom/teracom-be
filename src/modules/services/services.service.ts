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
} from './services.entity';
import {
  CreateServiceBlockDto,
  CreateServiceDto,
  PublicServiceFilterDto,
  ServiceBlockItemDto,
  ServiceFilterDto,
  UpdateServiceBlockDto,
  UpdateServiceDto,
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
  ) {
    super();
  }

  // ─── Admin: Services ────────────────────────────────────────────────────────

  async findAll(filter: ServiceFilterDto, siteId: number): Promise<PaginationResponseDto<Service>> {
    const lang = filter.lang;
    const qb = this.serviceRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', lang ? 't.lang = :lang' : undefined, lang ? { lang } : undefined)
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.deletedAt IS NULL');

    if (filter.status) {
      qb.andWhere('s.status = :status', { status: filter.status });
    }

    qb.orderBy('s.order', 'ASC')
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

    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(transMessage(lang, 'SERVICES.DUPLICATE_LANG'));
      }
    }

    const service = this.serviceRepo.create({
      siteId,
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
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.status = :status', { status: ServiceStatus.PUBLISHED })
      .andWhere('s.deletedAt IS NULL')
      .orderBy('s.order', 'ASC')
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
      blocks: (service.blocks ?? []).map((b) => this.transformPublicBlock(b)),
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
