import { pgTable, index, unique, integer, varchar, timestamp, serial, foreignKey, text, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const categories = pgTable("categories", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "categories_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	name: varchar({ length: 50 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("categories_name_idx").using("btree", table.name.asc().nullsLast().op("text_ops")),
	unique("categories_name_unique").on(table.name),
]);

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const comments = pgTable("comments", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "comments_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	confessionId: integer("confession_id").notNull(),
	content: text().notNull(),
	authorName: varchar("author_name", { length: 50 }),
	isAnonymous: boolean("is_anonymous").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("comments_confession_id_idx").using("btree", table.confessionId.asc().nullsLast().op("int4_ops")),
	index("comments_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	foreignKey({
			columns: [table.confessionId],
			foreignColumns: [confessions.id],
			name: "comments_confession_id_confessions_id_fk"
		}).onDelete("cascade"),
]);

export const confessions = pgTable("confessions", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "confessions_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	content: text().notNull(),
	authorName: varchar("author_name", { length: 50 }),
	isAnonymous: boolean("is_anonymous").default(true).notNull(),
	imageUrl: text("image_url"),
	likesCount: integer("likes_count").default(0).notNull(),
	commentsCount: integer("comments_count").default(0).notNull(),
	categoryId: integer("category_id"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("confessions_category_id_idx").using("btree", table.categoryId.asc().nullsLast().op("int4_ops")),
	index("confessions_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	index("confessions_likes_count_idx").using("btree", table.likesCount.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.categoryId],
			foreignColumns: [categories.id],
			name: "confessions_category_id_categories_id_fk"
		}),
]);

export const likes = pgTable("likes", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "likes_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	confessionId: integer("confession_id").notNull(),
	ipHash: varchar("ip_hash", { length: 64 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("likes_confession_id_idx").using("btree", table.confessionId.asc().nullsLast().op("int4_ops")),
	index("likes_ip_hash_idx").using("btree", table.ipHash.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.confessionId],
			foreignColumns: [confessions.id],
			name: "likes_confession_id_confessions_id_fk"
		}).onDelete("cascade"),
]);

export const infos = pgTable("infos", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "infos_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	title: varchar({ length: 200 }).notNull(),
	content: text(),
	authorName: varchar("author_name", { length: 50 }),
	isAnonymous: boolean("is_anonymous").default(true).notNull(),
	attachmentUrl: text("attachment_url"),
	attachmentName: varchar("attachment_name", { length: 255 }),
	attachmentType: varchar("attachment_type", { length: 50 }),
	likesCount: integer("likes_count").default(0).notNull(),
	viewsCount: integer("views_count").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	type: varchar({ length: 20 }).default('text'),
}, (table) => [
	index("infos_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	index("infos_likes_count_idx").using("btree", table.likesCount.asc().nullsLast().op("int4_ops")),
	index("infos_views_count_idx").using("btree", table.viewsCount.asc().nullsLast().op("int4_ops")),
]);
