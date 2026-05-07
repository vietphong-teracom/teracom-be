import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropServiceSectionsTables1778500000000 implements MigrationInterface {
  name = 'DropServiceSectionsTables1778500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "service_section_translations" CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS "service_sections" CASCADE`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "service_sections" (
        "id"          SERIAL PRIMARY KEY,
        "site_id"     integer NOT NULL,
        "section_key" character varying(100) NOT NULL,
        "order"       integer NOT NULL DEFAULT 0,
        "is_active"   boolean NOT NULL DEFAULT true,
        "image"       character varying(500),
        "created_at"  TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at"  TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at"  TIMESTAMP,
        "created_by"  integer,
        "updated_by"  integer,
        CONSTRAINT "uq_service_sections_site_key" UNIQUE ("site_id", "section_key")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "service_section_translations" (
        "id"         SERIAL PRIMARY KEY,
        "section_id" integer NOT NULL,
        "lang"       character varying(5) NOT NULL,
        "tag"        character varying(100),
        "heading"    character varying(255),
        "subheading" character varying(500),
        CONSTRAINT "uq_sst_section_lang" UNIQUE ("section_id", "lang"),
        CONSTRAINT "fk_sst_section" FOREIGN KEY ("section_id")
          REFERENCES "service_sections"("id") ON DELETE CASCADE
      )
    `);
  }
}
