import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tạo bảng user_refresh_tokens — lưu refresh token để hỗ trợ:
 *   - Token rotation  : mỗi lần gọi /auth/refresh sẽ cấp token mới và vô hiệu token cũ
 *   - Logout chính xác: revoke token để ngăn sử dụng lại dù chưa hết hạn
 *   - Multi-device    : mỗi thiết bị đăng nhập lưu một bản ghi riêng
 *
 * Cột chính:
 *   - user_id    : FK → users, xóa cascade khi user bị xóa
 *   - token_hash : SHA-256 của raw JWT refresh token (không lưu token gốc)
 *   - expires_at : thời điểm hết hạn (đồng bộ với exp trong JWT)
 *   - is_revoked : true = token đã bị thu hồi (logout / bảo mật)
 *   - created_at : thời điểm đăng nhập tạo ra token này
 */
export class CreateRefreshTokens1776100000003 implements MigrationInterface {
  name = 'CreateRefreshTokens1776100000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "user_refresh_tokens" (
        "id"          SERIAL                    NOT NULL,
        "user_id"     INTEGER                   NOT NULL,
        "token_hash"  VARCHAR(64)               NOT NULL,
        "expires_at"  TIMESTAMP WITH TIME ZONE  NOT NULL,
        "is_revoked"  BOOLEAN                   NOT NULL DEFAULT false,
        "created_at"  TIMESTAMP                 NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_refresh_tokens"      PRIMARY KEY ("id"),
        CONSTRAINT "UQ_user_refresh_tokens_hash" UNIQUE      ("token_hash"),
        CONSTRAINT "FK_user_refresh_tokens_user"
          FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "user_refresh_tokens"`);
  }
}
