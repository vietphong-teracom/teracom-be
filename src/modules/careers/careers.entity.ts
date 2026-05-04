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
import { ApplicationStatus, CareerBlockType, CareerStatus, JobType } from './careers.enum';
import { CareerCategory } from './career-category.entity';
import { Site } from '../sites/sites.entity';

// ─── Career (Job Position) ────────────────────────────────────────────────────

@Entity('careers')
export class Career extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'category_id', type: 'int', nullable: true })
  categoryId: number;

  @ManyToOne(() => CareerCategory, { nullable: true, eager: false })
  @JoinColumn({ name: 'category_id' })
  category: CareerCategory;

  @Column({
    name: 'status',
    type: 'enum',
    enum: CareerStatus,
    default: CareerStatus.ACTIVE,
  })
  status: CareerStatus;

  @Column({
    name: 'job_type',
    type: 'enum',
    enum: JobType,
    default: JobType.FULL_TIME,
  })
  jobType: JobType;

  @Column({ name: 'salary_min', type: 'int', nullable: true })
  salaryMin: number;

  @Column({ name: 'salary_max', type: 'int', nullable: true })
  salaryMax: number;

  @Column({ name: 'salary_currency', type: 'varchar', length: 10, default: 'USD' })
  salaryCurrency: string;

  @Column({ name: 'openings', type: 'int', default: 1 })
  openings: number;

  @Column({ name: 'deadline', type: 'date', nullable: true })
  deadline: Date;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured: boolean;

  @OneToMany(() => CareerTranslation, (t) => t.career, { cascade: true })
  translations: CareerTranslation[];

  @OneToMany(() => CareerBlock, (b) => b.career, { cascade: true })
  blocks: CareerBlock[];

  @OneToMany(() => JobApplication, (a) => a.career)
  applications: JobApplication[];
}

// ─── Career Translation ───────────────────────────────────────────────────────

@Entity('career_translations')
@Unique(['careerId', 'lang'])
export class CareerTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'career_id', type: 'int' })
  careerId: number;

  @ManyToOne(() => Career, (c) => c.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'career_id' })
  career: Career;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'slug', type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ name: 'title', type: 'varchar', length: 500 })
  title: string;

  @Column({ name: 'location', type: 'varchar', length: 255, nullable: true })
  location: string;

  @Column({ name: 'meta_title', type: 'varchar', length: 70, nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', type: 'varchar', length: 160, nullable: true })
  metaDescription: string;

  @Column({ name: 'meta_keywords', type: 'varchar', length: 500, nullable: true })
  metaKeywords: string;
}

// ─── Career Block ─────────────────────────────────────────────────────────────

@Entity('career_blocks')
@Unique(['careerId', 'lang', 'order'])
export class CareerBlock {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'career_id', type: 'int' })
  careerId: number;

  @ManyToOne(() => Career, (c) => c.blocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'career_id' })
  career: Career;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'type', type: 'enum', enum: CareerBlockType, default: CareerBlockType.RICHTEXT })
  type: CareerBlockType;

  @Column({ name: 'order', type: 'int' })
  order: number;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'caption', type: 'varchar', length: 500, nullable: true })
  caption: string;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata: Record<string, any>;
}

// ─── Job Application ──────────────────────────────────────────────────────────

@Entity('job_applications')
export class JobApplication extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'career_id', type: 'int', nullable: true })
  careerId: number;

  @ManyToOne(() => Career, (c) => c.applications, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'career_id' })
  career: Career;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName: string;

  @Column({ name: 'email', type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'phone', type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ name: 'profile_link', type: 'varchar', length: 500, nullable: true })
  profileLink: string;

  @Column({ name: 'message', type: 'text', nullable: true })
  message: string;

  @Column({ name: 'cv_file_key', type: 'varchar', length: 500, nullable: true })
  cvFileKey: string;

  @Column({ name: 'cv_file_url', type: 'varchar', length: 1000, nullable: true })
  cvFileUrl: string;

  @Column({ name: 'cv_file_name', type: 'varchar', length: 255, nullable: true })
  cvFileName: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDING,
  })
  status: ApplicationStatus;

  @Column({ name: 'note', type: 'text', nullable: true })
  note: string;
}
