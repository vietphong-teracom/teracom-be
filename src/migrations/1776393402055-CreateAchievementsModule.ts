import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAchievementsModule1776393402055 implements MigrationInterface {
    name = 'CreateAchievementsModule1776393402055'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "achievement_categories" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_635deb35a45a6488612033d68e6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "achievement_category_translations" ("id" SERIAL NOT NULL, "category_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, CONSTRAINT "UQ_ec5117559d77a8496278c1a4ab3" UNIQUE ("category_id", "lang"), CONSTRAINT "PK_729145eec749a5542f49f59306a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "achievements" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "category_id" integer NOT NULL, "logo" character varying(500), "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_1bc19c37c6249f70186f318d71d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "achievement_translations" ("id" SERIAL NOT NULL, "achievement_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, "description" text, CONSTRAINT "UQ_8f8cda6a5b64508f064dc5d9061" UNIQUE ("achievement_id", "lang"), CONSTRAINT "PK_c70a1e4d2649b030b4b729d34f6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "achievement_category_translations" ADD CONSTRAINT "FK_517ce0dd26db4cd424d89e837ef" FOREIGN KEY ("category_id") REFERENCES "achievement_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "achievements" ADD CONSTRAINT "FK_83bf9cfb0ea2c1ac752d6966073" FOREIGN KEY ("category_id") REFERENCES "achievement_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "achievement_translations" ADD CONSTRAINT "FK_1b05169ab14ef2bd2b19dd903ee" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "achievement_translations" DROP CONSTRAINT "FK_1b05169ab14ef2bd2b19dd903ee"`);
        await queryRunner.query(`ALTER TABLE "achievements" DROP CONSTRAINT "FK_83bf9cfb0ea2c1ac752d6966073"`);
        await queryRunner.query(`ALTER TABLE "achievement_category_translations" DROP CONSTRAINT "FK_517ce0dd26db4cd424d89e837ef"`);
        await queryRunner.query(`DROP TABLE "achievement_translations"`);
        await queryRunner.query(`DROP TABLE "achievements"`);
        await queryRunner.query(`DROP TABLE "achievement_category_translations"`);
        await queryRunner.query(`DROP TABLE "achievement_categories"`);
    }

}
