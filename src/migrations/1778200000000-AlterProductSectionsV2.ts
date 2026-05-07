import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterProductSectionsV21778200000000 implements MigrationInterface {
  name = 'AlterProductSectionsV21778200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Thêm cột mới vào product_sections
    await queryRunner.query(`ALTER TABLE "product_sections" ADD COLUMN "is_active" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "product_sections" ADD COLUMN "video" character varying(500)`);

    // 2. Thêm cột mới vào product_section_translations
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "title" character varying(255)`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "description" text`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "items" jsonb NOT NULL DEFAULT '[]'`);

    // 3. Migrate dữ liệu text: heading → title, COALESCE(body, subheading) → description
    await queryRunner.query(`UPDATE "product_section_translations" SET "title" = "heading"`);
    await queryRunner.query(`UPDATE "product_section_translations" SET "description" = COALESCE("body", "subheading")`);

    // 4. Migrate items từ bảng riêng sang JSONB trong product_section_translations
    //    Mỗi translation sẽ nhận items của section đó, được join với translation cùng lang
    await queryRunner.query(`
      UPDATE "product_section_translations" pst
      SET "items" = COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id',          gen_random_uuid()::text,
              'type',        psi."type",
              'icon',        psi."icon",
              'title',       COALESCE(psit."heading", ''),
              'description', psit."description"
            ) ORDER BY psi."order"
          )
          FROM "product_section_items" psi
          LEFT JOIN "product_section_item_translations" psit
            ON psit."item_id" = psi."id" AND psit."lang" = pst."lang"
          WHERE psi."section_id" = pst."section_id"
        )::jsonb,
        '[]'::jsonb
      )
    `);

    // 5. Xóa cột cũ khỏi product_section_translations
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "heading"`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "subheading"`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "body"`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "panel_heading"`);

    // 6. Drop bảng items (cascade xóa foreign key)
    await queryRunner.query(`DROP TABLE IF EXISTS "product_section_item_translations"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "product_section_items"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Tái tạo bảng items (không khôi phục data đã migrate sang JSONB)
    await queryRunner.query(`
      CREATE TABLE "product_section_items" (
        "id"          SERIAL PRIMARY KEY,
        "section_id"  integer NOT NULL,
        "type"        character varying(20) NOT NULL DEFAULT 'bullet',
        "order"       integer NOT NULL DEFAULT 0,
        "icon"        character varying(500),
        "stat_value"  character varying(50),
        "stat_prefix" character varying(20),
        "url"         character varying(500),
        "group_key"   character varying(100),
        CONSTRAINT "fk_psi_section" FOREIGN KEY ("section_id")
          REFERENCES "product_sections"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "product_section_item_translations" (
        "id"          SERIAL PRIMARY KEY,
        "item_id"     integer NOT NULL,
        "lang"        character varying(5) NOT NULL,
        "heading"     character varying(255),
        "description" text,
        "label"       character varying(100),
        "group_label" character varying(100),
        CONSTRAINT "uq_psit_item_lang" UNIQUE ("item_id", "lang"),
        CONSTRAINT "fk_psit_item" FOREIGN KEY ("item_id")
          REFERENCES "product_section_items"("id") ON DELETE CASCADE
      )
    `);

    // Khôi phục cột cũ product_section_translations
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "heading" character varying(255)`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "subheading" character varying(500)`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "body" text`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "panel_heading" character varying(255)`);

    await queryRunner.query(`UPDATE "product_section_translations" SET "heading" = "title"`);
    await queryRunner.query(`UPDATE "product_section_translations" SET "body" = "description"`);

    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "title"`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "description"`);
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "items"`);

    await queryRunner.query(`ALTER TABLE "product_sections" DROP COLUMN "is_active"`);
    await queryRunner.query(`ALTER TABLE "product_sections" DROP COLUMN "video"`);
  }
}
