import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBannerToArticleCategoriesAndDropArticleSections1777460148573 implements MigrationInterface {
    name = 'AddBannerToArticleCategoriesAndDropArticleSections1777460148573'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_categories" ADD "banner" character varying(500)`);
        await queryRunner.query(`DROP TABLE IF EXISTS "article_section_translations"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "article_sections"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_categories" DROP COLUMN "banner"`);
    }

}
