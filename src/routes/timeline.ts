import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";

export const timelineRouter = Router();

timelineRouter.get("/",requireAuth,async (req,res) => {
    const userId = req.user!.id;

    const limit = Number(req.query.limit ?? 20);
    const cursor = req.query.cursor ? Number(req.query.cursor) : undefined;

    if (Number.isNaN(limit) || limit <= 0 || limit > 50) {
        return res.status(400).json({error:"invalid limit"});
    }

    if (cursor !== undefined && Number.isNaN(cursor)) {
        return res.status(400).json({error:"invalid cursor"});
    }

    try {
        const follows = await prisma.follow.findMany({
            where: {
                followerId:userId,
            },
            select: {
                followingId:true,
            },
        });

        const followingIds = follows.map((follow) => follow.followingId);

        const posts = await prisma.post.findMany({
            where: {
                userId: {
                    in: [userId,...followingIds],
                },
                ...(cursor !== undefined ? 
                    {
                        id: {
                            lt:cursor,
                        },
                    }
                 : {}),
            },
            take: limit,
            orderBy: {
                id: "desc",
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email:true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
            },
        });

        const likedPosts = await prisma.like.findMany({
            where: {
                userId,
                postId: {
                    in: posts.map((post) => post.id),
                },
            },
            select: {
                postId: true,
            },
        });

        const likedPostIdSet = new Set(
            likedPosts.map((like) => like.postId)
        );

        const items = posts.map((post) => ({
            ...post,
            isLikedByMe: likedPostIdSet.has(post.id),
        }));

        const nextCursor = items.length > 0 ? items[items.length - 1].id : null;

        return res.json({
            items,
            nextCursor,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({error:"failed to fetch timeline"});
    }
});