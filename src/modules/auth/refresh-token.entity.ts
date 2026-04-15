import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/users.entity';

/**
 * Lưu refresh token đã được cấp để hỗ trợ token rotation và logout chính xác.
 * Không extend BaseEntity vì không cần audit trail hay soft-delete.
 */
@Entity('user_refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  /** SHA-256 của raw JWT refresh token — không lưu token gốc */
  @Column({ name: 'token_hash', type: 'varchar', length: 64, unique: true })
  tokenHash: string;

  /** Đồng bộ với claim exp trong JWT */
  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  /** true khi user đã logout hoặc token bị thu hồi vì lý do bảo mật */
  @Column({ name: 'is_revoked', type: 'boolean', default: false })
  isRevoked: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
