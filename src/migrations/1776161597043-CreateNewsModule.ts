import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateNewsModule1776161597043 implements MigrationInterface {
    name = 'CreateNewsModule1776161597043'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_refresh_tokens" DROP CONSTRAINT "FK_user_refresh_tokens_user"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_role_permissions_role"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_role_permissions_permission"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_user_roles_user"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_user_roles_role"`);
        await queryRunner.query(`CREATE TABLE "news_categories" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "parent_id" integer, "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_20eed6c3ae534e7721fa44874a3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "news_category_translations" ("id" SERIAL NOT NULL, "category_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "slug" character varying NOT NULL, "name" character varying(255) NOT NULL, "meta_title" character varying(70), "meta_description" character varying(500), CONSTRAINT "UQ_9e1a00aabe1b764bffe5865adf9" UNIQUE ("slug"), CONSTRAINT "UQ_ae5dec699c5fe9c4867684e570c" UNIQUE ("category_id", "lang"), CONSTRAINT "PK_b28949db42f49a5e24594df158c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "news_tags" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "slug" character varying(255) NOT NULL, "name_vi" character varying(255) NOT NULL, "name_en" character varying(255), "name_ja" character varying(255), CONSTRAINT "UQ_419e57e024f5eef4d6612a3b2e2" UNIQUE ("slug"), CONSTRAINT "PK_c776d0850982119595098940a88" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."news_status_enum" AS ENUM('draft', 'published', 'archived')`);
        await queryRunner.query(`CREATE TABLE "news" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "created_by" integer, "updated_by" integer, "id" SERIAL NOT NULL, "thumbnail" character varying(500), "status" "public"."news_status_enum" NOT NULL DEFAULT 'draft', "published_at" TIMESTAMP WITH TIME ZONE, "view_count" integer NOT NULL DEFAULT '0', "is_featured" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_39a43dfcb6007180f04aff2357e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "news_translations" ("id" SERIAL NOT NULL, "news_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "slug" character varying(255) NOT NULL, "title" character varying(500) NOT NULL, "excerpt" text, "meta_title" character varying(70), "meta_description" character varying(160), "meta_keywords" character varying(500), "og_title" character varying(70), "og_description" character varying(300), "og_image" character varying(500), "canonical_url" character varying(500), CONSTRAINT "UQ_736380dde48a2824ba9ad403c94" UNIQUE ("slug"), CONSTRAINT "UQ_bfd76ecd8944fc36ca3f706db04" UNIQUE ("news_id", "lang"), CONSTRAINT "PK_aa28099d8337dedcf1fb7537bbc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."news_blocks_type_enum" AS ENUM('richtext', 'image', 'video', 'quote', 'divider')`);
        await queryRunner.query(`CREATE TABLE "news_blocks" ("id" SERIAL NOT NULL, "news_id" integer NOT NULL, "lang" character varying(5) NOT NULL, "type" "public"."news_blocks_type_enum" NOT NULL DEFAULT 'richtext', "order" integer NOT NULL, "content" text, "caption" character varying(500), "metadata" jsonb, CONSTRAINT "UQ_09e7931a45e363b286c5aca54d0" UNIQUE ("news_id", "lang", "order"), CONSTRAINT "PK_4236bd417442277562f4935f544" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "news_category_map" ("news_id" integer NOT NULL, "category_id" integer NOT NULL, CONSTRAINT "PK_f2534ba1f23c9351d0864fc8669" PRIMARY KEY ("news_id", "category_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_0e94fc02e4f284a76465ad6a3e" ON "news_category_map" ("news_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_b19875065d79e8fb57a77a90ab" ON "news_category_map" ("category_id") `);
        await queryRunner.query(`CREATE TABLE "news_tag_map" ("news_id" integer NOT NULL, "tag_id" integer NOT NULL, CONSTRAINT "PK_3cb5a7759558090afabf9554d95" PRIMARY KEY ("news_id", "tag_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e195a15daf6be6d5dca4cc8724" ON "news_tag_map" ("news_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_755e9d24b0821b33f29efce68b" ON "news_tag_map" ("tag_id") `);
        await queryRunner.query(`ALTER TYPE "public"."permission_action_enum" RENAME TO "permission_action_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."permissions_action_enum" AS ENUM('create', 'read', 'update', 'delete', '*')`);
        await queryRunner.query(`ALTER TABLE "permissions" ALTER COLUMN "action" TYPE "public"."permissions_action_enum" USING "action"::"text"::"public"."permissions_action_enum"`);
        await queryRunner.query(`DROP TYPE "public"."permission_action_enum_old"`);
        await queryRunner.query(`ALTER TYPE "public"."permission_http_method_enum" RENAME TO "permission_http_method_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."permissions_http_method_enum" AS ENUM('GET', 'POST', 'PUT', 'PATCH', 'DELETE', '*')`);
        await queryRunner.query(`ALTER TABLE "permissions" ALTER COLUMN "http_method" TYPE "public"."permissions_http_method_enum" USING "http_method"::"text"::"public"."permissions_http_method_enum"`);
        await queryRunner.query(`DROP TYPE "public"."permission_http_method_enum_old"`);
        await queryRunner.query(`CREATE INDEX "IDX_178199805b901ccd220ab7740e" ON "role_permissions" ("role_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_17022daf3f885f7d35423e9971" ON "role_permissions" ("permission_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_87b8888186ca9769c960e92687" ON "user_roles" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_b23c65e50a758245a33ee35fda" ON "user_roles" ("role_id") `);
        await queryRunner.query(`ALTER TABLE "news_categories" ADD CONSTRAINT "FK_d95fa89a24aac2a9120b5409f10" FOREIGN KEY ("parent_id") REFERENCES "news_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_category_translations" ADD CONSTRAINT "FK_85a69fa0743fc6e0d7edc8d15d2" FOREIGN KEY ("category_id") REFERENCES "news_categories"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_translations" ADD CONSTRAINT "FK_f6463f823b5554ecccc3312370a" FOREIGN KEY ("news_id") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "news_blocks" ADD CONSTRAINT "FK_06ffb8c7986b0882b318191802d" FOREIGN KEY ("news_id") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_refresh_tokens" ADD CONSTRAINT "FK_15ffbf3cf712c581611caf2130a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_178199805b901ccd220ab7740ec" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_17022daf3f885f7d35423e9971e" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_87b8888186ca9769c960e926870" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_b23c65e50a758245a33ee35fda1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "news_category_map" ADD CONSTRAINT "FK_0e94fc02e4f284a76465ad6a3ee" FOREIGN KEY ("news_id") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "news_category_map" ADD CONSTRAINT "FK_b19875065d79e8fb57a77a90ab4" FOREIGN KEY ("category_id") REFERENCES "news_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "news_tag_map" ADD CONSTRAINT "FK_e195a15daf6be6d5dca4cc87246" FOREIGN KEY ("news_id") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "news_tag_map" ADD CONSTRAINT "FK_755e9d24b0821b33f29efce68bc" FOREIGN KEY ("tag_id") REFERENCES "news_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "news_tag_map" DROP CONSTRAINT "FK_755e9d24b0821b33f29efce68bc"`);
        await queryRunner.query(`ALTER TABLE "news_tag_map" DROP CONSTRAINT "FK_e195a15daf6be6d5dca4cc87246"`);
        await queryRunner.query(`ALTER TABLE "news_category_map" DROP CONSTRAINT "FK_b19875065d79e8fb57a77a90ab4"`);
        await queryRunner.query(`ALTER TABLE "news_category_map" DROP CONSTRAINT "FK_0e94fc02e4f284a76465ad6a3ee"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_b23c65e50a758245a33ee35fda1"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_87b8888186ca9769c960e926870"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_17022daf3f885f7d35423e9971e"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_178199805b901ccd220ab7740ec"`);
        await queryRunner.query(`ALTER TABLE "user_refresh_tokens" DROP CONSTRAINT "FK_15ffbf3cf712c581611caf2130a"`);
        await queryRunner.query(`ALTER TABLE "news_blocks" DROP CONSTRAINT "FK_06ffb8c7986b0882b318191802d"`);
        await queryRunner.query(`ALTER TABLE "news_translations" DROP CONSTRAINT "FK_f6463f823b5554ecccc3312370a"`);
        await queryRunner.query(`ALTER TABLE "news_category_translations" DROP CONSTRAINT "FK_85a69fa0743fc6e0d7edc8d15d2"`);
        await queryRunner.query(`ALTER TABLE "news_categories" DROP CONSTRAINT "FK_d95fa89a24aac2a9120b5409f10"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b23c65e50a758245a33ee35fda"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_87b8888186ca9769c960e92687"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_17022daf3f885f7d35423e9971"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_178199805b901ccd220ab7740e"`);
        await queryRunner.query(`CREATE TYPE "public"."permission_http_method_enum_old" AS ENUM('GET', 'POST', 'PUT', 'PATCH', 'DELETE', '*')`);
        await queryRunner.query(`ALTER TABLE "permissions" ALTER COLUMN "http_method" TYPE "public"."permission_http_method_enum_old" USING "http_method"::"text"::"public"."permission_http_method_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."permissions_http_method_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."permission_http_method_enum_old" RENAME TO "permission_http_method_enum"`);
        await queryRunner.query(`CREATE TYPE "public"."permission_action_enum_old" AS ENUM('create', 'read', 'update', 'delete', '*')`);
        await queryRunner.query(`ALTER TABLE "permissions" ALTER COLUMN "action" TYPE "public"."permission_action_enum_old" USING "action"::"text"::"public"."permission_action_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."permissions_action_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."permission_action_enum_old" RENAME TO "permission_action_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_755e9d24b0821b33f29efce68b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e195a15daf6be6d5dca4cc8724"`);
        await queryRunner.query(`DROP TABLE "news_tag_map"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b19875065d79e8fb57a77a90ab"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0e94fc02e4f284a76465ad6a3e"`);
        await queryRunner.query(`DROP TABLE "news_category_map"`);
        await queryRunner.query(`DROP TABLE "news_blocks"`);
        await queryRunner.query(`DROP TYPE "public"."news_blocks_type_enum"`);
        await queryRunner.query(`DROP TABLE "news_translations"`);
        await queryRunner.query(`DROP TABLE "news"`);
        await queryRunner.query(`DROP TYPE "public"."news_status_enum"`);
        await queryRunner.query(`DROP TABLE "news_tags"`);
        await queryRunner.query(`DROP TABLE "news_category_translations"`);
        await queryRunner.query(`DROP TABLE "news_categories"`);
        await queryRunner.query(`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_user_roles_role" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_roles" ADD CONSTRAINT "FK_user_roles_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_role_permissions_permission" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_role_permissions_role" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_refresh_tokens" ADD CONSTRAINT "FK_user_refresh_tokens_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
