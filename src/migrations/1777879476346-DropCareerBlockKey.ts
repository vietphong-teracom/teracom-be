import { MigrationInterface, QueryRunner } from "typeorm";

export class DropCareerBlockKey1777879476346 implements MigrationInterface {
    name = 'DropCareerBlockKey1777879476346'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "career_blocks" DROP COLUMN "key"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "career_blocks" ADD "key" character varying(100)`);
    }

}
