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
import { LeadershipStatus } from './leadership.enum';
import { Site } from '../sites/sites.entity';

@Entity('leaderships')
export class Leadership extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'avatar', type: 'varchar', length: 500, nullable: true })
  avatar: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_feature', type: 'boolean', default: false })
  isFeature: boolean;

  @Column({
    name: 'status',
    type: 'enum',
    enum: LeadershipStatus,
    default: LeadershipStatus.ACTIVE,
  })
  status: LeadershipStatus;

  @OneToMany(() => LeadershipTranslation, (t) => t.leadership, { cascade: true })
  translations: LeadershipTranslation[];
}

@Entity('leadership_translations')
@Unique(['leadershipId', 'lang'])
export class LeadershipTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'leadership_id', type: 'int' })
  leadershipId: number;

  @ManyToOne(() => Leadership, (l) => l.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leadership_id' })
  leadership: Leadership;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'position', type: 'varchar', length: 255 })
  position: string;

  @Column({ name: 'message', type: 'text', nullable: true })
  message: string;

  @Column({ name: 'quote', type: 'varchar', length: 500, nullable: true })
  quote: string;
}
