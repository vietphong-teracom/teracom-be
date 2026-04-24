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
import { ArticleStatus, ArticleBlockType } from './article.enum';
import { ArticleCategory } from './article-category.entity';
import { ArticleTag } from './article-tag.entity';
import { Site } from '../sites/sites.entity';

@Entity('articles')
export class Article extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'thumbnail', type: 'varchar', length: 500, nullable: true })
  thumbnail: string;

  @Column({ name: 'banner', type: 'varchar', length: 500, nullable: true })
  banner: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT,
  })
  status: ArticleStatus;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured: boolean;

  @OneToMany(() => ArticleTranslation, (t) => t.article, { cascade: true })
  translations: ArticleTranslation[];

  @OneToMany(() => ArticleBlock, (b) => b.article, { cascade: true })
  blocks: ArticleBlock[];

  @ManyToMany(() => ArticleCategory, { eager: false, cascade: false })
  @JoinTable({
    name: 'article_category_map',
    joinColumn: { name: 'article_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  categories: ArticleCategory[];

  @ManyToMany(() => ArticleTag, { eager: false, cascade: false })
  @JoinTable({
    name: 'article_tag_map',
    joinColumn: { name: 'article_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: ArticleTag[];
}

@Entity('article_translations')
@Unique(['articleId', 'lang'])
export class ArticleTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'article_id', type: 'int' })
  articleId: number;

  @ManyToOne(() => Article, (a) => a.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id' })
  article: Article;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'slug', type: 'varchar', length: 255 })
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

@Entity('article_blocks')
@Unique(['articleId', 'lang', 'order'])
export class ArticleBlock {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'article_id', type: 'int' })
  articleId: number;

  @ManyToOne(() => Article, (a) => a.blocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'article_id' })
  article: Article;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({
    name: 'type',
    type: 'enum',
    enum: ArticleBlockType,
    default: ArticleBlockType.RICHTEXT,
  })
  type: ArticleBlockType;

  @Column({ name: 'order', type: 'int' })
  order: number;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'caption', type: 'varchar', length: 500, nullable: true })
  caption: string;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata: Record<string, any>;
}
