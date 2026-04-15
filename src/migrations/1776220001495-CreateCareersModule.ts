import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCareersModule1776220001495 implements MigrationInterface {
    name = 'CreateCareersModule1776220001495'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "career_categories" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_a63c8a39bf31913cba584318d09" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "career_category_translations" ("id" SERIAL NOT NULL, "category_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "slug" character varying NOT NULL, "name" character varying(255) NOT NULL, CONSTRAINT "UQ_240f847f9ffe1ffdc860a598a83" UNIQUE ("slug"), CONSTRAINT "UQ_03820c3b2c3288882b53984154f" UNIQUE ("category_id", "lang"), CONSTRAINT "PK_4765c695474b53ef100dee5e281" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."careers_status_enum" AS ENUM('active', 'inactive', 'expired')`);
        await queryRunner.query(`CREATE TYPE "public"."careers_job_type_enum" AS ENUM('full_time', 'part_time', 'contract', 'internship')`);
        await queryRunner.query(`CREATE TABLE "careers" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "category_id" integer, "status" "public"."careers_status_enum" NOT NULL DEFAULT 'active', "job_type" "public"."careers_job_type_enum" NOT NULL DEFAULT 'full_time', "salary_min" integer, "salary_max" integer, "salary_currency" character varying(10) NOT NULL DEFAULT 'USD', "openings" integer NOT NULL DEFAULT '1', "deadline" date, "is_featured" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_febfc45dc83d58090d3122fde3d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "career_translations" ("id" SERIAL NOT NULL, "career_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "slug" character varying(255) NOT NULL, "title" character varying(500) NOT NULL, "location" character varying(255), "description" text, "requirements" text, "benefits" text, "meta_title" character varying(70), "meta_description" character varying(160), "meta_keywords" character varying(500), CONSTRAINT "UQ_c6c392e9505d38eda06a38bbd37" UNIQUE ("slug"), CONSTRAINT "UQ_8e179c5fd911cf480673047422d" UNIQUE ("career_id", "lang"), CONSTRAINT "PK_c2ba03c75f8cecab34a765cb10d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."job_applications_status_enum" AS ENUM('pending', 'reviewing', 'interviewed', 'accepted', 'rejected')`);
        await queryRunner.query(`CREATE TABLE "job_applications" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "career_id" integer, "full_name" character varying(255) NOT NULL, "email" character varying(255) NOT NULL, "phone" character varying(20), "profile_link" character varying(500), "message" text, "cv_file_url" character varying(1000), "cv_file_name" character varying(255), "status" "public"."job_applications_status_enum" NOT NULL DEFAULT 'pending', "note" text, CONSTRAINT "PK_c56a5e86707d0f0df18fa111280" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "career_category_translations" ADD CONSTRAINT "FK_92a1be32709a7808e922e9dd13a" FOREIGN KEY ("category_id") REFERENCES "career_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "careers" ADD CONSTRAINT "FK_bfb7acb6d0333f910a7090eb775" FOREIGN KEY ("category_id") REFERENCES "career_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "career_translations" ADD CONSTRAINT "FK_1be54f657c082d330605bd44667" FOREIGN KEY ("career_id") REFERENCES "careers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_applications" ADD CONSTRAINT "FK_56c68b13c9e75586c2d27309573" FOREIGN KEY ("career_id") REFERENCES "careers"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_applications" DROP CONSTRAINT "FK_56c68b13c9e75586c2d27309573"`);
        await queryRunner.query(`ALTER TABLE "career_translations" DROP CONSTRAINT "FK_1be54f657c082d330605bd44667"`);
        await queryRunner.query(`ALTER TABLE "careers" DROP CONSTRAINT "FK_bfb7acb6d0333f910a7090eb775"`);
        await queryRunner.query(`ALTER TABLE "career_category_translations" DROP CONSTRAINT "FK_92a1be32709a7808e922e9dd13a"`);
        await queryRunner.query(`DROP TABLE "job_applications"`);
        await queryRunner.query(`DROP TYPE "public"."job_applications_status_enum"`);
        await queryRunner.query(`DROP TABLE "career_translations"`);
        await queryRunner.query(`DROP TABLE "careers"`);
        await queryRunner.query(`DROP TYPE "public"."careers_job_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."careers_status_enum"`);
        await queryRunner.query(`DROP TABLE "career_category_translations"`);
        await queryRunner.query(`DROP TABLE "career_categories"`);
    }

}
