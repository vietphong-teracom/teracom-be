import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from '../../base/base.entity';
import { PermissionAction, HttpMethod } from './permissions.enum';

@Entity('permissions')
export class Permission extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'name', type: 'varchar', length: 150, unique: true })
  name: string;

  @Column({ name: 'resource', type: 'varchar', length: 100 })
  resource: string;

  @Column({ name: 'action', type: 'enum', enum: PermissionAction })
  action: PermissionAction;

  @Column({ name: 'http_method', type: 'enum', enum: HttpMethod })
  httpMethod: HttpMethod;

  @Column({ name: 'path_pattern', type: 'varchar', length: 255 })
  pathPattern: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;
}
