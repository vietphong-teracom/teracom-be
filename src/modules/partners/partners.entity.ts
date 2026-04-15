import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from '../../base/base.entity';
import { PartnerStatus } from './partners.enum';

@Entity('partners')
export class Partner extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'logo', type: 'varchar', length: 500 })
  logo: string;

  @Column({ name: 'website', type: 'varchar', length: 500, nullable: true })
  website: string;

  @Column({ name: 'order', type: 'int', default: 0 })
  order: number;

  @Column({
    name: 'status',
    type: 'enum',
    enum: PartnerStatus,
    default: PartnerStatus.ACTIVE,
  })
  status: PartnerStatus;
}
