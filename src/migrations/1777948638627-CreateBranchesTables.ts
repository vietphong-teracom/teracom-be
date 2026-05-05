import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateBranchesTables1777948638627 implements MigrationInterface {
    name = 'CreateBranchesTables1777948638627'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "branches" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "country" character varying(10) NOT NULL, "founded_at" character varying(20), "employee_count" integer, "order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "branch_translations" ("id" SERIAL NOT NULL, "branch_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255), "address" character varying(500), "ceo_name" character varying(255), "business_areas" text, "sub_branch" character varying(500), CONSTRAINT "UQ_abbad97db790311ac0a6b606359" UNIQUE ("branch_id", "lang"), CONSTRAINT "PK_fef495092badef3505c6d28f1e0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "branches" ADD CONSTRAINT "FK_674c5bfae78c8c8c31a1afc7d34" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "branch_translations" ADD CONSTRAINT "FK_3e82f6b0efcd4ad7010d6ee0fe8" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "branch_translations" DROP CONSTRAINT "FK_3e82f6b0efcd4ad7010d6ee0fe8"`);
        await queryRunner.query(`ALTER TABLE "branches" DROP CONSTRAINT "FK_674c5bfae78c8c8c31a1afc7d34"`);
        await queryRunner.query(`DROP TABLE "branch_translations"`);
        await queryRunner.query(`DROP TABLE "branches"`);
    }

}
