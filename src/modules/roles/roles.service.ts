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
import { PermissionsService } from '../permissions/permissions.service';
import { Role } from './roles.entity';
import {
  AssignPermissionsDto,
  CreateRoleDto,
  RoleFilterDto,
} from './roles.dto';

@Injectable()
export class RolesService extends BaseService {
  constructor(
    @InjectRepository(Role)
    private readonly repo: Repository<Role>,
    private readonly permissionsService: PermissionsService,
  ) {
    super();
  }

  async findAll(filter: RoleFilterDto): Promise<PaginationResponseDto<Role>> {
    const query = this.repo
      .createQueryBuilder('r')
      .where('r.deleted_at IS NULL');

    if (filter.search) {
      query.andWhere(
        '(r.name ILIKE :search OR r.display_name ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('r.created_at', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string): Promise<Role> {
    const role = await this.repo.findOne({
      where: { id, deletedAt: null },
      relations: ['permissions'],
    });
    if (!role) {
      throw new NotFoundException(transMessage(lang, 'ROLES.NOT_FOUND'));
    }
    return role;
  }

  async findByName(name: string): Promise<Role | null> {
    return this.repo.findOne({ where: { name, deletedAt: null } });
  }

  async findByNames(names: string[]): Promise<Role[]> {
    return this.repo
      .createQueryBuilder('r')
      .where('r.name IN (:...names)', { names })
      .andWhere('r.deleted_at IS NULL')
      .getMany();
  }

  async findByIds(ids: number[]): Promise<Role[]> {
    if (!ids?.length) return [];
    return this.repo
      .createQueryBuilder('r')
      .where('r.id IN (:...ids)', { ids })
      .andWhere('r.deleted_at IS NULL')
      .getMany();
  }

  async create(dto: CreateRoleDto, lang: string): Promise<Role> {
    const exists = await this.findByName(dto.name);
    if (exists) {
      throw new BadRequestException(
        transMessage(lang, 'ROLES.NAME_ALREADY_EXISTS'),
      );
    }
    const role = this.repo.create(dto);
    return this.repo.save(role);
  }

  async update(id: number, dto: Partial<CreateRoleDto>, lang: string): Promise<Role> {
    const role = await this.findOne(id, lang);

    if (dto.name && dto.name !== role.name) {
      const exists = await this.findByName(dto.name);
      if (exists) {
        throw new BadRequestException(
          transMessage(lang, 'ROLES.NAME_ALREADY_EXISTS'),
        );
      }
    }

    Object.assign(role, dto);
    return this.repo.save(role);
  }

  async softDelete(id: number, lang: string): Promise<void> {
    const role = await this.findOne(id, lang);
    if (role.isSystem) {
      throw new BadRequestException(
        transMessage(lang, 'ROLES.SYSTEM_ROLE_PROTECTED'),
      );
    }
    await this.repo.softDelete(role.id);
  }

  async getPermissions(id: number, lang: string) {
    const role = await this.findOne(id, lang);
    return role.permissions;
  }

  async assignPermissions(
    id: number,
    dto: AssignPermissionsDto,
    lang: string,
  ): Promise<Role> {
    const role = await this.findOne(id, lang);
    const permissions = await this.permissionsService.findByIds(dto.permissionIds);
    const existingIds = new Set(role.permissions.map((p) => p.id));
    for (const perm of permissions) {
      if (!existingIds.has(perm.id)) {
        role.permissions.push(perm);
      }
    }
    return this.repo.save(role);
  }

  async removePermissions(
    id: number,
    dto: AssignPermissionsDto,
    lang: string,
  ): Promise<Role> {
    const role = await this.findOne(id, lang);
    const removeSet = new Set(dto.permissionIds);
    role.permissions = role.permissions.filter((p) => !removeSet.has(p.id));
    return this.repo.save(role);
  }

}
