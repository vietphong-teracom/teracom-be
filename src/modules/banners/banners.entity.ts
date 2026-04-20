import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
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

  @Column({ name: 'title', type: 'varchar', length: 500, nullable: true })
  title: string;

  @Column({ name: 'subtitle', type: 'varchar', length: 1000, nullable: true })
  subtitle: string;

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
}
