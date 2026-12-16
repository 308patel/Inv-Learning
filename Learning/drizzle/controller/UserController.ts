import { and, eq, like, sql } from "drizzle-orm";
import db from "../config/dbConfig.ts";
import { Roles } from "../schema/Role.ts";
import { Users } from "../schema/User.ts";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

export const createUserController = async (req: any, res: any) => {
    try {
        const role = await db.select().from(Roles).where(eq(Roles.id, Number(req.body.roleId)));
        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }
        const checkEamil = await db.select().from(Users).where(eq(Users.email, req.body.email));
        if(checkEamil.length > 0){
            return res.status(400).json({ message: "Email already exists" });
        }
        const user = await db.insert(Users).values({ name: req.body.name, age: req.body.age, email: req.body.email, roleId: role[0].id}).execute()
        return res.status(200).json({ message: "User created successfully", data:{} });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const findUsers = async (req: any, res: any) => {
    try {
        const users = await db.select({id: Users.id, name: Users.name, age: Users.age, email: Users.email, roleId: Users.roleId,role: Roles.role}).from(Users).leftJoin(Roles, eq(Users.roleId, Roles.id));
        
        return res.status(200).json({ message: "Users found successfully", data: users });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const findUserById = async (req: any, res: any) => {
    try {
        const user = await db.query.Users.findMany({
            where: eq(Users.id, Number(req.params.id)),
            with: {
                role: true,
            },
        });
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ message: "User found successfully", data:user });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const removeUserById = async (req: any, res: any) => {
    try {
        // const user = await db.delete(Users).where(eq(Users.id, Number(2))).execute();
        return res.status(200).json({ message: "User deleted successfully", data:{} });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updateUserById = async (req: any, res: any) => {
    try {
        const user = await db.update(Users).set({ name: req.body.name, age: req.body.age, email: req.body.email }).where(eq(Users.id, Number(2))).execute();
        return res.status(200).json({ message: "User updated successfully", data:{} });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const searchUsers = async (req: any, res: any) => {
    try {
        const filter = [];
        if(req.body.name){
            filter.push(like(Users.name, `%${req.body.name}%`));
        }
        // if(req?.body?.age){
        //     filter.push(eq(Users.age, req.body.age));
        // }
        const users = await db.select().from(Users).where(filter.length > 0 ? and(...filter) : undefined);
        return res.status(200).json({ message: "Users found successfully", data: users });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

