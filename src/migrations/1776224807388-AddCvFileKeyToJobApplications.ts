import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCvFileKeyToJobApplications1776224807388 implements MigrationInterface {
    name = 'AddCvFileKeyToJobApplications1776224807388'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_applications" ADD "cv_file_key" character varying(500)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_applications" DROP COLUMN "cv_file_key"`);
    }

}
