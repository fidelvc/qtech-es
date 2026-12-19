import {
	boolean,
	index,
	integer,
	jsonb,
	numeric,
	pgTable,
	serial,
	text,
	timestamp,
	varchar,
} from 'drizzle-orm/pg-core';

export const categories = pgTable('categories', {
	id: serial('id').primaryKey(),
	slug: varchar('slug', { length: 120 }).notNull().unique(),
	name: varchar('name', { length: 160 }).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable(
	'products',
	{
		id: serial('id').primaryKey(),
		slug: varchar('slug', { length: 160 }).notNull().unique(),
		name: varchar('name', { length: 200 }).notNull(),
		categoryId: integer('category_id').references(() => categories.id, {
			onDelete: 'set null',
		}),
		description: text('description').notNull(),
		model: varchar('model', { length: 120 }),
		sku: varchar('sku', { length: 80 }).unique(),
		price: numeric('price', { precision: 10, scale: 2 }),
		availability: varchar('availability', { length: 40 }).notNull().default('consultar'),
		featured: boolean('featured').notNull().default(false),
		sortOrder: integer('sort_order').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
	},
	(table) => [
		index('products_category_id_idx').on(table.categoryId),
		index('products_name_idx').on(table.name),
	],
);

export const productImages = pgTable(
	'product_images',
	{
		id: serial('id').primaryKey(),
		productId: integer('product_id')
			.notNull()
			.references(() => products.id, { onDelete: 'cascade' }),
		url: text('url').notNull(),
		alt: varchar('alt', { length: 255 }).notNull().default(''),
		sortOrder: integer('sort_order').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	},
	(table) => [index('product_images_product_id_idx').on(table.productId)],
);

export const services = pgTable('services', {
	id: serial('id').primaryKey(),
	slug: varchar('slug', { length: 160 }).notNull().unique(),
	title: varchar('title', { length: 200 }).notNull(),
	description: text('description').notNull(),
	highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
	featured: boolean('featured').notNull().default(false),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inquiries = pgTable('inquiries', {
	id: serial('id').primaryKey(),
	name: varchar('name', { length: 200 }).notNull(),
	email: varchar('email', { length: 320 }).notNull(),
	center: varchar('center', { length: 200 }),
	message: text('message').notNull(),
	status: varchar('status', { length: 40 }).notNull().default('new'),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type CategoryRow = typeof categories.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type ProductImageRow = typeof productImages.$inferSelect;
export type ServiceRow = typeof services.$inferSelect;
export type InquiryRow = typeof inquiries.$inferSelect;
