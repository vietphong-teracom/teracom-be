import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateServiceGroups1779331429238 implements MigrationInterface {
    name = 'CreateServiceGroups1779331429238'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "service_groups" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "slug" character varying(255) NOT NULL, "icon" character varying(500), "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_c541600efebc3f4fefd3d082ef3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "service_group_translations" ("id" SERIAL NOT NULL, "group_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "name" character varying(255) NOT NULL, "description" text, CONSTRAINT "UQ_e0575d0c70fcaab1f675a8fd8a8" UNIQUE ("group_id", "lang"), CONSTRAINT "PK_53554b207e3cb0733369e6deb63" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "services" ADD "group_id" integer`);
        await queryRunner.query(`ALTER TABLE "service_groups" ADD CONSTRAINT "FK_017746202f55865e19375568755" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "service_group_translations" ADD CONSTRAINT "FK_44cd13009d81cb6f7240338b179" FOREIGN KEY ("group_id") REFERENCES "service_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "services" ADD CONSTRAINT "FK_09de0c08fbd0efe76776deaabaf" FOREIGN KEY ("group_id") REFERENCES "service_groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "services" DROP CONSTRAINT "FK_09de0c08fbd0efe76776deaabaf"`);
        await queryRunner.query(`ALTER TABLE "service_group_translations" DROP CONSTRAINT "FK_44cd13009d81cb6f7240338b179"`);
        await queryRunner.query(`ALTER TABLE "service_groups" DROP CONSTRAINT "FK_017746202f55865e19375568755"`);
        await queryRunner.query(`ALTER TABLE "services" DROP COLUMN "group_id"`);
        await queryRunner.query(`DROP TABLE "service_group_translations"`);
        await queryRunner.query(`DROP TABLE "service_groups"`);
    }

}
