import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAboutUsTable1776762242298 implements MigrationInterface {
    name = 'CreateAboutUsTable1776762242298'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "banner_translations" DROP CONSTRAINT "fk_banner_translations_banner"`);
        await queryRunner.query(`ALTER TABLE "banner_translations" DROP CONSTRAINT "uq_banner_translations_banner_lang"`);
        await queryRunner.query(`CREATE TABLE "about_sections" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "section_key" character varying(100) NOT NULL, "image" character varying(500), "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_c518a56bc1312b86a77e8e2c8b9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "about_section_translations" ("id" SERIAL NOT NULL, "section_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "tag" character varying(100), "heading" character varying(255), "subheading" character varying(500), "body" text, "items" jsonb, CONSTRAINT "UQ_0f926fabb6baaeff62ba423edcf" UNIQUE ("section_id", "lang"), CONSTRAINT "PK_24b2452987a6565bb8832b4d6de" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "banner_translations" ADD CONSTRAINT "UQ_aa302add56279f2806caea12139" UNIQUE ("banner_id", "lang")`);
        await queryRunner.query(`ALTER TABLE "banner_translations" ADD CONSTRAINT "FK_115c3ce6a88350bbd809871a332" FOREIGN KEY ("banner_id") REFERENCES "banners"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "about_sections" ADD CONSTRAINT "FK_d6be62db8f76b71c4fb7d8bf343" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "about_section_translations" ADD CONSTRAINT "FK_9e281c440c9773998ccf4dafa3e" FOREIGN KEY ("section_id") REFERENCES "about_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "about_section_translations" DROP CONSTRAINT "FK_9e281c440c9773998ccf4dafa3e"`);
        await queryRunner.query(`ALTER TABLE "about_sections" DROP CONSTRAINT "FK_d6be62db8f76b71c4fb7d8bf343"`);
        await queryRunner.query(`ALTER TABLE "banner_translations" DROP CONSTRAINT "FK_115c3ce6a88350bbd809871a332"`);
        await queryRunner.query(`ALTER TABLE "banner_translations" DROP CONSTRAINT "UQ_aa302add56279f2806caea12139"`);
        await queryRunner.query(`DROP TABLE "about_section_translations"`);
        await queryRunner.query(`DROP TABLE "about_sections"`);
        await queryRunner.query(`ALTER TABLE "banner_translations" ADD CONSTRAINT "uq_banner_translations_banner_lang" UNIQUE ("banner_id", "lang")`);
        await queryRunner.query(`ALTER TABLE "banner_translations" ADD CONSTRAINT "fk_banner_translations_banner" FOREIGN KEY ("banner_id") REFERENCES "banners"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
