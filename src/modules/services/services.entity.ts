import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../base/base.entity';
import { Site } from '../sites/sites.entity';
import { ServiceStatus } from './services.enum';
import { ServiceBlockItem } from './services.interface';

@Entity('service_groups')
export class ServiceGroup extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'slug', type: 'varchar', length: 255 })
  slug: string;

  @Column({ name: 'icon', type: 'varchar', length: 500, nullable: true })
  icon: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ServiceGroupTranslation, (t) => t.group, { cascade: true })
  translations: ServiceGroupTranslation[];

  @OneToMany(() => Service, (s) => s.group)
  services: Service[];
}

@Entity('service_group_translations')
@Unique(['groupId', 'lang'])
export class ServiceGroupTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'group_id', type: 'int' })
  groupId: number;

  @ManyToOne(() => ServiceGroup, (g) => g.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: ServiceGroup;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;
}

@Entity('services')
export class Service extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'group_id', type: 'int', nullable: true })
  groupId: number | null;

  @ManyToOne(() => ServiceGroup, (g) => g.services)
  @JoinColumn({ name: 'group_id' })
  group: ServiceGroup;

  @Column({ name: 'slug', type: 'varchar', length: 255 })
  slug: string;

  @Column({ name: 'thumbnail', type: 'varchar', length: 500, nullable: true })
  thumbnail: string;

  @Column({ name: 'icon', type: 'varchar', length: 500, nullable: true })
  icon: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({
    name: 'status',
    type: 'enum',
    enum: ServiceStatus,
    default: ServiceStatus.DRAFT,
  })
  status: ServiceStatus;

  @OneToMany(() => ServiceTranslation, (t) => t.service, { cascade: true })
  translations: ServiceTranslation[];

  @OneToMany(() => ServiceBlock, (b) => b.service, { cascade: true })
  blocks: ServiceBlock[];
}

@Entity('service_translations')
@Unique(['serviceId', 'lang'])
export class ServiceTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'service_id', type: 'int' })
  serviceId: number;

  @ManyToOne(() => Service, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'short_description', type: 'varchar', length: 500, nullable: true })
  shortDescription: string;

  @Column({ name: 'meta_title', type: 'varchar', length: 70, nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', type: 'varchar', length: 160, nullable: true })
  metaDescription: string;
}

@Entity('service_blocks')
export class ServiceBlock {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'service_id', type: 'int' })
  serviceId: number;

  @ManyToOne(() => Service, (s) => s.blocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column({ name: 'block_key', type: 'varchar', length: 100 })
  blockKey: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'image', type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ name: 'images', type: 'jsonb', nullable: true })
  images: string[];

  @Column({ name: 'video', type: 'varchar', length: 500, nullable: true })
  video: string;

  @OneToMany(() => ServiceBlockTranslation, (t) => t.block, { cascade: true })
  translations: ServiceBlockTranslation[];
}

@Entity('service_block_translations')
@Unique(['blockId', 'lang'])
export class ServiceBlockTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'block_id', type: 'int' })
  blockId: number;

  @ManyToOne(() => ServiceBlock, (b) => b.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'block_id' })
  block: ServiceBlock;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'tag', type: 'varchar', length: 100, nullable: true })
  tag: string;

  @Column({ name: 'title', type: 'varchar', length: 255, nullable: true })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'cta_label', type: 'varchar', length: 100, nullable: true })
  ctaLabel: string;

  @Column({ name: 'cta_url', type: 'varchar', length: 500, nullable: true })
  ctaUrl: string;

  @Column({ name: 'items', type: 'jsonb', nullable: true, default: [] })
  items: ServiceBlockItem[];
}
