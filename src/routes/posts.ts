import {Router} from "express";
import {prisma} from "../lib/prisma";

export const postsRouter = Router();

postsRouter.get("/", async (_req,res) => {
    const posts = await prisma.post.findMany({
    orderBy: {
        id: "asc",
    },
    include: {
        user: true,
    },
    });
    return res.json(posts);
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
            user: true,
        },
    });

    if (!post) {
        return res.status(404).json({error:"post not found"});
    }

    return res.json(post);
})

postsRouter.post("/",async (req, res) => {
    const {userId, content} = req.body;

    if (typeof userId !== "number") {
        return res.status(400).json({error: "userId is required"});
    }

    if (typeof content !== "string" || content.length === 0) {
        return res.status(400).json({error: "content is required"});
    }

    try {
        const post = await prisma.post.create({
            data: {
                userId,
                content,
            },
        });
        return res.status(201).json(post);
    }
    catch (error) {
        return res.status(500).json({error: "failed to create post"});
    }
});

postsRouter.delete("/:id",async (req,res) => {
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

    await prisma.post.delete({
        where: {
            id,
        },
    });

    return res.status(204).send();
});

postsRouter.patch("/:id", async (req,res) => {
    const id = Number(req.params.id);

    if (!Number.isNaN(id)) {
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

    const updatedPost = await prisma.post.update({
        where: {
            id,
        },
        data: {
            content,
        },
        include: {
            user: true,
        },
    });

    return res.json(updatedPost);
});