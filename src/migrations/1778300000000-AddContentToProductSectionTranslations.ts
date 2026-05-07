import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddContentToProductSectionTranslations1778300000000 implements MigrationInterface {
  name = 'AddContentToProductSectionTranslations1778300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "product_section_translations" ADD COLUMN "content" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "product_section_translations" DROP COLUMN "content"`);
  }
}
