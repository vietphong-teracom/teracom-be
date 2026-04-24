import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateArticleSections1777026169963 implements MigrationInterface {
    name = 'CreateArticleSections1777026169963'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "article_sections" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "section_key" character varying(100) NOT NULL, "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "image" character varying(500), CONSTRAINT "UQ_6bf65a61ba10fed6abf1ee9eb12" UNIQUE ("site_id", "section_key"), CONSTRAINT "PK_63fcc85fb6172385846e6f9c961" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "article_section_translations" ("id" SERIAL NOT NULL, "section_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "tag" character varying(100), "heading" character varying(255), "subheading" character varying(500), CONSTRAINT "UQ_0f3681a538f10edbfe321f35e3b" UNIQUE ("section_id", "lang"), CONSTRAINT "PK_998f022bb2f012f6eede2a63976" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "article_sections" ADD CONSTRAINT "FK_7c0f956a526722e4a9af6463e40" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "article_section_translations" ADD CONSTRAINT "FK_76d952c6ecb0f0b8bedd73fa909" FOREIGN KEY ("section_id") REFERENCES "article_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "article_section_translations" DROP CONSTRAINT "FK_76d952c6ecb0f0b8bedd73fa909"`);
        await queryRunner.query(`ALTER TABLE "article_sections" DROP CONSTRAINT "FK_7c0f956a526722e4a9af6463e40"`);
        await queryRunner.query(`DROP TABLE "article_section_translations"`);
        await queryRunner.query(`DROP TABLE "article_sections"`);
    }

}
