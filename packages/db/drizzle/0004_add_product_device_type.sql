ALTER TABLE "products" ADD COLUMN "device_type_id" integer;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_device_type_id_device_types_id_fk" FOREIGN KEY ("device_type_id") REFERENCES "public"."device_types"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "products_device_type_id_idx" ON "products" USING btree ("device_type_id");