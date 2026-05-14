import { MigrationInterface, QueryRunner } from "typeorm";

export class AddHomeMetadataToProducts1778730347796 implements MigrationInterface {
    name = 'AddHomeMetadataToProducts1778730347796'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ADD "images" jsonb DEFAULT '[]'`);
        await queryRunner.query(`ALTER TABLE "products" ADD "is_home_active" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "description" text`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "link" character varying(500)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "link"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "is_home_active"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "images"`);
    }

}
