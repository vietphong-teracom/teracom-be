import { randomUUID } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationResponseDto } from '../../base/base.dto';
import { BaseService } from '../../shared/base.service';
import { transMessage } from '../../shared/tran-message';
import {
  CreateSolutionBlockDto,
  CreateSolutionDto,
  CreateSolutionGroupDto,
  PublicSolutionFilterDto,
  SolutionBlockItemDto,
  SolutionFilterDto,
  UpdateSolutionBlockDto,
  UpdateSolutionDto,
  UpdateSolutionGroupDto,
} from './solutions.dto';
import {
  Solution,
  SolutionBlock,
  SolutionBlockTranslation,
  SolutionGroup,
  SolutionGroupTranslation,
  SolutionTranslation,
} from './solutions.entity';
import { SolutionStatus } from './solutions.enum';
import { SolutionBlockItem } from './solutions.interface';

@Injectable()
export class SolutionsService extends BaseService {
  constructor(
    @InjectRepository(Solution) private readonly solutionRepo: Repository<Solution>,
    @InjectRepository(SolutionTranslation)
    private readonly translationRepo: Repository<SolutionTranslation>,
    @InjectRepository(SolutionBlock) private readonly blockRepo: Repository<SolutionBlock>,
    @InjectRepository(SolutionBlockTranslation)
    private readonly blockTransRepo: Repository<SolutionBlockTranslation>,
    @InjectRepository(SolutionGroup) private readonly groupRepo: Repository<SolutionGroup>,
    @InjectRepository(SolutionGroupTranslation)
    private readonly groupTransRepo: Repository<SolutionGroupTranslation>,
  ) {
    super();
  }

  async findAllGroups(siteId: number): Promise<SolutionGroup[]> {
    return this.groupRepo
      .createQueryBuilder('g')
      .leftJoinAndSelect('g.translations', 't')
      .where('g.siteId = :siteId', { siteId })
      .andWhere('g.deletedAt IS NULL')
      .orderBy('g.order', 'ASC')
      .getMany();
  }

  async findPublicGroups(lang: string, siteId: number): Promise<any[]> {
    const groups = await this.groupRepo
      .createQueryBuilder('g')
      .leftJoinAndSelect('g.translations', 't', 't.lang = :lang', { lang })
      .where('g.siteId = :siteId', { siteId })
      .andWhere('g.deletedAt IS NULL')
      .orderBy('g.order', 'ASC')
      .getMany();
    if (!groups.length) return [];

    const solutions = await this.solutionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('s.blocks', 'b', 'b.isActive = true')
      .leftJoinAndSelect('b.translations', 'bt', 'bt.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.status = :status', { status: SolutionStatus.PUBLISHED })
      .andWhere('s.deletedAt IS NULL')
      .andWhere('s.groupId IN (:...groupIds)', { groupIds: groups.map((g) => g.id) })
      .orderBy('s.order', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .getMany();

    const byGroup = new Map<number, any[]>();
    for (const solution of solutions) {
      const list = byGroup.get(solution.groupId) ?? [];
      list.push(this.mapPublicSolutionItem(solution));
      byGroup.set(solution.groupId, list);
    }
    return groups.map((group) => ({
      id: group.id,
      slug: group.slug,
      icon: group.icon ?? null,
      order: group.order,
      name: group.translations?.[0]?.name ?? null,
      description: group.translations?.[0]?.description ?? null,
      solutions: byGroup.get(group.id) ?? [],
    }));
  }

  async findOneGroup(id: number, siteId: number): Promise<SolutionGroup> {
    const group = await this.groupRepo
      .createQueryBuilder('g')
      .leftJoinAndSelect('g.translations', 't')
      .where('g.id = :id', { id })
      .andWhere('g.siteId = :siteId', { siteId })
      .andWhere('g.deletedAt IS NULL')
      .getOne();
    if (!group) throw new NotFoundException(transMessage('vi', 'SOLUTIONS.GROUP_NOT_FOUND'));
    return group;
  }

  async createGroup(
    dto: CreateSolutionGroupDto,
    lang: string,
    siteId: number,
  ): Promise<SolutionGroup> {
    await this.ensureGroupSlugAvailable(dto.slug, siteId, lang);
    this.ensureUniqueLanguages(dto.translations, lang);
    const saved = await this.groupRepo.save(
      this.groupRepo.create({
        siteId,
        slug: dto.slug,
        icon: dto.icon ?? null,
        order: dto.order ?? 0,
      }),
    );
    if (dto.translations.length) {
      await this.groupTransRepo.save(
        dto.translations.map((translation) =>
          this.groupTransRepo.create({ ...translation, groupId: saved.id }),
        ),
      );
    }
    return this.findOneGroup(saved.id, siteId);
  }

  async updateGroup(
    id: number,
    dto: UpdateSolutionGroupDto,
    lang: string,
    siteId: number,
  ): Promise<SolutionGroup> {
    const group = await this.groupRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!group) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.GROUP_NOT_FOUND'));
    if (dto.slug && dto.slug !== group.slug)
      await this.ensureGroupSlugAvailable(dto.slug, siteId, lang);
    if (dto.translations) this.ensureUniqueLanguages(dto.translations, lang);
    Object.assign(group, {
      slug: dto.slug ?? group.slug,
      icon: dto.icon !== undefined ? dto.icon : group.icon,
      order: dto.order ?? group.order,
    });
    await this.groupRepo.save(group);
    for (const translation of dto.translations ?? []) {
      await this.groupTransRepo.upsert(
        { ...translation, groupId: id },
        { conflictPaths: ['groupId', 'lang'] },
      );
    }
    return this.findOneGroup(id, siteId);
  }

