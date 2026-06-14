import {Router} from "express";
import {prisma} from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { error } from "node:console";

export const usersRouter = Router();

usersRouter.get("/", async (_req, res) => {
    const users = await prisma.user.findMany({
        orderBy: {
            id:"asc",
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
            updatedAt: true,
        }
    });
    return res.json(users);
});

usersRouter.post("/:userId/follow",requireAuth,async (req,res) => {
    const followingId = Number(req.params.userId);
    const followerId = req.user!.id;

    if (Number.isNaN(followerId)) {
        return res.status(400).json({error:"Invalid userId"});
    }

    if (followerId === followingId) {
        return res.status(400).json({error: "cannot follow yourself"});
    }

    const targetUser = await prisma.user.findUnique({
        where: {
            id: followingId,
        },
    });

    if (!targetUser) {
        return res.status(404).json({error:"user not found"});
    }

    try {
        const follow = await prisma.follow.create({
            data: {
                followerId,
                followingId,
            },
        });

        return res.status(201).json(follow);
    } catch (error:any) {
        if (error.code === "P2002") {
            return res.status(409).json({error:"already following"});
        }
        return res.status(500).json({error:"failed to follow user"});
    }
});

usersRouter.delete("/:userId/follow",requireAuth,async (req,res) => {
    const followingId = Number(req.params.userId);
    const followerId = req.user!.id;

    if (Number.isNaN(followingId)) {
        return res.status(400).json({error:"invalid userId"});
    }

    try {
        await prisma.follow.delete({
            where: {
                followerId_followingId: {
                    followerId,
                    followingId,
                },
            },
        });

        return res.status(204).send();
    } catch (error:any) {
        if (error.code === "P2025") {
            return res.status(404).json({error:"follow not found"});
        }
        return res.status(500).json({error:"failed to unfollow user"});
    }
});

usersRouter.get("/:userId/followers",async (req,res) => {
    const userId = Number(req.params.userId);

    if (Number.isNaN(userId)) {
        return res.status(400).json({error:"invalid userId"});
    }

    const user = await prisma.user.findUnique({
        where: {
            id:userId,
        },
    });

    if (!user) {
        return res.status(404).json({error:"user not found"});
    }

    try {
        const followers = await prisma.follow.findMany({
            where: {
                followingId: userId,
            },
            orderBy: {
                createdAt: "desc",
            },
            include: {
                follower: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
        return res.json(followers);
    } catch (error) {
        return res.status(500).json({error:"failed to fetch followers"});
    }
});

usersRouter.get("/:userId/following", async (req,res) => {
    const userId = Number(req.params.userId);

    if (Number.isNaN(userId)) {
        return res.status(400).json({error:"invalid Userid"});
    }

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!user) {
        return res.status(404).json({error:"user not found"});
    }

    try {
        const following = await prisma.follow.findMany({
            where: {
                followerId: userId,
            },
            orderBy: {
                createdAt:"desc",
            },
            include: {
                following: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return res.json(following);
    } catch (error) {
        return res.status(500).json({error:"failed to fetch following"});
    }
});

