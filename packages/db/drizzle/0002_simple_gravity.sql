CREATE TABLE "device_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(120) NOT NULL,
	"name" varchar(160) NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "device_types_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "solutions" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(160) NOT NULL,
	"title" varchar(220) NOT NULL,
	"description" text NOT NULL,
	"device_type_id" integer,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "solutions_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "service_type" varchar(40) DEFAULT 'revision' NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "device_type_id" integer;--> statement-breakpoint
ALTER TABLE "solutions" ADD CONSTRAINT "solutions_device_type_id_device_types_id_fk" FOREIGN KEY ("device_type_id") REFERENCES "public"."device_types"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "solutions_device_type_id_idx" ON "solutions" USING btree ("device_type_id");--> statement-breakpoint
CREATE INDEX "solutions_published_at_idx" ON "solutions" USING btree ("published_at");--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_device_type_id_device_types_id_fk" FOREIGN KEY ("device_type_id") REFERENCES "public"."device_types"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "services_device_type_id_idx" ON "services" USING btree ("device_type_id");