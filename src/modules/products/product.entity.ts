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

// ─── Product (page config) ────────────────────────────────────────────────────

@Entity('products')
export class Product extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'banner_image_url', type: 'varchar', length: 500, nullable: true })
  bannerImageUrl: string;

  @Column({ name: 'banner_button_link', type: 'varchar', length: 500, nullable: true })
  bannerButtonLink: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => ProductTranslation, (t) => t.product, { cascade: true })
  translations: ProductTranslation[];

  @OneToMany(() => ProductChallenge, (c) => c.product, { cascade: true })
  challenges: ProductChallenge[];

  @OneToMany(() => ProductSolution, (s) => s.product, { cascade: true })
  solutions: ProductSolution[];

  @OneToMany(() => ProductValue, (v) => v.product, { cascade: true })
  values: ProductValue[];
}

// ─── ProductTranslation ────────────────────────────────────────────────────────

@Entity('product_translations')
@Unique(['productId', 'lang'])
export class ProductTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @ManyToOne(() => Product, (p) => p.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'banner_title', type: 'varchar', length: 500, nullable: true })
  bannerTitle: string;

  @Column({ name: 'banner_subtitle', type: 'varchar', length: 500, nullable: true })
  bannerSubtitle: string;

  @Column({ name: 'banner_button_text', type: 'varchar', length: 255, nullable: true })
  bannerButtonText: string;

  @Column({ name: 'intro_title', type: 'varchar', length: 500, nullable: true })
  introTitle: string;

  @Column({ name: 'intro_content', type: 'text', nullable: true })
  introContent: string;

  @Column({ name: 'intro_images', type: 'jsonb', nullable: true })
  introImages: Array<{ url: string; alt: string }>;

  @Column({ name: 'challenges_section_title', type: 'varchar', length: 500, nullable: true })
  challengesSectionTitle: string;

  @Column({ name: 'solutions_section_title', type: 'varchar', length: 500, nullable: true })
  solutionsSectionTitle: string;

  @Column({ name: 'values_section_title', type: 'varchar', length: 500, nullable: true })
  valuesSectionTitle: string;
}

// ─── ProductChallenge ──────────────────────────────────────────────────────────

@Entity('product_challenges')
export class ProductChallenge extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @ManyToOne(() => Product, (p) => p.challenges, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'icon_url', type: 'varchar', length: 500, nullable: true })
  iconUrl: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ProductChallengeTranslation, (t) => t.challenge, { cascade: true })
  translations: ProductChallengeTranslation[];
}

// ─── ProductChallengeTranslation ───────────────────────────────────────────────

@Entity('product_challenge_translations')
@Unique(['challengeId', 'lang'])
export class ProductChallengeTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'challenge_id', type: 'int' })
  challengeId: number;

  @ManyToOne(() => ProductChallenge, (c) => c.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'challenge_id' })
  challenge: ProductChallenge;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'title', type: 'varchar', length: 500, nullable: true })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;
}

// ─── ProductSolution ───────────────────────────────────────────────────────────

@Entity('product_solutions')
export class ProductSolution extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @ManyToOne(() => Product, (p) => p.solutions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  @Column({ name: 'image_position', type: 'varchar', length: 10, default: 'left' })
  imagePosition: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ProductSolutionTranslation, (t) => t.solution, { cascade: true })
  translations: ProductSolutionTranslation[];
}

// ─── ProductSolutionTranslation ────────────────────────────────────────────────

@Entity('product_solution_translations')
@Unique(['solutionId', 'lang'])
export class ProductSolutionTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'solution_id', type: 'int' })
  solutionId: number;

  @ManyToOne(() => ProductSolution, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'solution_id' })
  solution: ProductSolution;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'title', type: 'varchar', length: 500, nullable: true })
  title: string;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;
}

// ─── ProductValue ──────────────────────────────────────────────────────────────

@Entity('product_values')
export class ProductValue extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id', type: 'int' })
  productId: number;

  @ManyToOne(() => Product, (p) => p.values, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ProductValueTranslation, (t) => t.value, { cascade: true })
  translations: ProductValueTranslation[];
}

// ─── ProductValueTranslation ───────────────────────────────────────────────────

@Entity('product_value_translations')
@Unique(['valueId', 'lang'])
export class ProductValueTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'value_id', type: 'int' })
  valueId: number;

  @ManyToOne(() => ProductValue, (v) => v.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'value_id' })
  value: ProductValue;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'title', type: 'varchar', length: 500, nullable: true })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;
}
