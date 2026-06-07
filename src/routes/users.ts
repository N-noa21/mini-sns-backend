import {Router} from "express";
import {prisma} from "../lib/prisma";

export const usersRouter = Router();

usersRouter.post("/", async (req,res) => {
    const {name,email} = req.body;
    if (typeof name !== "string" || name.length === 0) {
        return res.status(400).json({error: "name is required"});
    }

    if (typeof email !== "string" || email.length === 0) {
        return res.status(400).json({error: "email is required"});
    }

    try {
        const user = await prisma.user.create({
            data: {
                name,
                email,
            },
        });
        return res.status(201).json(user);
    } catch (error) {
        return res.status(500).json({error: "failed to create user"});
    }
});

usersRouter.get("/", async (_req, res) => {
    const users = await prisma.user.findMany({
        orderBy: {
            id:"asc",
        },
    });
    return res.json(users);
});