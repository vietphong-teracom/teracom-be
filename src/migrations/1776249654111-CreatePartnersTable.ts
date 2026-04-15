import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePartnersTable1776249654111 implements MigrationInterface {
    name = 'CreatePartnersTable1776249654111'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."partners_status_enum" AS ENUM('active', 'inactive')`);
        await queryRunner.query(`CREATE TABLE "partners" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "logo" character varying(500) NOT NULL, "website" character varying(500), "order" integer NOT NULL DEFAULT '0', "status" "public"."partners_status_enum" NOT NULL DEFAULT 'active', CONSTRAINT "PK_998645b20820e4ab99aeae03b41" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "partners"`);
        await queryRunner.query(`DROP TYPE "public"."partners_status_enum"`);
    }

}
