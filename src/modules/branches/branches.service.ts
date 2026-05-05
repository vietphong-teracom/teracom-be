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
import { Branch, BranchTranslation } from './branches.entity';
import {
  BranchFilterDto,
  CreateBranchDto,
  PublicBranchFilterDto,
  PublicBranchGroupDto,
  UpdateBranchDto,
} from './branches.dto';

@Injectable()
export class BranchesService extends BaseService {
  constructor(
    @InjectRepository(Branch)
    private readonly repo: Repository<Branch>,
    @InjectRepository(BranchTranslation)
    private readonly translationRepo: Repository<BranchTranslation>,
  ) {
    super();
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async findAll(filter: BranchFilterDto, siteId: number): Promise<PaginationResponseDto<Branch>> {
    const lang = filter.lang ?? 'vi';
    const query = this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.translations', 't', 't.lang = :lang', { lang })
      .where('b.siteId = :siteId', { siteId });

    if (filter.country) {
      query.andWhere('b.country = :country', { country: filter.country });
    }
    if (filter.isActive !== undefined) {
      query.andWhere('b.isActive = :isActive', { isActive: filter.isActive });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('b.country', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .addOrderBy('b.createdAt', 'ASC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string, siteId: number): Promise<Branch> {
    const item = await this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.translations', 't')
      .where('b.id = :id', { id })
      .andWhere('b.siteId = :siteId', { siteId })
      .andWhere('b.deletedAt IS NULL')
      .getOne();

    if (!item) {
      throw new NotFoundException(transMessage(lang, 'BRANCHES.NOT_FOUND'));
    }
    return item;
  }

  async create(dto: CreateBranchDto, lang: string, siteId: number): Promise<Branch> {
    if (dto.translations?.length) {
      const langs = dto.translations.map((t) => t.lang);
      if (new Set(langs).size !== langs.length) {
        throw new BadRequestException(transMessage(lang, 'BRANCHES.DUPLICATE_LANG'));
      }
    }

    const item = this.repo.create({
      siteId,
      country: dto.country,
      foundedAt: dto.foundedAt ?? null,
      employeeCount: dto.employeeCount ?? null,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.repo.save(item);

    if (dto.translations?.length) {
      const translations = dto.translations.map((t) =>
        this.translationRepo.create({ ...t, branchId: saved.id }),
      );
      await this.translationRepo.save(translations);
    }

    return this.findOne(saved.id, lang, siteId);
  }

  async update(id: number, dto: UpdateBranchDto, lang: string, siteId: number): Promise<Branch> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'BRANCHES.NOT_FOUND'));
    }

    Object.assign(item, {
      country: dto.country ?? item.country,
      foundedAt: dto.foundedAt !== undefined ? dto.foundedAt : item.foundedAt,
      employeeCount: dto.employeeCount !== undefined ? dto.employeeCount : item.employeeCount,
      order: dto.order ?? item.order,
      isActive: dto.isActive ?? item.isActive,
    });
    await this.repo.save(item);

    if (dto.translations?.length) {
      for (const t of dto.translations) {
        await this.translationRepo.upsert(
          { ...t, branchId: id },
          { conflictPaths: ['branchId', 'lang'] },
        );
      }
    }

    return this.findOne(id, lang, siteId);
  }

  async softDelete(id: number, lang: string, siteId: number): Promise<void> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'BRANCHES.NOT_FOUND'));
    }
    await this.repo.softDelete(id);
  }

  async updateOrder(id: number, order: number, lang: string, siteId: number): Promise<Branch> {
    const item = await this.repo.findOne({ where: { id, siteId, deletedAt: null } });
    if (!item) {
      throw new NotFoundException(transMessage(lang, 'BRANCHES.NOT_FOUND'));
    }
    item.order = order;
    await this.repo.save(item);
    return this.findOne(id, lang, siteId);
  }

  // ─── Public (website) ──────────────────────────────────────────────────────

  /**
   * Trả danh sách chi nhánh group theo country.
   * FE dùng để render "Chi nhánh tại Việt Nam", "Chi nhánh tại Nhật Bản", ...
   */
  async findPublicGrouped(filter: PublicBranchFilterDto, lang: string, siteId: number): Promise<PublicBranchGroupDto[]> {
    lang = filter.lang ?? lang;

    const branches = await this.repo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.translations', 't', 't.lang = :lang', { lang })
      .where('b.siteId = :siteId', { siteId })
      .andWhere('b.isActive = true')
      .andWhere('b.deletedAt IS NULL')
      .orderBy('b.country', 'ASC')
      .addOrderBy('b.order', 'ASC')
      .addOrderBy('b.createdAt', 'ASC')
      .getMany();

    // Group theo country
    const grouped = new Map<string, Branch[]>();
    for (const branch of branches) {
      const list = grouped.get(branch.country) ?? [];
      list.push(branch);
      grouped.set(branch.country, list);
    }

    return Array.from(grouped.entries()).map(([country, list]) => ({
      country,
      branches: list,
    }));
  }
}
