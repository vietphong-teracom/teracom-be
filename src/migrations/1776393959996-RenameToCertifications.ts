import { MigrationInterface, QueryRunner } from "typeorm";

export class RenameToCertifications1776393959996 implements MigrationInterface {
    name = 'RenameToCertifications1776393959996'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "certification_categories" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_7244e7a5fc544223dca3811128d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "certification_category_translations" ("id" SERIAL NOT NULL, "category_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, CONSTRAINT "UQ_1f275a20973ef8d39838c2cac01" UNIQUE ("category_id", "lang"), CONSTRAINT "PK_e5b8cb48fee69f2a0af834ab520" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "certifications" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "category_id" integer NOT NULL, "logo" character varying(500), "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_fd763d412e4a1fb1b6dadd6e72b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "certification_translations" ("id" SERIAL NOT NULL, "certification_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, "description" text, CONSTRAINT "UQ_b81e6d89cfd1dcf084607d0bb0b" UNIQUE ("certification_id", "lang"), CONSTRAINT "PK_841760205064c7939b67dad64a7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "certification_category_translations" ADD CONSTRAINT "FK_3b70aa9f3160c0bd2c1affebef7" FOREIGN KEY ("category_id") REFERENCES "certification_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certifications" ADD CONSTRAINT "FK_2a061610e9e05a645cd61a5102e" FOREIGN KEY ("category_id") REFERENCES "certification_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certification_translations" ADD CONSTRAINT "FK_7757e99750f34c747b1239a5f15" FOREIGN KEY ("certification_id") REFERENCES "certifications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "certification_translations" DROP CONSTRAINT "FK_7757e99750f34c747b1239a5f15"`);
        await queryRunner.query(`ALTER TABLE "certifications" DROP CONSTRAINT "FK_2a061610e9e05a645cd61a5102e"`);
        await queryRunner.query(`ALTER TABLE "certification_category_translations" DROP CONSTRAINT "FK_3b70aa9f3160c0bd2c1affebef7"`);
        await queryRunner.query(`DROP TABLE "certification_translations"`);
        await queryRunner.query(`DROP TABLE "certifications"`);
        await queryRunner.query(`DROP TABLE "certification_category_translations"`);
        await queryRunner.query(`DROP TABLE "certification_categories"`);
    }

}
