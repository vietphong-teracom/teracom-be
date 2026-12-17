import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBackgroundColorToHomeSections1782200000000 implements MigrationInterface {
  name = 'AddBackgroundColorToHomeSections1782200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "home_sections" ADD COLUMN "background_color" character varying(7)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "home_sections" DROP COLUMN "background_color"`);
  }
}
