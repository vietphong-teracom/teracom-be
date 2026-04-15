import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { Permission } from './permissions.entity';
import {
  CreatePermissionDto,
  PermissionFilterDto,
} from './permissions.dto';

@Injectable()
export class PermissionsService extends BaseService {
  constructor(
    @InjectRepository(Permission)
    private readonly repo: Repository<Permission>,
  ) {
    super();
  }

  async findAll(
    filter: PermissionFilterDto,
  ): Promise<PaginationResponseDto<Permission>> {
    const query = this.repo
      .createQueryBuilder('p')
      .where('p.deleted_at IS NULL');

    if (filter.resource) {
      query.andWhere('p.resource = :resource', { resource: filter.resource });
    }
    if (filter.action) {
      query.andWhere('p.action = :action', { action: filter.action });
    }
    if (filter.isActive !== undefined) {
      query.andWhere('p.is_active = :isActive', { isActive: filter.isActive });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('p.created_at', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string): Promise<Permission> {
    const permission = await this.repo.findOne({
      where: { id, deletedAt: null },
    });
    if (!permission) {
      throw new NotFoundException(
        transMessage(lang, 'PERMISSIONS.NOT_FOUND'),
      );
    }
    return permission;
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.repo.findOne({ where: { name, deletedAt: null } });
  }

  async findByIds(ids: number[]): Promise<Permission[]> {
    return this.repo.find({ where: { id: In(ids), deletedAt: null } });
  }

  async create(dto: CreatePermissionDto, lang: string): Promise<Permission> {
    const exists = await this.findByName(dto.name);
    if (exists) {
      throw new BadRequestException(
        transMessage(lang, 'PERMISSIONS.ALREADY_EXISTS'),
      );
    }
    const permission = this.repo.create(dto);
    return this.repo.save(permission);
  }

  async update(
    id: number,
    dto: Partial<CreatePermissionDto>,
    lang: string,
  ): Promise<Permission> {
    const permission = await this.findOne(id, lang);

    if (dto.name && dto.name !== permission.name) {
      const exists = await this.findByName(dto.name);
      if (exists) {
        throw new BadRequestException(
          transMessage(lang, 'PERMISSIONS.ALREADY_EXISTS'),
        );
      }
    }

    Object.assign(permission, dto);
    return this.repo.save(permission);
  }

  async softDelete(id: number, lang: string): Promise<void> {
    const permission = await this.findOne(id, lang);
    await this.repo.softDelete(permission.id);
  }

  async bulkUpsert(permissions: CreatePermissionDto[]): Promise<Permission[]> {
    const result: Permission[] = [];
    for (const dto of permissions) {
      const existing = await this.repo.findOne({
        where: { name: dto.name },
        withDeleted: true,
      });
      if (existing) {
        Object.assign(existing, dto);
        existing.deletedAt = null;
        result.push(await this.repo.save(existing));
      } else {
        result.push(await this.repo.save(this.repo.create(dto)));
      }
    }
    return result;
  }
}
