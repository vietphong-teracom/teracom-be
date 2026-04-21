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

@Entity('achievements')
export class Achievement extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'icon', type: 'varchar', length: 500, nullable: true })
  icon: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => AchievementTranslation, (t) => t.achievement, { cascade: true })
  translations: AchievementTranslation[];
}

@Entity('achievement_translations')
@Unique(['achievementId', 'lang'])
export class AchievementTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'achievement_id', type: 'int' })
  achievementId: number;

  @ManyToOne(() => Achievement, (a) => a.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'achievement_id' })
  achievement: Achievement;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'title', type: 'varchar', length: 100 })
  title: string;

  @Column({ name: 'subtitle', type: 'varchar', length: 255 })
  subtitle: string;
}
