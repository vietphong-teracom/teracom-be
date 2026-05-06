import {
  Column,
  CreateDateColumn,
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

@Entity('profile_download_logs')
export class ProfileDownloadLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName: string;

  @Column({ name: 'company_name', type: 'varchar', length: 255, nullable: true })
  companyName: string;

  @Column({ name: 'phone', type: 'varchar', length: 50 })
  phone: string;

  @Column({ name: 'email', type: 'varchar', length: 255 })
  email: string;

  @Column({
    name: 'profile_type',
    type: 'enum',
    enum: CompanyProfileType,
    nullable: true,
  })
  profileType: CompanyProfileType;

  @Column({ name: 'lang', type: 'varchar', length: 5, default: 'vi' })
  lang: string;

  @Column({ name: 'file_url', type: 'varchar', length: 1000, nullable: true })
  fileUrl: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
