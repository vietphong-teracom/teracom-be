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

@Entity('home_sections')
@Unique(['siteId', 'sectionKey'])
export class PageSection extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'section_key', type: 'varchar', length: 100 })
  sectionKey: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'image', type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ name: 'background_color', type: 'varchar', length: 7, nullable: true })
  backgroundColor: string | null;

  @Column({ name: 'images', type: 'jsonb', nullable: true })
  images: string[];

  @OneToMany(() => PageSectionTranslation, (t) => t.section, { cascade: true })
  translations: PageSectionTranslation[];
}

@Entity('home_section_translations')
@Unique(['sectionId', 'lang'])
export class PageSectionTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'section_id', type: 'int' })
  sectionId: number;

  @ManyToOne(() => PageSection, (s) => s.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'section_id' })
  section: PageSection;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'tag', type: 'varchar', length: 100 })
  tag: string;

  @Column({ name: 'heading', type: 'varchar', length: 255 })
  heading: string;

  @Column({ name: 'subheading', type: 'varchar', length: 500, nullable: true })
  subheading: string;

  @Column({ name: 'content', type: 'text', nullable: true })
  content: string;

  @Column({ name: 'items', type: 'jsonb', nullable: true })
  items: {
    id?: string;
    group?: string;
    icon?: string;
    image?: string;
    href?: string;
    title?: string;
    description?: string;
    value?: string;
  }[];
}
