import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCompanyProfilesTables1777884896365 implements MigrationInterface {
    name = 'CreateCompanyProfilesTables1777884896365'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."company_profiles_type_enum" AS ENUM('company', 'product', 'technical', 'other')`);
        await queryRunner.query(`CREATE TABLE "company_profiles" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "type" "public"."company_profiles_type_enum" NOT NULL DEFAULT 'company', "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_1980200b310bd1e2ac86aa1ae4a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "company_profile_translations" ("id" SERIAL NOT NULL, "company_profile_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "label" character varying(255), "file_url" character varying(1000), CONSTRAINT "UQ_2e83a63f346c61bf468c83e6136" UNIQUE ("company_profile_id", "lang"), CONSTRAINT "PK_d453bc8b80cb9f88cac5b9bd906" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "company_profiles" ADD CONSTRAINT "FK_3ebdf546e83579bf09b08bbad89" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "company_profile_translations" ADD CONSTRAINT "FK_40fd046e5297cf2e07af1c489b5" FOREIGN KEY ("company_profile_id") REFERENCES "company_profiles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "company_profile_translations" DROP CONSTRAINT "FK_40fd046e5297cf2e07af1c489b5"`);
        await queryRunner.query(`ALTER TABLE "company_profiles" DROP CONSTRAINT "FK_3ebdf546e83579bf09b08bbad89"`);
        await queryRunner.query(`DROP TABLE "company_profile_translations"`);
        await queryRunner.query(`DROP TABLE "company_profiles"`);
        await queryRunner.query(`DROP TYPE "public"."company_profiles_type_enum"`);
    }

}
