import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddImageToPageSections1776800000001 implements MigrationInterface {
  name = 'AddImageToPageSections1776800000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "page_sections" ADD COLUMN "image" varchar(500)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "page_sections" DROP COLUMN "image"`,
    );
  }
}
