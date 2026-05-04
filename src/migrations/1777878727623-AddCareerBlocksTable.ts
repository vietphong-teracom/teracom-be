import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCareerBlocksTable1777878727623 implements MigrationInterface {
    name = 'AddCareerBlocksTable1777878727623'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."career_blocks_type_enum" AS ENUM('description', 'requirements', 'benefits', 'richtext', 'image')`);
        await queryRunner.query(`CREATE TABLE "career_blocks" ("id" SERIAL NOT NULL, "career_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "type" "public"."career_blocks_type_enum" NOT NULL DEFAULT 'richtext', "order" integer NOT NULL, "content" text, "caption" character varying(500), CONSTRAINT "UQ_5a8ca26fe3a1fb85975de1da3cb" UNIQUE ("career_id", "lang", "order"), CONSTRAINT "PK_9ea7e472c861cdf2d692a12512e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "career_translations" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "career_translations" DROP COLUMN "requirements"`);
        await queryRunner.query(`ALTER TABLE "career_translations" DROP COLUMN "benefits"`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ADD CONSTRAINT "FK_6de58bc8d24da766c8a78e79e8e" FOREIGN KEY ("career_id") REFERENCES "careers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "career_blocks" DROP CONSTRAINT "FK_6de58bc8d24da766c8a78e79e8e"`);
        await queryRunner.query(`ALTER TABLE "career_translations" ADD "benefits" text`);
        await queryRunner.query(`ALTER TABLE "career_translations" ADD "requirements" text`);
        await queryRunner.query(`ALTER TABLE "career_translations" ADD "description" text`);
        await queryRunner.query(`DROP TABLE "career_blocks"`);
        await queryRunner.query(`DROP TYPE "public"."career_blocks_type_enum"`);
    }

}
