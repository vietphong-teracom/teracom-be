import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../base/base.entity';
import { NewsStatus, NewsBlockType } from './news.enum';
import { NewsCategory } from './news-category.entity';
import { NewsTag } from './news-tag.entity';
import { Site } from '../sites/sites.entity';

@Entity('news')
export class News extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'thumbnail', type: 'varchar', length: 500, nullable: true })
  thumbnail: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: NewsStatus,
    default: NewsStatus.DRAFT,
  })
  status: NewsStatus;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured: boolean;

  @OneToMany(() => NewsTranslation, (t) => t.news, { cascade: true })
  translations: NewsTranslation[];

  @OneToMany(() => NewsBlock, (b) => b.news, { cascade: true })
  blocks: NewsBlock[];

  @ManyToMany(() => NewsCategory, { eager: false, cascade: false })
  @JoinTable({
    name: 'news_category_map',
    joinColumn: { name: 'news_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  categories: NewsCategory[];

  @ManyToMany(() => NewsTag, { eager: false, cascade: false })
  @JoinTable({
    name: 'news_tag_map',
    joinColumn: { name: 'news_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: NewsTag[];
}

@Entity('news_translations')
@Unique(['newsId', 'lang'])
export class NewsTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'news_id', type: 'int' })
  newsId: number;

  @ManyToOne(() => News, (n) => n.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'news_id' })
  news: News;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'slug', type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ name: 'title', type: 'varchar', length: 500 })
  title: string;

  @Column({ name: 'excerpt', type: 'text', nullable: true })
  excerpt: string;

  @Column({ name: 'meta_title', type: 'varchar', length: 70, nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', type: 'varchar', length: 160, nullable: true })
  metaDescription: string;

  @Column({ name: 'meta_keywords', type: 'varchar', length: 500, nullable: true })
  metaKeywords: string;

  @Column({ name: 'og_title', type: 'varchar', length: 70, nullable: true })
  ogTitle: string;

  @Column({ name: 'og_description', type: 'varchar', length: 300, nullable: true })
  ogDescription: string;

  @Column({ name: 'og_image', type: 'varchar', length: 500, nullable: true })
  ogImage: string;

  @Column({ name: 'canonical_url', type: 'varchar', length: 500, nullable: true })
  canonicalUrl: string;
}

@Entity('news_blocks')
@Unique(['newsId', 'lang', 'order'])
export class NewsBlock {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'news_id', type: 'int' })
  newsId: number;

  @ManyToOne(() => News, (n) => n.blocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'news_id' })
  news: News;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({
    name: 'type',
    type: 'enum',
    enum: NewsBlockType,
    default: NewsBlockType.RICHTEXT,
  })
  type: NewsBlockType;

  @Column({ name: 'order', type: 'int' })
  order: number;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'caption', type: 'varchar', length: 500, nullable: true })
  caption: string;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata: Record<string, any>;
}
