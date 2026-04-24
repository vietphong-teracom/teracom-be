import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBannerToArticles1777017691596 implements MigrationInterface {
    name = 'AddBannerToArticles1777017691596'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" ADD "banner" character varying(500)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "articles" DROP COLUMN "banner"`);
    }

}
