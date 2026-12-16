import { relations } from "drizzle-orm";
import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";
import { Users } from "./User.ts";

export const Roles = table("roles", {
    id: t.serial().primaryKey(),
    role: t.varchar({ length: 50 }).notNull().default("user"),
    createdAt: t.timestamp().defaultNow(),
    updatedAt: t.timestamp().defaultNow(),
});

export const RolesRelations = relations(Roles, ({ many }) => ({
    users: many(Users),   // one role → many users
}));