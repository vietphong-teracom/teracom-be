import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration: Move Careers Section from home_sections to about_sections
 *
 * Purpose:
 * - Copy existing careers section data from home_sections to about_sections
 * - Map home_section_translations.content → about_section_translations.body
 * - Preserve all translations (vi/en/ja), items, and metadata
 * - Soft-delete careers row from home_sections to retire old data source
 *
 * Idempotent: Safe to run multiple times (checks existence before inserting)
 */
export class MoveCareersSectionToAboutUs1778510000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Copy careers section from home_sections to about_sections (if not exists)
    await queryRunner.query(`
      INSERT INTO about_sections (site_id, section_key, "order", is_active, images, created_at, updated_at, created_by, updated_by)
      SELECT site_id, section_key, "order", is_active, images, created_at, updated_at, created_by, updated_by
      FROM home_sections
      WHERE section_key = 'careers' AND deleted_at IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM about_sections 
        WHERE site_id = home_sections.site_id 
        AND section_key = 'careers'
      )
    `);

    // Step 2: Copy all translations for careers section
    // Map: home_section_translations.content → about_section_translations.body
    // Keep: items as-is (JSONB compatible)
    // Note: Only copy if target translation doesn't already exist
    await queryRunner.query(`
      INSERT INTO about_section_translations (section_id, lang, tag, heading, subheading, body, items)
      SELECT
        ast.id AS section_id,
        hst.lang,
        hst.tag,
        hst.heading,
        hst.subheading,
        hst.content AS body,
        hst.items
      FROM home_section_translations hst
      INNER JOIN home_sections hs ON hs.id = hst.section_id
      INNER JOIN about_sections ast ON ast.site_id = hs.site_id AND ast.section_key = 'careers'
      WHERE hs.section_key = 'careers' AND hs.deleted_at IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM about_section_translations
        WHERE section_id = ast.id AND lang = hst.lang
      )
    `);

    // Step 3: Update existing translations (in case they need updates)
    await queryRunner.query(`
      UPDATE about_section_translations
      SET tag = hst.tag,
          heading = hst.heading,
          subheading = hst.subheading,
          body = hst.content,
          items = hst.items
      FROM home_section_translations hst
      INNER JOIN home_sections hs ON hs.id = hst.section_id
      INNER JOIN about_section_translations ast ON ast.section_id = (
        SELECT id FROM about_sections 
        WHERE site_id = hs.site_id AND section_key = 'careers'
      )
      WHERE hs.section_key = 'careers' 
        AND hs.deleted_at IS NULL
        AND ast.lang = hst.lang
    `);

    // Step 4: Soft-delete careers section from home_sections
    // Set deleted_at to current timestamp to mark as archived
    await queryRunner.query(`
      UPDATE home_sections
      SET deleted_at = NOW()
      WHERE section_key = 'careers' AND deleted_at IS NULL
    `);

    console.log('✅ Migration completed: Careers section copied to about_sections and archived from home_sections');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Restore deleted_at on home_sections careers
    await queryRunner.query(`
      UPDATE home_sections
      SET deleted_at = NULL
      WHERE section_key = 'careers'
    `);

    // Step 2: Delete careers translations from about_sections
    await queryRunner.query(`
      DELETE FROM about_section_translations
      WHERE section_id IN (
        SELECT id FROM about_sections
        WHERE section_key = 'careers'
      )
    `);

    // Step 3: Delete careers section from about_sections
    await queryRunner.query(`
      DELETE FROM about_sections
      WHERE section_key = 'careers'
    `);

    console.log('↩️  Migration reverted: Careers section restored to home_sections');
  }
}
