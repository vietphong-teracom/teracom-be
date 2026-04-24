import { MigrationInterface, QueryRunner } from "typeorm";

export class RebuildProducts1777013175774 implements MigrationInterface {
    name = 'RebuildProducts1777013175774'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_9e603c5d77b790d4ca647a71842"`);
        await queryRunner.query(`CREATE TABLE "product_sections" ("id" SERIAL NOT NULL, "product_id" integer NOT NULL, "key" character varying(100) NOT NULL, "order" integer NOT NULL DEFAULT '0', "image" character varying(500), "images" jsonb, CONSTRAINT "PK_fe263140229eccc82ae2a75e46d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_section_translations" ("id" SERIAL NOT NULL, "section_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "tag" character varying(100), "heading" character varying(255), "subheading" character varying(500), "body" text, "cta_label" character varying(100), "cta_url" character varying(500), "panel_heading" character varying(255), CONSTRAINT "UQ_cbe0479654cf59c05401559b778" UNIQUE ("section_id", "lang"), CONSTRAINT "PK_b150464491118220112271f47c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_section_items" ("id" SERIAL NOT NULL, "section_id" integer NOT NULL, "type" character varying(20) NOT NULL DEFAULT 'bullet', "order" integer NOT NULL DEFAULT '0', "icon" character varying(500), "stat_value" character varying(50), "stat_prefix" character varying(20), "url" character varying(500), "group_key" character varying(100), CONSTRAINT "PK_4e3a75328beb43ef516bcfca3c0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_section_item_translations" ("id" SERIAL NOT NULL, "item_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "heading" character varying(255), "description" text, "label" character varying(100), "group_label" character varying(100), CONSTRAINT "UQ_76385147add4ef1a9357aac4eaa" UNIQUE ("item_id", "lang"), CONSTRAINT "PK_e668df479d2df9d70881df08cba" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "is_active"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "banner_image_url"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "banner_button_link"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "intro_images"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "banner_title"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "banner_subtitle"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "banner_button_text"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "intro_title"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "intro_content"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "challenges_section_title"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "solutions_section_title"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "values_section_title"`);
        await queryRunner.query(`ALTER TABLE "products" ADD "slug" character varying(255) NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "slug" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "products" ADD "thumbnail" character varying(500)`);
        await queryRunner.query(`CREATE TYPE "public"."products_status_enum" AS ENUM('draft', 'published', 'archived')`);
        await queryRunner.query(`ALTER TABLE "products" ADD "status" "public"."products_status_enum" NOT NULL DEFAULT 'draft'`);
        await queryRunner.query(`ALTER TABLE "products" ADD "order" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "name" character varying(255) NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "product_translations" ALTER COLUMN "name" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "meta_title" character varying(70)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "meta_description" character varying(160)`);
        await queryRunner.query(`ALTER TABLE "product_sections" ADD CONSTRAINT "FK_0e6bd1dd79df29bee1e3aad876d" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_section_translations" ADD CONSTRAINT "FK_9c2feee457298969f5b99b3888c" FOREIGN KEY ("section_id") REFERENCES "product_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_section_items" ADD CONSTRAINT "FK_3b40a1e00e757627f98396bafed" FOREIGN KEY ("section_id") REFERENCES "product_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_section_item_translations" ADD CONSTRAINT "FK_60f7148164d7201e11b773a9550" FOREIGN KEY ("item_id") REFERENCES "product_section_items"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product_section_item_translations" DROP CONSTRAINT "FK_60f7148164d7201e11b773a9550"`);
        await queryRunner.query(`ALTER TABLE "product_section_items" DROP CONSTRAINT "FK_3b40a1e00e757627f98396bafed"`);
        await queryRunner.query(`ALTER TABLE "product_section_translations" DROP CONSTRAINT "FK_9c2feee457298969f5b99b3888c"`);
        await queryRunner.query(`ALTER TABLE "product_sections" DROP CONSTRAINT "FK_0e6bd1dd79df29bee1e3aad876d"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "meta_description"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "meta_title"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "order"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."products_status_enum"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "thumbnail"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "slug"`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "values_section_title" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "solutions_section_title" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "challenges_section_title" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "intro_content" text`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "intro_title" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "banner_button_text" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "banner_subtitle" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "banner_title" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD "intro_images" jsonb`);
        await queryRunner.query(`ALTER TABLE "products" ADD "banner_button_link" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "banner_image_url" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "is_active" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`DROP TABLE "product_section_item_translations"`);
        await queryRunner.query(`DROP TABLE "product_section_items"`);
        await queryRunner.query(`DROP TABLE "product_section_translations"`);
        await queryRunner.query(`DROP TABLE "product_sections"`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_9e603c5d77b790d4ca647a71842" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
