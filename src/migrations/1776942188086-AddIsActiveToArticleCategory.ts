import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsActiveToArticleCategory1776942188086 implements MigrationInterface {
    name = 'AddIsActiveToArticleCategory1776942188086'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_categories" ADD "is_active" boolean NOT NULL DEFAULT true`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_categories" DROP COLUMN "is_active"`);
    }

}
