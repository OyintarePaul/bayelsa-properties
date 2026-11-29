import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_users_role" ADD VALUE IF NOT EXISTS 'user' BEFORE 'owner';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
    // Migration code
}
