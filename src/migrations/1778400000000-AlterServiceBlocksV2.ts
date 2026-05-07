import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterServiceBlocksV21778400000000 implements MigrationInterface {
  name = 'AlterServiceBlocksV21778400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Thêm cột mới vào service_blocks
    await queryRunner.query(`ALTER TABLE "service_blocks" ADD COLUMN "is_active" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`ALTER TABLE "service_blocks" ADD COLUMN "video" character varying(500)`);

    // 2. Thêm cột mới vào service_block_translations
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "title" character varying(255)`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "description" text`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "content" text`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "cta_label" character varying(100)`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "cta_url" character varying(500)`);

    // 3. Migrate dữ liệu: heading → title, body → content, subheading → description
    await queryRunner.query(`UPDATE "service_block_translations" SET "title" = "heading"`);
    await queryRunner.query(`UPDATE "service_block_translations" SET "content" = "body"`);
    await queryRunner.query(`UPDATE "service_block_translations" SET "description" = "subheading"`);

    // 4. Migrate items: thêm UUID id cho từng item trong JSONB
    await queryRunner.query(`
      UPDATE "service_block_translations"
      SET "items" = (
        SELECT jsonb_agg(
          item || jsonb_build_object('id', gen_random_uuid()::text)
        )
        FROM jsonb_array_elements("items") AS item
      )
      WHERE "items" IS NOT NULL AND jsonb_array_length("items") > 0
    `);

    // 5. Xóa cột cũ
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "heading"`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "subheading"`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "body"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Khôi phục cột cũ
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "heading" character varying(255)`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "subheading" character varying(500)`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" ADD COLUMN "body" text`);

    await queryRunner.query(`UPDATE "service_block_translations" SET "heading" = "title"`);
    await queryRunner.query(`UPDATE "service_block_translations" SET "body" = "content"`);
    await queryRunner.query(`UPDATE "service_block_translations" SET "subheading" = "description"`);

    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "title"`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "description"`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "content"`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "cta_label"`);
    await queryRunner.query(`ALTER TABLE "service_block_translations" DROP COLUMN "cta_url"`);
    await queryRunner.query(`ALTER TABLE "service_blocks" DROP COLUMN "is_active"`);
    await queryRunner.query(`ALTER TABLE "service_blocks" DROP COLUMN "video"`);
  }
}
