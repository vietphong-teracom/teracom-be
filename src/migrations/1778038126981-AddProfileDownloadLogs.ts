import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProfileDownloadLogs1778038126981 implements MigrationInterface {
    name = 'AddProfileDownloadLogs1778038126981'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."profile_download_logs_profile_type_enum" AS ENUM('company', 'product', 'technical', 'other')`);
        await queryRunner.query(`CREATE TABLE "profile_download_logs" ("id" SERIAL NOT NULL, "site_id" integer NOT NULL, "full_name" character varying(255) NOT NULL, "company_name" character varying(255), "phone" character varying(50) NOT NULL, "email" character varying(255) NOT NULL, "profile_type" "public"."profile_download_logs_profile_type_enum", "lang" character varying(5) NOT NULL DEFAULT 'vi', "file_url" character varying(1000), "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2f68065eb71f6c875cea2ec6ff5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "profile_download_logs" ADD CONSTRAINT "FK_d4c14b4d11e028f2e1e820b18d6" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "profile_download_logs" DROP CONSTRAINT "FK_d4c14b4d11e028f2e1e820b18d6"`);
        await queryRunner.query(`DROP TABLE "profile_download_logs"`);
        await queryRunner.query(`DROP TYPE "public"."profile_download_logs_profile_type_enum"`);
    }

}
