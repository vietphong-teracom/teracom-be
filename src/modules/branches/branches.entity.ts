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

@Entity('branches')
export class Branch extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'site_id', type: 'int' })
  siteId: number;

  @ManyToOne(() => Site)
  @JoinColumn({ name: 'site_id' })
  site: Site;

  /** Mã quốc gia / khu vực — dùng để group trên FE: 'vi', 'ja', ... */
  @Column({ name: 'country', type: 'varchar', length: 10 })
  country: string;

  /** Năm/tháng thành lập, lưu dạng chuỗi để linh hoạt: '12/2019', '3/2025' */
  @Column({ name: 'founded_at', type: 'varchar', length: 20, nullable: true })
  foundedAt: string;

  @Column({ name: 'employee_count', type: 'int', nullable: true })
  employeeCount: number;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => BranchTranslation, (t) => t.branch, { cascade: true })
  translations: BranchTranslation[];
}

@Entity('branch_translations')
@Unique(['branchId', 'lang'])
export class BranchTranslation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'branch_id', type: 'int' })
  branchId: number;

  @ManyToOne(() => Branch, (b) => b.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'branch_id' })
  branch: Branch;

  @Column({ name: 'lang', type: 'varchar', length: 5 })
  lang: string;

  /** Tên công ty / chi nhánh */
  @Column({ name: 'name', type: 'varchar', length: 255, nullable: true })
  name: string;

  /** Địa chỉ trụ sở chính */
  @Column({ name: 'address', type: 'varchar', length: 500, nullable: true })
  address: string;

  /** Tên CEO / Tổng giám đốc */
  @Column({ name: 'ceo_name', type: 'varchar', length: 255, nullable: true })
  ceoName: string;

  /** Lĩnh vực hoạt động (đoạn text dài) */
  @Column({ name: 'business_areas', type: 'text', nullable: true })
  businessAreas: string;

  /** Địa chỉ chi nhánh con (nếu có) */
  @Column({ name: 'sub_branch', type: 'varchar', length: 500, nullable: true })
  subBranch: string;
}
