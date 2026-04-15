import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './users.entity';

/**
 * Provides permission/role lookups for the auth layer.
 * Queries from the User side to avoid circular entity relations.
 */
@Injectable()
export class PermissionCheckerService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getPermissionNames(userId: number): Promise<string[]> {
    const user = await this.userRepo.findOne({
      where: { id: userId, deletedAt: null },
      relations: ['roles', 'roles.permissions'],
    });
    if (!user) return [];

    const names = new Set<string>();
    for (const role of user.roles ?? []) {
      for (const perm of role.permissions ?? []) {
        if (perm.isActive && !perm.deletedAt) {
          names.add(perm.name);
        }
      }
    }
    return Array.from(names);
  }

  async getRoleNames(userId: number): Promise<string[]> {
    const user = await this.userRepo.findOne({
      where: { id: userId, deletedAt: null },
      relations: ['roles'],
    });
    return (user?.roles ?? [])
      .filter((r) => !r.deletedAt)
      .map((r) => r.name);
  }

  async getUserIdsForRole(roleId: number): Promise<number[]> {
    const users = await this.userRepo
      .createQueryBuilder('u')
      .innerJoin('u.roles', 'r', 'r.id = :roleId AND r.deleted_at IS NULL', { roleId })
      .select('u.id')
      .where('u.deleted_at IS NULL')
      .getMany();

    return users.map((u) => u.id);
  }
}
