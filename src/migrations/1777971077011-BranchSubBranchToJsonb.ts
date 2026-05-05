import { MigrationInterface, QueryRunner } from "typeorm";

export class BranchSubBranchToJsonb1777971077011 implements MigrationInterface {
    name = 'BranchSubBranchToJsonb1777971077011'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Convert varchar → jsonb array, wrap existing strings in []
        await queryRunner.query(`
            ALTER TABLE "branch_translations"
            ALTER COLUMN "sub_branch" TYPE jsonb
            USING CASE
                WHEN "sub_branch" IS NULL THEN NULL
                ELSE jsonb_build_array("sub_branch")
            END
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Rollback: take first element of the array back to varchar
        await queryRunner.query(`
            ALTER TABLE "branch_translations"
            ALTER COLUMN "sub_branch" TYPE character varying(500)
            USING CASE
                WHEN "sub_branch" IS NULL THEN NULL
                ELSE "sub_branch"->>0
            END
        `);
    }

}
