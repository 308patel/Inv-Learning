import { relations } from "drizzle-orm";
import { pgTable as table } from "drizzle-orm/pg-core";
import * as t from "drizzle-orm/pg-core";
import { Users } from "./User.ts";

export const FollowFollowing = table("follow_following", {
    id: t.serial().primaryKey(),
    followerId: t.integer().references(() => Users.id).notNull(),
    followingId: t.integer().references(() => Users.id).notNull(),
    createdBy: t.integer().default(1),
    updatedBy: t.integer().default(1),
});

export const FollowFollowingRelations = relations(FollowFollowing, ({ one }) => ({
    follower: one(Users, {
        fields: [FollowFollowing.followerId],
        references: [Users.id],
    }),
    following: one(Users, {
        fields: [FollowFollowing.followingId],
        references: [Users.id],
    }),
}));
