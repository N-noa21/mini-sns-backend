import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";

export const timelineRouter = Router();

timelineRouter.get("/",requireAuth, async (req,res) => {
    const userId = req.user!.id;

    try {
        const follows = await prisma.follow.findMany({
            where: {
                followerId: userId,
            },
            select: {
                followingId: true,
            },
        });

        const followingIds = follows.map((follow) => follow.followingId);

        const posts = await prisma.post.findMany({
            where: {
                userId: {
                    in: [userId, ...followingIds],
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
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

        const postsWithIsLikedByMe = posts.map((post) => ({
            ...post,
            isLikedByMe: likedPostIdSet.has(post.id),
        }));
        return res.json(postsWithIsLikedByMe); 
    }
    catch (error) {
        return res.status(500).json({error:"failed to fetch timeline"});
    }
});