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
import { BannerStatus } from './banners.enum';
import { Site } from '../sites/sites.entity';

@Entity('banners')
export class Banner extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'image', type: 'varchar', length: 500 })
  image: string;

  @Column({ name: 'link', type: 'varchar', length: 500, nullable: true })
  link: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({
    name: 'status',
    type: 'enum',
    enum: BannerStatus,
    default: BannerStatus.ACTIVE,
  })
  status: BannerStatus;

  @OneToMany(() => BannerTranslation, (t) => t.banner, { cascade: true })
  translations: BannerTranslation[];
}

@Entity('banner_translations')
@Unique(['bannerId', 'lang'])
export class BannerTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'banner_id', type: 'int' })
  bannerId: number;

  @ManyToOne(() => Banner, (b) => b.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'banner_id' })
  banner: Banner;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'title', type: 'varchar', length: 500, nullable: true })
  title: string;

  @Column({ name: 'subtitle', type: 'varchar', length: 1000, nullable: true })
  subtitle: string;
}
