import { MigrationInterface, QueryRunner } from "typeorm";

export class RenameNewsToArticles1776934955529 implements MigrationInterface {
    name = 'RenameNewsToArticles1776934955529'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "article_tags" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "slug" character varying(255) NOT NULL, "name_vi" character varying(255) NOT NULL, "name_en" character varying(255), "name_ja" character varying(255), CONSTRAINT "PK_75f74d8cce8a559622dffcc5ae2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "article_categories" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "parent_id" integer, "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_eca1ad880e57e2860d7f7a20bc5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "article_category_translations" ("id" SERIAL NOT NULL, "category_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "slug" character varying NOT NULL, "name" character varying(255) NOT NULL, "meta_title" character varying(70), "meta_description" character varying(500), CONSTRAINT "UQ_fd677aa59f714093be64e3f76c8" UNIQUE ("slug"), CONSTRAINT "UQ_559e310763b6d6f218d45c1ce88" UNIQUE ("category_id", "lang"), CONSTRAINT "PK_55a34e20c2d3d226de6be904b11" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."articles_status_enum" AS ENUM('draft', 'published', 'archived')`);
        await queryRunner.query(`CREATE TABLE "articles" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "thumbnail" character varying(500), "status" "public"."articles_status_enum" NOT NULL DEFAULT 'draft', "published_at" TIMESTAMP WITH TIME ZONE, "view_count" integer NOT NULL DEFAULT '0', "is_featured" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_0a6e2c450d83e0b6052c2793334" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "article_translations" ("id" SERIAL NOT NULL, "article_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "slug" character varying(255) NOT NULL, "title" character varying(500) NOT NULL, "excerpt" text, "meta_title" character varying(70), "meta_description" character varying(160), "meta_keywords" character varying(500), "og_title" character varying(70), "og_description" character varying(300), "og_image" character varying(500), "canonical_url" character varying(500), CONSTRAINT "UQ_c7f46c07ec004b4739e05909f1b" UNIQUE ("slug"), CONSTRAINT "UQ_f01205b74adc6bc2a9c38c625b9" UNIQUE ("article_id", "lang"), CONSTRAINT "PK_8b72b41dad0af13787600c28f2c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."article_blocks_type_enum" AS ENUM('richtext', 'image', 'video', 'quote', 'divider')`);
        await queryRunner.query(`CREATE TABLE "article_blocks" ("id" SERIAL NOT NULL, "article_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "type" "public"."article_blocks_type_enum" NOT NULL DEFAULT 'richtext', "order" integer NOT NULL, "content" text, "caption" character varying(500), "metadata" jsonb, CONSTRAINT "UQ_9fdec40887b08a347d26d3d45d9" UNIQUE ("article_id", "lang", "order"), CONSTRAINT "PK_96303f1813ce1c967912ec36d13" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "article_category_map" ("article_id" integer NOT NULL, "category_id" integer NOT NULL, CONSTRAINT "PK_a8fa4758d1a5b9825364aaa5b2e" PRIMARY KEY ("article_id", "category_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_929e9629613c98823dacc5ec8d" ON "article_category_map" ("article_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_3ffaca3b4fc33fc4c1320831a2" ON "article_category_map" ("category_id") `);
        await queryRunner.query(`CREATE TABLE "article_tag_map" ("article_id" integer NOT NULL, "tag_id" integer NOT NULL, CONSTRAINT "PK_8cf505d7d65c69910bc6af74afd" PRIMARY KEY ("article_id", "tag_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e4012d0bcb04b4f8a97bdb7f27" ON "article_tag_map" ("article_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_bde0a0d9532add8e81433f1acc" ON "article_tag_map" ("tag_id") `);
        await queryRunner.query(`ALTER TABLE "article_tags" ADD CONSTRAINT "FK_6ad2a3ae374b33af0ae4e36ea8b" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_categories" ADD CONSTRAINT "FK_7d5110db85646f002115520f24b" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_categories" ADD CONSTRAINT "FK_9221e4391c552195618f9b33b9b" FOREIGN KEY ("parent_id") REFERENCES "article_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_category_translations" ADD CONSTRAINT "FK_5324b28231b499d9216077af0bc" FOREIGN KEY ("category_id") REFERENCES "article_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "articles" ADD CONSTRAINT "FK_d13ecb9431bc17bcfe3d2af8934" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_translations" ADD CONSTRAINT "FK_51c5bec91ec858914d39ffb6931" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_blocks" ADD CONSTRAINT "FK_d7381a550609579ed2acd6acbc5" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_category_map" ADD CONSTRAINT "FK_929e9629613c98823dacc5ec8dd" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "article_category_map" ADD CONSTRAINT "FK_3ffaca3b4fc33fc4c1320831a2a" FOREIGN KEY ("category_id") REFERENCES "article_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "article_tag_map" ADD CONSTRAINT "FK_e4012d0bcb04b4f8a97bdb7f273" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "article_tag_map" ADD CONSTRAINT "FK_bde0a0d9532add8e81433f1acc3" FOREIGN KEY ("tag_id") REFERENCES "article_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_tag_map" DROP CONSTRAINT "FK_bde0a0d9532add8e81433f1acc3"`);
        await queryRunner.query(`ALTER TABLE "article_tag_map" DROP CONSTRAINT "FK_e4012d0bcb04b4f8a97bdb7f273"`);
        await queryRunner.query(`ALTER TABLE "article_category_map" DROP CONSTRAINT "FK_3ffaca3b4fc33fc4c1320831a2a"`);
        await queryRunner.query(`ALTER TABLE "article_category_map" DROP CONSTRAINT "FK_929e9629613c98823dacc5ec8dd"`);
        await queryRunner.query(`ALTER TABLE "article_blocks" DROP CONSTRAINT "FK_d7381a550609579ed2acd6acbc5"`);
        await queryRunner.query(`ALTER TABLE "article_translations" DROP CONSTRAINT "FK_51c5bec91ec858914d39ffb6931"`);
        await queryRunner.query(`ALTER TABLE "articles" DROP CONSTRAINT "FK_d13ecb9431bc17bcfe3d2af8934"`);
        await queryRunner.query(`ALTER TABLE "article_category_translations" DROP CONSTRAINT "FK_5324b28231b499d9216077af0bc"`);
        await queryRunner.query(`ALTER TABLE "article_categories" DROP CONSTRAINT "FK_9221e4391c552195618f9b33b9b"`);
        await queryRunner.query(`ALTER TABLE "article_categories" DROP CONSTRAINT "FK_7d5110db85646f002115520f24b"`);
        await queryRunner.query(`ALTER TABLE "article_tags" DROP CONSTRAINT "FK_6ad2a3ae374b33af0ae4e36ea8b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bde0a0d9532add8e81433f1acc"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e4012d0bcb04b4f8a97bdb7f27"`);
        await queryRunner.query(`DROP TABLE "article_tag_map"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3ffaca3b4fc33fc4c1320831a2"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_929e9629613c98823dacc5ec8d"`);
        await queryRunner.query(`DROP TABLE "article_category_map"`);
        await queryRunner.query(`DROP TABLE "article_blocks"`);
        await queryRunner.query(`DROP TYPE "public"."article_blocks_type_enum"`);
        await queryRunner.query(`DROP TABLE "article_translations"`);
        await queryRunner.query(`DROP TABLE "articles"`);
        await queryRunner.query(`DROP TYPE "public"."articles_status_enum"`);
        await queryRunner.query(`DROP TABLE "article_category_translations"`);
        await queryRunner.query(`DROP TABLE "article_categories"`);
        await queryRunner.query(`DROP TABLE "article_tags"`);
    }

}
