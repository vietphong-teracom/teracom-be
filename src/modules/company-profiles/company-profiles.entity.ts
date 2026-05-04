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
import { CompanyProfileType } from './company-profiles.enum';

@Entity('company_profiles')
export class CompanyProfile extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({
    name: 'type',
    type: 'enum',
    enum: CompanyProfileType,
    default: CompanyProfileType.COMPANY,
  })
  type: CompanyProfileType;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => CompanyProfileTranslation, (t) => t.companyProfile, {
    cascade: true,
  })
  translations: CompanyProfileTranslation[];
}

@Entity('company_profile_translations')
@Unique(['companyProfileId', 'lang'])
export class CompanyProfileTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'company_profile_id', type: 'int' })
  companyProfileId: number;

  @ManyToOne(() => CompanyProfile, (p) => p.translations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'company_profile_id' })
  companyProfile: CompanyProfile;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  @Column({ name: 'label', type: 'varchar', length: 255, nullable: true })
  label: string;

  @Column({ name: 'file_url', type: 'varchar', length: 1000, nullable: true })
  fileUrl: string;
}
