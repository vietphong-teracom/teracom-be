import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tạo bảng users — lưu tài khoản người dùng hệ thống.
 *
 * Cột chính:
 *   - email      : địa chỉ email duy nhất, dùng để đăng nhập
 *   - password   : mật khẩu đã được hash bằng bcrypt
 *   - full_name  : họ và tên hiển thị
 *   - avatar     : đường dẫn ảnh đại diện (tuỳ chọn)
 *   - phone      : số điện thoại (tuỳ chọn)
 *   - is_active  : trạng thái tài khoản (true = hoạt động)
 *
 * Audit trail (kế thừa từ BaseEntity):
 *   - created_at / updated_at / deleted_at (soft-delete)
 *   - created_by / updated_by : ID của người thực hiện thao tác
 */
export class CreateUsersTable1776100000001 implements MigrationInterface {
  name = 'CreateUsersTable1776100000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"          SERIAL        NOT NULL,
        "email"       VARCHAR(255)  NOT NULL,
        "password"    VARCHAR(255)  NOT NULL,
        "full_name"   VARCHAR(255)  NOT NULL,
        "avatar"      VARCHAR(500)  NULL,
        "phone"       VARCHAR(20)   NULL,
        "is_active"   BOOLEAN       NOT NULL DEFAULT true,
        "created_at"  TIMESTAMP     NOT NULL DEFAULT now(),
        "updated_at"  TIMESTAMP     NOT NULL DEFAULT now(),
        "deleted_at"  TIMESTAMP     NULL,
        "created_by"  INTEGER       NULL,
        "updated_by"  INTEGER       NULL,
        CONSTRAINT "PK_users"       PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE      ("email")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
