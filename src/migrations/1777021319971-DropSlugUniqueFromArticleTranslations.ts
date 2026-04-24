import { MigrationInterface, QueryRunner } from "typeorm";

export class DropSlugUniqueFromArticleTranslations1777021319971 implements MigrationInterface {
    name = 'DropSlugUniqueFromArticleTranslations1777021319971'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_translations" DROP CONSTRAINT "UQ_c7f46c07ec004b4739e05909f1b"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_translations" ADD CONSTRAINT "UQ_c7f46c07ec004b4739e05909f1b" UNIQUE ("slug")`);
    }

}
