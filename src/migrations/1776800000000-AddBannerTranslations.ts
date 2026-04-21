import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBannerTranslations1776800000000 implements MigrationInterface {
  name = 'AddBannerTranslations1776800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove title & subtitle from banners
    await queryRunner.query(`ALTER TABLE "banners" DROP COLUMN IF EXISTS "title"`);
    await queryRunner.query(`ALTER TABLE "banners" DROP COLUMN IF EXISTS "subtitle"`);

    // Create banner_translations table
    await queryRunner.query(`
      CREATE TABLE "banner_translations" (
        "id"        SERIAL PRIMARY KEY,
        "banner_id" integer NOT NULL,
        "lang"      varchar(5) NOT NULL,
        "title"     varchar(500),
        "subtitle"  varchar(1000),
        CONSTRAINT "uq_banner_translations_banner_lang" UNIQUE ("banner_id", "lang"),
        CONSTRAINT "fk_banner_translations_banner"
          FOREIGN KEY ("banner_id") REFERENCES "banners"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "banner_translations"`);
    await queryRunner.query(`ALTER TABLE "banners" ADD COLUMN "title" varchar(500)`);
    await queryRunner.query(`ALTER TABLE "banners" ADD COLUMN "subtitle" varchar(1000)`);
  }
}
