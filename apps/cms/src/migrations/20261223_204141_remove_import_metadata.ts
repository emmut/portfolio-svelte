import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "media_sanity_id_idx";
  DROP INDEX "projects_sanity_id_idx";
  DROP INDEX "_projects_v_version_version_sanity_id_idx";
  DROP INDEX "experience_sanity_id_idx";
  ALTER TABLE "media" DROP COLUMN "sanity_id";
  ALTER TABLE "projects" DROP COLUMN "sanity_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_sanity_id";
  ALTER TABLE "experience" DROP COLUMN "sanity_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "sanity_id" varchar;
  ALTER TABLE "projects" ADD COLUMN "sanity_id" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_sanity_id" varchar;
  ALTER TABLE "experience" ADD COLUMN "sanity_id" varchar;
  CREATE UNIQUE INDEX "media_sanity_id_idx" ON "media" USING btree ("sanity_id");
  CREATE UNIQUE INDEX "projects_sanity_id_idx" ON "projects" USING btree ("sanity_id");
  CREATE INDEX "_projects_v_version_version_sanity_id_idx" ON "_projects_v" USING btree ("version_sanity_id");
  CREATE UNIQUE INDEX "experience_sanity_id_idx" ON "experience" USING btree ("sanity_id");`)
}
