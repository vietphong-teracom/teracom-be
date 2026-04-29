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

@Entity('article_categories')
export class ArticleCategory extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'icon', type: 'varchar', length: 500, nullable: true })
  icon: string;

  @Column({ name: 'banner', type: 'varchar', length: 500, nullable: true })
  banner: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ArticleCategoryTranslation, (t) => t.category, { cascade: true })
  translations: ArticleCategoryTranslation[];
}

@Entity('article_category_translations')
@Unique(['categoryId', 'lang'])
export class ArticleCategoryTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'category_id', type: 'int' })
  categoryId: number;

  @ManyToOne(() => ArticleCategory, (c) => c.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' })
  category: ArticleCategory;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'slug', type: 'varchar' })
  slug: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'meta_title', type: 'varchar', length: 70, nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', type: 'varchar', length: 500, nullable: true })
  metaDescription: string;
}
