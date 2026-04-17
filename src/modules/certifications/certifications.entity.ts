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

// ─── Category ─────────────────────────────────────────────────────────────────

@Entity('certification_categories')
export class CertificationCategory extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => CertificationCategoryTranslation, (t) => t.category, { cascade: true })
  translations: CertificationCategoryTranslation[];

  @OneToMany(() => Certification, (c) => c.category)
  certifications: Certification[];
}

@Entity('certification_category_translations')
@Unique(['categoryId', 'lang'])
export class CertificationCategoryTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'category_id', type: 'int' })
  categoryId: number;

  @ManyToOne(() => CertificationCategory, (c) => c.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' })
  category: CertificationCategory;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;
}

// ─── Certification ────────────────────────────────────────────────────────────

@Entity('certifications')
export class Certification extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'category_id', type: 'int' })
  categoryId: number;

  @ManyToOne(() => CertificationCategory, (c) => c.certifications)
  @JoinColumn({ name: 'category_id' })
  category: CertificationCategory;

  @Column({ name: 'logo', type: 'varchar', length: 500, nullable: true })
  logo: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => CertificationTranslation, (t) => t.certification, { cascade: true })
  translations: CertificationTranslation[];
}

@Entity('certification_translations')
@Unique(['certificationId', 'lang'])
export class CertificationTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'certification_id', type: 'int' })
  certificationId: number;

  @ManyToOne(() => Certification, (c) => c.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'certification_id' })
  certification: Certification;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;
}
