import { MigrationInterface, QueryRunner } from "typeorm";

export class AboutSectionImageToJsonb1777949959574 implements MigrationInterface {
    name = 'AboutSectionImageToJsonb1777949959574'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "about_sections" RENAME COLUMN "image" TO "images"`);
        await queryRunner.query(`ALTER TABLE "about_sections" DROP COLUMN "images"`);
        await queryRunner.query(`ALTER TABLE "about_sections" ADD "images" jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "about_sections" DROP COLUMN "images"`);
        await queryRunner.query(`ALTER TABLE "about_sections" ADD "images" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "about_sections" RENAME COLUMN "images" TO "image"`);
    }

}
