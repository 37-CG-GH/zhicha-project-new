import { relations } from "drizzle-orm/relations";
import { confessions, comments, categories, likes } from "./schema";

export const commentsRelations = relations(comments, ({one}) => ({
	confession: one(confessions, {
		fields: [comments.confessionId],
		references: [confessions.id]
	}),
}));

export const confessionsRelations = relations(confessions, ({one, many}) => ({
	comments: many(comments),
	category: one(categories, {
		fields: [confessions.categoryId],
		references: [categories.id]
	}),
	likes: many(likes),
}));

export const categoriesRelations = relations(categories, ({many}) => ({
	confessions: many(confessions),
}));

export const likesRelations = relations(likes, ({one}) => ({
	confession: one(confessions, {
		fields: [likes.confessionId],
		references: [confessions.id]
	}),
}));