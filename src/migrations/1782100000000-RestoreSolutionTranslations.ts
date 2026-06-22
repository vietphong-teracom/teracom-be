import { MigrationInterface, QueryRunner } from 'typeorm';

export class RestoreSolutionTranslations1782100000000 implements MigrationInterface {
  name = 'RestoreSolutionTranslations1782100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "solution_translations" (
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "created_by" integer,
        "updated_by" integer,
        "id" SERIAL NOT NULL,
        "solution_id" integer NOT NULL,
        "lang" character varying(5) NOT NULL,
        "name" character varying(255) NOT NULL,
        "short_description" character varying(500),
        "meta_title" character varying(70),
        "meta_description" character varying(160),
        CONSTRAINT "UQ_solution_translations_solution_lang" UNIQUE ("solution_id", "lang"),
        CONSTRAINT "PK_solution_translations" PRIMARY KEY ("id"),
        CONSTRAINT "FK_solution_translations_solution" FOREIGN KEY ("solution_id")
          REFERENCES "solutions"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(): Promise<void> {}
}
