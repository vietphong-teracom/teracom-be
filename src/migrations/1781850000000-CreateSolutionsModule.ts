import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSolutionsModule1781850000000 implements MigrationInterface {
  name = 'CreateSolutionsModule1781850000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "solutions" ALTER COLUMN "group_id" SET NOT NULL`);
    await queryRunner.query(`
      CREATE TABLE "solution_blocks" (
        "id" SERIAL NOT NULL, "solution_id" integer NOT NULL, "block_key" character varying(100) NOT NULL,
        "order" integer NOT NULL DEFAULT 0, "is_active" boolean NOT NULL DEFAULT true,
        "image" character varying(500), "images" jsonb, "video" character varying(500),
        CONSTRAINT "UQ_solution_block_key" UNIQUE ("solution_id", "block_key"),
        CONSTRAINT "PK_solution_blocks" PRIMARY KEY ("id"),
        CONSTRAINT "FK_solution_blocks_solution" FOREIGN KEY ("solution_id")
          REFERENCES "solutions"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "solution_block_translations" (
        "id" SERIAL NOT NULL, "block_id" integer NOT NULL, "lang" character varying(5) NOT NULL,
        "tag" character varying(100), "title" character varying(255), "description" text,
        "content" text, "cta_label" character varying(100), "cta_url" character varying(500),
        "items" jsonb DEFAULT '[]',
        CONSTRAINT "UQ_solution_block_translation_lang" UNIQUE ("block_id", "lang"),
        CONSTRAINT "PK_solution_block_translations" PRIMARY KEY ("id"),
        CONSTRAINT "FK_solution_block_translations_block" FOREIGN KEY ("block_id")
          REFERENCES "solution_blocks"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_solution_groups_site_slug_active" ON "solution_groups" ("site_id", "slug") WHERE "deleted_at" IS NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_solutions_site_slug_active" ON "solutions" ("site_id", "slug") WHERE "deleted_at" IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_solutions_site_slug_active"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_solution_groups_site_slug_active"`);
    await queryRunner.query(`DROP TABLE "solution_block_translations"`);
    await queryRunner.query(`DROP TABLE "solution_blocks"`);
    await queryRunner.query(`ALTER TABLE "solutions" ALTER COLUMN "group_id" DROP NOT NULL`);
  }
}
