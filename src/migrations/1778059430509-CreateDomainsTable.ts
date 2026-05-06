import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateDomainsTable1778059430509 implements MigrationInterface {
    name = 'CreateDomainsTable1778059430509'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."domains_status_enum" AS ENUM('active', 'inactive')`);
        await queryRunner.query(`CREATE TABLE "domains" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "image" character varying(500), "order" integer NOT NULL DEFAULT '0', "status" "public"."domains_status_enum" NOT NULL DEFAULT 'active', CONSTRAINT "PK_05a6b087662191c2ea7f7ddfc4d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "domain_translations" ("id" SERIAL NOT NULL, "domain_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, "description" text, CONSTRAINT "UQ_f0a156abab05e531fa92830ddd1" UNIQUE ("domain_id", "lang"), CONSTRAINT "PK_5c171200baa46ae1856dd8fa0c4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "domains" ADD CONSTRAINT "FK_ac361f844de6f54f60c9c47b533" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "domain_translations" ADD CONSTRAINT "FK_3dc94de6a578854b50809faac02" FOREIGN KEY ("domain_id") REFERENCES "domains"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "domain_translations" DROP CONSTRAINT "FK_3dc94de6a578854b50809faac02"`);
        await queryRunner.query(`ALTER TABLE "domains" DROP CONSTRAINT "FK_ac361f844de6f54f60c9c47b533"`);
        await queryRunner.query(`DROP TABLE "domain_translations"`);
        await queryRunner.query(`DROP TABLE "domains"`);
        await queryRunner.query(`DROP TYPE "public"."domains_status_enum"`);
    }

}