  async softDeleteGroup(id: number, lang: string, siteId: number): Promise<void> {
    const group = await this.groupRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!group) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.GROUP_NOT_FOUND'));
    const inUse = await this.solutionRepo.exist({
      where: { groupId: id, siteId, deletedAt: null },
    });
    if (inUse) throw new BadRequestException(transMessage(lang, 'SOLUTIONS.GROUP_IN_USE'));
    await this.groupRepo.softDelete(id);
  }

  async findAll(
    filter: SolutionFilterDto,
    siteId: number,
  ): Promise<PaginationResponseDto<Solution>> {
    const lang = filter.lang;
    const qb = this.solutionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect(
        's.translations',
        't',
        lang ? 't.lang = :lang' : undefined,
        lang ? { lang } : undefined,
      )
      .leftJoinAndSelect('s.group', 'g')
      .leftJoinAndSelect(
        'g.translations',
        'gt',
        lang ? 'gt.lang = :lang' : undefined,
        lang ? { lang } : undefined,
      )
      .leftJoinAndSelect('s.blocks', 'b')
      .leftJoinAndSelect(
        'b.translations',
        'bt',
        lang ? 'bt.lang = :lang' : undefined,
        lang ? { lang } : undefined,
      )
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.deletedAt IS NULL');
    if (filter.status) qb.andWhere('s.status = :status', { status: filter.status });
    if (filter.groupId) qb.andWhere('s.groupId = :groupId', { groupId: filter.groupId });
    qb.orderBy('s.order', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .addOrderBy('s.createdAt', 'DESC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10);
    const [data, total] = await qb.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Solution> {
    const solution = await this.solutionRepo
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
    if (!solution) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.NOT_FOUND'));
    return solution;
  }

  async create(dto: CreateSolutionDto, lang: string, siteId: number): Promise<Solution> {
    await this.ensureSolutionSlugAvailable(dto.slug, siteId, lang);
    await this.ensureGroupExists(dto.groupId, siteId, lang);
    this.ensureUniqueLanguages(dto.translations, lang);
    const saved = await this.solutionRepo.save(
      this.solutionRepo.create({
        siteId,
        groupId: dto.groupId,
        slug: dto.slug,
        thumbnail: dto.thumbnail ?? null,
        icon: dto.icon ?? null,
        order: dto.order ?? 0,
        status: dto.status ?? SolutionStatus.DRAFT,
      }),
    );
    if (dto.translations?.length) {
      await this.translationRepo.save(
        dto.translations.map((translation) =>
          this.translationRepo.create({ ...translation, solutionId: saved.id }),
        ),
      );
    }
    return this.findOne(saved.id, lang, siteId);
  }

  async update(
    id: number,
    dto: UpdateSolutionDto,
    lang: string,
    siteId: number,
  ): Promise<Solution> {
    const solution = await this.solutionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!solution) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.NOT_FOUND'));
    if (dto.slug && dto.slug !== solution.slug)
      await this.ensureSolutionSlugAvailable(dto.slug, siteId, lang);
    if (dto.groupId !== undefined) {
      await this.ensureGroupExists(dto.groupId, siteId, lang);
      solution.groupId = dto.groupId;
    }
    if (dto.translations) this.ensureUniqueLanguages(dto.translations, lang);
    Object.assign(solution, {
      slug: dto.slug ?? solution.slug,
      thumbnail: dto.thumbnail !== undefined ? dto.thumbnail : solution.thumbnail,
      icon: dto.icon !== undefined ? dto.icon : solution.icon,
      order: dto.order ?? solution.order,
      status: dto.status ?? solution.status,
    });
    await this.solutionRepo.save(solution);
    for (const translation of dto.translations ?? []) {
      await this.translationRepo.upsert(
        { ...translation, solutionId: id },
        { conflictPaths: ['solutionId', 'lang'] },
      );
    }
    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const solution = await this.solutionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!solution) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.NOT_FOUND'));
    await this.solutionRepo.softDelete(id);
  }

  async createBlock(
    solutionId: number,
    dto: CreateSolutionBlockDto,
    lang: string,
    siteId: number,
  ): Promise<Solution> {
    await this.ensureSolutionExists(solutionId, siteId, lang);
    const duplicate = await this.blockRepo.findOne({
      where: { solutionId, blockKey: dto.blockKey },
    });
    if (duplicate)
      throw new BadRequestException(transMessage(lang, 'SOLUTION_SECTIONS.DUPLICATE_KEY'));
    this.ensureUniqueLanguages(dto.translations, lang);
    const saved = await this.blockRepo.save(
      this.blockRepo.create({
        solutionId,
        blockKey: dto.blockKey,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
        image: dto.image ?? null,
        images: dto.images ?? null,
        video: dto.video ?? null,
      }),
    );
    if (dto.translations?.length) {
      await this.blockTransRepo.save(
        dto.translations.map((translation) =>
          this.blockTransRepo.create({
            ...translation,
            blockId: saved.id,
            items: this.assignItemIds(translation.items ?? []),
          }),
        ),
      );
    }
    return this.findOne(solutionId, lang, siteId);
  }

  async updateBlock(
    solutionId: number,
    sectionId: number,
    dto: UpdateSolutionBlockDto,
    lang: string,
    siteId: number,
  ): Promise<Solution> {
    const block = await this.findOwnedBlock(solutionId, sectionId, siteId);
    if (!block) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.BLOCK_NOT_FOUND'));
    if (dto.blockKey && dto.blockKey !== block.blockKey) {
      const duplicate = await this.blockRepo.findOne({
        where: { solutionId, blockKey: dto.blockKey },
      });
      if (duplicate)
        throw new BadRequestException(transMessage(lang, 'SOLUTION_SECTIONS.DUPLICATE_KEY'));
    }
    if (dto.translations) this.ensureUniqueLanguages(dto.translations, lang);
    Object.assign(block, {
      blockKey: dto.blockKey ?? block.blockKey,
      order: dto.order ?? block.order,
      isActive: dto.isActive !== undefined ? dto.isActive : block.isActive,
      image: dto.image !== undefined ? dto.image : block.image,
      images: dto.images !== undefined ? dto.images : block.images,
      video: dto.video !== undefined ? dto.video : block.video,
    });
    await this.blockRepo.save(block);
    for (const translation of dto.translations ?? []) {
      const existing = await this.blockTransRepo.findOne({
        where: { blockId: sectionId, lang: translation.lang },
      });
      await this.blockTransRepo.upsert(
        {
          ...translation,
          blockId: sectionId,
          items:
            translation.items === undefined
              ? (existing?.items ?? [])
              : this.assignItemIds(translation.items, existing?.items),
        },
        { conflictPaths: ['blockId', 'lang'] },
      );
    }
    return this.findOne(solutionId, lang, siteId);
  }

  async deleteBlock(
    solutionId: number,
    sectionId: number,
    lang: string,
    siteId: number,
  ): Promise<void> {
    const block = await this.findOwnedBlock(solutionId, sectionId, siteId);
    if (!block) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.BLOCK_NOT_FOUND'));
    await this.blockRepo.delete(sectionId);
  }

  async findPublicList(
    filter: PublicSolutionFilterDto,
    lang: string,
    siteId: number,
  ): Promise<PaginationResponseDto<any>> {
    lang = filter.lang ?? lang;
    const qb = this.publicQuery(lang, siteId)
      .orderBy('s.order', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 20))
      .take(filter.limit ?? 20);
    const [data, total] = await qb.getManyAndCount();
    return this.paginate(
      data.map((solution) => this.mapPublicSolutionItem(solution)),
      total,
      filter.page,
      filter.limit ?? 20,
    );
  }

  async findPublicBySlug(slug: string, lang: string, siteId: number): Promise<any> {
    const solution = await this.publicQuery(lang, siteId)
      .andWhere('s.slug = :slug', { slug })
      .orderBy('b.order', 'ASC')
      .getOne();
    if (!solution) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.NOT_FOUND'));
    const translation = solution.translations?.[0];
    return {
      ...this.mapPublicSolutionItem(solution),
      metaTitle: translation?.metaTitle ?? null,
      metaDescription: translation?.metaDescription ?? null,
    };
  }

  private publicQuery(lang: string, siteId: number) {
    return this.solutionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.translations', 't', 't.lang = :lang', { lang })
      .leftJoinAndSelect('s.group', 'g')
      .leftJoinAndSelect('g.translations', 'gt', 'gt.lang = :lang', { lang })
      .leftJoinAndSelect('s.blocks', 'b', 'b.isActive = true')
      .leftJoinAndSelect('b.translations', 'bt', 'bt.lang = :lang', { lang })
      .where('s.siteId = :siteId', { siteId })
      .andWhere('s.status = :status', { status: SolutionStatus.PUBLISHED })
      .andWhere('s.deletedAt IS NULL');
  }

  private mapPublicSolutionItem(solution: Solution) {
    const translation = solution.translations?.[0];
    return {
      id: solution.id,
      slug: solution.slug,
      thumbnail: solution.thumbnail ?? null,
      icon: solution.icon ?? null,
      name: translation?.name ?? null,
      shortDescription: translation?.shortDescription ?? null,
      order: solution.order,
      blocks: (solution.blocks ?? []).map((block) => this.transformPublicBlock(block)),
      group: solution.group
        ? {
            id: solution.group.id,
            slug: solution.group.slug,
            name: solution.group.translations?.[0]?.name ?? null,
          }
        : null,
    };
  }

  private transformPublicBlock(block: SolutionBlock) {
    const translation = block.translations?.[0];
    return {
      key: block.blockKey,
      order: block.order,
      isActive: block.isActive,
      image: block.image ?? null,
      images: block.images ?? null,
      video: block.video ?? null,
      tag: translation?.tag ?? null,
      title: translation?.title ?? null,
      description: translation?.description ?? null,
      content: translation?.content ?? null,
      ctaLabel: translation?.ctaLabel ?? null,
      ctaUrl: translation?.ctaUrl ?? null,
      items: translation?.items ?? [],
    };
  }

  private assignItemIds(
    incoming: SolutionBlockItemDto[],
    existing: SolutionBlockItem[] = [],
  ): SolutionBlockItem[] {
    const existingIds = new Set(existing.map((item) => item.id));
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

  private ensureUniqueLanguages(
    translations: Array<{ lang: string }> | undefined,
    lang: string,
  ): void {
    if (!translations) return;
    const languages = translations.map((translation) => translation.lang);
    if (new Set(languages).size !== languages.length) {
      throw new BadRequestException(transMessage(lang, 'SOLUTIONS.DUPLICATE_LANG'));
    }
  }

  private async ensureGroupSlugAvailable(
    slug: string,
    siteId: number,
    lang: string,
  ): Promise<void> {
    const exists = await this.groupRepo.findOne({ where: { siteId, slug, deletedAt: null } });
    if (exists) throw new BadRequestException(transMessage(lang, 'SOLUTIONS.SLUG_ALREADY_EXISTS'));
  }

  private async ensureSolutionSlugAvailable(
    slug: string,
    siteId: number,
    lang: string,
  ): Promise<void> {
    const exists = await this.solutionRepo.findOne({ where: { siteId, slug, deletedAt: null } });
    if (exists) throw new BadRequestException(transMessage(lang, 'SOLUTIONS.SLUG_ALREADY_EXISTS'));
  }

  private async ensureGroupExists(id: number, siteId: number, lang: string): Promise<void> {
    const exists = await this.groupRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!exists) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.GROUP_NOT_FOUND'));
  }

  private async ensureSolutionExists(id: number, siteId: number, lang: string): Promise<void> {
    const exists = await this.solutionRepo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!exists) throw new NotFoundException(transMessage(lang, 'SOLUTIONS.NOT_FOUND'));
  }

  private findOwnedBlock(
    solutionId: number,
    sectionId: number,
    siteId: number,
  ): Promise<SolutionBlock | null> {
    return this.blockRepo
      .createQueryBuilder('b')
      .innerJoin(
        'b.solution',
        'solution',
        'solution.siteId = :siteId AND solution.deletedAt IS NULL',
        { siteId },
      )
      .where('b.id = :sectionId', { sectionId })
      .andWhere('b.solutionId = :solutionId', { solutionId })
      .getOne();
  }
}
