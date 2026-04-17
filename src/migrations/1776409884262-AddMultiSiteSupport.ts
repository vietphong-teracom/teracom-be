import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMultiSiteSupport1776409884262 implements MigrationInterface {
  name = 'AddMultiSiteSupport1776409884262';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ─── Step 1: Tạo bảng sites ───────────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "sites" (
        "created_at"  TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at"  TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at"  TIMESTAMP,
        "created_by"  integer,
        "updated_by"  integer,
        "id"          SERIAL NOT NULL,
        "name"        character varying(255) NOT NULL,
        "slug"        character varying(100)  NOT NULL,
        "domain"      character varying(255),
        "is_active"   boolean NOT NULL DEFAULT true,
        "config"      jsonb,
        CONSTRAINT "UQ_sites_slug"  UNIQUE ("slug"),
        CONSTRAINT "PK_sites"       PRIMARY KEY ("id")
      )
    `);

    // ─── Step 2: Insert default site (Teracom) ────────────────────────────────
    await queryRunner.query(`
      INSERT INTO "sites" ("name", "slug", "domain", "is_active")
      VALUES ('Teracom', 'teracom', 'teracom.vn', true)
    `);

    // ─── Step 3: Tạo bảng user_sites ─────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE "user_sites" (
        "id"          SERIAL NOT NULL,
        "user_id"     integer NOT NULL,
        "site_id"     integer NOT NULL,
        "created_at"  TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_user_sites_user_site" UNIQUE ("user_id", "site_id"),
        CONSTRAINT "PK_user_sites"           PRIMARY KEY ("id"),
        CONSTRAINT "FK_user_sites_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_user_sites_site" FOREIGN KEY ("site_id")
          REFERENCES "sites"("id") ON DELETE CASCADE
      )
    `);

    // ─── Step 4: Gán tất cả users hiện có vào default site (id=1) ─────────────
    await queryRunner.query(`
      INSERT INTO "user_sites" ("user_id", "site_id")
      SELECT id, 1 FROM "users" WHERE deleted_at IS NULL
    `);

    // ─── Step 5: Thêm site_id (nullable) vào các bảng content ─────────────────
    const contentTables = [
      'news',
      'news_categories',
      'news_tags',
      'leaderships',
      'partners',
      'careers',
      'career_categories',
      'job_applications',
      'contacts',
      'products',
      'certification_categories',
      'certifications',
    ];

    for (const table of contentTables) {
      await queryRunner.query(
        `ALTER TABLE "${table}" ADD COLUMN "site_id" integer`,
      );
    }

    // ─── Step 6: Gán existing data vào default site ────────────────────────────
    for (const table of contentTables) {
      await queryRunner.query(`UPDATE "${table}" SET "site_id" = 1`);
    }

    // ─── Step 7: Set NOT NULL + Add FK constraints ─────────────────────────────
    for (const table of contentTables) {
      await queryRunner.query(
        `ALTER TABLE "${table}" ALTER COLUMN "site_id" SET NOT NULL`,
      );
      await queryRunner.query(`
        ALTER TABLE "${table}"
        ADD CONSTRAINT "FK_${table}_site"
        FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT
      `);
    }

    // ─── Step 8: Đổi unique constraint của news_tags (slug → slug+site_id) ─────
    await queryRunner.query(
      `ALTER TABLE "news_tags" DROP CONSTRAINT IF EXISTS "UQ_419e57e024f5eef4d6612a3b2e2"`,
    );
    // Fallback: tìm và drop bất kỳ unique constraint nào trên cột slug của news_tags
    await queryRunner.query(`
      DO $$
      DECLARE
        con_name text;
      BEGIN
        SELECT conname INTO con_name
        FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
        JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(c.conkey)
        WHERE t.relname = 'news_tags'
          AND c.contype = 'u'
          AND a.attname = 'slug'
          AND array_length(c.conkey, 1) = 1;

        IF con_name IS NOT NULL THEN
          EXECUTE 'ALTER TABLE news_tags DROP CONSTRAINT ' || quote_ident(con_name);
        END IF;
      END $$;
    `);
    await queryRunner.query(
      `ALTER TABLE "news_tags" ADD CONSTRAINT "UQ_news_tags_slug_site" UNIQUE ("slug", "site_id")`,
    );

    // ─── Step 9: Tạo indexes ───────────────────────────────────────────────────
    for (const table of contentTables) {
      await queryRunner.query(
        `CREATE INDEX "IDX_${table}_site_id" ON "${table}" ("site_id")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const contentTables = [
      'news',
      'news_categories',
      'news_tags',
      'leaderships',
      'partners',
      'careers',
      'career_categories',
      'job_applications',
      'contacts',
      'products',
      'certification_categories',
      'certifications',
    ];

    // Drop indexes
    for (const table of contentTables) {
      await queryRunner.query(`DROP INDEX IF EXISTS "IDX_${table}_site_id"`);
    }

    // Restore unique constraint trên news_tags.slug
    await queryRunner.query(
      `ALTER TABLE "news_tags" DROP CONSTRAINT IF EXISTS "UQ_news_tags_slug_site"`,
    );
    await queryRunner.query(
      `ALTER TABLE "news_tags" ADD CONSTRAINT "UQ_news_tags_slug" UNIQUE ("slug")`,
    );

    // Drop FK + column trên tất cả content tables
    for (const table of contentTables) {
      await queryRunner.query(
        `ALTER TABLE "${table}" DROP CONSTRAINT IF EXISTS "FK_${table}_site"`,
      );
      await queryRunner.query(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS "site_id"`);
    }

    // Drop user_sites và sites
    await queryRunner.query(`DROP TABLE IF EXISTS "user_sites"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "sites"`);
  }
}
