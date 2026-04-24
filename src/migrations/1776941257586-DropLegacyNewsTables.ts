import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropLegacyNewsTables1776941257586 implements MigrationInterface {
  name = 'DropLegacyNewsTables1776941257586';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "news_tag_map" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news_category_map" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news_blocks" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news_translations" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news_category_translations" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news_tags" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news_categories" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "news" CASCADE`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Intentionally left empty — dropped legacy tables are not restored
  }
}
