import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../base/base.entity';
import { User } from '../users/users.entity';

// ─── Site ─────────────────────────────────────────────────────────────────────

@Entity('sites')
export class Site extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'slug', type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ name: 'domain', type: 'varchar', length: 255, nullable: true })
  domain: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'config', type: 'jsonb', nullable: true })
  config: Record<string, any>;
}

// ─── UserSite ─────────────────────────────────────────────────────────────────

@Entity('user_sites')
@Unique(['userId', 'siteId'])
export class UserSite {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
