import { MigrationInterface, QueryRunner } from "typeorm";

export class AddQuoteToLeadershipTranslations1777457260871 implements MigrationInterface {
    name = 'AddQuoteToLeadershipTranslations1777457260871'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "leadership_translations" ADD "quote" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP CONSTRAINT "FK_de81cc5555fb027c9b215ca7d17"`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "home_sections_id_seq" OWNED BY "home_sections"."id"`);
        await queryRunner.query(`ALTER TABLE "home_sections" ALTER COLUMN "id" SET DEFAULT nextval('"home_sections_id_seq"')`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "home_section_translations_id_seq" OWNED BY "home_section_translations"."id"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ALTER COLUMN "id" SET DEFAULT nextval('"home_section_translations_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD CONSTRAINT "FK_de81cc5555fb027c9b215ca7d17" FOREIGN KEY ("section_id") REFERENCES "home_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "home_section_translations" DROP CONSTRAINT "FK_de81cc5555fb027c9b215ca7d17"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "home_section_translations_id_seq"`);
        await queryRunner.query(`ALTER TABLE "home_sections" ALTER COLUMN "id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "home_sections_id_seq"`);
        await queryRunner.query(`ALTER TABLE "home_section_translations" ADD CONSTRAINT "FK_de81cc5555fb027c9b215ca7d17" FOREIGN KEY ("section_id") REFERENCES "home_sections"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "leadership_translations" DROP COLUMN "quote"`);
    }

}
