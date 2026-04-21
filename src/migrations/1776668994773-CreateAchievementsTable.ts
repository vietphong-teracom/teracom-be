import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAchievementsTable1776668994773 implements MigrationInterface {
    name = 'CreateAchievementsTable1776668994773'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "achievements" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "icon" character varying(500), "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_1bc19c37c6249f70186f318d71d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "achievement_translations" ("id" SERIAL NOT NULL, "achievement_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "title" character varying(100) NOT NULL, "subtitle" character varying(255) NOT NULL, CONSTRAINT "UQ_8f8cda6a5b64508f064dc5d9061" UNIQUE ("achievement_id", "lang"), CONSTRAINT "PK_c70a1e4d2649b030b4b729d34f6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "achievements" ADD CONSTRAINT "FK_7f0b1f265b588ba7b45eae369dc" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "achievement_translations" ADD CONSTRAINT "FK_1b05169ab14ef2bd2b19dd903ee" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "achievement_translations" DROP CONSTRAINT "FK_1b05169ab14ef2bd2b19dd903ee"`);
        await queryRunner.query(`ALTER TABLE "achievements" DROP CONSTRAINT "FK_7f0b1f265b588ba7b45eae369dc"`);
        await queryRunner.query(`DROP TABLE "achievement_translations"`);
        await queryRunner.query(`DROP TABLE "achievements"`);
    }

}
