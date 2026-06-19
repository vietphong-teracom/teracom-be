import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSolutionsTables1781601507862 implements MigrationInterface {
  name = 'CreateSolutionsTables1781601507862';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."solutions_status_enum" AS ENUM('draft', 'published', 'archived')`,
    );
    await queryRunner.query(`
      CREATE TABLE "solution_groups" (
        "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer,
        "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "slug" character varying(255) NOT NULL,
        "icon" character varying(500), "order" integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_dc3242e0669dfd97d6a39650e2e" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "solution_group_translations" (
        "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer,
        "id" SERIAL NOT NULL, "group_id" integer NOT NULL, "lang" character varying(5) NOT NULL,
        "name" character varying(255) NOT NULL, "description" text,
        CONSTRAINT "UQ_78161224a6f1b43d9c961bdbbb2" UNIQUE ("group_id", "lang"),
        CONSTRAINT "PK_063000144fcb974d9743ac0da64" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "solutions" (
        "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer,
        "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "group_id" integer,
        "slug" character varying(255) NOT NULL, "thumbnail" character varying(500),
        "icon" character varying(500), "order" integer NOT NULL DEFAULT 0,
        "status" "public"."solutions_status_enum" NOT NULL DEFAULT 'draft',
        CONSTRAINT "PK_05589f12803f420b119df2f6170" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "solution_translations" (
        "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer,
        "id" SERIAL NOT NULL, "solution_id" integer NOT NULL, "lang" character varying(5) NOT NULL,
        "name" character varying(255) NOT NULL, "short_description" character varying(500),
        "meta_title" character varying(70), "meta_description" character varying(160),
        CONSTRAINT "UQ_0e122ab88874e398b73420bae36" UNIQUE ("solution_id", "lang"),
        CONSTRAINT "PK_dcd446925ced67c80b80f9de32b" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "solution_registrations" (
        "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer,
        "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "solution_id" integer,
        "full_name" character varying(255) NOT NULL, "company_name" character varying(255),
        "email" character varying(255) NOT NULL, "phone" character varying(50), "message" text,
        "selected_items" jsonb DEFAULT '[]', "is_read" boolean NOT NULL DEFAULT false,
        CONSTRAINT "PK_1d9e748766e96a1cfee14ac5222" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "solution_groups" ADD CONSTRAINT "FK_41546e0d53ce0ed8828b7fb6183" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "solution_group_translations" ADD CONSTRAINT "FK_fbbb01e11e7006b47ac37c552be" FOREIGN KEY ("group_id") REFERENCES "solution_groups"("id") ON DELETE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "solutions" ADD CONSTRAINT "FK_c0a15a888755e6b6a9756fea6ac" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "solutions" ADD CONSTRAINT "FK_06bf6bd91142ed15d15a8184f98" FOREIGN KEY ("group_id") REFERENCES "solution_groups"("id") ON DELETE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "solution_translations" ADD CONSTRAINT "FK_75f18c58dc0e5a999ce3b03e8c8" FOREIGN KEY ("solution_id") REFERENCES "solutions"("id") ON DELETE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "solution_registrations" ADD CONSTRAINT "FK_316a359d03ab3541a3ae72c6362" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "solution_registrations" ADD CONSTRAINT "FK_a4f312cce998342c0cfecdca9db" FOREIGN KEY ("solution_id") REFERENCES "solutions"("id") ON DELETE SET NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "solution_registrations"`);
    await queryRunner.query(`DROP TABLE "solution_translations"`);
    await queryRunner.query(`DROP TABLE "solutions"`);
    await queryRunner.query(`DROP TABLE "solution_group_translations"`);
    await queryRunner.query(`DROP TABLE "solution_groups"`);
    await queryRunner.query(`DROP TYPE "public"."solutions_status_enum"`);
  }
}
