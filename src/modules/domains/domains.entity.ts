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
import { DomainStatus } from './domains.enum';
import { Site } from '../sites/sites.entity';

@Entity('domains')
export class Domain extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'image', type: 'varchar', length: 500, nullable: true })
  image: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({
    name: 'status',
    type: 'enum',
    enum: DomainStatus,
    default: DomainStatus.ACTIVE,
  })
  status: DomainStatus;

  @OneToMany(() => DomainTranslation, (t) => t.domain, { cascade: true })
  translations: DomainTranslation[];
}

@Entity('domain_translations')
@Unique(['domainId', 'lang'])
export class DomainTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'domain_id', type: 'int' })
  domainId: number;

  @ManyToOne(() => Domain, (d) => d.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;
}
