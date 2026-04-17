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

@Entity('career_categories')
export class CareerCategory extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => CareerCategoryTranslation, (t) => t.category, { cascade: true })
  translations: CareerCategoryTranslation[];
}

@Entity('career_category_translations')
@Unique(['categoryId', 'lang'])
export class CareerCategoryTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'category_id', type: 'int' })
  categoryId: number;

  @ManyToOne(() => CareerCategory, (c) => c.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' })
  category: CareerCategory;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'slug', type: 'varchar', unique: true })
  slug: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;
}
