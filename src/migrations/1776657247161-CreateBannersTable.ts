import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateBannersTable1776657247161 implements MigrationInterface {
    name = 'CreateBannersTable1776657247161'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_sites" DROP CONSTRAINT "FK_user_sites_user"`);
        await queryRunner.query(`ALTER TABLE "user_sites" DROP CONSTRAINT "FK_user_sites_site"`);
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_products_site"`);
        await queryRunner.query(`ALTER TABLE "partners" DROP CONSTRAINT "FK_partners_site"`);
        await queryRunner.query(`ALTER TABLE "news_categories" DROP CONSTRAINT "FK_news_categories_site"`);
        await queryRunner.query(`ALTER TABLE "news_tags" DROP CONSTRAINT "FK_news_tags_site"`);
        await queryRunner.query(`ALTER TABLE "news" DROP CONSTRAINT "FK_news_site"`);
        await queryRunner.query(`ALTER TABLE "leaderships" DROP CONSTRAINT "FK_leaderships_site"`);
        await queryRunner.query(`ALTER TABLE "contacts" DROP CONSTRAINT "FK_contacts_site"`);
        await queryRunner.query(`ALTER TABLE "career_categories" DROP CONSTRAINT "FK_career_categories_site"`);
        await queryRunner.query(`ALTER TABLE "careers" DROP CONSTRAINT "FK_careers_site"`);
        await queryRunner.query(`ALTER TABLE "job_applications" DROP CONSTRAINT "FK_job_applications_site"`);
        await queryRunner.query(`ALTER TABLE "certification_categories" DROP CONSTRAINT "FK_certification_categories_site"`);
        await queryRunner.query(`ALTER TABLE "certifications" DROP CONSTRAINT "FK_certifications_site"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_products_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_partners_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_news_categories_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_news_tags_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_news_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_leaderships_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_contacts_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_career_categories_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_careers_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_job_applications_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_certification_categories_site_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_certifications_site_id"`);
        await queryRunner.query(`ALTER TABLE "user_sites" DROP CONSTRAINT "UQ_user_sites_user_site"`);
        await queryRunner.query(`ALTER TABLE "news_tags" DROP CONSTRAINT "UQ_news_tags_slug_site"`);
        await queryRunner.query(`CREATE TYPE "public"."banners_status_enum" AS ENUM('active', 'inactive')`);
        await queryRunner.query(`CREATE TABLE "banners" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "site_id" integer NOT NULL, "title" character varying(500), "subtitle" character varying(1000), "image" character varying(500) NOT NULL, "link" character varying(500), "order" integer NOT NULL DEFAULT '0', "status" "public"."banners_status_enum" NOT NULL DEFAULT 'active', CONSTRAINT "PK_e9b186b959296fcb940790d31c3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user_sites" ADD CONSTRAINT "UQ_fb40cfe04628e6adefbe90c1eb4" UNIQUE ("user_id", "site_id")`);
        await queryRunner.query(`ALTER TABLE "user_sites" ADD CONSTRAINT "FK_876af02663eefdbbd607c736346" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_sites" ADD CONSTRAINT "FK_76a7e1a212a3784b96140b713ba" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_9e603c5d77b790d4ca647a71842" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "partners" ADD CONSTRAINT "FK_60169d4e6dbdeaeb6ce009ebea5" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_categories" ADD CONSTRAINT "FK_c857d8092d830044f99fe46cf2f" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_tags" ADD CONSTRAINT "FK_7282ad61790efe68f20ddc4a567" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news" ADD CONSTRAINT "FK_eeff1c7af58c2f266a133bb6c8e" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "leaderships" ADD CONSTRAINT "FK_fb5c7b0a1d5461ae7b5e397faa2" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "contacts" ADD CONSTRAINT "FK_4516dd31e3ebfa423ad04949c18" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "career_categories" ADD CONSTRAINT "FK_0410321a68539de98b011e9177b" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "careers" ADD CONSTRAINT "FK_547ef6474f2633685eb127e9d26" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_applications" ADD CONSTRAINT "FK_29dd211c36b192638ff28b8fef1" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certification_categories" ADD CONSTRAINT "FK_bde2ea1d23510fba4dade7f39fb" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certifications" ADD CONSTRAINT "FK_f12dc2a4898471536cc4953509b" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "banners" ADD CONSTRAINT "FK_f56a8b15310103c3c90743ea27a" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "banners" DROP CONSTRAINT "FK_f56a8b15310103c3c90743ea27a"`);
        await queryRunner.query(`ALTER TABLE "certifications" DROP CONSTRAINT "FK_f12dc2a4898471536cc4953509b"`);
        await queryRunner.query(`ALTER TABLE "certification_categories" DROP CONSTRAINT "FK_bde2ea1d23510fba4dade7f39fb"`);
        await queryRunner.query(`ALTER TABLE "job_applications" DROP CONSTRAINT "FK_29dd211c36b192638ff28b8fef1"`);
        await queryRunner.query(`ALTER TABLE "careers" DROP CONSTRAINT "FK_547ef6474f2633685eb127e9d26"`);
        await queryRunner.query(`ALTER TABLE "career_categories" DROP CONSTRAINT "FK_0410321a68539de98b011e9177b"`);
        await queryRunner.query(`ALTER TABLE "contacts" DROP CONSTRAINT "FK_4516dd31e3ebfa423ad04949c18"`);
        await queryRunner.query(`ALTER TABLE "leaderships" DROP CONSTRAINT "FK_fb5c7b0a1d5461ae7b5e397faa2"`);
        await queryRunner.query(`ALTER TABLE "news" DROP CONSTRAINT "FK_eeff1c7af58c2f266a133bb6c8e"`);
        await queryRunner.query(`ALTER TABLE "news_tags" DROP CONSTRAINT "FK_7282ad61790efe68f20ddc4a567"`);
        await queryRunner.query(`ALTER TABLE "news_categories" DROP CONSTRAINT "FK_c857d8092d830044f99fe46cf2f"`);
        await queryRunner.query(`ALTER TABLE "partners" DROP CONSTRAINT "FK_60169d4e6dbdeaeb6ce009ebea5"`);
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_9e603c5d77b790d4ca647a71842"`);
        await queryRunner.query(`ALTER TABLE "user_sites" DROP CONSTRAINT "FK_76a7e1a212a3784b96140b713ba"`);
        await queryRunner.query(`ALTER TABLE "user_sites" DROP CONSTRAINT "FK_876af02663eefdbbd607c736346"`);
        await queryRunner.query(`ALTER TABLE "user_sites" DROP CONSTRAINT "UQ_fb40cfe04628e6adefbe90c1eb4"`);
        await queryRunner.query(`DROP TABLE "banners"`);
        await queryRunner.query(`DROP TYPE "public"."banners_status_enum"`);
        await queryRunner.query(`ALTER TABLE "news_tags" ADD CONSTRAINT "UQ_news_tags_slug_site" UNIQUE ("slug", "site_id")`);
        await queryRunner.query(`ALTER TABLE "user_sites" ADD CONSTRAINT "UQ_user_sites_user_site" UNIQUE ("user_id", "site_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_certifications_site_id" ON "certifications" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_certification_categories_site_id" ON "certification_categories" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_job_applications_site_id" ON "job_applications" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_careers_site_id" ON "careers" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_career_categories_site_id" ON "career_categories" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_contacts_site_id" ON "contacts" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_leaderships_site_id" ON "leaderships" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_news_site_id" ON "news" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_news_tags_site_id" ON "news_tags" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_news_categories_site_id" ON "news_categories" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_partners_site_id" ON "partners" ("site_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_products_site_id" ON "products" ("site_id") `);
        await queryRunner.query(`ALTER TABLE "certifications" ADD CONSTRAINT "FK_certifications_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certification_categories" ADD CONSTRAINT "FK_certification_categories_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "job_applications" ADD CONSTRAINT "FK_job_applications_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "careers" ADD CONSTRAINT "FK_careers_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "career_categories" ADD CONSTRAINT "FK_career_categories_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "contacts" ADD CONSTRAINT "FK_contacts_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "leaderships" ADD CONSTRAINT "FK_leaderships_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news" ADD CONSTRAINT "FK_news_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_tags" ADD CONSTRAINT "FK_news_tags_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_categories" ADD CONSTRAINT "FK_news_categories_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "partners" ADD CONSTRAINT "FK_partners_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_products_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_sites" ADD CONSTRAINT "FK_user_sites_site" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_sites" ADD CONSTRAINT "FK_user_sites_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
