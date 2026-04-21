import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePageSectionsTable1776737761622 implements MigrationInterface {
    name = 'CreatePageSectionsTable1776737761622'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "page_sections" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "section_key" character varying(100) NOT NULL, "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_4806d70ac029dfb6fb3fb090f66" UNIQUE ("site_id", "section_key"), CONSTRAINT "PK_febb265da4ebfa7cf6bb0e732b4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "page_section_translations" ("id" SERIAL NOT NULL, "section_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "tag" character varying(100) NOT NULL, "heading" character varying(255) NOT NULL, "subheading" character varying(500), CONSTRAINT "UQ_fe5eb49814718d354f6852d30a0" UNIQUE ("section_id", "lang"), CONSTRAINT "PK_9c0ef1cb136f825fcac97753496" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "page_sections" ADD CONSTRAINT "FK_ef93cf7b214509bd0adc70f02f9" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "page_section_translations" ADD CONSTRAINT "FK_970fb512c61b24acf19069aef49" FOREIGN KEY ("section_id") REFERENCES "page_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "page_section_translations" DROP CONSTRAINT "FK_970fb512c61b24acf19069aef49"`);
        await queryRunner.query(`ALTER TABLE "page_sections" DROP CONSTRAINT "FK_ef93cf7b214509bd0adc70f02f9"`);
        await queryRunner.query(`DROP TABLE "page_section_translations"`);
        await queryRunner.query(`DROP TABLE "page_sections"`);
    }

}
