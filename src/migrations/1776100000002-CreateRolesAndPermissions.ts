import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tạo hệ thống phân quyền RBAC gồm 4 bảng:
 *
 * 1. permissions — định nghĩa từng quyền hạn cụ thể theo API
 *      - name        : slug duy nhất, vd: "news:create", "users:*"
 *      - resource    : module sở hữu, vd: "news", "users"
 *      - action      : loại hành động (create/read/update/delete/*)
 *      - http_method : phương thức HTTP tương ứng
 *      - path_pattern: đường dẫn API, vd: "/api/v1/news/:id"
 *      - is_active   : bật/tắt quyền mà không cần xóa
 *
 * 2. roles — nhóm vai trò, vd: super_admin, admin, editor
 *      - name        : slug duy nhất
 *      - display_name: tên hiển thị cho UI
 *      - is_system   : true = không được phép xóa (vai trò tích hợp)
 *
 * 3. role_permissions — bảng trung gian roles ↔ permissions
 *      Một role có nhiều permissions; một permission thuộc nhiều roles
 *
 * 4. user_roles — bảng trung gian users ↔ roles
 *      Một user có nhiều roles; một role thuộc nhiều users
 *
 * Enum types (PostgreSQL native ENUM):
 *   - permission_action_enum    : create | read | update | delete | *
 *   - permission_http_method_enum: GET | POST | PUT | PATCH | DELETE | *
 */
export class CreateRolesAndPermissions1776100000002 implements MigrationInterface {
  name = 'CreateRolesAndPermissions1776100000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ── Enum types ───────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TYPE "permission_action_enum" AS ENUM (
        'create', 'read', 'update', 'delete', '*'
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "permission_http_method_enum" AS ENUM (
        'GET', 'POST', 'PUT', 'PATCH', 'DELETE', '*'
      )
    `);

    // ── Bảng permissions ─────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "permissions" (
        "id"           SERIAL                        NOT NULL,
        "name"         VARCHAR(150)                  NOT NULL,
        "resource"     VARCHAR(100)                  NOT NULL,
        "action"       "permission_action_enum"      NOT NULL,
        "http_method"  "permission_http_method_enum" NOT NULL,
        "path_pattern" VARCHAR(255)                  NOT NULL,
        "description"  TEXT                          NULL,
        "is_active"    BOOLEAN                       NOT NULL DEFAULT true,
        "created_at"   TIMESTAMP                     NOT NULL DEFAULT now(),
        "updated_at"   TIMESTAMP                     NOT NULL DEFAULT now(),
        "deleted_at"   TIMESTAMP                     NULL,
        "created_by"   INTEGER                       NULL,
        "updated_by"   INTEGER                       NULL,
        CONSTRAINT "PK_permissions"      PRIMARY KEY ("id"),
        CONSTRAINT "UQ_permissions_name" UNIQUE      ("name")
      )
    `);

    // ── Bảng roles ───────────────────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "roles" (
        "id"           SERIAL       NOT NULL,
        "name"         VARCHAR(100) NOT NULL,
        "display_name" VARCHAR(255) NOT NULL,
        "description"  TEXT         NULL,
        "is_system"    BOOLEAN      NOT NULL DEFAULT false,
        "created_at"   TIMESTAMP    NOT NULL DEFAULT now(),
        "updated_at"   TIMESTAMP    NOT NULL DEFAULT now(),
        "deleted_at"   TIMESTAMP    NULL,
        "created_by"   INTEGER      NULL,
        "updated_by"   INTEGER      NULL,
        CONSTRAINT "PK_roles"      PRIMARY KEY ("id"),
        CONSTRAINT "UQ_roles_name" UNIQUE      ("name")
      )
    `);

    // ── Bảng role_permissions (junction: roles ↔ permissions) ────────────────
    await queryRunner.query(`
      CREATE TABLE "role_permissions" (
        "role_id"       INTEGER NOT NULL,
        "permission_id" INTEGER NOT NULL,
        CONSTRAINT "PK_role_permissions"
          PRIMARY KEY ("role_id", "permission_id"),
        CONSTRAINT "FK_role_permissions_role"
          FOREIGN KEY ("role_id")       REFERENCES "roles"("id")       ON DELETE CASCADE,
        CONSTRAINT "FK_role_permissions_permission"
          FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE
      )
    `);

    // ── Bảng user_roles (junction: users ↔ roles) ────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "user_roles" (
        "user_id" INTEGER NOT NULL,
        "role_id" INTEGER NOT NULL,
        CONSTRAINT "PK_user_roles"
          PRIMARY KEY ("user_id", "role_id"),
        CONSTRAINT "FK_user_roles_user"
          FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_user_roles_role"
          FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "user_roles"`);
    await queryRunner.query(`DROP TABLE "role_permissions"`);
    await queryRunner.query(`DROP TABLE "roles"`);
    await queryRunner.query(`DROP TABLE "permissions"`);
    await queryRunner.query(`DROP TYPE "permission_http_method_enum"`);
    await queryRunner.query(`DROP TYPE "permission_action_enum"`);
  }
}
