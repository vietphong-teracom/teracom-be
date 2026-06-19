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
import { SolutionStatus } from './solutions.enum';
import { SolutionBlockItem } from './solutions.interface';

@Entity('solution_groups')
export class SolutionGroup extends BaseEntity {
  @PrimaryGeneratedColumn('increment') id: number;
  @Column({ name: 'site_id', type: 'int' }) siteId: number;
  @ManyToOne(() => Site) @JoinColumn({ name: 'site_id' }) site: Site;
  @Column({ type: 'varchar', length: 255 }) slug: string;
  @Column({ type: 'varchar', length: 500, nullable: true }) icon: string;
  @Column({ type: 'int', default: 0 }) order: number;
  @OneToMany(() => SolutionGroupTranslation, (t) => t.group, { cascade: true })
  translations: SolutionGroupTranslation[];
  @OneToMany(() => Solution, (s) => s.group) solutions: Solution[];
}

@Entity('solution_group_translations')
@Unique(['groupId', 'lang'])
export class SolutionGroupTranslation {
  @PrimaryGeneratedColumn('increment') id: number;
  @Column({ name: 'group_id', type: 'int' }) groupId: number;
  @ManyToOne(() => SolutionGroup, (g) => g.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group: SolutionGroup;
  @Column({ type: 'varchar', length: 5 }) lang: string;
  @Column({ type: 'varchar', length: 255 }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
}

@Entity('solutions')
export class Solution extends BaseEntity {
  @PrimaryGeneratedColumn('increment') id: number;
  @Column({ name: 'site_id', type: 'int' }) siteId: number;
  @ManyToOne(() => Site) @JoinColumn({ name: 'site_id' }) site: Site;
  @Column({ name: 'group_id', type: 'int' }) groupId: number;
  @ManyToOne(() => SolutionGroup, (g) => g.solutions)
  @JoinColumn({ name: 'group_id' })
  group: SolutionGroup;
  @Column({ type: 'varchar', length: 255 }) slug: string;
  @Column({ type: 'varchar', length: 500, nullable: true }) thumbnail: string;
  @Column({ type: 'varchar', length: 500, nullable: true }) icon: string;
  @Column({ type: 'int', default: 0 }) order: number;
  @Column({ type: 'enum', enum: SolutionStatus, default: SolutionStatus.DRAFT })
  status: SolutionStatus;
  @OneToMany(() => SolutionTranslation, (t) => t.solution, { cascade: true })
  translations: SolutionTranslation[];
  @OneToMany(() => SolutionBlock, (b) => b.solution, { cascade: true })
  blocks: SolutionBlock[];
}

@Entity('solution_translations')
@Unique(['solutionId', 'lang'])
export class SolutionTranslation {
  @PrimaryGeneratedColumn('increment') id: number;
  @Column({ name: 'solution_id', type: 'int' }) solutionId: number;
  @ManyToOne(() => Solution, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'solution_id' })
  solution: Solution;
  @Column({ type: 'varchar', length: 5 }) lang: string;
  @Column({ type: 'varchar', length: 255 }) name: string;
  @Column({ name: 'short_description', type: 'varchar', length: 500, nullable: true })
  shortDescription: string;
  @Column({ name: 'meta_title', type: 'varchar', length: 70, nullable: true }) metaTitle: string;
  @Column({ name: 'meta_description', type: 'varchar', length: 160, nullable: true })
  metaDescription: string;
}

@Entity('solution_blocks')
@Unique(['solutionId', 'blockKey'])
export class SolutionBlock {
  @PrimaryGeneratedColumn('increment') id: number;
  @Column({ name: 'solution_id', type: 'int' }) solutionId: number;
  @ManyToOne(() => Solution, (s) => s.blocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'solution_id' })
  solution: Solution;
  @Column({ name: 'block_key', type: 'varchar', length: 100 }) blockKey: string;
  @Column({ type: 'int', default: 0 }) order: number;
  @Column({ name: 'is_active', type: 'boolean', default: true }) isActive: boolean;
  @Column({ type: 'varchar', length: 500, nullable: true }) image: string;
  @Column({ type: 'jsonb', nullable: true }) images: string[];
  @Column({ type: 'varchar', length: 500, nullable: true }) video: string;
  @OneToMany(() => SolutionBlockTranslation, (t) => t.block, { cascade: true })
  translations: SolutionBlockTranslation[];
}

@Entity('solution_block_translations')
@Unique(['blockId', 'lang'])
export class SolutionBlockTranslation {
  @PrimaryGeneratedColumn('increment') id: number;
  @Column({ name: 'block_id', type: 'int' }) blockId: number;
  @ManyToOne(() => SolutionBlock, (b) => b.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'block_id' })
  block: SolutionBlock;
  @Column({ type: 'varchar', length: 5 }) lang: string;
  @Column({ type: 'varchar', length: 100, nullable: true }) tag: string;
  @Column({ type: 'varchar', length: 255, nullable: true }) title: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ type: 'text', nullable: true }) content: string;
  @Column({ name: 'cta_label', type: 'varchar', length: 100, nullable: true }) ctaLabel: string;
  @Column({ name: 'cta_url', type: 'varchar', length: 500, nullable: true }) ctaUrl: string;
  @Column({ type: 'jsonb', nullable: true, default: [] }) items: SolutionBlockItem[];
}
