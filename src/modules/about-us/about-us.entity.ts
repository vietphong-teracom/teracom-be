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
import { AboutSectionImage, AboutSectionItem } from './about-us.interface';

@Entity('about_sections')
export class AboutSection extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'section_key', type: 'varchar', length: 100 })
  sectionKey: string;

  @Column({ name: 'image', type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ name: 'images', type: 'jsonb', nullable: true })
  images: AboutSectionImage[];

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => AboutSectionTranslation, (t) => t.section, { cascade: true })
  translations: AboutSectionTranslation[];
}

@Entity('about_section_translations')
@Unique(['sectionId', 'lang'])
export class AboutSectionTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'section_id', type: 'int' })
  sectionId: number;

  @ManyToOne(() => AboutSection, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: AboutSection;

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

  @Column({ name: 'items', type: 'jsonb', nullable: true })
  items: AboutSectionItem[];
}
