import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProductsTables1776328997635 implements MigrationInterface {
    name = 'CreateProductsTables1776328997635'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "products" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "banner_image_url" character varying(500), "banner_button_link" character varying(500), "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_translations" ("id" SERIAL NOT NULL, "product_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "banner_title" character varying(500), "banner_subtitle" character varying(500), "banner_button_text" character varying(255), "intro_title" character varying(500), "intro_content" text, "intro_images" jsonb, "challenges_section_title" character varying(500), "solutions_section_title" character varying(500), "values_section_title" character varying(500), CONSTRAINT "UQ_d96e84056d7b079876094c0eed7" UNIQUE ("product_id", "lang"), CONSTRAINT "PK_38feaa5884a6a0171d067cc9d15" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_challenges" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "product_id" integer NOT NULL, "icon_url" character varying(500), "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_1fc80d676eacfb8af5ff6d45d3e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_challenge_translations" ("id" SERIAL NOT NULL, "challenge_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "title" character varying(500), "description" text, CONSTRAINT "UQ_83c946443965217eef91c9646e1" UNIQUE ("challenge_id", "lang"), CONSTRAINT "PK_115fde4edb189134bd55127750d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_solutions" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "product_id" integer NOT NULL, "image_url" character varying(500), "image_position" character varying(10) NOT NULL DEFAULT 'left', "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_87f6aa45906dead70ae886fd526" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_solution_translations" ("id" SERIAL NOT NULL, "solution_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "title" character varying(500), "content" text, CONSTRAINT "UQ_facc31f15e4ebbe10f72df82bd2" UNIQUE ("solution_id", "lang"), CONSTRAINT "PK_b2b446adaaa7ae43d9cb312f9e2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_values" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "product_id" integer NOT NULL, "image_url" character varying(500), "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_b127973db231a7855c6ea4ac179" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "product_value_translations" ("id" SERIAL NOT NULL, "value_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "title" character varying(500), "description" text, CONSTRAINT "UQ_432317f4eb47a5927cf69692e1d" UNIQUE ("value_id", "lang"), CONSTRAINT "PK_29148f7836d39d636b4da727d28" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "product_translations" ADD CONSTRAINT "FK_1b7b07c6049367c6446c5ac5605" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_challenges" ADD CONSTRAINT "FK_35154163070fc57b66692bd237d" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_challenge_translations" ADD CONSTRAINT "FK_9678296fc6111ba21bd89fb008c" FOREIGN KEY ("challenge_id") REFERENCES "product_challenges"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_solutions" ADD CONSTRAINT "FK_9649b4f0003ea80e82b40c77114" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_solution_translations" ADD CONSTRAINT "FK_bc5bd483335275c0d20226b1031" FOREIGN KEY ("solution_id") REFERENCES "product_solutions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_values" ADD CONSTRAINT "FK_0d1783e918ba80d1046544be9fb" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "product_value_translations" ADD CONSTRAINT "FK_38f7e7b04670a4ba48e0677e860" FOREIGN KEY ("value_id") REFERENCES "product_values"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "product_value_translations" DROP CONSTRAINT "FK_38f7e7b04670a4ba48e0677e860"`);
        await queryRunner.query(`ALTER TABLE "product_values" DROP CONSTRAINT "FK_0d1783e918ba80d1046544be9fb"`);
        await queryRunner.query(`ALTER TABLE "product_solution_translations" DROP CONSTRAINT "FK_bc5bd483335275c0d20226b1031"`);
        await queryRunner.query(`ALTER TABLE "product_solutions" DROP CONSTRAINT "FK_9649b4f0003ea80e82b40c77114"`);
        await queryRunner.query(`ALTER TABLE "product_challenge_translations" DROP CONSTRAINT "FK_9678296fc6111ba21bd89fb008c"`);
        await queryRunner.query(`ALTER TABLE "product_challenges" DROP CONSTRAINT "FK_35154163070fc57b66692bd237d"`);
        await queryRunner.query(`ALTER TABLE "product_translations" DROP CONSTRAINT "FK_1b7b07c6049367c6446c5ac5605"`);
        await queryRunner.query(`DROP TABLE "product_value_translations"`);
        await queryRunner.query(`DROP TABLE "product_values"`);
        await queryRunner.query(`DROP TABLE "product_solution_translations"`);
        await queryRunner.query(`DROP TABLE "product_solutions"`);
        await queryRunner.query(`DROP TABLE "product_challenge_translations"`);
        await queryRunner.query(`DROP TABLE "product_challenges"`);
        await queryRunner.query(`DROP TABLE "product_translations"`);
        await queryRunner.query(`DROP TABLE "products"`);
    }

}
