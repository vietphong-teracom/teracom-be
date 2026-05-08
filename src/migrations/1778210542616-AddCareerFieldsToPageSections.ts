import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCareerFieldsToPageSections1778210542616 implements MigrationInterface {
    name = 'AddCareerFieldsToPageSections1778210542616'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "home_sections" ADD "images" jsonb`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD "content" text`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD "items" jsonb`);
        await queryRunner.query(`ALTER TABLE "service_block_translations" ALTER COLUMN "items" SET DEFAULT '[]'`);
        await queryRunner.query(`ALTER TABLE "product_section_translations" ALTER COLUMN "items" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product_section_translations" ALTER COLUMN "items" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "service_block_translations" ALTER COLUMN "items" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP COLUMN "items"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP COLUMN "content"`);
        await queryRunner.query(`ALTER TABLE "home_sections" DROP COLUMN "images"`);
    }

}
