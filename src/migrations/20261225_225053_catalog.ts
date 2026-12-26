import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_songs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__songs_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "artists" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"romaji" varchar,
  	"slug" varchar NOT NULL,
  	"bio" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "albums" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"romaji" varchar,
  	"slug" varchar NOT NULL,
  	"release_date" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "albums_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"artists_id" integer
  );
  
  CREATE TABLE "songs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"title" varchar,
  	"romaji" varchar,
  	"slug" varchar,
  	"album_id" integer,
  	"release_date" timestamp(3) with time zone,
  	"recommendation" varchar,
  	"cover_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_songs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "songs_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"artists_id" integer,
  	"sky_collections_id" integer
  );
  
  CREATE TABLE "_songs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_url" varchar,
  	"version_title" varchar,
  	"version_romaji" varchar,
  	"version_slug" varchar,
  	"version_album_id" integer,
  	"version_release_date" timestamp(3) with time zone,
  	"version_recommendation" varchar,
  	"version_cover_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__songs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_songs_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"artists_id" integer,
  	"sky_collections_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "artists_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "albums_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "songs_id" integer;
  ALTER TABLE "albums_rels" ADD CONSTRAINT "albums_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."albums"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "albums_rels" ADD CONSTRAINT "albums_rels_artists_fk" FOREIGN KEY ("artists_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "songs" ADD CONSTRAINT "songs_album_id_albums_id_fk" FOREIGN KEY ("album_id") REFERENCES "public"."albums"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "songs" ADD CONSTRAINT "songs_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "songs_rels" ADD CONSTRAINT "songs_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."songs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "songs_rels" ADD CONSTRAINT "songs_rels_artists_fk" FOREIGN KEY ("artists_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "songs_rels" ADD CONSTRAINT "songs_rels_sky_collections_fk" FOREIGN KEY ("sky_collections_id") REFERENCES "public"."sky_collections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_songs_v" ADD CONSTRAINT "_songs_v_parent_id_songs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."songs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_songs_v" ADD CONSTRAINT "_songs_v_version_album_id_albums_id_fk" FOREIGN KEY ("version_album_id") REFERENCES "public"."albums"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_songs_v" ADD CONSTRAINT "_songs_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_songs_v_rels" ADD CONSTRAINT "_songs_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_songs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_songs_v_rels" ADD CONSTRAINT "_songs_v_rels_artists_fk" FOREIGN KEY ("artists_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_songs_v_rels" ADD CONSTRAINT "_songs_v_rels_sky_collections_fk" FOREIGN KEY ("sky_collections_id") REFERENCES "public"."sky_collections"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "artists_slug_idx" ON "artists" USING btree ("slug");
  CREATE INDEX "artists_updated_at_idx" ON "artists" USING btree ("updated_at");
  CREATE INDEX "artists_created_at_idx" ON "artists" USING btree ("created_at");
  CREATE UNIQUE INDEX "albums_slug_idx" ON "albums" USING btree ("slug");
  CREATE INDEX "albums_updated_at_idx" ON "albums" USING btree ("updated_at");
  CREATE INDEX "albums_created_at_idx" ON "albums" USING btree ("created_at");
  CREATE INDEX "albums_rels_order_idx" ON "albums_rels" USING btree ("order");
  CREATE INDEX "albums_rels_parent_idx" ON "albums_rels" USING btree ("parent_id");
  CREATE INDEX "albums_rels_path_idx" ON "albums_rels" USING btree ("path");
  CREATE INDEX "albums_rels_artists_id_idx" ON "albums_rels" USING btree ("artists_id");
  CREATE UNIQUE INDEX "songs_url_idx" ON "songs" USING btree ("url");
  CREATE UNIQUE INDEX "songs_slug_idx" ON "songs" USING btree ("slug");
  CREATE INDEX "songs_album_idx" ON "songs" USING btree ("album_id");
  CREATE INDEX "songs_cover_idx" ON "songs" USING btree ("cover_id");
  CREATE INDEX "songs_updated_at_idx" ON "songs" USING btree ("updated_at");
  CREATE INDEX "songs_created_at_idx" ON "songs" USING btree ("created_at");
  CREATE INDEX "songs__status_idx" ON "songs" USING btree ("_status");
  CREATE INDEX "songs_rels_order_idx" ON "songs_rels" USING btree ("order");
  CREATE INDEX "songs_rels_parent_idx" ON "songs_rels" USING btree ("parent_id");
  CREATE INDEX "songs_rels_path_idx" ON "songs_rels" USING btree ("path");
  CREATE INDEX "songs_rels_artists_id_idx" ON "songs_rels" USING btree ("artists_id");
  CREATE INDEX "songs_rels_sky_collections_id_idx" ON "songs_rels" USING btree ("sky_collections_id");
  CREATE INDEX "_songs_v_parent_idx" ON "_songs_v" USING btree ("parent_id");
  CREATE INDEX "_songs_v_version_version_url_idx" ON "_songs_v" USING btree ("version_url");
  CREATE INDEX "_songs_v_version_version_slug_idx" ON "_songs_v" USING btree ("version_slug");
  CREATE INDEX "_songs_v_version_version_album_idx" ON "_songs_v" USING btree ("version_album_id");
  CREATE INDEX "_songs_v_version_version_cover_idx" ON "_songs_v" USING btree ("version_cover_id");
  CREATE INDEX "_songs_v_version_version_updated_at_idx" ON "_songs_v" USING btree ("version_updated_at");
  CREATE INDEX "_songs_v_version_version_created_at_idx" ON "_songs_v" USING btree ("version_created_at");
  CREATE INDEX "_songs_v_version_version__status_idx" ON "_songs_v" USING btree ("version__status");
  CREATE INDEX "_songs_v_created_at_idx" ON "_songs_v" USING btree ("created_at");
  CREATE INDEX "_songs_v_updated_at_idx" ON "_songs_v" USING btree ("updated_at");
  CREATE INDEX "_songs_v_latest_idx" ON "_songs_v" USING btree ("latest");
  CREATE INDEX "_songs_v_autosave_idx" ON "_songs_v" USING btree ("autosave");
  CREATE INDEX "_songs_v_rels_order_idx" ON "_songs_v_rels" USING btree ("order");
  CREATE INDEX "_songs_v_rels_parent_idx" ON "_songs_v_rels" USING btree ("parent_id");
  CREATE INDEX "_songs_v_rels_path_idx" ON "_songs_v_rels" USING btree ("path");
  CREATE INDEX "_songs_v_rels_artists_id_idx" ON "_songs_v_rels" USING btree ("artists_id");
  CREATE INDEX "_songs_v_rels_sky_collections_id_idx" ON "_songs_v_rels" USING btree ("sky_collections_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_artists_fk" FOREIGN KEY ("artists_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_albums_fk" FOREIGN KEY ("albums_id") REFERENCES "public"."albums"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_songs_fk" FOREIGN KEY ("songs_id") REFERENCES "public"."songs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_artists_id_idx" ON "payload_locked_documents_rels" USING btree ("artists_id");
  CREATE INDEX "payload_locked_documents_rels_albums_id_idx" ON "payload_locked_documents_rels" USING btree ("albums_id");
  CREATE INDEX "payload_locked_documents_rels_songs_id_idx" ON "payload_locked_documents_rels" USING btree ("songs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "artists" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "albums" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "albums_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "songs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "songs_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_songs_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_songs_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "artists" CASCADE;
  DROP TABLE "albums" CASCADE;
  DROP TABLE "albums_rels" CASCADE;
  DROP TABLE "songs" CASCADE;
  DROP TABLE "songs_rels" CASCADE;
  DROP TABLE "_songs_v" CASCADE;
  DROP TABLE "_songs_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_artists_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_albums_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_songs_fk";
  
  DROP INDEX "payload_locked_documents_rels_artists_id_idx";
  DROP INDEX "payload_locked_documents_rels_albums_id_idx";
  DROP INDEX "payload_locked_documents_rels_songs_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "artists_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "albums_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "songs_id";
  DROP TYPE "public"."enum_songs_status";
  DROP TYPE "public"."enum__songs_v_version_status";`)
}
