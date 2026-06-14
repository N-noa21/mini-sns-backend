import { Router } from "express";
import {prisma} from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";

export const commentsRouter = Router();

commentsRouter.delete("/:commentId",requireAuth,async (req,res) => {
    const commentId = Number(req.params.commentId);
    const userId = req.user!.id;

    if (Number.isNaN(commentId)) {
        return res.status(400).json({error:"invalid commentId"});
    }

    const comment = await prisma.comment.findUnique({
        where: {
            id: commentId,
        },
    });

    if (!comment) {
        return res.status(404).json({error:"comment not found"});
    }
    if (comment.userId !== userId) {
        return res.status(403).json({error:"forbidden"});
    } 


    try {
        await prisma.comment.delete({
            where: {
                id: commentId,
            },
        });
        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({error:"failed to delete comment"});
    }
});