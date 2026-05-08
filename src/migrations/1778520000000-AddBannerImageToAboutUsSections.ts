import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBannerImageToAboutUsSections1778520000000 implements MigrationInterface {
  name = 'AddBannerImageToAboutUsSections1778520000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "about_sections" ADD "image" character varying(500)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "about_sections" DROP COLUMN "image"`);
  }
}