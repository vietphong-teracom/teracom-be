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

  @Column({ name: 'image', type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ name: 'images', type: 'jsonb', nullable: true })
  images: string[];

  @ManyToOne(() => Product, (p) => p.sections, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @OneToMany(() => ProductSectionTranslation, (t) => t.section, { cascade: true })
  translations: ProductSectionTranslation[];

  @OneToMany(() => ProductSectionItem, (i) => i.section, { cascade: true })
  items: ProductSectionItem[];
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

  @Column({ name: 'heading', type: 'varchar', length: 255, nullable: true })
  heading: string;

  @Column({ name: 'subheading', type: 'varchar', length: 500, nullable: true })
  subheading: string;

  @Column({ name: 'body', type: 'text', nullable: true })
  body: string;

  @Column({ name: 'cta_label', type: 'varchar', length: 100, nullable: true })
  ctaLabel: string;

  @Column({ name: 'cta_url', type: 'varchar', length: 500, nullable: true })
  ctaUrl: string;

  @Column({ name: 'panel_heading', type: 'varchar', length: 255, nullable: true })
  panelHeading: string;

  @ManyToOne(() => ProductSection, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: ProductSection;
}

@Entity('product_section_items')
export class ProductSectionItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'section_id', type: 'int' })
  sectionId: number;

  @Column({ name: 'type', type: 'varchar', length: 20, default: 'bullet' })
  type: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'icon', type: 'varchar', length: 500, nullable: true })
  icon: string;

  @Column({ name: 'stat_value', type: 'varchar', length: 50, nullable: true })
  statValue: string;

  @Column({ name: 'stat_prefix', type: 'varchar', length: 20, nullable: true })
  statPrefix: string;

  @Column({ name: 'url', type: 'varchar', length: 500, nullable: true })
  url: string;

  @Column({ name: 'group_key', type: 'varchar', length: 100, nullable: true })
  groupKey: string;

  @ManyToOne(() => ProductSection, (s) => s.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: ProductSection;

  @OneToMany(() => ProductSectionItemTranslation, (t) => t.item, { cascade: true })
  translations: ProductSectionItemTranslation[];
}

@Entity('product_section_item_translations')
@Unique(['itemId', 'lang'])
export class ProductSectionItemTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'heading', type: 'varchar', length: 255, nullable: true })
  heading: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'label', type: 'varchar', length: 100, nullable: true })
  label: string;

  @Column({ name: 'group_label', type: 'varchar', length: 100, nullable: true })
  groupLabel: string;

  @ManyToOne(() => ProductSectionItem, (i) => i.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'item_id' })
  item: ProductSectionItem;
}
