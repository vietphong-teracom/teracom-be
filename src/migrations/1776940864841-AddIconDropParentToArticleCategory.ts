import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIconDropParentToArticleCategory1776940864841 implements MigrationInterface {
    name = 'AddIconDropParentToArticleCategory1776940864841'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_categories" DROP CONSTRAINT "FK_9221e4391c552195618f9b33b9b"`);
        await queryRunner.query(`ALTER TABLE "article_categories" RENAME COLUMN "parent_id" TO "icon"`);
        await queryRunner.query(`ALTER TABLE "article_categories" DROP COLUMN "icon"`);
        await queryRunner.query(`ALTER TABLE "article_categories" ADD "icon" character varying(500)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_categories" DROP COLUMN "icon"`);
        await queryRunner.query(`ALTER TABLE "article_categories" ADD "icon" integer`);
        await queryRunner.query(`ALTER TABLE "article_categories" RENAME COLUMN "icon" TO "parent_id"`);
        await queryRunner.query(`ALTER TABLE "article_categories" ADD CONSTRAINT "FK_9221e4391c552195618f9b33b9b" FOREIGN KEY ("parent_id") REFERENCES "article_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
