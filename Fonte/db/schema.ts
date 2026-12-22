import {sqliteTable, text, integer} from 'drizzle-orm/sqlite-core';
export const trees=sqliteTable('natal_trees',{
  owner:text('owner').primaryKey(),
  revision:integer('revision').notNull(),
  content:text('content').notNull(),
  updated:text('updated').notNull()
});
export const replies=sqliteTable("natal_replies",{
 id:text("id").primaryKey(), body:text("body").notNull(), stamp:integer("stamp").notNull(), kind:text("kind").notNull()
});
