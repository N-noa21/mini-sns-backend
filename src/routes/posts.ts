import {Router} from "express";
import {prisma} from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";

export const postsRouter = Router();

postsRouter.get("/", async (_req,res) => {

    try {
        const posts = await prisma.post.findMany({
            orderBy: {
                id:"asc",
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
        return res.json(posts);
    } catch (error) {
        return res.status(500).json({error:"failed to fetch posts"})
    }

});

postsRouter.get("/:id",async (req,res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
        return res.status(400).json({error:"invalid id"});
    }

    const post = await prisma.post.findUnique({
        where: {
            id,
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
                    likes:true,
                    comments:true,
                },
            },
        },
    });

    if (!post) {
        return res.status(404).json({error:"post not found"});
    }

    return res.json(post);
})

postsRouter.post("/",requireAuth,async (req, res) => {
    const {content} = req.body;

    if(!req.user) {
        return res.status(401).json({error:"unauthorized"});
    }

    if (typeof content !== "string" || content.length === 0) {
        return res.status(400).json({error: "content is required"});
    }

    try {
        const post = await prisma.post.create({
            data: {
                userId : req.user.id,
                content,
            },
        });
        return res.status(201).json(post);
    }
    catch (error) {
        return res.status(500).json({error: "failed to create post"});
    }
});

postsRouter.delete("/:id",requireAuth,async (req,res) => {
    const id = Number(req.params.id);

    if(Number.isNaN(id)) {
        return res.status(400).json({error: "invalid id"});
    }

    const post = await prisma.post.findUnique({
        where: {
            id,
        },
    });

    if(!post) {
        return res.status(404).json({error:"post not found"});
    }

    if (!req.user) {
        return res.status(401).json({error:"unauthorized"});
    }

    if (post.userId !== req.user.id) {
        return res.status(403).json({error:"forbidden"});
    }
    await prisma.post.delete({
        where: {
            id,
        },
    });

    return res.status(204).send();
});

postsRouter.patch("/:id",requireAuth, async (req,res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
        return res.status(400).json({error:"invalid id"}); 
    }

    const {content} = req.body;

    if (typeof content !== "string" || content.length === 0) {
        return res.status(400).json({error:"content is required"});
    }

    const post = await prisma.post.findUnique({
        where: {
            id,
        },
    });

    if (!post) {
        return res.status(404).json({error:"post not found"});
    }

    if (!req.user) {
        return res.status(401).json({error:"unauthorized"});
    }

    if (post.userId !== req.user.id) {
        return res.status(403).json({error:"forbidden"});
    }


    const updatedPost = await prisma.post.update({
        where: {
            id,
        },
        data: {
            content,
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },  
        },
    });

    return res.json(updatedPost);
});

postsRouter.post("/:postId/likes",requireAuth,async (req, res) => {
    const postId = Number(req.params.postId);
    const userId = req.user!.id;

    if (Number.isNaN(postId)) {
        return res.status(400).json({error: "invalid postId"});
    }

    const post = await prisma.post.findUnique({
        where: {id: postId},
    });

    if (!post) {
        return res.status(404).json({"error":"post not found"});
    }

    try {
        const like = await prisma.like.create({
            data: {
                userId,
                postId,
            },
        });
        return res.status(201).json(like);
    } catch (error:any) {
        if (error.code === "P2002") {
            return res.status(409).json({error:"already liked"});
        }
        return res.status(500).json({error:"failed to like post"})
    }

})

postsRouter.delete("/:postId/likes",requireAuth,async (req,res) => {
    const postId = Number(req.params.postId);
    const userId = req.user!.id;

    if (Number.isNaN(postId)) {
        return res.status(400).json({error:"invalid postId"});
    }

    try {
        await prisma.like.delete({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        return res.status(204).send();
    }
    catch (error:any) {
        if (error.code === "P2025") {
            return res.status(404).json({error: "like not found"});
        }
        else {
            return res.status(500).json({error:"failed to unlike post"});
        }
    }


})

postsRouter.post("/:postId/comments", requireAuth, async (req,res) => {
    const postId = Number(req.params.postId);
    const userId = req.user!.id;
    const { content } = req.body;

    if (Number.isNaN(postId)) {
        return res.status(400).json({error:"invalid postId"});
    }

    if (typeof content !== "string" || content.length === 0) {
        return res.status(400).json({error:"content is required"});
    }

    const post = await prisma.post.findUnique({
        where: {
            id:postId,
        },
    });

    if (!post) {
        return res.status(404).json({error:"post not found"});
    }

    try {
        const comment = await prisma.comment.create({
            data: {
                content,
                userId,
                postId,
            },
            include: {
                user: {
                    select: {
                        id:true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
        return res.status(201).json(comment);
    }
    catch (error) {
        return res.json(500).json({error:"failed to create comment"});
    }
});

postsRouter.get("/:postId/comments", async (req,res) => {
    const postId = Number(req.params.postId);

    if(Number.isNaN(postId)) {
        return res.status(400).json({error: "invalid postId"});
    }

    try {
        const post = await prisma.post.findUnique({
            where: {
                id: postId,
            },
        });

        if (!post) {
            return res.status(404).json({error:"post not found"});
        }

        const comments = await prisma.comment.findMany({
            where: {
                postId,
            },
            orderBy: {
                id: "asc",
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return res.json(comments); 
    } catch (error) {
        return res.status(500).json({error:"failed to fetch comments"});
    }



})
