import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";
import { Roles } from "./Role.ts";
import { relations } from "drizzle-orm";

export const Users = table("users", {
    id: t.serial().primaryKey(),
    name: t.varchar({ length: 255 }).notNull(),
    age: t.integer().notNull(),
    email: t.varchar({ length: 255 }).notNull().unique(),
    roleId: t.integer().references(() => Roles.id).notNull(),
    createdAt: t.timestamp().defaultNow(),
    updatedAt: t.timestamp().defaultNow(),
});

export const UsersRelations = relations(Users, ({ one }) => ({
  role: one(Roles, {
    fields: [Users.roleId],
    references: [Roles.id],
  }),
}));