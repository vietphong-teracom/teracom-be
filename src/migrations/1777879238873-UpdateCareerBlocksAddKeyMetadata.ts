import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateCareerBlocksAddKeyMetadata1777879238873 implements MigrationInterface {
    name = 'UpdateCareerBlocksAddKeyMetadata1777879238873'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "career_blocks" ADD "key" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ADD "metadata" jsonb`);
        await queryRunner.query(`ALTER TYPE "public"."career_blocks_type_enum" RENAME TO "career_blocks_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."career_blocks_type_enum" AS ENUM('richtext', 'image', 'video', 'quote', 'divider')`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ALTER COLUMN "type" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ALTER COLUMN "type" TYPE "public"."career_blocks_type_enum" USING "type"::"text"::"public"."career_blocks_type_enum"`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ALTER COLUMN "type" SET DEFAULT 'richtext'`);
        await queryRunner.query(`DROP TYPE "public"."career_blocks_type_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."career_blocks_type_enum_old" AS ENUM('description', 'requirements', 'benefits', 'richtext', 'image')`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ALTER COLUMN "type" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ALTER COLUMN "type" TYPE "public"."career_blocks_type_enum_old" USING "type"::"text"::"public"."career_blocks_type_enum_old"`);
        await queryRunner.query(`ALTER TABLE "career_blocks" ALTER COLUMN "type" SET DEFAULT 'richtext'`);
        await queryRunner.query(`DROP TYPE "public"."career_blocks_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."career_blocks_type_enum_old" RENAME TO "career_blocks_type_enum"`);
        await queryRunner.query(`ALTER TABLE "career_blocks" DROP COLUMN "metadata"`);
        await queryRunner.query(`ALTER TABLE "career_blocks" DROP COLUMN "key"`);
    }

}
