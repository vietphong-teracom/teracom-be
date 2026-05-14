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
import { ProductStatus } from './product.enum';
import { GenericItem } from './product.interface';

@Entity('products')
export class Product extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @Column({ name: 'slug', type: 'varchar', length: 255 })
  slug: string;

  @Column({ name: 'thumbnail', type: 'varchar', length: 500, nullable: true })
  thumbnail: string;

  @Column({ name: 'images', type: 'jsonb', nullable: true, default: [] })
  images: string[];

  @Column({ name: 'is_home_active', type: 'boolean', default: true })
  isHomeActive: boolean;

  @Column({
    name: 'status',
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.DRAFT,
  })
  status: ProductStatus;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ProductTranslation, (t) => t.product, { cascade: true })
  translations: ProductTranslation[];

  @OneToMany(() => ProductSection, (s) => s.product, { cascade: true })
  sections: ProductSection[];
}

@Entity('product_translations')
@Unique(['productId', 'lang'])
export class ProductTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'meta_title', type: 'varchar', length: 70, nullable: true })
  metaTitle: string;

  @Column({ name: 'meta_description', type: 'varchar', length: 160, nullable: true })
  metaDescription: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'link', type: 'varchar', length: 500, nullable: true })
  link: string;

  @ManyToOne(() => Product, (p) => p.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}

@Entity('product_sections')
export class ProductSection {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @Column({ name: 'key', type: 'varchar', length: 100 })
  key: string;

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

  @ManyToOne(() => Product, (p) => p.sections, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @OneToMany(() => ProductSectionTranslation, (t) => t.section, { cascade: true })
  translations: ProductSectionTranslation[];
}

@Entity('product_section_translations')
@Unique(['sectionId', 'lang'])
export class ProductSectionTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'section_id', type: 'int' })
  sectionId: number;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'tag', type: 'varchar', length: 100, nullable: true })
  tag: string;

  @Column({ name: 'title', type: 'varchar', length: 255, nullable: true })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'cta_label', type: 'varchar', length: 100, nullable: true })
  ctaLabel: string;

  @Column({ name: 'cta_url', type: 'varchar', length: 500, nullable: true })
  ctaUrl: string;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'items', type: 'jsonb', nullable: true, default: [] })
  items: GenericItem[];

  @ManyToOne(() => ProductSection, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: ProductSection;
}
