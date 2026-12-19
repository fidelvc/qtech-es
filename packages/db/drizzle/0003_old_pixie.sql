ALTER TABLE "solutions" ADD COLUMN "image_url" text;--> statement-breakpoint
ALTER TABLE "solutions" ADD COLUMN "image_alt" varchar(255) DEFAULT '' NOT NULL;