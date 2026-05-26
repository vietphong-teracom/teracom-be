import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { BaseService } from '../../shared/base.service';
import { PaginationResponseDto } from '../../base/base.dto';
import { transMessage } from '../../shared/tran-message';
import { RolesService } from '../roles/roles.service';
import { User } from './users.entity';
import {
  AssignRolesDto,
  CreateUserDto,
  UpdateUserDto,
  UserFilterDto,
} from './users.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService extends BaseService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
    private readonly rolesService: RolesService,
  ) {
    super();
  }

  async findAll(filter: UserFilterDto): Promise<PaginationResponseDto<User>> {
    const query = this.repo
      .createQueryBuilder('u')
      .select([
        'u.id', 'u.email', 'u.fullName', 'u.avatar',
        'u.phone', 'u.isActive', 'u.createdAt', 'u.updatedAt',
      ])
      .where('u.deleted_at IS NULL');

    if (filter.search) {
      query.andWhere(
        '(u.full_name ILIKE :search OR u.email ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }
    if (filter.isActive !== undefined) {
      query.andWhere('u.is_active = :isActive', { isActive: filter.isActive });
    }

    query
      .skip(((filter.page ?? 1) - 1) * (filter.limit ?? 10))
      .take(filter.limit ?? 10)
      .orderBy('u.created_at', 'DESC');

    const [data, total] = await query.getManyAndCount();
    return this.paginate(data, total, filter.page, filter.limit);
  }

  async findOne(id: number, lang: string): Promise<User> {
    const user = await this.repo.findOne({
      where: { id, deletedAt: null },
      relations: ['roles', 'roles.permissions'],
    });
    if (!user) {
      throw new NotFoundException(transMessage(lang, 'USERS.NOT_FOUND'));
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email, deletedAt: null }, relations: ['roles', 'roles.permissions'] });
  }

  async validatePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  async create(dto: CreateUserDto, lang: string): Promise<User> {
    const exists = await this.findByEmail(dto.email);
    if (exists) {
      throw new BadRequestException(transMessage(lang, 'USERS.ALREADY_EXISTS'));
    }

    const user = this.repo.create({
      email: dto.email,
      password: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      fullName: dto.fullName,
      phone: dto.phone,
      avatar: dto.avatar,
    });

    if (dto.roleIds?.length) {
      user.roles = await this.rolesService.findByIds(dto.roleIds);
    }

    return this.repo.save(user);
  }

  async update(id: number, dto: UpdateUserDto, lang: string): Promise<User> {
    const user = await this.findOne(id, lang);

    if (dto.email && dto.email !== user.email) {
      const exists = await this.findByEmail(dto.email);
      if (exists) {
        throw new BadRequestException(transMessage(lang, 'USERS.ALREADY_EXISTS'));
      }
    }

    Object.assign(user, dto);
    return this.repo.save(user);
  }

  async softDelete(id: number, lang: string): Promise<void> {
    await this.findOne(id, lang);
    await this.repo.softDelete(id);
  }

  async assignRoles(id: number, dto: AssignRolesDto, lang: string): Promise<User> {
    const user = await this.repo.findOne({
      where: { id, deletedAt: null },
      relations: ['roles'],
    });
    if (!user) throw new NotFoundException(transMessage(lang, 'USERS.NOT_FOUND'));

    const newRoles = await this.rolesService.findByIds(dto.roleIds);
    const existingIds = new Set(user.roles.map((r) => r.id));
    for (const role of newRoles) {
      if (!existingIds.has(role.id)) {
        user.roles.push(role);
      }
    }
    return this.repo.save(user);
  }

  async removeRoles(id: number, dto: AssignRolesDto, lang: string): Promise<User> {
    const user = await this.repo.findOne({
      where: { id, deletedAt: null },
      relations: ['roles'],
    });
    if (!user) throw new NotFoundException(transMessage(lang, 'USERS.NOT_FOUND'));

    const removeSet = new Set(dto.roleIds);
    user.roles = user.roles.filter((r) => !removeSet.has(r.id));
    return this.repo.save(user);
  }
}
