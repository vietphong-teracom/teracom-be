import { MigrationInterface, QueryRunner } from "typeorm";

export class DropSlugUniqueFromArticleCategoryTranslations1776994786994 implements MigrationInterface {
    name = 'DropSlugUniqueFromArticleCategoryTranslations1776994786994'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_category_translations" DROP CONSTRAINT "UQ_fd677aa59f714093be64e3f76c8"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_category_translations" ADD CONSTRAINT "UQ_fd677aa59f714093be64e3f76c8" UNIQUE ("slug")`);
    }

}
