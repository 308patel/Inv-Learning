import { eq } from "drizzle-orm";
import db from "../config/dbConfig.ts";
import { Users } from "../schema/User.ts";
import { FollowFollowing } from "../schema/FollowFollowing.ts";

export const followUserController = async (req: any, res: any) => {
    try {
        const user = await db.select().from(Users).where(eq(Users.id, Number(req.body.userId)));
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const follow = await db.insert(FollowFollowing).values({ followerId: 2, followingId: req.body.userId}).execute();
        return res.status(200).json({ message: "User followed successfully", data:follow });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const myFollowing = async(req: any,res: any) => {
    try {
        const user = await db.query.FollowFollowing.findMany({
            where: eq(FollowFollowing.followerId, 2),
            with: {
                following: true,
            },
        });
        return res.status(200).json({ message: "User followed successfully", data:user });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
