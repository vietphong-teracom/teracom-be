import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateLeadershipTables1776246981214 implements MigrationInterface {
    name = 'CreateLeadershipTables1776246981214'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."leaderships_status_enum" AS ENUM('active', 'inactive')`);
        await queryRunner.query(`CREATE TABLE "leaderships" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "avatar" character varying(500), "order" integer NOT NULL DEFAULT '0', "is_feature" boolean NOT NULL DEFAULT false, "status" "public"."leaderships_status_enum" NOT NULL DEFAULT 'active', CONSTRAINT "PK_7df50f79129e4022db9008f4483" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "leadership_translations" ("id" SERIAL NOT NULL, "leadership_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, "position" character varying(255) NOT NULL, "message" text, CONSTRAINT "UQ_5d9d668982535455c926e082f62" UNIQUE ("leadership_id", "lang"), CONSTRAINT "PK_31b65d86e53d0612035b3932ee4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "leadership_translations" ADD CONSTRAINT "FK_45eb6b317cf87c1528d6f7ffe75" FOREIGN KEY ("leadership_id") REFERENCES "leaderships"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "leadership_translations" DROP CONSTRAINT "FK_45eb6b317cf87c1528d6f7ffe75"`);
        await queryRunner.query(`DROP TABLE "leadership_translations"`);
        await queryRunner.query(`DROP TABLE "leaderships"`);
        await queryRunner.query(`DROP TYPE "public"."leaderships_status_enum"`);
    }

}
