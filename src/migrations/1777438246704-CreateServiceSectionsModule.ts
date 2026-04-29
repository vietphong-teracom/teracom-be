import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateServiceSectionsModule1777438246704 implements MigrationInterface {
    name = 'CreateServiceSectionsModule1777438246704'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "home_sections" DROP CONSTRAINT "FK_ef93cf7b214509bd0adc70f02f9"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP CONSTRAINT "FK_970fb512c61b24acf19069aef49"`);
        await queryRunner.query(`ALTER TABLE "home_sections" DROP CONSTRAINT "UQ_4806d70ac029dfb6fb3fb090f66"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP CONSTRAINT "UQ_fe5eb49814718d354f6852d30a0"`);
        await queryRunner.query(`CREATE TYPE "public"."services_status_enum" AS ENUM('draft', 'published', 'archived')`);
        await queryRunner.query(`CREATE TABLE "services" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "slug" character varying(255) NOT NULL, "thumbnail" character varying(500), "icon" character varying(500), "order" integer NOT NULL DEFAULT '0', "status" "public"."services_status_enum" NOT NULL DEFAULT 'draft', CONSTRAINT "PK_ba2d347a3168a296416c6c5ccb2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_translations" ("id" SERIAL NOT NULL, "service_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, "short_description" character varying(500), "meta_title" character varying(70), "meta_description" character varying(160), CONSTRAINT "UQ_8e1b3be1cc203f636f630e45956" UNIQUE ("service_id", "lang"), CONSTRAINT "PK_887292540272908992d43b2145b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_blocks" ("id" SERIAL NOT NULL, "service_id" integer NOT NULL, "block_key" character varying(100) NOT NULL, "order" integer NOT NULL DEFAULT '0', "image" character varying(500), "images" jsonb, CONSTRAINT "PK_059c8932a9c32f82e1f7ccd8e8c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_block_translations" ("id" SERIAL NOT NULL, "block_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "tag" character varying(100), "heading" character varying(255), "subheading" character varying(500), "body" text, "items" jsonb, CONSTRAINT "UQ_11f15e5067c882680e0ca15ac6d" UNIQUE ("block_id", "lang"), CONSTRAINT "PK_d75ffb2b770807b15f3fa0bd8b0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_sections" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "section_key" character varying(100) NOT NULL, "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "image" character varying(500), CONSTRAINT "UQ_d0a58b1e3d62f9ee2febb38eb83" UNIQUE ("site_id", "section_key"), CONSTRAINT "PK_c1b9911786f5e5b6b40f79d1221" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_section_translations" ("id" SERIAL NOT NULL, "section_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "tag" character varying(100), "heading" character varying(255), "subheading" character varying(500), CONSTRAINT "UQ_81d72559cb9c1ff81c41ba9185b" UNIQUE ("section_id", "lang"), CONSTRAINT "PK_4c1000bf4b410da7ff197e2e81a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "home_sections_id_seq" OWNED BY "home_sections"."id"`);
        await queryRunner.query(`ALTER TABLE "home_sections" ALTER COLUMN "id" SET DEFAULT nextval('"home_sections_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "home_sections" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "home_section_translations_id_seq" OWNED BY "home_section_translations"."id"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ALTER COLUMN "id" SET DEFAULT nextval('"home_section_translations_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "home_sections" ADD CONSTRAINT "UQ_86c9ff6b40c1e8b182c0f1e2073" UNIQUE ("site_id", "section_key")`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD CONSTRAINT "UQ_44bbdfc77d41593b4c508533844" UNIQUE ("section_id", "lang")`);
        await queryRunner.query(`ALTER TABLE "services" ADD CONSTRAINT "FK_47d292fffef5ecfac74877564e2" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_translations" ADD CONSTRAINT "FK_aa77d95da2dedd8121e39f9be82" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_blocks" ADD CONSTRAINT "FK_5ac8fe8a110cad7e873df11be64" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_block_translations" ADD CONSTRAINT "FK_46969fe84f729e8f3ef5bcaa958" FOREIGN KEY ("block_id") REFERENCES "service_blocks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_sections" ADD CONSTRAINT "FK_41f82de51c01cb5e9cea2c47946" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_section_translations" ADD CONSTRAINT "FK_ba452fe2704ae213c18194d9869" FOREIGN KEY ("section_id") REFERENCES "service_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "home_sections" ADD CONSTRAINT "FK_99a6885701a5e25e17dffd63b49" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD CONSTRAINT "FK_de81cc5555fb027c9b215ca7d17" FOREIGN KEY ("section_id") REFERENCES "home_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP CONSTRAINT "FK_de81cc5555fb027c9b215ca7d17"`);
        await queryRunner.query(`ALTER TABLE "home_sections" DROP CONSTRAINT "FK_99a6885701a5e25e17dffd63b49"`);
        await queryRunner.query(`ALTER TABLE "service_section_translations" DROP CONSTRAINT "FK_ba452fe2704ae213c18194d9869"`);
        await queryRunner.query(`ALTER TABLE "service_sections" DROP CONSTRAINT "FK_41f82de51c01cb5e9cea2c47946"`);
        await queryRunner.query(`ALTER TABLE "service_block_translations" DROP CONSTRAINT "FK_46969fe84f729e8f3ef5bcaa958"`);
        await queryRunner.query(`ALTER TABLE "service_blocks" DROP CONSTRAINT "FK_5ac8fe8a110cad7e873df11be64"`);
        await queryRunner.query(`ALTER TABLE "service_translations" DROP CONSTRAINT "FK_aa77d95da2dedd8121e39f9be82"`);
        await queryRunner.query(`ALTER TABLE "services" DROP CONSTRAINT "FK_47d292fffef5ecfac74877564e2"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP CONSTRAINT "UQ_44bbdfc77d41593b4c508533844"`);
        await queryRunner.query(`ALTER TABLE "home_sections" DROP CONSTRAINT "UQ_86c9ff6b40c1e8b182c0f1e2073"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ALTER COLUMN "id" SET DEFAULT nextval('page_section_translations_id_seq')`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "home_section_translations_id_seq"`);
        await queryRunner.query(`ALTER TABLE "home_sections" ALTER COLUMN "id" SET DEFAULT nextval('page_sections_id_seq')`);
        await queryRunner.query(`ALTER TABLE "home_sections" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "home_sections_id_seq"`);
        await queryRunner.query(`DROP TABLE "service_section_translations"`);
        await queryRunner.query(`DROP TABLE "service_sections"`);
        await queryRunner.query(`DROP TABLE "service_block_translations"`);
        await queryRunner.query(`DROP TABLE "service_blocks"`);
        await queryRunner.query(`DROP TABLE "service_translations"`);
        await queryRunner.query(`DROP TABLE "services"`);
        await queryRunner.query(`DROP TYPE "public"."services_status_enum"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD CONSTRAINT "UQ_fe5eb49814718d354f6852d30a0" UNIQUE ("section_id", "lang")`);
        await queryRunner.query(`ALTER TABLE "home_sections" ADD CONSTRAINT "UQ_4806d70ac029dfb6fb3fb090f66" UNIQUE ("site_id", "section_key")`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD CONSTRAINT "FK_970fb512c61b24acf19069aef49" FOREIGN KEY ("section_id") REFERENCES "home_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "home_sections" ADD CONSTRAINT "FK_ef93cf7b214509bd0adc70f02f9" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
