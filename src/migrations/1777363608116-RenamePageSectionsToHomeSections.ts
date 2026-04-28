import { MigrationInterface, QueryRunner } from "typeorm";

export class RenamePageSectionsToHomeSections1777363608116 implements MigrationInterface {
    name = 'RenamePageSectionsToHomeSections1777363608116'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "page_sections" RENAME TO "home_sections"`);
        await queryRunner.query(`ALTER TABLE "page_section_translations" RENAME TO "home_section_translations"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "home_section_translations" RENAME TO "page_section_translations"`);
        await queryRunner.query(`ALTER TABLE "home_sections" RENAME TO "page_sections"`);
    }

}
